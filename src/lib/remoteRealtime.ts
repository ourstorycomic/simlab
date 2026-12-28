import type { PhoneMotion } from "./phoneControl";

export interface RealtimeChannel {
  on(type:"broadcast",filter:{event:string},handler:(message:{payload:any})=>void):RealtimeChannel;
  subscribe(handler:(status:string)=>void):unknown;
  send(message:{type:"broadcast";event:string;payload:any}):unknown;
  unsubscribe():unknown;
}
export interface RealtimeClient {channel(name:string,options:{config:{broadcast:{self:boolean}}}):RealtimeChannel;}
const channelFor=(client:RealtimeClient,room:string)=>{
  if(!/^\d{6}$/.test(room))throw new Error("Mã ghép phải có 6 chữ số.");
  return client.channel(`simlab-remote-${room}`,{config:{broadcast:{self:false}}});
};
const validId=(value:unknown):value is string=>typeof value==="string"&&value.length>=8&&value.length<=100;
const failed=(status:string)=>["CHANNEL_ERROR","TIMED_OUT","CLOSED"].includes(status);
const unavailable=()=>new Error("Chưa kết nối được kênh điều khiển. Kiểm tra mạng rồi thử lại.");

/** The browser holding the lab confirms the PIN, independently of serverless instances. */
export function hostRealtimeRoom(client:RealtimeClient,room:string,callbacks:{onPhone:(name:string,session:string)=>void;onMotion:(motion:PhoneMotion)=>void;onAction:(action:any)=>void;onError?:(error:Error)=>void;onPhoneLeft?:()=>void},timeout=8000){
  const channel=channelFor(client,room);
  const retiredSessions=new Set<string>();
  let activeSession="",closed=false,settled=false,lastState:any=null;
  let resolve!:()=>void,reject!:(error:Error)=>void;
  const ready=new Promise<void>((yes,no)=>{resolve=yes;reject=no;});
  const fail=(error:Error)=>{if(closed)return;if(!settled){settled=true;clearTimeout(timer);reject(error);}callbacks.onError?.(error);};
  const timer=setTimeout(()=>fail(unavailable()),timeout);
  const send=(event:string,payload:any)=>{if(!closed)try{void Promise.resolve(channel.send({type:"broadcast",event,payload})).then(result=>{if(result==="error"||result==="timed out")fail(unavailable());}).catch(()=>fail(unavailable()));}catch{fail(unavailable());}};
  channel.on("broadcast",{event:"pair-request"},({payload})=>{
    if(closed||!validId(payload?.sessionId)||!validId(payload?.requestId)||retiredSessions.has(payload.sessionId))return;
    if(activeSession!==payload.sessionId){if(activeSession)retiredSessions.add(activeSession);if(retiredSessions.size>32)retiredSessions.delete(retiredSessions.values().next().value!);activeSession=payload.sessionId;callbacks.onPhone(String(payload.deviceName||"Điện thoại").slice(0,80),activeSession);}
    send("pair-accepted",{sessionId:activeSession,requestId:payload.requestId});
    if(lastState)send("laptop-action",{...lastState,sessionId:activeSession});
  }).on("broadcast",{event:"motion"},({payload})=>{
    if(closed||!activeSession||payload?.sessionId!==activeSession||!Number.isSafeInteger(payload.sequence)||payload.sequence<1)return;
    callbacks.onMotion(payload);
    send("motion-ack",{sessionId:activeSession,sequence:payload.sequence,state:lastState?{...lastState,sessionId:activeSession}:null});
  }).on("broadcast",{event:"action"},({payload})=>{
    if(!closed&&activeSession&&payload?.sessionId===activeSession)callbacks.onAction(payload);
  }).on("broadcast",{event:"phone-left"},({payload})=>{
    if(activeSession&&payload?.sessionId===activeSession){activeSession="";callbacks.onPhoneLeft?.();}
  }).subscribe(status=>{
    if(closed)return;
    if(status==="SUBSCRIBED"&&!settled){settled=true;clearTimeout(timer);resolve();}
    else if(failed(status))fail(unavailable());
  });
  return {ready,sendAction:(action:any)=>{const payload={...action,origin:"laptop",sessionId:activeSession};if(action.type==="state")lastState=payload;send("laptop-action",payload);},disconnect:()=>{
    if(closed)return;
    if(!settled){settled=true;reject(new Error("Đã đóng kênh ghép nối."));}
    closed=true;clearTimeout(timer);void channel.unsubscribe();
  }};
}

export function phoneRealtimeRoom(client:RealtimeClient,room:string,sessionId:string,deviceName:string,callbacks:{onAction?:(action:any)=>void;onAck?:(latency:number)=>void;onError?:(error:Error)=>void},options:{timeout?:number;now?:()=>number}={}){
  const channel=channelFor(client,room),requestId=crypto.randomUUID(),now=options.now||(()=>performance.now());
  let paired=false,settled=false,closed=false;
  let resolve!:()=>void,reject!:(error:Error)=>void;
  const ready=new Promise<void>((yes,no)=>{resolve=yes;reject=no;});
  const sent=new Map<number,number>();
  const send=(event:string,payload:any)=>{if(!closed)try{void Promise.resolve(channel.send({type:"broadcast",event,payload})).then(result=>{if(result==="error"||result==="timed out")fail(unavailable());}).catch(()=>fail(unavailable()));}catch{fail(unavailable());}};
  const fail=(error:Error)=>{if(closed)return;paired=false;clearTimeout(timer);sent.clear();if(!settled){settled=true;clearInterval(retry);reject(error);}callbacks.onError?.(error);};
  const request=()=>send("pair-request",{requestId,sessionId,deviceName});
  const retry=setInterval(()=>{if(!paired)request();},800);
  const timer=setTimeout(()=>fail(new Error("Không thấy bàn thực hành xác nhận mã này. Giữ lab mở trên máy tính và quét lại QR đang hiển thị.")),options.timeout||8000);
  channel.on("broadcast",{event:"pair-accepted"},({payload})=>{
    if(closed||payload?.requestId!==requestId||payload?.sessionId!==sessionId)return;
    paired=true;clearTimeout(timer);if(!settled){settled=true;resolve();}
  }).on("broadcast",{event:"motion-ack"},({payload})=>{
    if(!paired||payload?.sessionId!==sessionId)return;
    const start=sent.get(payload.sequence);if(start===undefined)return;
    sent.delete(payload.sequence);callbacks.onAck?.(Math.max(0,now()-start));
    if(payload.state?.type==="state"&&payload.state.sessionId===sessionId)callbacks.onAction?.(payload.state);
  }).on("broadcast",{event:"laptop-action"},({payload})=>{
    if(paired&&payload?.sessionId===sessionId)callbacks.onAction?.(payload);
  }).subscribe(status=>{if(closed)return;if(status==="SUBSCRIBED"){paired=false;request();}else if(failed(status))fail(unavailable());});
  return {ready,sendMotion:(motion:PhoneMotion)=>{
    if(!paired||closed||motion.sessionId!==sessionId||!Number.isSafeInteger(motion.sequence))return;
    const sequence=motion.sequence!;
    sent.set(sequence,now());if(sent.size>32)sent.delete(sent.keys().next().value!);
    send("motion",motion);
  },sendAction:(action:any)=>{if(paired)send("action",{...action,origin:"phone",sessionId});},disconnect:()=>{
    if(closed)return;
    if(paired)send("phone-left",{sessionId});
    if(!settled){settled=true;reject(new Error("Đã hủy ghép điện thoại."));}
    closed=true;paired=false;clearInterval(retry);clearTimeout(timer);sent.clear();void channel.unsubscribe();
  }};
}

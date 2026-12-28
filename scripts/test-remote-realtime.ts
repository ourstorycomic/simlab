import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {createRequire} from "node:module";
import {hostRealtimeRoom,phoneRealtimeRoom,type RealtimeChannel,type RealtimeClient} from "../src/lib/remoteRealtime";

class Bus implements RealtimeClient {
  channels:Channel[]=[];
  channel(name:string){const channel=new Channel(this,name);this.channels.push(channel);return channel;}
}
class Channel implements RealtimeChannel {
  status:((status:string)=>void)|null=null;
  active=false;
  handlers=new Map<string,((message:{payload:any})=>void)[]>();
  constructor(public bus:Bus,public name:string){}
  on(_type:"broadcast",filter:{event:string},handler:(message:{payload:any})=>void){this.handlers.set(filter.event,[...(this.handlers.get(filter.event)||[]),handler]);return this;}
  subscribe(handler:(status:string)=>void){this.status=handler;this.active=true;queueMicrotask(()=>handler("SUBSCRIBED"));return this;}
  send(message:{type:"broadcast";event:string;payload:any}){queueMicrotask(()=>{for(const peer of this.bus.channels)if(peer!==this&&peer.active&&peer.name===this.name)for(const handler of peer.handlers.get(message.event)||[])handler({payload:message.payload});});}
  unsubscribe(){this.active=false;}
}
const flush=()=>new Promise(resolve=>setTimeout(resolve,0));
async function unit(){
  const client=new Bus(),phones:string[]=[],motions:number[]=[],actions:string[]=[],feedback:string[]=[],acks:number[]=[];
  let left=0;
  const host=hostRealtimeRoom(client,"123456",{onPhone:(_name,session)=>phones.push(session),onMotion:motion=>motions.push(motion.sequence!),onAction:action=>actions.push(action.type),onPhoneLeft:()=>left++});
  await host.ready;
  const first=phoneRealtimeRoom(client,"123456","session-one","Test phone",{onAction:action=>feedback.push(action.type),onAck:latency=>acks.push(latency)});
  await first.ready;
  assert.deepEqual(phones,["session-one"]);
  first.sendMotion({sessionId:"session-one",sequence:1,pitch:0,roll:45});
  first.sendAction({type:"clean"});host.sendAction({type:"state"});await flush();await flush();
  assert.deepEqual(motions,[1]);assert.deepEqual(actions,["clean"]);assert.ok(feedback.length>=1&&feedback.every(v=>v==="state"));assert.equal(acks.length,1);
  assert.ok(Number.isFinite(acks[0])&&acks[0]>=0);
  client.channels[1].status?.("CHANNEL_ERROR");
  client.channels[1].status?.("SUBSCRIBED");await flush();await flush();
  first.sendMotion({sessionId:"session-one",sequence:2,pitch:0,roll:40});await flush();await flush();
  assert.deepEqual(motions,[1,2],"a re-subscribed phone must accept the new handshake after its initial ready promise settled");
  assert.ok(feedback.length>=2,"latest bench state is replayed after reconnect and carried by motion acknowledgements");
  const second=phoneRealtimeRoom(client,"123456","session-two","Replacement phone",{});await second.ready;
  client.channels[1].send({type:"broadcast",event:"pair-request",payload:{sessionId:"session-one",requestId:"old-request"}});await flush();
  assert.deepEqual(phones,["session-one","session-two"],"a delayed request from the retired phone cannot reclaim the room");
  first.sendMotion({sessionId:"session-one",sequence:2,pitch:0,roll:50});first.sendAction({type:"refill"});first.disconnect();await flush();
  assert.deepEqual(motions,[1,2]);assert.deepEqual(actions,["clean"]);assert.equal(left,0,"old disconnect cannot release the new phone");
  second.sendMotion({sessionId:"session-two",sequence:1,pitch:0,roll:-30});await flush();assert.deepEqual(motions,[1,2,1]);
  second.disconnect();await flush();assert.equal(left,1);host.disconnect();
  const absent=phoneRealtimeRoom(client,"999999","unknown-session","No host",{},{timeout:30});
  await assert.rejects(absent.ready,/Không thấy bàn thực hành/);absent.disconnect();
  assert.throws(()=>hostRealtimeRoom(client,"bad",{onPhone(){},onMotion(){},onAction(){}}),/6 chữ số/);
  assert.ok(client.channels.every(channel=>!channel.active));
  console.log("PASS Realtime pairing: laptop confirms PIN, no-host timeout, bidirectional actions, motion RTT, replacement session isolation and disconnect cleanup; no server room memory required.");
}
async function live(){
  // Node 20 lacks a global WebSocket; the installed Next.js transport is used
  // only by this isolated protocol test, never shipped to browser code.
  if(!globalThis.WebSocket)globalThis.WebSocket=createRequire(import.meta.url)("next/dist/compiled/ws");
  const {loadEnvConfig}=await import("@next/env");loadEnvConfig(process.cwd());
  const {createClient}=await import("@supabase/supabase-js");
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert.ok(url&&key,"Supabase environment is required for the isolated live test");
  const laptop=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}),phone=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const scope="simlab-qa-"+randomUUID();
  const scoped=(client:typeof laptop):RealtimeClient=>({channel:(name,options)=>client.channel(scope+"-"+name,options)});
  let connected=0,received=0,acknowledged=0,actions=0,feedback=0;
  const latencies:number[]=[];
  const host=hostRealtimeRoom(scoped(laptop),"123456",{onPhone:()=>connected++,onMotion:()=>received++,onAction:()=>actions++},12000);
  let controller:ReturnType<typeof phoneRealtimeRoom>|undefined;
  try{
    await host.ready;
    controller=phoneRealtimeRoom(scoped(phone),"123456",randomUUID(),"Isolated QA phone",{onAck:latency=>{acknowledged++;latencies.push(latency);},onAction:()=>feedback++},{timeout:12000});
    await controller.ready;
    // Obtain the session used by these packets without exposing credentials.
    controller.disconnect();
    const session=randomUUID();
    controller=phoneRealtimeRoom(scoped(phone),"123456",session,"Isolated QA phone",{onAck:latency=>{acknowledged++;latencies.push(latency);},onAction:()=>feedback++},{timeout:12000});await controller.ready;
    for(let sequence=1;sequence<=20;sequence++){
      controller.sendMotion({sessionId:session,sequence,pitch:0,roll:sequence%2?35:-35,calibrated:true,pourArmed:false,sentAt:Date.now()});
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    controller.sendAction({type:"take_control"});host.sendAction({type:"state"});
    const deadline=Date.now()+4000;
    while((acknowledged<20||actions<1||feedback<1)&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,50));
    assert.ok(connected>=1);assert.equal(received,20);assert.equal(acknowledged,20);assert.equal(actions,1);assert.ok(feedback>=1);
    latencies.sort((a,b)=>a-b);
    console.log(`PASS isolated live Supabase: 20 motion packets at 20 Hz, ${acknowledged} motion acknowledgements, two-way actions; p95 RTT ${latencies[Math.floor(latencies.length*.95)].toFixed(1)} ms. No server room registration used.`);
  }finally{controller?.disconnect();host.disconnect();await Promise.all([laptop.removeAllChannels(),phone.removeAllChannels()]);}
}
unit().then(()=>process.argv.includes("--live")?live():undefined).catch(error=>{console.error(error instanceof Error?error.message:error);process.exit(1);});

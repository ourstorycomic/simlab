"use client";

import { supabase } from "@/lib/supabase";
import type { PhoneMotion } from "./phoneControl";
import { hostRealtimeRoom,phoneRealtimeRoom } from "./remoteRealtime";

export interface RemoteMotionPayload extends PhoneMotion {
  isPourTilted?: boolean;
  pourIntensity?: number;
  chemicalName?: string;
  chemicalFormula?: string;
  liquidColor?: string;
}

export interface RemoteActionPayload {
  inputMode?: "phone" | "desktop";
  pourStage?: string;
  cameraTracked?: boolean;
  trackingMode?: PhoneMotion["trackingMode"];
  type:
    | "pour"
    | "shake"
    | "switch_item"
    | "clean"
    | "refill"
    | "select_chemical"
    | "take_control"
    | "start_hand_tracking"
    | "set_tracking_mode"
    | "state";
  timestamp: number;
  origin?: "phone" | "laptop";
  id?: string;
  chemicalId?: string;
  chemicalName?: string;
  chemicalFormula?: string;
  liquidColor?: string;
  materialPhase?: "solid"|"liquid"|"gas";
  bottleFill?: number;
  beakerFill?: number;
  controlHint?: string;
}

export function localRemoteTransport() {
  return (
    typeof window !== "undefined" &&
    /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
      window.location.hostname,
    )
  );
}

export class RemoteSyncService {
  private host:ReturnType<typeof hostRealtimeRoom>|null=null;
  private phone:ReturnType<typeof phoneRealtimeRoom>|null=null;
  private currentRoomId:string|null=null;

  public listenOnLaptop(roomId:string,callbacks:{onPhoneConnected?:(name:string,sessionId:string)=>void;onMotion?:(motion:RemoteMotionPayload)=>void;onAction?:(action:RemoteActionPayload)=>void;onError?:(error:Error)=>void;onPhoneLeft?:()=>void}){
    this.host?.disconnect();this.host=null;
    this.currentRoomId=roomId;
    if(localRemoteTransport())return {ready:Promise.resolve()};
    this.host=hostRealtimeRoom(supabase,roomId,{
      onPhone:(name,session)=>callbacks.onPhoneConnected?.(name,session),
      onMotion:motion=>callbacks.onMotion?.(motion),
      onAction:action=>callbacks.onAction?.(action),
      onError:callbacks.onError,onPhoneLeft:callbacks.onPhoneLeft,
    });
    return this.host;
  }

  public connectFromPhone(roomId:string,deviceName:string,sessionId:string,callbacks:{onLaptopAction?:(action:RemoteActionPayload)=>void;onMotionAck?:(latency:number)=>void;onError?:(error:Error)=>void}={}){
    this.phone?.disconnect();
    this.phone=phoneRealtimeRoom(supabase,roomId,sessionId,deviceName,{onAction:callbacks.onLaptopAction,onAck:callbacks.onMotionAck,onError:callbacks.onError});
    return this.phone;
  }
  public getActiveRoomId(){return this.currentRoomId;}
  public disconnectLaptop(){this.host?.disconnect();this.host=null;this.currentRoomId=null;}

  public sendActionToPhone(action:RemoteActionPayload){
    const payload={...action,origin:"laptop" as const};
    this.host?.sendAction(payload);
    if(this.currentRoomId&&localRemoteTransport()){
      void fetch("/api/remote/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({roomId:this.currentRoomId,action:payload})}).catch(()=>{});
    }
  }
}
export const remoteSyncService=new RemoteSyncService();

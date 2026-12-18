import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { phoneControllerUrl } from "../src/lib/remotePairingUrl";
const base=process.env.SIMLAB_TEST_URL||"http://127.0.0.1:3000",checkpoint="scratch/pairing-restart-check.json";
const mode=process.argv[2];
async function post(body:unknown){const response=await fetch(base+"/api/remote/room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});assert.equal(response.status,200);return response.json();}
async function main(){
  if(mode==="capture"){
    const created=await post({action:"create"});
    const roomId=created.room.roomId;
    const url=phoneControllerUrl(base,created.lanIp,roomId);
    assert.equal(created.lanUrl,url,"the API pairing address must preserve the server port");
    await QRCode.toFile("scratch/pairing-restart-qr.png",url,{width:192,margin:2,errorCorrectionLevel:"M"});
    writeFileSync(checkpoint,JSON.stringify({roomId,url}));
    const sameNetwork=await fetch(url.replace("/remote?room=","/api/remote/room?roomId="));
    assert.equal(sameNetwork.status,200,"the phone's LAN origin must see the same registration as localhost");
    console.log("PASS QR checkpoint: localhost and LAN see the same code; generated the actual phone-link QR for decoder validation.");
  }else if(mode==="verify"){
    const {roomId}=JSON.parse(readFileSync(checkpoint,"utf8"));
    const response=await fetch(`${base}/api/remote/room?roomId=${roomId}`,{cache:"no-store"});
    assert.equal(response.status,200,"a real Next.js process restart must preserve the QR code");
    const {room}=await response.json();
    assert.equal(room.phoneConnected,false);assert.equal(room.sensorData.pourArmed,false);assert.equal(room.sensorData.lastUpdated,0);
    const joined=await post({action:"join",roomId,sessionId:randomUUID(),deviceName:"Restart verification phone"});
    assert.equal(joined.room.phoneConnected,true);
    console.log("PASS real server restart: original QR code still resolves, a phone can join, motion starts stopped.");
  }else throw new Error("Use capture before restarting the local server, then verify afterwards.");
}
main().catch(error=>{console.error(error);process.exitCode=1;});

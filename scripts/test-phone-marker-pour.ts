import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {AR} from "js-aruco2";
import {PHONE_MARKER_ID,PhoneMarkerTracker,markerSample} from "../src/lib/phoneTracking";
import {phoneControllerPacket} from "../src/lib/phoneController";
import {DeviceSensorManager} from "../src/lib/deviceSensors";
import {assistedPhonePourPose,controlledPourGate,controlledTransferAmount,type Position3} from "../src/lib/phoneControl";

const svg=readFileSync("public/markers/phone-37.svg","utf8");
const rects=Array.from(svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(white|black)"/g)).map(m=>({x:+m[1],y:+m[2],w:+m[3],h:+m[4],value:m[5]==="white"?255:0}));
const detector=new AR.Detector({dictionaryName:"ARUCO"});
function decode(cx:number,cy:number,angle:number,at:number){
  const width=320,height=240,data=new Uint8ClampedArray(width*height*4).fill(255);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const dx=(x-cx)/8,dy=(y-cy)/8,px=dx*Math.cos(angle)+dy*Math.sin(angle)+4.5,py=-dx*Math.sin(angle)+dy*Math.cos(angle)+4.5;
    let value=255;for(const r of rects)if(px>=r.x&&px<r.x+r.w&&py>=r.y&&py<r.y+r.h)value=r.value;
    const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=value;
  }
  const marker=detector.detect({width,height,data} as ImageData).find(m=>m.id===PHONE_MARKER_ID&&m.hammingDistance===0);
  assert.ok(marker,"the actual displayed marker decodes at this position and angle");
  return markerSample(marker.corners,width,height,at)!;
}
const tracker=new PhoneMarkerTracker(),rest:Position3=[-.32,-.05,.36],cup:Position3=[.32,-.05,.36];
tracker.observe(decode(225,180,0,1000));const initial=tracker.pose(rest,"grip",1000)!;
tracker.observe(decode(140,130,-Math.PI/4,1100));const moved=tracker.pose(initial.position,"grip",1100)!;
assert.ok(moved.position[0]>initial.position[0]+.45);
assert.ok(moved.position[1]>initial.position[1]+.25);
assert.equal(moved.position[2],initial.position[2],"rotation/size changes must not invent depth");
const packet=phoneControllerPacket({mode:"touch",trackingMode:"camera",trackingEpoch:"grip",sensor:{pitch:0,roll:0,lastUpdated:0,calibrated:false},touch:{x:0,y:0},manualRoll:0,armed:true,networkReady:true,now:1100});
assert.equal(packet.orientationTracked,false);assert.equal(packet.calibrated,true);
const store=new DeviceSensorManager();assert.equal(store.updateRemoteData({...packet,sessionId:"marker-session",sequence:1}),true);assert.equal(store.getData().trackingMode,"camera");
const pose=assistedPhonePourPose(moved,cup,true),gate=controlledPourGate({...pose,receiver:cup,armed:true,calibrated:packet.calibrated,fresh:true,shaking:false,sourceFill:.65,targetFill:0});
assert.equal(gate.active,true,`decoded marker movement and roll must reach the receiving cup: ${gate.stage}`);
assert.ok(controlledTransferAmount(.65,0,.05,gate.intensity)>0);
assert.equal(tracker.pose(pose.position,"grip",1600),null,"missing marker stops supplying a pouring pose");
tracker.observe(decode(210,170,0,1700));const resumed=tracker.pose(pose.position,"grip",1700)!;
assert.deepEqual(resumed.position,pose.position,"reacquiring after occlusion anchors at the held bottle without a jump");
assert.equal(Math.abs(resumed.tilt),0,"reacquisition starts neutral instead of replaying a stale pour angle");
tracker.reset();const regrip=tracker.pose([.1,-.05,.36],"next-grip",1700)!;
assert.equal(regrip.position[0],.1);assert.ok(regrip.position[1]>.1);
console.log("PASS displayed marker → actual ArUco decode → phone packet/store → translated/tilted vessel → nonzero pour; no motion permission, stable depth, occlusion stop, re-anchor and regrip.");

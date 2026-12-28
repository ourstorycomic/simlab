import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PhoneHandTracker } from "../src/lib/phoneTracking";
import { phoneControllerPacket } from "../src/lib/phoneController";
import { assistedPhonePourPose, controlledPourGate, controlledTransferAmount, phoneBottlePose, type Position3 } from "../src/lib/phoneControl";
import { keepVesselAboveTable, vesselGripHandPose, WORKBENCH_SURFACE_Y, HAND_GEOMETRY_RADIUS } from "../src/lib/handWorkbench";
import { DeviceSensorManager } from "../src/lib/deviceSensors";
import PhoneBottleController from "../src/components/lab3d/PhoneBottleController";

const hand = (x: number, y: number, handedness = "Right") => ({
  detected: true, handedness,
  landmarks: Array.from({ length: 21 }, (_, i) => ({ x: x + (i % 5 - 2) * .015, y: y + (i === 0 ? .08 : i === 9 ? -.07 : 0), z: 0 })),
});
const rest: Position3 = [-.32, -.05, .36];
const tracker = new PhoneHandTracker();
tracker.observe([hand(.65, .65)], 1000);
const initial = tracker.pose(rest, "grip", 1000)!;
assert.ok(initial);
assert.ok(initial.position[1]>rest[1]+.12,"picking up visibly raises the bottle before translating toward the cup");
for (let i = 1; i <= 10; i++) tracker.observe([hand(.65 - .02565 * i, .65 - .013 * i)], 1000 + i * 100);
const moved = tracker.pose(initial.position, "grip", 2000)!;
assert.ok(moved.position[0] > initial.position[0] + .48, "mirror direction must follow the rightward hand movement in the preview");
assert.ok(moved.position[1] > initial.position[1] + .19, "lifting the real hand raises the bottle");
assert.equal(moved.position[2], rest[2], "monocular hand size must not invent depth and move the mouth away from the cup");
const beforeOtherHand = [...moved.position];
tracker.observe([hand(.1, .1, "Left")], 2100);
assert.deepEqual(tracker.pose(rest, "grip", 2100)!.position, beforeOtherHand, "a second hand cannot take over while held");
tracker.observe([hand(.01, .01)], 2100);
assert.deepEqual(tracker.pose(rest, "grip", 2100)!.position, beforeOtherHand, "a single-frame position jump is rejected");
assert.equal(tracker.pose(rest, "grip", 2460), null, "stale camera poses stop manipulation");
tracker.observe([hand(.4, .52)], 2500);
assert.deepEqual(tracker.pose(moved.position, "grip", 2500)!.position,moved.position,"reacquisition re-anchors at the frozen vessel without jumping or staying locked");
tracker.reset();
const regrip = tracker.pose([.12, -.05, .36], "grip", 2500)!;
assert.equal(regrip.position[0], .12, "regripping anchors at the current vessel, not its original shelf location");
tracker.clear(); assert.equal(tracker.fresh(2510), false);
tracker.observe([{ ...hand(.5,.5), landmarks: hand(.5,.5).landmarks.map(p => ({...p,x:NaN})) }], 2600);
assert.equal(tracker.pose(rest,"bad",2600),null);
console.log("PASS camera hand translation: mirrored movement, pickup/lift, stable depth, identity lock, jump rejection, stale freeze with continuous reacquisition, clutch regrip and malformed landmarks");

const controller = { mode: "sensor" as const, trackingMode: "hand" as const, trackingEpoch: "grip", sensor: { calibrated:true, lastUpdated:2000, pitch:0, roll:45 }, touch:{x:0,y:0}, manualRoll:0, armed:true, networkReady:true, now:2010 };
const packet = phoneControllerPacket(controller);
assert.equal(packet.calibrated,true); assert.equal(packet.pourArmed,true);
const manager = new DeviceSensorManager();
assert.equal(manager.updateRemoteData({...packet,sessionId:"hand-session",sequence:1}),true);
assert.equal(manager.getData().trackingMode,"hand", "transport and sensor store retain hand position mode");
const angles = phoneBottlePose(packet,rest);
const position = keepVesselAboveTable(moved.position,angles.tilt,angles.pitch);
assert.ok(position[1] >= WORKBENCH_SURFACE_Y);
const gate = controlledPourGate({armed:packet.pourArmed,calibrated:packet.calibrated,fresh:true,shaking:false,position,tilt:angles.tilt,pitch:angles.pitch,receiver:[.32,-.05,.36],sourceFill:.65,targetFill:0});
assert.equal(gate.active,true, `actual hand translation plus phone angle reaches the cup: ${gate.stage}`);
assert.ok(controlledTransferAmount(.65,0,.05,gate.intensity)>0);
assert.equal(phoneControllerPacket({...controller,armed:false}).pourArmed,false);
assert.equal(phoneControllerPacket({...controller,networkReady:false}).pourArmed,false);
assert.equal(phoneControllerPacket({...controller,now:2800}).pourArmed,false);
console.log("PASS hybrid path: camera palm → vessel position, phone orientation → signed tilt, paired motion store → valid controlled pour; release/stale sensor/network stop permission");

const cup: Position3 = [.32,-.05,.36];
for (const [roll,pitch] of [[0,45],[0,60],[0,-55],[30,50],[45,-40],[-45,0],[25,0]]) {
  const receiver: Position3 = roll < 0 ? [-.32,-.05,.36] : cup;
  const raw = phoneBottlePose({pitch,roll},rest);
  raw.position = [roll < 0 ? -.15 : .15,.3,.36];
  const pose = assistedPhonePourPose(raw,receiver,true);
  const gate = controlledPourGate({armed:true,fresh:true,calibrated:true,shaking:false,...pose,receiver,sourceFill:.65,targetFill:0});
  assert.equal(gate.active,true,`natural forward/sideways tip ${roll}/${pitch}: ${gate.stage}`);
}
const oblique = {position:[.03,.25,.36] as Position3,tilt:-Math.PI/6,pitch:50*Math.PI/180};
const assisted = assistedPhonePourPose(oblique,cup,true);
assert.equal(assisted.assisted,true);
assert.ok(Math.hypot(assisted.position[0]-oblique.position[0],assisted.position[2]-oblique.position[2])<=.100001,"assist cannot pull a distant bottle across the bench");
assert.deepEqual(assistedPhonePourPose(oblique,cup,false).position,oblique.position,"unheld bottles never move toward the receiver");
assert.deepEqual(assistedPhonePourPose({...oblique,position:[-.4,.3,.36]},cup,true).position,[-.4,.3,.36],"no capture far from the cup");
assert.equal(assistedPhonePourPose({...oblique,position:[.15,.3,.36],tilt:Math.PI/4,pitch:0},cup,true).assisted,false,"wrong-way tilt cannot capture the cup");
assert.equal(assistedPhonePourPose({...oblique,position:[.15,-.05,.36]},cup,true).assisted,false,"a mouth below the rim never captures");
assert.equal(assistedPhonePourPose({position:[.15,.3,.36],tilt:0,pitch:0},cup,true).assisted,false,"translation without tipping is not pouring intent");
let previousX: number | null = null;
for (let x=-.05;x<.2;x+=.001) {
  const pose = assistedPhonePourPose({...oblique,position:[x,.3,.36]},cup,true);
  if (previousX !== null) assert.ok(Math.abs(pose.position[0]-previousX)<.005,"entering the assistance zone must not snap or jump");
  previousX=pose.position[0];
}
console.log("PASS natural pouring: forward/sideways/combined tips, left/right receivers, bounded near-cup assistance, no unheld/far/wrong-way/low/upright capture");

const grip = vesselGripHandPose(hand(.5,.5).landmarks,[.2,.35,.4])!;
const palm = [0,5,9,13,17].reduce((sum,i)=>sum.add(grip[i]),grip[0].clone().set(0,0,0)).multiplyScalar(.2);
assert.ok(palm.distanceTo(grip[0].clone().set(.2,.35,.4))<1e-6,"rendered palm sits on the vessel grip independently of canvas/sidebar size");
grip.forEach(p=>assert.ok(p.y-HAND_GEOMETRY_RADIUS>=WORKBENCH_SURFACE_Y+.002));
assert.equal(vesselGripHandPose([],rest),null);
console.log("PASS rendered holding hand: actual finger pose anchored to the moving bottle and kept above the table");

const props = {trackingMode:"hand" as const,sensorMode:true,roll:45,armed:false,canHold:true,formula:"CuSO₄",name:"Đồng(II) sunfat",color:"#1686b5",fill:.65,receiverFill:.2,pouring:false,status:"Giữ hình bình để nhấc",touch:{x:0,y:0},onHold:()=>{},onMove:()=>{},onRoll:()=>{}};
const enabled = renderToStaticMarkup(<PhoneBottleController {...props}/>);
const disabled = renderToStaticMarkup(<PhoneBottleController {...props} canHold={false}/>);
assert.ok(enabled.includes('aria-label="Giữ bình để nhấc và rót"'));
assert.ok(enabled.includes("<svg") && enabled.includes("CuSO₄"));
assert.ok(enabled.includes("Cầm bình · bắt đầu thao tác"),"a single explicit pickup button avoids having to hold the screen while tipping the phone");
assert.ok(!enabled.includes('type="range"'), "sensor mode does not ask users to set elevation/tilt with sliders");
assert.ok(disabled.includes('disabled=""'), "the visible bottle cannot be held when the tracking/network is unavailable");
assert.ok(!enabled.includes("<canvas"), "phone control does not allocate a second 3D renderer");
console.log("PASS mobile handle: accessible hold surface, chemical identity, visible vessel, sensor mode without adjustment sliders, disabled guard and no phone WebGL renderer");

import assert from "node:assert/strict";
import {CabinetHandScroll,cabinetScrollTarget} from "../src/lib/cabinetHandScroll";
import {createHandState} from "../src/lib/handTracking";
import {resolveChemicalVoiceCommand} from "../src/lib/chemicalVoiceCommands";
import {labChemicals} from "../src/lib/chemicals";
const state=createHandState(),h=state.rightHand;
h.detected=true;h.isIndexExtended=true;h.isMiddleExtended=true;
h.landmarks=Array.from({length:21},()=>({x:.5,y:.5,z:0}));
const scroll=new CabinetHandScroll();
function move(y:number,t:number){h.landmarks[9].y=y;h.lastUpdateTime=t;return scroll.update(state,t,1/60);}
assert.equal(move(.2,100).delta,0,"V at the top of the webcam starts centred, never scrolls up automatically");
assert.equal(move(.22,120).delta,0,"small tracking jitter stays in the dead zone");
assert.ok(move(.35,140).delta>0,"moving palm down scrolls down, independent of list geometry");
assert.ok(move(.05,160).delta<0,"moving palm up scrolls up");
state.leftHand.detected=true;state.leftHand.isIndexExtended=true;
assert.ok(move(.35,180).delta>0,"pointing with the other hand cannot block V scrolling");
h.isMiddleExtended=false;assert.equal(scroll.update(state,200,1/60).active,false);
h.isMiddleExtended=true;assert.equal(move(.7,220).delta,0,"release and reform V re-centres");
assert.equal(scroll.update(state,1000,1/60).active,false,"stale tracking stops immediately");
assert.equal(move(.4,1020).delta,0,"reacquisition does not retain old velocity");
assert.equal(cabinetScrollTarget(0,1500,300,-20).top,0);
assert.ok(cabinetScrollTarget(0,1500,300,-20).atStart);
assert.equal(cabinetScrollTarget(1195,1500,300,50).top,1200);
assert.equal(cabinetScrollTarget(0,100,300,50).hasOverflow,false);
let top=0;
move(.5,2000);
for(let i=1;i<=180;i++)top=cabinetScrollTarget(top,2000,300,move(.65,2000+i*1000/60).delta).top;
assert.ok(top>1000,"held downward displacement makes sustained progress through actual bounded list values");
for(let i=1;i<=180;i++)top=cabinetScrollTarget(top,2000,300,move(.35,5000+i*1000/60).delta).top;
assert.ok(top<1e-8,"upward gesture reaches the start again");
for(const [text,id]of [
  ["lấy đồng","cu"],["lấy chất đồng ra bàn giúp tôi nhé","cu"],["Cô ơi lấy cho em đồng sunfat","cuso4"],
  ["lấy CuSO₄","cuso4"],["lấy cu so bốn","cuso4"],["cho tôi nước cất","water"],
  ["chọn sắt","fe"],["lấy c u s o 4","cuso4"],
]){const r=resolveChemicalVoiceCommand(text);assert.equal(r.type,"select",text);if(r.type==="select")assert.equal(r.chemical.id,id,text);}
for(const chemical of labChemicals){const r=resolveChemicalVoiceCommand(`lấy ${chemical.name}`);assert.ok(r.type==="select"||r.type==="ambiguous",chemical.name);if(r.type==="select")assert.equal(r.chemical.id,chemical.id);}
for(const q of ["không lấy đồng","đừng lấy đồng","tại sao đồng màu đỏ","đồng phản ứng với gì","lấy đồng có nguy hiểm không"])assert.equal(resolveChemicalVoiceCommand(q).type,"none",q);
for(const q of ["lấy đồng và sắt","lấy chất abc","lấy đồng rồi rót vào cốc"])assert.equal(resolveChemicalVoiceCommand(q).type,"unknown",q);
console.log("PASS cabinet V scroll: both directions, neutral capture, jitter, two hands, stale/released tracking, sustained movement and bounds. Chemical commands: 128 names, Vietnamese aliases/formulas, no guessing for questions, negations or multi-step actions.");

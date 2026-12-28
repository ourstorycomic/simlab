import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {HandDwell} from "../src/lib/handDwell";
import {createHandState} from "../src/lib/handTracking";
import {chemicals} from "../src/lib/chemicals";
import {fallingGrain,materialTransferVisual,vesselHasLiquid} from "../src/lib/materialTransfer";
import PhoneBottleController from "../src/components/lab3d/PhoneBottleController";

for(const c of chemicals){
  assert.equal(materialTransferVisual(c).phase,c.state==="solid"?"solid":c.state==="gas"?"gas":"liquid");
  assert.equal(vesselHasLiquid(c),c.state==="liquid"||c.state==="aqueous");
}
for(let i=0;i<100;i++){
  const p=fallingGrain([0,1,0],[.3,.2,.4],i*.03,i);
  assert.ok(p[1]>=.2&&p[1]<=1,"solid grains fall inside the transfer height");
}
const props={trackingMode:"touch" as const,sensorMode:true,roll:35,armed:true,canHold:true,formula:"Cu",name:"Đồng",color:"#b87333",fill:.6,receiverFill:0,pouring:true,status:"",touch:{x:0,y:0},onHold(){},onMove(){},onRoll(){}};
const solid=renderToStaticMarkup(<PhoneBottleController {...props} materialPhase="solid"/>);
assert.ok(!solid.includes('class="bottle-flow"'),"metal on the phone never uses the fluid stream");
assert.ok(solid.includes("<circle"));

for(const [phase,formula] of [["solid","Cu"],["liquid","HNO3"],["gas","CO2"]] as const){
  const illustration=renderToStaticMarkup(<PhoneBottleController {...props} trackingMode="hand" materialPhase={phase} formula={formula}/>);
  assert.ok(illustration.includes('class="bottle-illustration"')&&illustration.includes(formula),"phone shows the selected chemical illustration");
  assert.ok(!illustration.includes("phone-37.svg"),"back-facing phone view must not replace the chemical with a tracking marker");
}

// Drive the actual panel component RAF with tracked landmarks and a scoped DOM.
let at=1000,raf:(()=>void)|null=null,cleanup:(()=>void)|undefined,effect:(()=>void)|undefined;
let clicked=0,hover=false,inside=true;
const panel:any={scrollHeight:1000,clientHeight:200,scrollTop:100,scrollLeft:0,contains:(el:any)=>el===button};
const button:any={parentElement:panel,scrollHeight:20,clientHeight:20,closest:(q:string)=>q==="[data-hand-panel]"?panel:button,matches:()=>false,setAttribute:()=>{hover=true;},removeAttribute:()=>{hover=false;},click:()=>clicked++};
const marker:any={hidden:true,style:{},textContent:""};
const hooks={...React,useRef:()=>({current:marker}),useEffect:(fn:()=>()=>void)=>{effect=()=>{cleanup=fn();};}};
const hand=createHandState(),h=hand.rightHand;
Object.assign(h,{detected:true,isIndexExtended:true,lastUpdateTime:at,landmarks:Array.from({length:21},()=>({x:.7,y:.4,z:0}))});
const module={exports:{} as any};
const code=ts.transpileModule(readFileSync("src/components/lab3d/LabPanelHands.tsx","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;
runInNewContext(code,{module,exports:module.exports,require:(id:string)=>id==="react"?hooks:id==="react/jsx-runtime"?{jsx:()=>null}:id.includes("handDwell")?{HandDwell}:id.includes("deviceSensors")?{deviceSensors:{getData:()=>({})}}:{phoneHandTracker:{currentHand:()=>""}},performance:{now:()=>at},innerWidth:1000,innerHeight:800,document:{elementFromPoint:()=>inside?button:null},requestAnimationFrame:(fn:()=>void)=>{raf=fn;return 1;},cancelAnimationFrame:()=>{raf=null;}});
module.exports.default({handStateRef:{current:hand}});effect!();
function tick(dt=50){at+=dt;h.lastUpdateTime=at;raf!();}
tick();for(let i=0;i<25;i++)tick();
assert.equal(clicked,1,"sustained pointing confirms once");assert.equal(hover,true);
for(let i=0;i<10;i++)tick();assert.equal(clicked,1,"held point cannot repeatedly click");
h.isMiddleExtended=true;tick();h.landmarks[8].y+=.05;tick();assert.ok(panel.scrollTop>100,"downward two-finger swipe scrolls down");
const down=panel.scrollTop;h.landmarks[8].y-=.1;tick();assert.ok(panel.scrollTop<down,"upward swipe scrolls up");assert.equal(clicked,1,"scroll never clicks the video");
inside=false;tick();assert.equal(marker.hidden,true);assert.equal(hover,false);
const previous=panel.scrollTop;h.landmarks[8].y+=.2;tick();assert.equal(panel.scrollTop,previous,"outside panels does not scroll the page");
cleanup!();assert.equal(raf,null);
console.log("PASS all chemical phases, ballistic solid transfer, mobile solid preview; real panel callbacks: dwell once, up/down swipe, no scroll-click, scope and cleanup.");

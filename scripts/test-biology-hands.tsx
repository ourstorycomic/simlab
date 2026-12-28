import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";
import {createHandState} from "../src/lib/handTracking";
import {HandDwell} from "../src/lib/handDwell";
import {biologyHandPoint,biologyScrollBody} from "../src/lib/biologyHandControls";

for(const [tip,expected] of [[{x:.78,y:.18},{x:12,y:12}],[{x:.22,y:.76},{x:988,y:788}],[{x:.5,y:.47},{x:500,y:400}]] as const){
  const p=biologyHandPoint(tip,1000,800);assert.ok(Math.abs(p.x-expected.x)<.001&&Math.abs(p.y-expected.y)<.001,"comfortable camera region reaches every screen edge");
}
assert.equal(biologyHandPoint({x:1,y:-1},1000,800).x,12);
assert.equal(biologyHandPoint({x:0,y:2},1000,800).y,788);

let at=1000,raf:(()=>void)|null=null,cleanup:(()=>void)|undefined,effect:(()=>void)|undefined,clicks=0,outlined=false;
const events:{type:string;detail:any}[]=[];
const workspace={};
const body:any={scrollHeight:1000,clientHeight:200,scrollWidth:200,clientWidth:200,scrollTop:100,scrollLeft:0,matches:()=>false,parentElement:null};
const panel:any={querySelector:()=>body,matches:()=>false,parentElement:null};body.parentElement=panel;
const button:any={innerText:"Mẫu vi khuẩn",getAttribute:()=>null,matches:()=>false,click:()=>clicks++,setAttribute:()=>{outlined=true;},removeAttribute:()=>{outlined=false;},closest:(q:string)=>q===".biology-workspace,[data-bio-hand-surface]"?workspace:q==="[data-hand-panel]"?panel:q==="[data-bio-scroll]"?body:button};
const stage:any={closest:(q:string)=>q===".biology-workspace,[data-bio-hand-surface]"?workspace:null};
let hit:any=button;
const style:any={setProperty:(k:string,v:string)=>{style[k]=v;}};
const pointer:any={hidden:true,dataset:{},style},label:any={textContent:""};let refIndex=0;
const hand=createHandState(),h=hand.rightHand;
Object.assign(h,{detected:true,isIndexExtended:true,lastUpdateTime:at,landmarks:Array.from({length:21},()=>({x:.78,y:.18,z:0}))});
const code=ts.transpileModule(readFileSync("src/components/biology/BioLive3DHandCanvas.tsx","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const module={exports:{} as any};
runInNewContext(code,{module,exports:module.exports,require:(id:string)=>id==="react"?{useRef:()=>({current:refIndex++===0?pointer:label}),useEffect:(fn:()=>()=>void)=>{effect=()=>{cleanup=fn();};}}:id==="react/jsx-runtime"?{jsx:()=>null,jsxs:()=>null}:id.includes("handDwell")?{HandDwell}:{biologyHandPoint,biologyScrollBody},performance:{now:()=>at},innerWidth:1000,innerHeight:800,document:{elementFromPoint:()=>hit},window:{dispatchEvent:(e:any)=>events.push(e)},CustomEvent:class{constructor(public type:string,public options:any){}get detail(){return this.options.detail;}},requestAnimationFrame:(fn:()=>void)=>{raf=fn;return 1;},cancelAnimationFrame:()=>{raf=null;}});
module.exports.default({handStateRef:{current:hand},active:true,tabMode:"cell"});effect!();
function tick(dt=50,fresh=true){at+=dt;if(fresh){h.lastUpdateTime=at;hand.leftHand.lastUpdateTime=at;}raf!();}
tick();assert.equal(pointer.style.left,"12px","left specimen list is reachable while the finger stays at x=.78 in the webcam");
for(let i=0;i<25;i++)tick();assert.equal(clicks,1);assert.equal(outlined,true);
for(let i=0;i<10;i++)tick();assert.equal(clicks,1,"a held finger cannot repeatedly change specimens");
// Two-finger scrolling must have no competing zoom or selection action.
h.isMiddleExtended=true;h.landmarks[8].x=.22;h.landmarks[8].y=.4;tick();
h.landmarks[8].y=.48;for(let i=0;i<5;i++)tick();const down=body.scrollTop;assert.ok(down>100);
h.landmarks[8].y=.3;for(let i=0;i<6;i++)tick();assert.ok(body.scrollTop<down);
assert.equal(clicks,1);assert.ok(!events.some(e=>e.type==="bio-hand-zoom"||e.type==="bio-hand-point"),"scrolling the inspector neither zooms nor raycasts through it");
// Lost tracking cancels both the cursor and pending dwell.
tick(400,false);assert.equal(pointer.hidden,true);assert.equal(outlined,false);
h.isMiddleExtended=false;tick();for(let i=0;i<10;i++)tick();assert.equal(clicks,1,"a partial dwell cannot survive tracking loss");
// Canvas pointer and fist rotation remain available away from UI panels.
hit=stage;tick();assert.ok(events.some(e=>e.type==="bio-hand-point"&&e.detail.isPointing));
h.isIndexExtended=false;h.gesture="GRAB";h.gripStrength=.8;tick();h.palmPos[0]+=.04;tick();assert.ok(events.some(e=>e.type==="bio-hand-rotate"));
assert.ok(events.some(e=>e.type==="bio-hand-point"&&e.detail.isPointing===false),"leaving point mode clears model hover before rotating or scrolling");
// Either hand can point; a resting right hand cannot block the left hand.
h.detected=false;Object.assign(hand.leftHand,{detected:true,isIndexExtended:true,isMiddleExtended:false,isRingExtended:false,isPinkyExtended:false,landmarks:h.landmarks.map(v=>({...v})),palmPos:[-.2,0,0]});hit=button;tick();
assert.equal(pointer.hidden,false);assert.equal(outlined,true);
// Two-hand zoom still works in model space, with V-sign scrolling kept separate.
h.detected=true;h.isRingExtended=h.isPinkyExtended=true;h.gesture="OPEN";h.gripStrength=0;
hand.leftHand.isIndexExtended=false;hand.leftHand.isRingExtended=hand.leftHand.isPinkyExtended=true;hit=stage;tick();hand.leftHand.palmPos[0]-=.05;tick();
assert.ok(events.some(e=>e.type==="bio-hand-zoom"),"two open hands can still zoom away from panels");
cleanup!();assert.equal(raf,null);assert.equal(pointer.hidden,true);
// Mobile: visible overflowing text scrolls its containing sheet, not an inert inner body.
const outer:any={scrollHeight:1000,clientHeight:300,scrollWidth:200,clientWidth:200,matches:()=>false,parentElement:null};
const inner:any={scrollHeight:500,clientHeight:500,scrollWidth:200,clientWidth:200,matches:()=>false,parentElement:outer};
assert.equal(biologyScrollBody({closest:()=>inner} as any,panel),outer);
const overlay=readFileSync("src/components/biology/BioHandOverlay.tsx","utf8");
assert.ok(!overlay.includes("lab-stop-camera"),"switching internal Biology tabs cannot turn the camera off");
for(const [file,ids] of [["PlantCellViewer.tsx",["cell-details-panel"]],["HumanBodyAtlasViewer.tsx",["atlas-systems-panel","atlas-details-panel"]]] as const){
  const source=readFileSync("src/components/biology/"+file,"utf8");for(const id of ids)assert.ok(source.includes(`data-hand-panel id="${id}"`),id+" is hand-scroll enabled");assert.ok(source.includes("data-bio-scroll"));
}
const studio=readFileSync("src/app/lab/3d/page.tsx","utf8");
assert.ok(studio.includes('previousSubject==="biology"&&subject==="biology"'),"switching Biology entries preserves the live camera");
assert.ok(studio.includes('<BioHandControls handStateRef={hand} tabMode={selected?.id||"catalog"}'),"one controller remains mounted in both catalog and specimen views");
console.log("PASS Biology: central camera reach covers all edges; real controller callbacks confirm once, scroll both ways without zoom/raycast, cancel on loss, preserve model rotation, clean up and use mobile scroll parent; cell/body/organ panel integration.");

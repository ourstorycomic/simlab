import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {randomUUID} from "node:crypto";
import ts from "typescript";
import React from "react";
import * as phoneControl from "../src/lib/phoneControl";
import * as phoneController from "../src/lib/phoneController";

// Run real controller callbacks with deterministic hooks, without claiming a browser/hardware test.
const slots:any[]=[],refs:any[]=[],callbacks:Function[]=[],requests:any[]=[];
let stateIndex=0,refIndex=0,permissionRequests=0;
const hooks={...React,useState(initial:any){const i=stateIndex++;if(!(i in slots))slots[i]=i===1?"123456":typeof initial==="function"?initial():initial;return[slots[i],(v:any)=>{slots[i]=typeof v==="function"?v(slots[i]):v;}];},useRef(initial:any){return refs[refIndex++]??(refs[refIndex-1]={current:initial});},useEffect(){},useCallback(fn:Function){callbacks.push(fn);return fn;}};
const Handle=()=>null,stub=()=>null;
const sensors={calibrated:true,lastUpdated:Date.now(),pitch:0,roll:0,requestPermission:async()=>{permissionRequests++;return true;},calibrateZero:()=>true};
const module={exports:{} as any};
const code=ts.transpileModule(readFileSync("src/app/remote/page.tsx","utf8")+"\nexport {RemoteController as TestController};",{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.React}}).outputText;
runInNewContext(code,{module,exports:module.exports,require:(id:string)=>{
  if(id==="react")return{...hooks,__esModule:true,default:hooks};
  if(id==="next/navigation")return{useSearchParams:()=>new URLSearchParams()};
  if(id.includes("useDeviceSensors"))return{useDeviceSensors:()=>sensors};
  if(id.includes("deviceSensors"))return{deviceSensors:{getData:()=>sensors}};
  if(id.includes("phoneController"))return phoneController;
  if(id.includes("phoneControl"))return phoneControl;
  if(id.includes("remoteSyncService"))return{remoteSyncService:{},localRemoteTransport:()=>false};
  if(id.includes("PhoneBottleController"))return{__esModule:true,default:Handle};
  if(id.includes("guideCatalog"))return{guides:{}};
  return new Proxy({__esModule:true,default:stub},{get:(obj:any,key:string)=>obj[key]??stub});
},document:{hidden:false},performance:{now:()=>0},setTimeout,clearTimeout,AbortController,URLSearchParams,Date,crypto:{randomUUID},fetch:async(_url:string,input:any)=>{requests.push(JSON.parse(input.body));return{ok:true,json:async()=>({})};}});
function render(){stateIndex=0;refIndex=0;callbacks.length=0;return module.exports.TestController();}
function all(node:any):any[]{return!node||typeof node!=="object"?[]:[node,...React.Children.toArray(node.props?.children).flatMap(all)];}
async function main(){
  let tree=render();
  assert.equal(all(tree).find(n=>n.props.className==="phone-workspace").props["data-tracking-mode"],"camera");
  await all(tree).find(n=>n.type==="button"&&n.props.className==="remote-primary").props.onClick();
  await new Promise(resolve=>setImmediate(resolve));
  tree=render();
  assert.equal(all(tree).find(n=>n.type===Handle).props.trackingMode,"camera","primary start uses the visible phone marker, not stationary touch coordinates");
  assert.equal(requests.at(-1).action.type,"start_hand_tracking","primary start also requests the desktop camera");
  assert.equal(permissionRequests,0,"marker control does not block on phone motion permissions");
  const labels=all(tree).filter(n=>n.type==="button").map(n=>n.props.children).filter(v=>typeof v==="string");
  assert.ok(!labels.includes("Kéo trên màn hình"),"active controller has no conflicting touch-position mode");
  assert.ok(!labels.includes("Theo tay"),"active controller has one camera workflow");
  callbacks[0]({type:"set_tracking_mode",origin:"laptop",trackingMode:"touch",timestamp:Date.now()+1});tree=render();
  assert.equal(all(tree).find(n=>n.type===Handle).props.trackingMode,"camera","a late mode command cannot switch the page back to stationary touch input");
  callbacks[2](false,true);await new Promise(resolve=>setImmediate(resolve));
  const motion=requests.find(r=>r.sensorData)?.sensorData;
  assert.equal(motion.trackingMode,"camera","actual controller network callback sends the camera position mode");
  assert.equal(motion.orientationTracked,false,"marker rotation is not overridden by a phone sensor");
  const networkRef=refs.find(r=>r.current&&Object.prototype.hasOwnProperty.call(r.current,"latency"));
  networkRef.current={latency:20,at:Date.now()};
  callbacks[0]({type:"state",origin:"laptop",cameraTracked:true,inputMode:"phone",timestamp:Date.now()+10,bottleFill:.65,beakerFill:0});tree=render();
  let handle=all(tree).find(n=>n.type===Handle);
  assert.equal(handle.props.canHold,true,"visible marker and fresh laptop acknowledgement enable pickup");
  handle.props.onHold(true);tree=render();
  assert.equal(all(tree).find(n=>n.type===Handle).props.armed,true);
  const held=requests.filter(r=>r.sensorData).at(-1).sensorData;
  assert.equal(held.pourArmed,true,"the real pickup callback sends a held packet immediately");
  assert.equal(held.trackingMode,"camera");assert.equal(held.calibrated,true);
  all(tree).find(n=>n.props["aria-label"]==="Cài đặt điều khiển").props.onClick();tree=render();
  const serialized=all(tree).map(n=>typeof n.props.children==="string"?n.props.children:"").join(" ");
  assert.ok(!serialized.includes("Kéo trên màn hình")&&!serialized.includes("Cảm biến + kéo")&&!serialized.includes("Ước lượng gia tốc"),"settings cannot reintroduce competing positioning modes");
  console.log("PASS real phone UI: one marker workflow in page/settings, no permission or late mode override, outgoing camera packets, fresh marker enables pickup and immediate held packet.");

}
main().catch(error=>{console.error(error);process.exitCode=1;});

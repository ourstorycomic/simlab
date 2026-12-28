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
},URLSearchParams,Date,crypto:{randomUUID},fetch:async(_url:string,input:any)=>{requests.push(JSON.parse(input.body));return{ok:true,json:async()=>({})};}});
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
  const choose=(label:string)=>all(tree).find(n=>n.type==="button"&&n.props.children===label);
  await choose("Kéo trên màn hình").props.onClick();await new Promise(resolve=>setImmediate(resolve));tree=render();
  assert.equal(all(tree).find(n=>n.type===Handle).props.trackingMode,"touch","camera-free control stays an explicit accessible option");
  assert.equal(requests.at(-1).action.type,"take_control");
  slots[9]=true;tree=render();
  callbacks[0]({type:"set_tracking_mode",origin:"laptop",trackingMode:"camera",timestamp:Date.now()+1});tree=render();
  const handle=all(tree).find(n=>n.type===Handle);
  assert.equal(handle.props.trackingMode,"camera","desktop can repair an already connected touch-mode session without reconnecting");
  assert.equal(handle.props.armed,false,"changing position source releases before the new grip anchor");
  console.log("PASS real phone UI: default marker translation, camera-start action without sensor permission, explicit camera-free option, desktop mode correction and safe release.");
}
main().catch(error=>{console.error(error);process.exitCode=1;});

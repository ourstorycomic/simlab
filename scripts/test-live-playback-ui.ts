import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {runInNewContext} from "node:vm";
import ts from "typescript";
import React from "react";
import {physics2DLesson} from "../src/lib/physics2dCatalog";
const require=createRequire(import.meta.url);

// A deterministic hook harness invokes the real component callbacks. It does
// not claim to render a browser, request a microphone or exercise WebGL.
function mount(file:string,props:Record<string,unknown>={}){
  const slots:any[]=[];let cursor=0;
  const refs:any={current:null};let paints=0;
  const hooks={...React,
    useState(initial:any){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==="function"?initial():initial;return[slots[i],(value:any)=>{slots[i]=typeof value==="function"?value(slots[i]):value;paints++;}];},
    useRef(value:any){const i=cursor++;return slots[i]??(slots[i]={current:value});},
    useCallback:(fn:any)=>fn,useMemo:(fn:any)=>fn(),useEffect(){},useLayoutEffect(){},
    useImperativeHandle:(ref:any,factory:any)=>{if(ref)ref.current=factory();},
    memo:(fn:any)=>fn,forwardRef:(fn:any)=>(props:any)=>fn(props,refs),
  };
  const stub=()=>null;
  const filename=resolve(file), code=ts.transpileModule(readFileSync(filename,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.React}}).outputText;
  const module={exports:{} as any};
  const imports=(id:string)=>{
    if(id==="react")return {...hooks,__esModule:true,default:hooks};
    if(id==="@/hooks/useFloatingPanel")return {__esModule:true,default:()=>({cardRef:{current:null},position:null,moving:false,handle:{}})};
    if(id.startsWith("@/lib/"))return require(resolve("src",id.slice(2)));
    if(id.startsWith("@/")||id.startsWith(".")||id==="lucide-react")return new Proxy({__esModule:true,default:stub},{get:(o:any,key:string)=>o[key]??stub});
    return require(id);
  };
  runInNewContext(code,{module,exports:module.exports,require:imports,requestAnimationFrame:(fn:FrameRequestCallback)=>{const id=++nextFrame;frames.set(id,fn);return id;},cancelAnimationFrame:(id:number)=>frames.delete(id),performance:{now:()=>0}},{filename});
  return {render(){cursor=0;return module.exports.default(props);},refs,get paints(){return paints;}};
}
let nextFrame=0;const frames=new Map<number,FrameRequestCallback>();
function all(node:any):any[]{if(!node||typeof node!=="object")return[];return[node,...React.Children.toArray(node.props?.children).flatMap(all)];}
for(const id of ["spring","gas","projectile","rc"]){
  const app=mount("src/app/physics/components/Physics2DWorkbench.tsx",{lesson:physics2DLesson(id)!});
  let tree=app.render();tree.props.playback.onToggle();tree=app.render();assert.equal(tree.props.playback.running,true);
  const controls=all(tree.props.controls),control=controls.find(n=>n.props.label&&n.props.onChange);
  assert.ok(control,id+" has a slider");control.props.onChange(control.props.min);
  tree=app.render();assert.equal(tree.props.playback.running,true,id+" slider cannot pause playback");
  tree.props.playback.onToggle();tree=app.render();assert.equal(tree.props.playback.running,false);
  all(tree.props.controls).find(n=>n.props.label&&n.props.onChange).props.onChange(control.props.max);
  assert.equal(app.render().props.playback.running,false,"editing does not start a deliberately paused lesson");
}
for(const name of ["Pendulum","Optics"]){
  const app=mount(`src/app/physics/components/${name}.tsx`);let tree=app.render();tree.props.playback.onToggle();
  tree=app.render();assert.equal(tree.props.playback.running,true);
  for(const control of all(tree.props.controls).filter(n=>n.props.label&&n.props.onChange)){
    control.props.onChange(control.props.min+control.props.step||control.props.min);
    assert.equal(app.render().props.playback.running,true,name+" parameter keeps playing");
  }
}
const viewport=mount("src/app/physics/components/Physics2DViewport.tsx",{id:"spring",initialState:{time:0,angle:0,angularVelocity:0},initialParameters:{mass:1,stiffness:20,amplitude:.2},graph:true,onSet(){}});
viewport.render();const params={mass:1,stiffness:20,amplitude:.2};
for(let i=0;i<100;i++)viewport.refs.current.publish({time:i/100,angle:0,angularVelocity:0},params);
assert.equal(frames.size,1,"100 updates coalesce into one pending animation frame");
const [frameId,callback]=frames.entries().next().value!;frames.delete(frameId);callback(100);
assert.equal(viewport.paints,1);const tree=viewport.render();assert.equal(tree.props.children[1].props.state.time,.99,"the newest sample is rendered");
console.log("PASS real playback callbacks: 2D dynamic/static lessons, pendulum and optics stay running during edits; pause remains explicit. Viewport collapses 100 input updates into one latest frame.");
const selected:string[]=[];
const tutor=mount("src/components/lab3d/Lab3DAITutorVoice.tsx",{subject:"chemistry",show3DTeacher:false,onSelectChemical:(c:{id:string})=>{selected.push(c.id);return true;}});
all(tutor.render()).find(n=>n.type==="button").props.onClick();
for(const [query,expected] of [["lấy đồng","cu"],["lấy CuSO4","cuso4"],["lấy chất chưa biết",null]] as const){
  let tree=tutor.render();all(tree).find(n=>n.type==="input"&&n.props.placeholder).props.onChange({target:{value:query}});
  tree=tutor.render();const before=selected.length;all(tree).find(n=>n.type==="form").props.onSubmit({preventDefault(){}});
  assert.equal(selected.length,before+(expected?1:0));if(expected)assert.equal(selected.at(-1),expected);
  assert.equal(all(tutor.render()).find(n=>n.type==="input"&&n.props.placeholder).props.value,"");
}
console.log("PASS tutor command integration: final text resolves directly into the reagent callback, clears the command and never guesses an unknown chemical.");

for(const experiment of ["pendulum","spring","waves"]){
  const app=mount("src/components/lab3d/PhysicsWorkbench.tsx",{experiment,handStateRef:{current:{}}});
  let tree=app.render();
  all(tree).find(n=>n.type==="button"&&n.props.className==="studio-primary").props.onClick();
  tree=app.render();assert.ok(all(tree).some(n=>n.props.running===true),"3D lesson starts");
  for(const input of all(tree).filter(n=>n.props.variable&&n.props.onChange)){
    input.props.onChange(input.props.variable.key,input.props.variable.min);
    assert.ok(all(app.render()).some(n=>n.props.running===true),experiment+" native slider handler preserves running simulation");
  }
}
console.log("PASS Physics 3D: actual parameter callbacks keep pendulum, spring and waves running.");

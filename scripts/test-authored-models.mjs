import assert from "node:assert/strict";
import * as THREE from "three";
import {readFile} from "node:fs/promises";
import {AUTHORED_PHYSICS_CHAPTERS,authoredPhysicsScene,useAuthoredPhysicsModels} from "./native-physics/authored-physics.mjs";
import {heatingState} from "./native-physics/authored-thermal.mjs";
import {magneticForce,flux,acValues} from "./native-physics/authored-electric.mjs";
import {harmonicState} from "./native-physics/authored-waves.mjs";
import {decayFraction,massEnergyMeV} from "./native-physics/authored-nuclear.mjs";
import {PHYSICS_PAGE_MODELS} from "./native-physics/page-apparatus.mjs";
import {createHash} from "node:crypto";
class Element {
  children=[];listeners={};style={};dataset={};value="";
  setAttribute(key,value){this[key]=value}
  append(...children){this.children.push(...children)}
  addEventListener(name,fn){(this.listeners[name]||=[]).push(fn)}
  getContext(){return new Proxy({measureText:text=>({width:text.length*20})},{get:(o,key)=>o[key]||(()=>{})})}
}
globalThis.document={createElement:()=>new Element()};
const metadata=JSON.parse(await readFile('src/data/native-physics-chapters.json','utf8'));
let sceneCount=0,vertices=0,maxVertices=0;
const geometries=new Map(), kinds=new Set();
for(const chapter of metadata){
  assert.equal(chapter.pages.length,AUTHORED_PHYSICS_CHAPTERS[chapter.id].count);
  for(let i=0;i<chapter.pages.length;i++){
    const ctx={alive:true,readyAt:0,group:new THREE.Group(),stage:{},frames:[],buttons:[],statusText:"",
      add(o){this.group.add(o);return o},pick(o,fn){o.userData.onPick=fn},info(){},status(html){this.statusText=html},
      controls(buttons){this.buttons=buttons;return buttons},onFrame(fn){this.frames.push(fn)}};
    const factory=authoredPhysicsScene(chapter.id,i+1,chapter.pages[i]);
    assert.equal(factory.modelSource,"procedural-original");
    const model=factory(ctx);assert.ok(model.root.children.length>=2,factory.modelId+" apparatus and support");
    const kind=model.root.userData.apparatusKind;
    assert.equal(kind,PHYSICS_PAGE_MODELS[chapter.id][i]);assert.ok(!kinds.has(kind),`repeated apparatus ${kind}`);kinds.add(kind);
    model.root.updateMatrixWorld(true);
    const shape=[];model.root.traverse(o=>{if(o.isMesh&&o.visible)shape.push([o.geometry.type,o.geometry.parameters,o.matrixWorld.elements.map(n=>Math.round(n*1000)/1000)]);});
    const fingerprint=createHash('sha256').update(JSON.stringify(shape)).digest('hex');
    assert.ok(!geometries.has(fingerprint),`identical geometry: ${factory.modelId} and ${geometries.get(fingerprint)}`);geometries.set(fingerprint,factory.modelId);
    assert.ok(ctx.buttons.length>=3 && ctx.frames.length>0,`${factory.modelId} has genuine controls/animation`);
    for(let frame=0;frame<30;frame++)for(const tick of ctx.frames)tick(1/30);
    const inputs=ctx.buttons.flatMap(e=>e.children||[]).filter(e=>e.type==='range');
    for(const input of inputs)for(const value of [input.min,input.max]){input.value=value;for(const fn of input.listeners.input||[])fn();}
    assert.equal(model.playing,true,`${factory.modelId}: editing a parameter must not pause the running page`);
    const beforeEditTick=model.time;for(const fn of ctx.frames)fn(1/30);assert.ok(model.time>beforeEditTick);
    const pause=ctx.buttons.find(e=>e.textContent==="Tạm dừng / tiếp tục");for(const fn of pause.listeners.click||[])fn();
    assert.equal(model.playing,false);
    if(inputs[0])for(const fn of inputs[0].listeners.input||[])fn();
    assert.equal(model.playing,false,`${factory.modelId}: editing never restarts a deliberately paused page`);
    assert.ok(ctx.statusText.length>80 && !/NaN|Infinity/.test(ctx.statusText),factory.modelId+" finite readings");
    ctx.group.updateMatrixWorld(true);let count=0;
    ctx.group.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite));if(o.isMesh)count+=o.geometry.attributes.position.count});
    assert.ok(count<90000,`${factory.modelId} ${count} vertices`);vertices+=count;maxVertices=Math.max(maxVertices,count);sceneCount++;
    const t=model.time;ctx.alive=false;for(const fn of ctx.frames)fn(1/30);assert.equal(model.time,t,"dead pages stop animations");
  }
}
assert.equal(sceneCount,95);
let sourceCalls=0;
const chapters=metadata.map(c=>({...c,pages:c.pages.map(title=>({title,scene(){sourceCalls++}}))}));
useAuthoredPhysicsModels(chapters);
assert.ok(chapters.every(c=>c.pages.every(p=>p.scene.modelAuthor==='SimLab')));assert.equal(sourceCalls,0);
const lazy={id:'vat-li-nhiet',pages:[],async load(){this.pages=metadata[0].pages.map(title=>({title,scene(){throw new Error('archived scene called')}}))}};
useAuthoredPhysicsModels([lazy]);await lazy.load();assert.ok(lazy.pages.every(p=>p.scene.modelSource==='procedural-original'));
for(const t of [0,4.2,20,71,155,600]){const s=heatingState(t);assert.ok(Math.abs(s.ice+s.water+s.vapor-.1)<1e-9);assert.ok(s.temperature>=-10&&s.temperature<=100)}
assert.ok(Math.abs(magneticForce(.1,2,.2,Math.PI/2)-.04)<1e-12);
assert.ok(Math.abs(flux(.1,.01,0,50)-.05)<1e-12);
assert.ok(Math.abs(acValues(311,50,0).rms-311/Math.sqrt(2))<1e-12);
const h=harmonicState(.5,Math.PI,1);assert.ok(Math.abs(h.a+Math.PI*Math.PI*h.x)<1e-12);
assert.equal(decayFraction(10,5),.25);assert.ok(Math.abs(massEnergyMeV(.002388)-2.2244)<.001);
console.log(`PASS 95 authored Physics scenes across 8 chapters: independent builders, lazy replacement, no source-scene calls, real controls/frames, finite transforms/readouts, lifecycle and budgets (max ${maxVertices}, total ${vertices} vertices).`);

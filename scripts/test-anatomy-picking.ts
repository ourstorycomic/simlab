import assert from "node:assert/strict";
import * as THREE from "three";
import {pickAnatomy} from "../src/lib/anatomyPicking";
import {HandDwell} from "../src/lib/handDwell";

const camera=new THREE.PerspectiveCamera(40,2,0.1,100);
camera.position.set(0,0,5);camera.lookAt(0,0,0);
const root=new THREE.Group(),front=new THREE.Mesh(new THREE.BoxGeometry(.7,1,.2),new THREE.MeshBasicMaterial());
front.name="heart";front.position.z=.5;root.add(front);
const back=new THREE.Mesh(new THREE.BoxGeometry(1,1,.2),new THREE.MeshBasicMaterial());back.name="spine";root.add(back);
const rect={left:370,top:300,width:1000,height:500};
assert.equal(pickAnatomy(camera,root,rect,870,550),front,"sidebar/header offsets match the actual viewport; nearest organ wins");
assert.equal(pickAnatomy(camera,root,rect,870,550,7),front,"mouse and hand choose the same visible organ");
front.visible=false;assert.equal(pickAnatomy(camera,root,rect,870,550),back);
const group=new THREE.Group();root.add(group);group.add(back);group.visible=false;
assert.equal(pickAnatomy(camera,root,rect,870,550),null,"hidden parent cannot be selected through");
group.visible=true;root.position.x=1;
assert.equal(pickAnatomy(camera,root,rect,870,550),null,"world transforms are updated before raycasting");
assert.equal(pickAnatomy(camera,root,rect,20,550,7),null,"pointing at a sidebar never hits a body part");
const dwell=new HandDwell<THREE.Mesh>(750);let selected:THREE.Mesh|null=null,count=0;
for(let now=0;now<=2000;now+=50){if(dwell.update(back,now).confirmed){selected=back;count++;}}
assert.equal(selected,back);assert.equal(count,1,"continuous hold selects exactly once");
dwell.reset();assert.equal(dwell.update(back,3000).confirmed,false,"loss cancels pending selection");
console.log("PASS real Three raycasts: mouse/hand parity, viewport offsets, front occlusion, hidden hierarchy, transforms and outside viewport; selection confirms once per hold.");

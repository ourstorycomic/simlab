"use client";
import React,{useMemo,useRef} from "react";
import * as THREE from "three";
import {useFrame} from "@react-three/fiber";
import RealisticWaterStream from "./RealisticWaterStream";
import {fallingGrain} from "@/lib/materialTransfer";
export interface TransferAppearance {phase:"liquid"|"solid"|"gas";color:string;solidType?:string;}
export default function MaterialTransferStream(props:TransferAppearance&{from:[number,number,number];to:[number,number,number];active:boolean}){
  return props.phase==="liquid"?<RealisticWaterStream {...props}/>:<ParticleTransfer {...props}/>;
}
function ParticleTransfer({from,to,active,phase,color,solidType}:TransferAppearance&{from:[number,number,number];to:[number,number,number];active:boolean}){
  const mesh=useRef<THREE.InstancedMesh>(null),time=useRef(0);
  const work=useMemo(()=>new THREE.Object3D(),[]);
  useFrame((_,dt)=>{
    if(!mesh.current)return;mesh.current.visible=active;if(!active)return;
    time.current+=Math.min(dt,.05)*1.8;
    const end=[to[0],to[1]-.17,to[2]];
    for(let i=0;i<28;i++){
      const p=fallingGrain(from,end,time.current,i);
      if(phase==="gas"){p[0]=from[0]+.025*Math.sin(i+time.current);p[1]=from[1]+((time.current+i*.137)%1)*.22;}
      work.position.set(...p);work.rotation.set(i+time.current,i*.7,i*.3);
      work.scale.setScalar(phase==="gas"?.012:solidType==="powder"?.0025:solidType==="metal"?.007:.005);
      work.updateMatrix();mesh.current.setMatrixAt(i,work.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[undefined,undefined,28]} frustumCulled={false} visible={false} name={`${phase}-material-transfer`}>
    <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color={color} metalness={solidType==="metal"?.72:0} roughness={.7} transparent={phase==="gas"} opacity={phase==="gas"?.14:1}/>
  </instancedMesh>;
}

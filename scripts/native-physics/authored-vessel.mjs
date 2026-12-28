import * as THREE from "three";
/** SimLab beaker, generated from dimensions, with independently drawn graduations. */
export function authoredBeaker({rCm=5,hCm=13,levelCm=7,liquid=0x5a9cbd,mlStep=100}={}){
  const scale=.12,r=rCm*scale,h=hCm*scale,obj=new THREE.Group();obj.name="simlab-original-beaker";
  const glass=new THREE.MeshStandardMaterial({color:0xa8cbd8,transparent:true,opacity:.2,roughness:.24,depthWrite:false,side:THREE.DoubleSide});
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40,1,true),glass);wall.position.y=h/2;obj.add(wall);
  const bottom=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.035,40),glass);bottom.position.y=.018;obj.add(bottom);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.018,8,40),new THREE.MeshStandardMaterial({color:0x7897a3,roughness:.4}));rim.rotation.x=Math.PI/2;rim.position.y=h;obj.add(rim);
  const fluid=new THREE.Mesh(new THREE.CylinderGeometry(r*.94,r*.94,1,36),new THREE.MeshStandardMaterial({color:liquid,transparent:true,opacity:.62,depthWrite:false,roughness:.3}));obj.add(fluid);
  const area=Math.PI*rCm*rCm;
  for(let ml=mlStep;ml<area*hCm;ml+=mlStep){const y=ml/area*scale;const tick=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-r*.3,y,r*.96),new THREE.Vector3(r*.15,y,r*.96)]),new THREE.LineBasicMaterial({color:0x34566a}));obj.add(tick);}
  const setLevel=cm=>{const level=Math.max(.001,Math.min(hCm-.2,cm))*scale;fluid.scale.y=level;fluid.position.y=.035+level/2;};setLevel(levelCm);
  obj.userData.modelAuthor="SimLab";return {obj,setLevel,setColor:color=>fluid.material.color.set(color)};
}

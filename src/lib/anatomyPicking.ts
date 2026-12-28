import * as THREE from "three";

/** Both mouse and webcam selection use the rendered viewport and visible hierarchy. */
export function pickAnatomy(camera:THREE.Camera,root:THREE.Object3D,rect:{left:number;top:number;width:number;height:number},x:number,y:number,tolerance=0):THREE.Mesh|null {
  if(rect.width<=0||rect.height<=0||x<rect.left||y<rect.top||x>rect.left+rect.width||y>rect.top+rect.height)return null;
  camera.updateWorldMatrix(true,false);root.updateWorldMatrix(true,true);
  const ray=new THREE.Raycaster();
  const visible=(object:THREE.Object3D)=>{
    for(let p:THREE.Object3D|null=object;p;p=p.parent)if(!p.visible)return false;
    const material=(object as THREE.Mesh).material;
    return (Array.isArray(material)?material:[material]).some(m=>m?.visible);
  };
  const offsets=[[0,0]];
  if(tolerance>0)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])offsets.push([dx*tolerance,dy*tolerance]);
  for(const [dx,dy] of offsets){
    ray.setFromCamera(new THREE.Vector2((x+dx-rect.left)/rect.width*2-1,1-(y+dy-rect.top)/rect.height*2),camera);
    const hit=ray.intersectObject(root,true).find(h=>(h.object as THREE.Mesh).isMesh&&visible(h.object));
    if(hit)return hit.object as THREE.Mesh;
  }
  return null;
}

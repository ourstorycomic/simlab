import * as THREE from "three";

export const PALETTE = {ink:0x193c50,blue:0x257fa6,red:0xcf5946,gold:0xe2ae48,green:0x43937c,paper:0xf4f5ed,metal:0x8197a4};
export const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export const fmt = (x,n=2) => Number.isFinite(x) ? x.toLocaleString("vi-VN",{maximumFractionDigits:n}) : "—";
export const escape = text => String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/** Original SimLab geometry and controls. Coordinates are schematic metres on a page. */
export function authoredKit(ctx,id,title) {
  const root = new THREE.Group();root.name=`simlab-authored-${id}`;
  root.userData.modelAuthor="SimLab";root.userData.modelSource="procedural-original";
  root.userData.readerAssembly=true;root.userData.readerGrounded=true;
  ctx.group.userData.activityKind="authored-apparatus";
  ctx.group.userData.authoredModel=id;ctx.group.userData.readerAutoplay=true;
  ctx.add(root);
  const frames=[],updates=[],values={},widgets=[],labels=[];
  let time=0,playing=true,dirty=true,lastStatus=-1;
  const k={ctx,root,id,title,values,frames,updates,widgets,labels,get time(){return time},get playing(){return playing},readout:()=>""};
  k.mesh=(geo,color,pos=[0,0,0],parent=root,opacity=1)=>{
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:.48,metalness:color===PALETTE.metal ? .3 : .04,transparent:opacity<1,opacity,depthWrite:opacity>=1,side:opacity<1?THREE.DoubleSide:THREE.FrontSide}));
    m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  };
  k.group=(name,pos=[0,0,0],parent=root)=>{const g=new THREE.Group();g.name=name;g.position.set(...pos);parent.add(g);return g};
  k.box=(w,h,d,c,pos,parent,opacity)=>k.mesh(new THREE.BoxGeometry(w,h,d),c,pos,parent,opacity);
  k.ball=(r,c,pos,parent)=>k.mesh(new THREE.SphereGeometry(r,16,12),c,pos,parent);
  k.cylinder=(r,h,c,pos,parent,opacity=1)=>k.mesh(new THREE.CylinderGeometry(r,r,h,28),c,pos,parent,opacity);
  k.rod=(a,b,r=.035,c=PALETTE.metal,parent=root)=>{
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.clone().sub(from);
    const m=k.mesh(new THREE.CylinderGeometry(r,r,Math.max(.001,delta.length()),12),c,[...from.add(to).multiplyScalar(.5)],parent);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  };
  k.line=(points,c=PALETTE.blue,parent=root)=>{
    const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));
    const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:c}));parent.add(l);return l;
  };
  k.curve=(points,c=PALETTE.blue,r=.025,parent=root)=>k.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.min(96,points.length*4),r,8,false),c,[0,0,0],parent);
  k.ring=(r,c,pos=[0,0,0],parent=root,tube=.025)=>k.mesh(new THREE.TorusGeometry(r,tube,8,48),c,pos,parent);
  k.text=(text,pos=[0,0,0],height=.16,parent=root)=>{
    const canvas=document.createElement("canvas"),g=canvas.getContext("2d");canvas.width=768;canvas.height=128;
    g.clearRect(0,0,768,128);g.fillStyle="#193c50";g.font="600 48px 'Be Vietnam Pro',sans-serif";g.textAlign="center";g.textBaseline="middle";
    g.fillText(text,384,64,750);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));sprite.position.set(...pos);sprite.scale.set(height*6,height,1);parent.add(sprite);labels.push(sprite);return sprite;
  };
  k.arrow=(a,b,c=PALETTE.gold,parent=root)=>{
    const from=new THREE.Vector3(...a),delta=new THREE.Vector3(...b).sub(from),length=delta.length();
    const arrow=new THREE.ArrowHelper(delta.clone().normalize(),from,Math.max(.001,length),c,Math.min(.18,length*.3),.1);parent.add(arrow);return arrow;
  };
  k.board=(w=4.8,d=3.4)=>{const base=k.box(w,.12,d,PALETTE.paper,[0,.06,0]);base.userData.readerSupport=true;return base};
  k.vessel=(pos,r=.55,h=1.4,color=PALETTE.blue,parent=root)=>{
    const group=k.group("vessel",pos,parent);
    k.mesh(new THREE.CylinderGeometry(r,r,h,36,1,true),0xb4d6da,[0,h/2,0],group,.22);
    k.cylinder(r,.04,0xb4d6da,[0,.02,0],group,.45);
    const rim=k.ring(r,PALETTE.metal,[0,h,0],group);rim.rotation.x=Math.PI/2;
    const liquid=k.cylinder(r*.94,h*.55,color,[0,h*.275+.035,0],group,.56);
    for(let i=1;i<=4;i++)k.line([[-r*.35,h*i/5,r*.95],[r*.2,h*i/5,r*.95]],PALETTE.ink,group);
    return {group,liquid,r,h};
  };
  k.coil=(pos,r=.5,length=1.5,turns=8,parent=root)=>{
    const group=k.group("coil",pos,parent),points=[];
    for(let i=0;i<=turns*18;i++){const t=i/(turns*18);points.push([-length/2+t*length,r*Math.cos(t*turns*Math.PI*2),r*Math.sin(t*turns*Math.PI*2)])}
    k.curve(points,PALETTE.gold,.025,group);return group;
  };
  k.pick=(object,heading,description)=>{ctx.pick(object,()=>ctx.info(heading,escape(description)));object.userData.hoverLabel=heading;};
  k.range=(key,label,min,max,value,step=1,unit="")=>{
    values[key]=value;
    const wrap=document.createElement("label");wrap.className="ctl-group authored-range";
    const caption=document.createElement("span"),input=document.createElement("input");
    input.type="range";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);input.setAttribute("aria-label",label);
    const paint=()=>caption.textContent=`${label}: ${fmt(values[key],3)} ${unit}`;paint();
    input.addEventListener("input",()=>{values[key]=Number(input.value);playing=false;dirty=true;paint();k.render();});
    wrap.append(caption,input);widgets.push(wrap);return input;
  };
  k.button=(text,fn)=>{const b=document.createElement("button");b.type="button";b.className="pill";b.textContent=text;b.addEventListener("click",()=>{fn();dirty=true;k.render()});widgets.push(b);return b};
  k.render=()=>{for(const update of updates)update();if(dirty||time-lastStatus>.12){ctx.status(`<strong>${escape(title)}</strong><br>${k.readout()}<br><small>Mô hình SimLab tự dựng · Sơ đồ minh họa; kích thước hình không phải số đo thực.</small>`);lastStatus=time;dirty=false}};
  k.finish=()=>{
    k.button("Tạm dừng / tiếp tục",()=>{playing=!playing});k.button("Về đầu",()=>{time=0;playing=true});
    ctx.controls(widgets);root.userData.simlabControlCount=widgets.length;k.render();
    ctx.onFrame(dt=>{if(!ctx.alive||!ctx.group.visible||ctx.stage?.flipToken||performance.now()<ctx.readyAt)return;
      const delta=clamp(dt,0,.05);if(playing)time+=delta;for(const frame of frames)frame(playing?delta:0,time);k.render();});
    return k;
  };
  return k;
}

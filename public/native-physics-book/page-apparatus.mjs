import * as THREE from "three";
import { PALETTE as C, clamp } from "./authored-kit.mjs";

// Each entry is a different teaching apparatus, not a colour/view variant.
export const PHYSICS_PAGE_MODELS = {
  "vat-li-nhiet": ["phase-boxes", "brownian-microscope", "dual-scale-thermometer", "joule-paddle", "gas-energy-piston", "calorimeter-probe", "ice-heating-curve", "evaporation-balance", "mixing-calorimeter", "electric-kettle-meter", "thermal-energy-ledger"],
  "khi-li-tuong": ["collision-chamber", "mole-counting-trays", "boyle-syringe", "bicycle-pump-reservoir", "trapped-gas-manometer", "charles-water-bath", "sealed-bulb-gauge", "state-surface", "three-process-plots", "velocity-distribution", "dalton-mixing-chambers", "gas-law-comparator"],
  "tu-truong": ["bar-magnet-field", "oersted-compass", "solenoid-cutaway", "force-vector-triad", "wire-angle-goniometer", "current-balance", "dc-motor-commutator", "speaker-cutaway", "parallel-wire-rig", "lorentz-orbit", "magnetic-field-mapping"],
  "cam-ung-dien-tu": ["flux-tilt-frame", "magnet-coil-galvanometer", "switched-mutual-coils", "lenz-falling-magnet", "variable-speed-induction", "rotating-flux-frame", "flux-emf-scope", "eddy-brake-disc", "hob-and-wireless-pad", "wheel-dynamo", "sliding-rail", "shake-torch"],
  "xoay-chieu": ["ac-load-circuit", "alternator-slip-rings", "turbine-generator", "ac-dc-heat-comparison", "resistor-calorimeter", "transformer-cutaway", "transformer-loss-paths", "transmission-towers", "wire-resistance-comparator", "power-grid-network", "rectangular-ac-scope"],
  "song-dien-tu": ["vortex-electric-field", "capacitor-magnetic-loop", "travelling-eb-wave", "reflecting-polarizer", "eb-cross-product", "wavelength-ruler", "radar-echo", "spectrum-fan", "radio-microwave-link", "prism-visible-spectrum", "xray-imaging-schematic", "antenna-receiver-chain"],
  "hat-nhan": ["rutherford-foil-screen", "nucleus-cutaway", "mass-defect-balance", "binding-energy-landscape", "nuclear-conservation-ledger", "fission-event-schematic", "nuclear-energy-conversion", "fusion-pair-schematic", "radiation-deflection", "decay-family-tree", "half-life-population", "carbon-dating-sample", "radiation-imaging-detector", "isotope-chart"],
  "on-tap-10-11": ["newton-cart", "paired-spring-carts", "lifting-pulley", "energy-track", "hydroelectric-turbine", "centripetal-rotor", "projection-linkage", "spring-mass-vectors", "sine-wave-stylus", "unit-circle-quadrants", "synchronised-three-traces", "pendulum-energy"],
};

export const heatingState=(time,mass=.1,power=500)=>{
  const q=Math.max(0,time)*power,a=mass*2100*10,b=a+mass*334000,c=b+mass*4200*100,d=c+mass*2260000;
  if(q<a)return {temperature:-10+q/(mass*2100),ice:mass,water:0,vapor:0,phase:"Đá đang ấm lên"};
  if(q<b){const melted=(q-a)/334000;return {temperature:0,ice:mass-melted,water:melted,vapor:0,phase:"Nóng chảy ở 0 °C"}}
  if(q<c)return {temperature:(q-b)/(mass*4200),ice:0,water:mass,vapor:0,phase:"Nước đang ấm lên"};
  const vapor=clamp((q-c)/2260000,0,mass);return {temperature:100,ice:0,water:mass-vapor,vapor,phase:q<d?"Sôi ở 100 °C":"Đã hóa hơi hết (kết thúc mô hình)"};
};

const TAU = Math.PI * 2;
const PARAMS={
  temperature:["Nhiệt độ",150,600,300,10,"K"],power:["Công suất",100,1000,500,50,"W"],mass:["Khối lượng",.05,.3,.1,.01,"kg"],work:["Công tác dụng lên hệ",-200,200,100,10,"J"],celsius:["Nhiệt độ Celsius",-50,150,25,1,"°C"],duration:["Thời gian",0,300,60,1,"s"],elapsed:["Thời điểm đối chiếu",0,600,0,1,"s"],hot:["Nước nóng",40,100,80,1,"°C"],cold:["Nước lạnh",0,40,20,1,"°C"],moles:["Lượng khí",.01,.1,.04,.005,"mol"],volume:["Thể tích",.5,4,2,.1,"L"],current:["Dòng điện",-5,5,2,.1,"A"],field:["Cảm ứng từ",.01,.5,.1,.01,"T"],angle:["Góc θ",0,180,90,1,"°"],turns:["Số vòng dây",10,200,50,10,"vòng"],frequency:["Tần số",.1,2,.5,.1,"Hz"],peak:["Biên độ điện áp",10,400,311,1,"V"],resistance:["Điện trở tải",10,200,100,5,"Ω"],ratio:["Tỉ số N₂/N₁",.1,5,2,.1,""],distance:["Khoảng cách mục tiêu",100,2000,500,50,"m"],amplitude:["Biên độ",.1,.8,.5,.05,"m"],protons:["Proton Z",1,12,6,1,""],neutrons:["Neutron N",0,14,6,1,""],halfLife:["Chu kỳ bán rã minh họa",1,20,5,1,"s"],force:["Lực tổng hợp",0,10,2,.2,"N"],
};
const CONTROLS={
  "vat-li-nhiet":[["temperature"],["temperature"],["celsius"],["work"],["work","power"],["power","mass","duration"],["elapsed","power","mass"],["power"],["hot","cold"],["power","duration"],["power","mass","duration"]],
  "khi-li-tuong":[["temperature"],["moles"],["volume"],["moles"],["volume"],["temperature"],["temperature"],["temperature","volume","moles"],["temperature","volume"],["temperature"],["moles","volume"],["temperature","volume","moles"]],
  "tu-truong":[["field"],["current"],["current"],["current","field"],["angle","current"],["field","current"],["current","angle"],["current"],["current"],["field"],["field"]],
  "cam-ung-dien-tu":[["angle","field"],["frequency"],["frequency"],["frequency"],["frequency","turns"],["frequency","field"],["frequency","turns"],["frequency"],["frequency"],["frequency"],["field"],["frequency"]],
  "xoay-chieu":[["peak","frequency"],["frequency"],["frequency","peak"],["peak","resistance"],["resistance","peak"],["ratio"],["ratio","resistance"],["ratio"],["resistance","ratio"],["ratio","peak"],["frequency","peak"]],
  "song-dien-tu":[["frequency"],["amplitude"],["amplitude","frequency"],["frequency"],["amplitude"],["frequency"],["distance"],["frequency"],["frequency"],["frequency"],["frequency"],["frequency"]],
  "hat-nhan":[["protons"],["protons","neutrons"],["protons"],["neutrons"],["protons","neutrons"],["halfLife"],["elapsed"],["protons"],["elapsed"],["halfLife"],["elapsed","halfLife"],["elapsed","halfLife"],["elapsed"],["protons","neutrons"]],
  "on-tap-10-11":[["force","mass"],["force"],["force"],["mass","amplitude"],["mass"],["frequency","amplitude"],["frequency","amplitude"],["frequency","amplitude"],["frequency"],["frequency"],["frequency","amplitude"],["mass","amplitude"]],
};
export function configurePageControls(k,chapter,page){
  for(const [key,spec]of Object.entries(PARAMS))k.values[key]=spec[3];
  if(chapter==="on-tap-10-11")k.values.mass=1;
  if(chapter==="song-dien-tu")k.values.frequency=3;
  if(chapter==="xoay-chieu")k.values.frequency=50;
  for(const key of CONTROLS[chapter][page-1]){
    const spec=[...PARAMS[key]];
    if(key==="frequency"&&chapter==="xoay-chieu")spec.splice(1,4,10,100,50,1);
    if(key==="frequency"&&chapter==="song-dien-tu")spec.splice(0,6,"Tần số",1,10,3,.1,"×10⁸ Hz");
    if(key==="mass"&&chapter==="on-tap-10-11")spec.splice(1,4,.2,3,1,.1);
    if(key==="elapsed"&&chapter==="hat-nhan")spec[2]=60;
    k.range(key,...spec);
  }
}
function stand(k, x, h = 2.4, z = 0) { k.box(.55,.12,.65,C.metal,[x,.18,z]); k.rod([x,.24,z],[x,h,z],.035,C.metal); }
function gauge(k, pos, title, sample = t => Math.sin(t)) {
  const g=k.group("round-dial",pos); const face=k.cylinder(.43,.12,C.paper,[0,0,0],g); face.rotation.x=Math.PI/2;
  k.ring(.43,C.ink,[0,0,.065],g); const needle=k.group("dial-pointer",[0,0,.08],g);
  k.rod([0,0,0],[0,.32,0],.015,C.red,needle); k.text(title,[0,.64,0],.13,g);
  k.frames.push((dt,t)=>needle.rotation.z=-clamp(sample(t),-1,1)*1.1);return g;
}
function graph(k, pos, title, sample, color=C.blue, width=1.8, height=1.2) {
  const g=k.group("plot",pos); k.box(width+.18,height+.18,.055,C.paper,[width/2,height/2,-.07],g);
  k.line([[0,height,0],[0,0,0],[width,0,0]],C.ink,g);k.text(title,[width/2,height+.27,0],.13,g);
  const points=Array.from({length:65},(_,i)=>new THREE.Vector3(i/64*width,0,.01));
  const curve=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color}));g.add(curve);
  k.frames.push((dt,t)=>{const p=curve.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height*clamp(sample(i/64,t),0,1));p.needsUpdate=true;curve.geometry.computeBoundingSphere();});return g;
}
function particles(k,g,count=20,r=.6,h=1.5,speed=()=>1) {
  const dots=Array.from({length:count},(_,i)=>k.ball(.045,i%2?C.red:C.blue,[0,.3,0],g));
  k.frames.push((dt,t)=>dots.forEach((p,i)=>p.position.set(r*Math.sin(i*2.4+t*speed()),.15+h*(.5+.45*Math.sin(i*3.1+t*speed()*1.3)),r*Math.cos(i*1.7+t*speed()*.8))));return dots;
}
function piston(k, pos, height=()=>1.5, radius=.48) {
  const g=k.group("piston-assembly",pos);k.mesh(new THREE.CylinderGeometry(radius,radius,2.1,24,1,true),0xa9ced7,[0,1.05,0],g,.18);
  k.cylinder(radius,.08,C.metal,[0,.04,0],g);const p=k.cylinder(radius*.98,.12,C.metal,[0,1.5,0],g),shaft=k.rod([0,1.5,0],[0,2.5,0],.04,C.ink,g);
  k.frames.push(()=>{p.position.y=height();shaft.position.y=height()+.5;});return g;
}
function magnet(k,pos=[0,1,0],parent=k.root) {const g=k.group("north-south-magnet",pos,parent);k.box(.65,.32,.42,C.red,[-.325,0,0],g);k.box(.65,.32,.42,C.blue,[.325,0,0],g);k.text("N",[-.32,.27,0],.13,g);k.text("S",[.32,.27,0],.13,g);return g;}
function rotor(k,pos=[0,1.3,0],radius=.6,blades=6) {const g=k.group("rotor",pos);k.cylinder(.12,.2,C.metal,[0,0,0],g).rotation.x=Math.PI/2;for(let i=0;i<blades;i++){const blade=k.box(radius,.14,.17,C.gold,[Math.cos(i*TAU/blades)*radius/2,Math.sin(i*TAU/blades)*radius/2,0],g);blade.rotation.z=i*TAU/blades;}return g;}
function wireLoop(k,pos=[0,1.5,0],radius=.7) {const g=k.group("wire-frame",pos);k.curve([[-radius,-radius,0],[radius,-radius,0],[radius,radius,0],[-radius,radius,0],[-radius,-radius,0]],C.gold,.03,g);return g;}
function field(k, pos=[0,.4,0], n=5) {for(let i=0;i<n;i++)k.arrow([pos[0]+(i-(n-1)/2)*.35,pos[1],pos[2]],[pos[0]+(i-(n-1)/2)*.35,pos[1]+1.4,pos[2]],C.green);}
function movingDot(k, points, color=C.gold, rate=.25) {const dot=k.ball(.075,color,points[0]);const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));k.frames.push((dt,t)=>dot.position.copy(path.getPoint((t*rate)%1)));return dot;}
function bulb(k,pos,title="Đèn") {const g=k.group("lamp",pos);k.cylinder(.18,.18,C.metal,[0,.09,0],g);const globe=k.ball(.28,C.gold,[0,.42,0],g);k.text(title,[0,.9,0],.13,g);return globe;}
function turbine(k,pos) {const r=rotor(k,pos,.65,8);k.frames.push((dt,t)=>r.rotation.z=-t);return r;}
function cluster(k,pos,number=12,radius=.14) {const g=k.group("nucleon-cluster",pos);for(let i=0;i<number;i++){const a=i*2.3999,r=.12*Math.cbrt(i+1);k.ball(radius,i%2?C.red:C.blue,[r*Math.cos(a),r*Math.sin(a),.16*Math.sin(i*1.7)],g);}return g;}

export function buildPhysicsApparatus(k,chapter,page) {
  const kind=PHYSICS_PAGE_MODELS[chapter]?.[page-1];if(!kind)throw new Error(`Missing apparatus ${chapter}/${page}`);
  k.root.userData.apparatusKind=kind;k.root.name=`apparatus-${kind}`;
  const v=k.values;
  if(chapter==="vat-li-nhiet") thermal(k,page,v);
  else if(chapter==="khi-li-tuong") gas(k,page,v);
  else if(chapter==="tu-truong") magnetic(k,page,v);
  else if(chapter==="cam-ung-dien-tu") induction(k,page,v);
  else if(chapter==="xoay-chieu") ac(k,page,v);
  else if(chapter==="song-dien-tu") waves(k,page,v);
  else if(chapter==="hat-nhan") nuclear(k,page,v);
  else mechanics(k,page,v);
  // Every page has a discoverable part and a specific mechanism to inspect.
  k.ctx.pick(k.root,()=>k.ctx.info(k.title,k.readout()));k.root.userData.hoverLabel=k.title;
}

function thermal(k,p,v) {
  if(p===1){for(let j=0;j<3;j++){const g=k.group("phase-chamber",[(j-1)*1.5,.18,0]);k.box(1.3,1.4,1.2,C.blue,[0,.7,0],g,.1);k.text(["Rắn","Lỏng","Khí"][j],[0,1.8,0],.17,g);const dots=particles(k,g,27,.5,1.1,()=>Math.sqrt(v.temperature/300));if(j===0)k.frames.push((dt,t)=>dots.forEach((o,i)=>o.position.set((i%3-1)*.3+.015*Math.sin(t*3+i),.3+Math.floor(i/9)*.3,(Math.floor(i/3)%3-1)*.3)));} }
  else if(p===2){const lens=k.cylinder(.75,.25,C.ink,[-.6,.4,0]);const plate=k.cylinder(.65,.06,0xb0d5df,[-.6,.56,0],k.root,.35);stand(k,1.2,2.5);k.rod([1.2,2.4,0],[-.6,2.4,0],.08,C.metal);k.cylinder(.2,.55,C.ink,[-.6,2.16,0]);const g=k.group("magnified-brownian-sample",[-.6,.65,0]);particles(k,g,18,.5,.55,()=>v.temperature/300);const grain=k.ball(.16,C.gold,[-.6,.85,0]);k.frames.push((dt,t)=>grain.position.set(-.6+.3*Math.sin(t*1.7)*Math.cos(t*.9),.85,.3*Math.sin(t*.8)));k.pick(plate,"Chuyển động Brown","Hạt lớn bị các phân tử môi trường va chạm không cân bằng; hình đã phóng đại và làm chậm.");}
  else if(p===3){for(const [i,label] of ["°C","K"].entries()){const x=i? .7:-.7;k.rod([x,.3,0],[x,2.8,0],.12,0xbdcdd0);k.ball(.2,C.red,[x,.4,0]);const col=k.cylinder(.055,1,C.red,[x,1,0]);for(let j=0;j<9;j++)k.line([[x-.15,.55+j*.24,.13],[x+.15,.55+j*.24,.13]],C.ink);k.text(label,[x,3.05,0],.2);k.frames.push(()=>{col.scale.y=.3+(v.celsius+50)/200*1.9;col.position.y=.45+col.scale.y/2;});}}
  else if(p===4){const cup=k.vessel([0,.18,0],.72,1.5);const paddle=rotor(k,[0,1.05,0],.45,4);stand(k,-1.5,2.8);k.rod([-1.5,2.7,0],[0,2.7,0],.035,C.ink);k.rod([0,1,0],[0,2.7,0],.035,C.ink);const weight=k.box(.45,.5,.45,C.metal,[-1.5,1.6,0]);k.frames.push((dt,t)=>{paddle.rotation.y=t;weight.position.y=1.7-(t*.2%1);});k.text("Công cơ học → nội năng",[0,3,0],.17);}
  else if(p===5){const g=piston(k,[0,.18,0],()=>1.25+.25*Math.sin(k.time));particles(k,g,20,.35,.8);k.arrow([-1.6,.8,0],[-.6,.8,0],C.red);k.arrow([0,3.1,0],[0,2.55,0],C.gold);k.text("Q",[-1.7,1.2,0]);k.text("A",[.4,2.8,0]);}
  else if(p===6){k.cylinder(.8,1.45,C.metal,[-.6,.92,0],k.root,.55);k.vessel([-.6,.2,0],.65,1.25);k.coil([-.6,.65,0],.25,.75,7);stand(k,.9,2.4);k.rod([.9,2.3,0],[-.25,2.3,0],.03,C.ink);k.rod([-.25,.5,0],[-.25,2.3,0],.035,C.red);gauge(k,[1.5,.8,.1],"ΔT",()=>Math.min(1,k.time*.02));}
  else if(p===7){const cup=k.vessel([-1,.2,0],.58,1.45);k.box(1.35,.2,1.3,C.ink,[-1,.21,0]);const ice=k.box(.5,.5,.5,0xb2deeb,[0,.32,0],cup.group,.8);k.frames.push((dt,t)=>{const state=heatingState(v.elapsed+t,v.mass,v.power);ice.scale.setScalar(Math.max(.01,Math.cbrt(state.ice/v.mass)));ice.visible=state.ice>0;const level=Math.max(.01,state.water/v.mass);cup.liquid.scale.y=level;cup.liquid.position.y=.035+cup.h*.275*level;});graph(k,[.1,.35,0],"T–t · bậc chuyển thể 0 °C, 100 °C",x=>x<.13?.05+x*.4:x<.4?.1:x<.68?.1+(x-.4)*2.8:.88);}
  else if(p===8){k.box(1.8,.18,1.5,C.metal,[0,.25,0]);k.vessel([0,.38,0],.6,1.15);gauge(k,[-1.5,.9,0],"Khối lượng",()=>1-(k.time*.01%1));for(let i=0;i<9;i++){const b=k.ball(.05,C.paper,[0,1.7,0]);k.frames.push((dt,t)=>b.position.set(.3*Math.sin(i+t),1.6+(t*.3+i*.1)%1,.3*Math.cos(i)));}k.text("Bay hơi → giảm khối lượng",[0,2.9,0],.17);}
  else if(p===9){const hot=k.vessel([-1.25,.2,0],.4,1.2,C.red),cold=k.vessel([1.25,.2,0],.4,1.2,C.blue),mix=k.vessel([0,.2,.75],.6,1.2,C.green);k.curve([[-1.25,1.5,0],[-.5,1.6,.5],[0,1.1,.75]],C.red);k.curve([[1.25,1.5,0],[.5,1.6,.5],[0,1.1,.75]],C.blue);k.text("Trộn hai lượng nước bằng nhau",[0,2.5,0],.17);}
  else if(p===10){const pot=k.vessel([-.5,.3,0],.65,1.5);const handle=k.ring(.55,C.ink,[.5,1.1,0]);handle.scale.x=.7;k.cylinder(.7,.2,C.ink,[-.5,.3,0]);k.coil([-.5,.65,0],.25,.7,6);k.box(.85,.65,.35,C.ink,[1.35,.55,0]);k.curve([[.2,.3,0],[.9,.3,.3],[1.35,.5,0]],C.ink);k.text("Wh / nhiệt có ích",[1.35,1.2,0],.15);}
  else {for(let i=0;i<3;i++){const x=(i-1)*1.35,col=k.box(.65,1,.6,[C.red,C.gold,C.blue][i],[x,.7,0]);k.text(["Q = Pt","Q có ích","Q thất thoát"][i],[x,2.5,0],.14);k.frames.push(()=>{const h=Math.min(1.8,v.power*v.duration/150000)*[1,.8,.2][i];col.scale.y=Math.max(.02,h);col.position.y=.2+col.scale.y/2;});}}
}

function gas(k,p,v) {
  const speed=()=>Math.sqrt(v.temperature/300);
  if(p===1){const g=k.group("sealed-collision-box",[0,.2,0]);k.box(2.4,1.8,1.6,C.blue,[0,.9,0],g,.12);particles(k,g,32,1,1.5,speed);k.arrow([1.25,1,0],[1.9,1,0],C.red);}
  else if(p===2){for(let j=0;j<3;j++){const g=k.group("mole-tray",[(j-1)*1.4,.25,0]);k.box(1.2,.15,1.1,C.metal,[0,0,0],g);for(let i=0;i<(j+1)*6;i++)k.ball(.075,C.blue,[(i%3-1)*.28,.2+Math.floor(i/9)*.28,(Math.floor(i/3)%3-1)*.28],g);k.text(`${j+1} × lượng mẫu`,[0,1.5,0],.13,g);}}
  else if(p===3){const g=piston(k,[0,.2,0],()=>.45+v.volume*.4);particles(k,g,20,.36,.8);g.rotation.z=Math.PI/2;g.position.set(1.3,1.1,0);k.rod([-1.1,1.1,0],[-1.8,1.1,0],.07,C.metal);gauge(k,[1.5,2.1,0],"p",()=>.7/v.volume);}
  else if(p===4){const pump=piston(k,[-1.3,.2,0],()=>1.1+.35*Math.sin(k.time*2),.25);k.rod([-1.8,2.65,0],[-.8,2.65,0],.05,C.ink);k.curve([[-1.3,.3,0],[-.5,.25,.4],[.6,.5,0]],C.ink,.04);k.cylinder(.65,1.7,C.blue,[.7,1.05,0],k.root,.3);gauge(k,[.7,2.35,0],"Bình nhận khí",()=>k.time*.03%1);}
  else if(p===5){k.curve([[-1,2.6,0],[-1,.4,0],[0,.25,0],[1,.4,0],[1,2.7,0]],0xa8d8df,.13);k.curve([[-1,1.2,0],[-1,.4,0],[0,.25,0],[1,.4,0],[1,1.8,0]],C.metal,.095);k.text("Khí bị nhốt",[-1,2.95,0],.15);k.text("Δh",[.25,1.6,0]);k.line([[-.3,1.2,0],[.3,1.2,0],[.3,1.8,0],[-.3,1.8,0]],C.red);}
  else if(p===6){k.box(2.7,1,2,C.blue,[0,.7,0],k.root,.18);const g=piston(k,[0,.2,0],()=>.6+v.temperature/400);k.box(.7,.15,.7,C.metal,[0,2.8,0]);k.text("Tải không đổi · bể ổn nhiệt",[0,3.1,0],.15);}
  else if(p===7){const ball=k.ball(.8,0xa7ced8,[-.6,1.1,0]);ball.material.transparent=true;ball.material.opacity=.25;stand(k,-.6,.45);k.curve([[-.1,1.1,0],[.7,1.1,0],[1.2,1.7,0]],C.metal,.06);gauge(k,[1.2,1.95,0],"p / T",()=>v.temperature/600);k.box(1.8,.2,1.4,C.red,[-.6,.26,0]);}
  else if(p===8){const points=[];for(let i=0;i<12;i++)for(let j=0;j<9;j++){const x=-1.5+i*.27,z=-.7+j*.2;points.push([x,.5+(j+2)/(i+4),z]);if(i<11)k.line([[x,.5+(j+2)/(i+4),z],[x+.27,.5+(j+2)/(i+5),z]],C.blue);}k.arrow([-1.7,.3,-.9],[1.8,.3,-.9],C.ink);k.arrow([-1.7,.3,-.9],[-1.7,2.8,-.9],C.red);k.text("p = nRT/V · mặt trạng thái",[0,3,0],.17);}
  else if(p===9){graph(k,[-2,.45,0],"Đẳng nhiệt p–V",x=>.85/(1+4*x),C.blue,1.15,1.4);graph(k,[-.6,.45,0],"Đẳng áp V–T",x=>.1+.8*x,C.red,1.15,1.4);graph(k,[.8,.45,0],"Đẳng tích p–T",x=>.1+.8*x,C.green,1.15,1.4);}
  else if(p===10){for(let i=0;i<17;i++){const x=i/16*3.5-1.75,h=Math.max(.04,Math.exp(-(((i/16-.42)/.23)**2))*1.6);k.box(.16,h,.35,C.blue,[x,.2+h/2,0]);}const dot=k.ball(.09,C.red,[-1.5,2.3,0]);k.frames.push((dt,t)=>dot.position.x=-1.7+(t*speed()%1)*3.4);k.text("Phân bố tốc độ · sơ đồ định tính",[0,2.9,0],.17);}
  else if(p===11){const g1=k.group("component-gas-a",[-1.35,.2,0]),g2=k.group("component-gas-b",[1.35,.2,0]);for(const g of [g1,g2])k.box(1.1,1.5,1.1,C.blue,[0,.75,0],g,.12);particles(k,g1,12,.4,1.1,speed);particles(k,g2,18,.4,1.1,speed);k.rod([-.8,.8,0],[.8,.8,0],.1,C.metal);k.arrow([-.4,1.6,0],[.4,1.6,0],C.gold);gauge(k,[0,2.25,0],"p₁ + p₂",()=>v.moles*8);}
  else {const g=piston(k,[-1.2,.2,0],()=>.5+v.volume*.3,.35);graph(k,[.2,.45,0],"Kiểm chứng pV / T",x=>.4,C.green);k.text("Thay V, T hoặc n",[0,2.9,0],.17);}
}

function magnetic(k,p,v){
  if(p===1){magnet(k);for(let i=0;i<7;i++){const z=.2+i*.15;k.curve([[-.6,1,0],[-1.3,1,z],[0,1,z+.3],[1.3,1,z],[.6,1,0]],C.green,.014);} }
  else if(p===2){k.rod([0,.2,0],[0,2.7,0],.05,C.gold);for(let i=0;i<4;i++){const a=i*Math.PI/2,g=gauge(k,[Math.cos(a),.65,Math.sin(a)],"La bàn",()=>v.current/5);g.rotation.x=-Math.PI/2;} }
  else if(p===3){k.coil([0,1.2,0],.65,2.8,13);k.rod([-1.7,1.2,0],[1.7,1.2,0],.14,C.metal);for(let i=0;i<4;i++)k.arrow([-1.2,.9+i*.2,0],[1.2,.9+i*.2,0],C.green);stand(k,-1.25,.6);stand(k,1.25,.6);}
  else if(p===4){k.arrow([0,.6,0],[0,2.4,0],C.green);k.arrow([0,.6,0],[1.5,.6,0],C.red);k.arrow([0,.6,0],[0,.6,1.4],C.gold);k.rod([0,.6,-.8],[0,.6,.8],.05,C.metal);k.text("B",[0,2.7,0]);k.text("F",[1.8,.6,0]);k.text("I",[0,.7,1.7]);}
  else if(p===5){const ring=k.ring(1.05,C.metal,[0,1.35,0]);const bar=k.group("angle-wire",[0,1.35,0]);k.rod([-1,0,0],[1,0,0],.06,C.gold,bar);field(k,[0,.45,-.6]);k.frames.push(()=>bar.rotation.z=v.angle*Math.PI/180);k.text("Góc θ điều chỉnh được",[0,2.85,0],.17);}
  else if(p===6){stand(k,0,2.7);const beam=k.rod([-1.5,2.5,0],[1.5,2.5,0],.04,C.metal);for(const x of [-1.3,1.3]){k.rod([x,2.5,0],[x,1.15,0],.02,C.ink);k.cylinder(.45,.08,C.metal,[x,1.1,0]);}magnet(k,[-1.3,.75,0]);k.box(.4,.35,.4,C.gold,[1.3,1.3,0]);k.frames.push(()=>beam.rotation.z=v.current*.02);}
  else if(p===7){magnet(k,[-1.4,1.3,0]);magnet(k,[1.4,1.3,0]);const arm=wireLoop(k);k.rod([0,.35,0],[0,2.5,0],.035,C.metal);for(const x of [-.14,.14]){const ring=k.ring(.16,C.gold,[x,.6,0]);ring.rotation.y=Math.PI/2;}k.box(.3,.2,.3,C.ink,[0,.4,0]);k.frames.push((dt,t)=>arm.rotation.y=t*v.current*.4);}
  else if(p===8){const g=k.group("speaker-cutaway",[0,1.2,0]);const cone=k.mesh(new THREE.ConeGeometry(.95,.65,32,1,true),C.ink,[.2,0,0],g);cone.rotation.z=-Math.PI/2;k.coil([-.4,1.2,0],.25,.7,8);magnet(k,[-1.2,1.2,0]);k.frames.push((dt,t)=>cone.position.x=.2+.08*Math.sin(t*12));}
  else if(p===9){for(const x of [-.8,.8]){k.rod([x,.2,0],[x,2.8,0],.05,C.gold);k.arrow([x,1,0],[x,2,0],C.red);}k.arrow([-.6,1.4,.2],[-.1,1.4,.2],C.green);k.arrow([.6,1.4,.2],[.1,1.4,.2],C.green);}
  else if(p===10){const orbit=k.ring(.9,C.gold,[0,1.3,0]);orbit.rotation.x=Math.PI/2;field(k,[0,.4,-.8],4);const charge=k.ball(.11,C.red,[.9,1.3,0]);k.frames.push((dt,t)=>charge.position.set(.9*Math.cos(t*2),1.3,.9*Math.sin(t*2)));}
  else {magnet(k,[0,.8,0]);for(let i=0;i<12;i++){const a=i*TAU/12,x=1.45*Math.cos(a),z=Math.sin(a);const needle=k.arrow([x,.7,z],[x+.22*Math.cos(2*a),.7,z+.22*Math.sin(2*a)],C.green);k.pick(needle,"Từ phổ","Kim thử định hướng theo từ trường tại từng điểm; không phải quỹ đạo của hạt.");}k.text("Bản đồ kim thử quanh nam châm",[0,2.25,0],.17);}
}

function induction(k,p,v){
  const phase=()=>TAU*v.frequency*k.time;
  if(p===1){const loop=wireLoop(k);field(k);stand(k,0,.7);k.frames.push(()=>loop.rotation.y=v.angle*Math.PI/180);k.arrow([0,1.5,0],[0,1.5,1],C.red,loop);}
  else if(p===2){const m=magnet(k,[-1.2,1.3,0]);k.coil([.5,1.3,0],.5,.9,9);gauge(k,[1.65,.9,0],"I cảm ứng",()=>Math.sin(phase()));k.frames.push((dt,t)=>m.position.x=-1.1+.4*Math.sin(t));}
  else if(p===3){k.coil([-.7,1.3,0],.55,.8,7);k.coil([.7,1.3,0],.55,.8,10);k.box(.5,.35,.45,C.ink,[-1.3,.4,0]);const lever=k.rod([-1.3,.6,0],[-.8,.85,0],.035,C.gold);gauge(k,[1.65,.6,0],"Xung khi đóng/ngắt",()=>Math.sin(phase())>0?.7:-.7);k.frames.push((dt,t)=>lever.rotation.z=Math.sin(t)>0?.3:0);}
  else if(p===4){k.cylinder(.5,1.8,C.metal,[0,1.1,0],k.root,.35);const m=magnet(k,[0,2.4,0]);m.rotation.z=Math.PI/2;for(let i=0;i<3;i++){const r=k.ring(.52,C.gold,[0,.7+i*.5,0]);r.rotation.x=Math.PI/2;}k.frames.push((dt,t)=>m.position.y=2.6-(t*.18%1)*1.8);k.arrow([1,.8,0],[1,1.8,0],C.green);}
  else if(p===5){const rail=k.rod([-1.8,.6,0],[1.8,.6,0],.04,C.metal);const m=magnet(k,[-1,1.1,0]);k.coil([.9,1.1,0],.45,.65,12);k.frames.push(()=>m.position.x=-.8+.55*Math.sin(phase()));graph(k,[-1.8,1.9,-.4],"e tăng theo |dΦ/dt|",x=>.5+.4*Math.sin(TAU*x)*v.frequency/2,C.red,2.2,.7);}
  else if(p===6){const loop=wireLoop(k);k.rod([-1.4,1.5,0],[1.4,1.5,0],.04,C.metal);stand(k,-1.4,1.5);stand(k,1.4,1.5);magnet(k,[-1.7,1.5,0]);k.frames.push(()=>loop.rotation.x=phase());}
  else if(p===7){graph(k,[-1.9,.5,0],"Φ–t",(x,t)=>.5+.4*Math.cos(TAU*x-phase()),C.blue,1.65,1.45);graph(k,[.2,.5,0],"e–t",(x,t)=>.5+.4*Math.sin(TAU*x-phase()),C.red,1.65,1.45);}
  else if(p===8){stand(k,0,2);const disc=k.cylinder(.9,.12,C.metal,[0,1.3,0]);disc.rotation.x=Math.PI/2;magnet(k,[1.1,1.3,.2]);for(let i=0;i<6;i++)k.box(.05,.65,.13,C.ink,[Math.cos(i)*.5,1.3+Math.sin(i)*.5,.1]).rotation.z=-i;k.frames.push((dt,t)=>disc.rotation.z=-t);}
  else if(p===9){const hob=k.cylinder(.75,.16,C.ink,[-1.15,.26,0]);k.coil([-1.15,.45,0],.48,.15,7).rotation.z=Math.PI/2;k.vessel([-1.15,.6,0],.5,.7);k.cylinder(.65,.16,C.ink,[1.1,.25,0]);k.box(.65,.12,1.15,C.blue,[1.1,.52,0]);k.text("Bếp từ",[-1.15,1.9,0],.17);k.text("Sạc không dây",[1.1,1.9,0],.17);}
  else if(p===10){const wheel=k.ring(1,C.ink,[-.6,1.2,0]);const r=rotor(k,[-.6,1.2,0],.9,10);k.coil([.55,1.9,0],.22,.4,6);bulb(k,[1.45,.2,0]);k.frames.push((dt,t)=>r.rotation.z=t*2);k.curve([[.6,1.8,0],[1.45,1.6,0],[1.45,.6,0]],C.ink);}
  else if(p===11){for(const z of [-.65,.65])k.rod([-1.7,.5,z],[1.7,.5,z],.05,C.metal);const bar=k.rod([0,.5,-.65],[0,.5,.65],.06,C.gold);field(k,[0,.65,0],3);k.frames.push(()=>bar.position.x=Math.sin(phase()));}
  else {const body=k.cylinder(.4,2.1,C.blue,[0,1.3,0],k.root,.15);k.coil([0,1.1,0],.42,.7,10).rotation.z=Math.PI/2;const m=magnet(k,[0,1.5,0]);m.rotation.z=Math.PI/2;bulb(k,[0,2.35,0],"Đèn pin lắc");k.frames.push((dt,t)=>m.position.y=1.2+.45*Math.sin(t*3));}
}

function ac(k,p,v){
  if(p===1){k.cylinder(.4,.12,C.blue,[-1.3,1,0]).rotation.x=Math.PI/2;k.text("~",[-1.3,1,.12],.4);k.curve([[-1.3,.6,0],[-1.3,.3,0],[1.2,.3,0],[1.2,1.8,0],[-1.3,1.8,0],[-1.3,1.4,0]],C.ink);const lamp=bulb(k,[1.2,.8,0]);k.frames.push((dt,t)=>lamp.scale.setScalar(.85+.15*Math.sin(t*3)**2));movingDot(k,[[-1.3,.3,0],[1.2,.3,0],[1.2,1.8,0],[-1.3,1.8,0]],C.gold);}
  else if(p===2){const loop=wireLoop(k);magnet(k,[-1.5,1.5,0]);magnet(k,[1.5,1.5,0]);for(const z of [-.15,.15]){const r=k.ring(.24,C.gold,[0,.55,z]);r.rotation.x=Math.PI/2;}k.frames.push((dt,t)=>loop.rotation.y=t*2);}
  else if(p===3){turbine(k,[-1.2,1.1,0]);k.rod([-1.2,1.1,0],[1,1.1,0],.08,C.metal);k.cylinder(.6,1,C.blue,[1,1.1,0]).rotation.z=Math.PI/2;k.coil([1,1.1,0],.65,.8,8);k.text("Tua-bin → máy phát",[0,2.4,0],.18);}
  else if(p===4){for(const [i,label]of["AC","DC"].entries()){const x=i?1.1:-1.1;k.coil([x,.8,0],.2,.9,6);k.vessel([x,.2,0],.55,1.2);k.text(label,[x,2,0],.18);gauge(k,[x,2.55,0],"Tác dụng nhiệt",()=>Math.min(.9,k.time*.02));}}
  else if(p===5){k.vessel([-.8,.2,0],.7,1.55);k.coil([-.8,.7,0],.25,.85,9);k.box(1,.7,.5,C.ink,[1,.55,0]);k.text("Joule / Wh",[1,1.25,0],.15);movingDot(k,[[-.8,.5,0],[-.8,1.3,0],[.1,1.3,0],[1,.8,0]],C.red);}
  else if(p===6){for(const x of [-.9,.9])k.box(.28,1.7,.45,C.metal,[x,1.15,0]);for(const y of [.3,2])k.box(2.1,.28,.45,C.metal,[0,y,0]);k.coil([-.9,1.15,0],.42,.9,6).rotation.z=Math.PI/2;k.coil([.9,1.15,0],.42,.9,11).rotation.z=Math.PI/2;}
  else if(p===7){k.box(1.5,1.3,.4,C.metal,[0,1,0]);k.coil([-.55,1,0],.38,.6,8);k.coil([.55,1,0],.38,.6,12);k.arrow([0,1.7,0],[0,2.6,0],C.red);k.text("Tổn hao lõi + dây",[0,2.95,0],.17);k.arrow([-1.8,1,0],[-1,1,0],C.blue);k.arrow([1,1,0],[1.8,1,0],C.green);}
  else if(p===8){for(const x of [-1.6,0,1.6]){stand(k,x,2.1);for(const y of [1.4,1.9])k.rod([x-.35,y,0],[x+.35,y,0],.04,C.metal);}for(const z of [-.18,.18])k.curve([[-1.6,1.9,z],[0,1.65,z],[1.6,1.9,z]],C.gold);}
  else if(p===9){for(let j=0;j<2;j++){const y=.8+j*.9;k.rod([-1.7,y,0],[1.5,y,0],j?.08:.025,C.gold);k.text(j?"Tiết diện lớn":"Tiết diện nhỏ",[0,y+.3,0],.15);gauge(k,[1.65,y,0],"ΔU",()=>j?.2:.8);} }
  else if(p===10){const nodes=[[-1.7,1.4,0],[0,2.2,0],[1.7,1.4,0],[.9,.5,.5],[-.9,.5,.5]];nodes.forEach((pos,i)=>{k.box(.35,.5,.4,i?C.blue:C.red,pos);k.text(i?`Trạm ${i}`:"Nguồn",[pos[0],pos[1]+.5,pos[2]],.13);});[[0,1],[1,2],[2,3],[3,4],[4,0],[1,4]].forEach(([a,b])=>k.rod(nodes[a],nodes[b],.025,C.gold));}
  else {k.box(3.6,2,.35,C.ink,[0,1.3,-.1]);graph(k,[-1.5,.6,.12],"u(t), i(t) · tải thuần trở",(x,t)=>.5+.35*Math.sin(x*TAU*2-t*2),C.green,3,1.4);k.cylinder(.12,.12,C.metal,[1.3,.4,.2]).rotation.x=Math.PI/2;}
}

function waves(k,p,v){
  if(p===1){k.coil([0,1.2,0],.45,1,7).rotation.z=Math.PI/2;for(let j=0;j<3;j++){const r=k.ring(.7+j*.3,C.red,[0,.6+j*.4,0]);r.rotation.x=Math.PI/2;}movingDot(k,[[1,1,0],[0,1,1],[-1,1,0],[0,1,-1],[1,1,0]],C.red);}
  else if(p===2){for(const x of [-.45,.45])k.box(.06,1.6,1.4,C.metal,[x,1.2,0]);for(let j=0;j<4;j++)k.arrow([-.4,.7+j*.3,0],[.4,.7+j*.3,0],C.red);const r=k.ring(1.2,C.blue,[0,1.2,0]);r.rotation.x=Math.PI/2;k.text("E biến thiên · B bao quanh",[0,2.8,0],.17);}
  else if(p===3){const arrows=[];for(let i=0;i<21;i++){const x=-2+i*.2;const e=k.arrow([x,1.2,0],[x,1.5,0],C.red),b=k.arrow([x,1.2,0],[x,1.2,.3],C.blue);arrows.push({x,e,b});}k.frames.push((dt,t)=>arrows.forEach(({x,e,b})=>{const h=v.amplitude*Math.sin(x*3-t*2);e.setDirection(new THREE.Vector3(0,Math.sign(h)||1,0));e.setLength(Math.max(.01,Math.abs(h)),.06,.03);b.setDirection(new THREE.Vector3(0,0,Math.sign(h)||1));b.setLength(Math.max(.01,Math.abs(h)*.7),.06,.03);}));}
  else if(p===4){k.box(.12,2.1,1.5,C.metal,[.7,1.3,0]);for(let j=0;j<6;j++)k.rod([-.6,.4+j*.3,-.7],[-.6,.4+j*.3,.7],.025,C.ink);k.arrow([-1.9,1.2,0],[.6,1.2,0],C.red);k.arrow([.6,1.35,0],[-1.5,2.3,0],C.blue);k.text("Phản xạ / phân cực",[0,2.9,0],.18);}
  else if(p===5){const origin=[-.4,1,0];k.arrow(origin,[-.4,2.6,0],C.red);k.arrow(origin,[-.4,1,1.3],C.blue);k.arrow(origin,[1.7,1,0],C.gold);k.text("E",[-.4,2.8,0]);k.text("B",[-.4,1,1.55]);k.text("v ∥ E × B",[1.5,1.5,0],.16);}
  else if(p===6){const points=Array.from({length:101},(_,i)=>[-2+i*.04,1.3+.45*Math.sin(i/100*TAU*2),0]);k.line(points,C.blue);k.rod([-2,.5,0],[2,.5,0],.025,C.ink);for(let i=0;i<17;i++)k.rod([-2+i*.25,.4,0],[-2+i*.25,.6,0],.012,C.metal);k.arrow([-1.75,2.1,0],[.25,2.1,0],C.red);k.text("λ",[-.75,2.4,0],.2);movingDot(k,points,C.gold,.1);}
  else if(p===7){const dish=k.mesh(new THREE.SphereGeometry(.65,24,12,0,TAU,0,Math.PI/2),C.metal,[-1.5,1.4,0]);dish.rotation.z=Math.PI/2;stand(k,-1.5,1);k.box(.5,.8,.6,C.gold,[1.5,.6,0]);movingDot(k,[[-1.2,1.3,0],[1.5,1.3,0],[-1.2,1.3,0]],C.red,.25);}
  else if(p===8){for(let i=0;i<7;i++){const g=k.group("spectrum-band",[0,.4,0]);const angle=(i-3)*.19;g.rotation.y=angle;const color=[C.blue,0x50a6ad,C.red,C.gold,0xa371c0,C.green,C.ink][i];k.rod([0,0,0],[0,1.6,-2],.08,color,g);k.text(["Radio","Vi sóng","IR","Khả kiến","UV","X","γ"][i],[0,1.9,-2],.12,g);}}
  else if(p===9){for(const x of [-1.5,1.5]){stand(k,x,2.5);k.rod([x-.4,2.2,0],[x+.4,2.2,0],.04,C.gold);}for(let i=0;i<4;i++){const r=k.ring(.25+i*.18,C.blue,[-1+i*.45,1.6,0]);r.rotation.y=Math.PI/2;}k.box(.7,.55,.45,C.ink,[1.5,.5,0]);}
  else if(p===10){const prism=k.mesh(new THREE.CylinderGeometry(.5,.5,1,3),0xd5e6e0,[0,1.1,0],k.root,.45);prism.rotation.x=Math.PI/2;k.rod([-2,1.1,0],[-.4,1.1,0],.045,C.paper);for(let i=0;i<7;i++)k.rod([.35,1.1,0],[1.8,.55+i*.2,0],.025,[0xd94c42,0xdf8c3d,C.gold,C.green,C.blue,0x615aac,0x9155ae][i]);}
  else if(p===11){k.cylinder(.38,.8,C.ink,[-1.4,1.3,0]).rotation.z=Math.PI/2;k.box(.12,1.7,1.2,C.metal,[.1,1.2,0],k.root,.15);for(let i=0;i<4;i++)k.box(.18,.1,.7,C.paper,[.1,.7+i*.3,0]);k.box(.15,1.6,1.25,C.blue,[1.4,1.2,0]);movingDot(k,[[-1.1,1.3,0],[1.3,1.3,0]],C.gold);k.text("Nguồn → mẫu → đầu dò",[0,2.6,0],.17);}
  else {const names=["Phát","Mã hóa","Truyền","Giải mã","Nhận"];for(let i=0;i<5;i++){const x=(i-2)*.8;k.box(.55,.45,.6,C.blue,[x,.8,0]);k.text(names[i],[x,1.5,0],.12);if(i<4)k.arrow([x+.28,.8,0],[x+.5,.8,0],C.gold);}movingDot(k,[[-1.6,1.1,0],[1.6,1.1,0]],C.red);}
}

function nuclear(k,p,v){
  if(p===1){const g=cluster(k,[0,1.2,0],8,.07);k.box(.025,1.8,1.5,C.gold,[0,1.2,0],k.root,.2);const arc=k.ring(1.65,C.metal,[0,1.2,0]);arc.rotation.y=Math.PI/2;for(let i=0;i<7;i++){const z=(i-3)*.15;k.line([[-2,1.2,z],[-.1,1.2,z],[1.6,i===3?2.3:1.2,z]],C.red);}}
  else if(p===2){const g=cluster(k,[0,1.3,0],26,.14);k.text("Z proton / N neutron",[0,2.5,0],.17);const shell=k.ball(.85,C.paper,[0,1.3,0]);shell.material.transparent=true;shell.material.opacity=.08;k.frames.push((dt,t)=>{g.rotation.y=t*.15;g.children.forEach((o,i)=>{o.visible=i<v.protons+v.neutrons;o.material.color.setHex(i<v.protons?C.red:C.blue);});});}
  else if(p===3){stand(k,0,2.5);k.rod([-1.5,2.3,0],[1.5,2.3,0],.04,C.metal);for(const x of [-1.2,1.2]){k.rod([x,2.3,0],[x,.9,0],.018,C.ink);k.cylinder(.6,.08,C.metal,[x,.9,0]);}cluster(k,[1.2,1.15,0],6,.12);for(let i=0;i<6;i++)k.ball(.12,i%2?C.red:C.blue,[-1.5+(i%3)*.3,1.1+Math.floor(i/3)*.3,0]);k.arrow([-.4,1.3,0],[.4,1.3,0],C.gold);}
  else if(p===4){graph(k,[-1.8,.4,0],"E liên kết / nucleon (dạng định tính)",x=>.1+.8*(1-Math.exp(-x*9))-.2*x,C.blue,3.6,1.7);for(let i=0;i<4;i++){const g=cluster(k,[-1.5+i*1,2.5,0],3+i*2,.07);g.scale.setScalar(.6);} }
  else if(p===5){cluster(k,[-1.3,1.3,0],8,.12);cluster(k,[1.1,1.3,0],5,.12);cluster(k,[1.7,.6,0],3,.1);k.arrow([-.4,1.3,0],[.5,1.3,0],C.gold);k.box(2.8,.25,.7,C.paper,[0,.3,0]);k.text("ΣA trước = ΣA sau · ΣZ trước = ΣZ sau",[0,2.6,0],.17);}
  else if(p===6){const heavy=cluster(k,[-.9,1.3,0],24,.1);const left=cluster(k,[.7,1.7,0],12,.1),right=cluster(k,[.7,.7,0],12,.1);movingDot(k,[[-2,1.3,0],[-.9,1.3,0]],C.metal);k.arrow([-.3,1.3,0],[.35,1.7,0],C.gold);k.arrow([-.3,1.3,0],[.35,.7,0],C.gold);k.text("Sơ đồ một sự kiện phân hạch",[0,2.7,0],.17);}
  else if(p===7){k.cylinder(.5,1.5,C.metal,[-1.5,1,0]);k.curve([[-1.5,1.5,0],[-.5,1.9,0],[.3,1.5,0]],C.red,.07);turbine(k,[.3,1.2,0]);k.cylinder(.45,.8,C.blue,[1.5,1.2,0]).rotation.z=Math.PI/2;k.rod([.3,1.2,0],[1.5,1.2,0],.06,C.metal);k.text("Nhiệt → tua-bin → điện",[0,2.7,0],.17);}
  else if(p===8){const a=cluster(k,[-1.2,1.2,0],2,.15),b=cluster(k,[0,1.2,0],3,.15);cluster(k,[1.4,1.2,0],4,.15);k.ball(.08,C.metal,[1.4,2.1,0]);k.arrow([.5,1.2,0],[.9,1.2,0],C.gold);k.text("Hạt nhẹ kết hợp · sơ đồ bảo toàn",[0,2.7,0],.17);}
  else if(p===9){k.box(.4,.8,.6,C.ink,[-1.7,1.2,0]);for(const y of [.5,2])k.box(1.8,.08,1,C.metal,[.2,y,0]);k.curve([[-1.4,1.2,0],[0,1.2,0],[1.5,1.8,0]],C.red);k.curve([[-1.4,1.2,0],[0,1.2,0],[1.5,.6,0]],C.blue);k.line([[-1.4,1.2,0],[1.7,1.2,0]],C.gold);k.text("α, β lệch · γ không lệch trong điện trường",[0,2.7,0],.17);}
  else if(p===10){const pos=[[-1.5,2.2,0],[-.4,1.5,0],[.7,1.5,0],[1.5,.6,0]];pos.forEach((x,i)=>{cluster(k,x,6-i,.08);if(i)k.arrow(pos[i-1],x,C.gold);});k.text("Các hạt nhân con của chuỗi phân rã",[0,3,0],.17);}
  else if(p===11){const dots=[];for(let i=0;i<64;i++)dots.push(k.box(.14,.14,.14,C.green,[-1.7+(i%8)*.22,.35+Math.floor(i/8)*.22,0]));k.frames.push(()=>dots.forEach((d,i)=>d.visible=i<64*2**(-(v.elapsed+k.time)/v.halfLife)));graph(k,[.3,.4,0],"N / N₀",x=>2**(-x*4),C.red,1.5,1.7);}
  else if(p===12){k.cylinder(.65,.16,0x956b45,[-.8,.4,0]);for(let i=0;i<5;i++){const r=k.ring(.15+i*.09,C.gold,[-.8,.5,0]);r.rotation.x=Math.PI/2;}k.box(.9,1.3,.6,C.ink,[1.1,.9,0]);gauge(k,[1.1,1.9,0],"Tỉ lệ C-14",()=>2**(-v.elapsed/v.halfLife));k.text("Mẫu hữu cơ",[-.8,1.5,0],.16);}
  else if(p===13){k.box(1.5,.2,1,C.paper,[0,.5,0]);const sample=k.cylinder(.2,.8,C.blue,[0,1,0]);const detector=k.ring(.85,C.metal,[0,1.1,0]);detector.rotation.y=Math.PI/2;k.box(.8,1.1,.35,C.ink,[1.5,1,0]);for(let i=0;i<5;i++)k.line([[0,1,0],[Math.cos(i)*.8,1+Math.sin(i)*.8,0]],C.gold);k.text("Đánh dấu → đầu dò → ảnh",[0,2.5,0],.17);}
  else {for(let z=0;z<6;z++)for(let n=0;n<6;n++)k.box(.35,.12+(z+n)*.025,.35,(z+n)%2?C.blue:C.green,[-1.1+z*.4,.3+(z+n)*.0125,-1+n*.4]);k.arrow([-1.6,.35,1.5],[1.5,.35,1.5],C.ink);k.text("Bản đồ Z–N · đồng vị và đồng neutron",[0,2,0],.17);}
}

function mechanics(k,p,v){
  const w=()=>TAU*v.frequency;
  function cart(x,c=C.blue){const g=k.group("cart",[x,.6,0]);k.box(.65,.35,.5,c,[0,0,0],g);for(const x of [-.22,.22]){const wheel=k.cylinder(.12,.08,C.ink,[x,-.18,.25],g);wheel.rotation.x=Math.PI/2;}return g;}
  if(p===1){k.rod([-2,.3,0],[2,.3,0],.04,C.metal);const g=cart(-1);k.arrow([-.5,1.3,0],[1,1.3,0],C.red);k.frames.push((dt,t)=>g.position.x=-1.5+Math.min(3,.5*v.force/v.mass*(t%2)**2));}
  else if(p===2){const a=cart(-.9),b=cart(.9,C.red);k.coil([0,.6,0],.12,1.1,8);k.arrow([-.8,1.4,0],[-1.8,1.4,0],C.blue);k.arrow([.8,1.4,0],[1.8,1.4,0],C.red);}
  else if(p===3){stand(k,0,2.8);const pulley=k.cylinder(.35,.15,C.gold,[0,2.5,0]);pulley.rotation.x=Math.PI/2;k.curve([[-.32,.7,0],[-.32,2.5,0],[0,2.83,0],[.32,2.5,0],[.32,.7,0]],C.ink,.02);const load=k.box(.5,.5,.5,C.blue,[-.32,.6,0]);k.frames.push((dt,t)=>load.position.y=.65+(t*.2%1));}
  else if(p===4){const points=Array.from({length:41},(_,i)=>{const x=-1.8+i*.09;return[x,.4+.55*x*x,0];});k.curve(points,C.metal,.05);movingDot(k,points,C.red,.2);k.text("Wđ ↔ Wt",[0,2.8,0],.2);}
  else if(p===5){k.box(.8,2,1,C.blue,[-1.45,1.2,0]);k.curve([[-1.1,2,0],[-.7,1.4,0],[.4,.8,0]],C.blue,.08);turbine(k,[.8,.8,0]);k.cylinder(.4,.7,C.metal,[1.6,.8,0]).rotation.z=Math.PI/2;}
  else if(p===6){stand(k,0,1.4);const g=k.group("centripetal-arm",[0,1.5,0]);k.rod([0,0,0],[1.2,0,0],.025,C.ink,g);k.ball(.18,C.red,[1.2,0,0],g);k.arrow([1.1,0,.1],[.35,0,.1],C.blue,g);const ring=k.ring(1.2,C.metal,[0,1.5,0]);ring.rotation.x=Math.PI/2;k.frames.push((dt,t)=>g.rotation.y=-w()*t);}
  else if(p===7){k.ring(.8,C.metal,[-1,1.3,0]);const point=k.ball(.1,C.red,[-.2,1.3,0]);k.rod([.7,.3,0],[.7,2.4,0],.025,C.ink);const projection=k.box(.3,.15,.3,C.blue,[.7,1.3,0]);k.frames.push((dt,t)=>{point.position.set(-1+.8*Math.cos(w()*t),1.3+.8*Math.sin(w()*t),0);projection.position.y=point.position.y;});}
  else if(p===8){stand(k,-1.8,1);k.coil([-.6,1,0],.17,1.7,12);const block=k.box(.65,.65,.65,C.blue,[.7,1,0]);const velocity=k.arrow([.7,1.7,0],[1.7,1.7,0],C.red),accel=k.arrow([.7,2,0],[-.3,2,0],C.gold);k.frames.push((dt,t)=>{block.position.x=.7+v.amplitude*Math.cos(w()*t);velocity.position.x=accel.position.x=block.position.x;});}
  else if(p===9){graph(k,[-1.9,.5,0],"x(t) · bút ghi",(x,t)=>.5+.4*Math.sin(x*TAU*2-w()*t),C.blue,3.7,1.65);const pen=k.rod([1.8,2.6,0],[1.8,1.3,0],.04,C.red);k.frames.push((dt,t)=>pen.position.y=.4*Math.sin(w()*t));}
  else if(p===10){k.ring(1,C.metal,[0,1.35,0]);for(let i=0;i<4;i++){const a=i*Math.PI/2;k.rod([0,1.35,0],[Math.cos(a)*1.1,1.35+Math.sin(a)*1.1,0],.015,C.ink);}const arm=k.group("phase-radius",[0,1.35,0]);k.rod([0,0,0],[1,0,0],.025,C.red,arm);k.ball(.1,C.gold,[1,0,0],arm);k.frames.push((dt,t)=>arm.rotation.z=w()*t);}
  else if(p===11){for(let j=0;j<3;j++)graph(k,[-1.85,.35+j*.85,0],["x","v","a"][j],(x,t)=>.5+.35*Math.cos(x*TAU-w()*t+j*Math.PI/2),[C.blue,C.red,C.gold][j],3.6,.5);}
  else {stand(k,-.8,2.8);stand(k,.8,2.8);k.rod([-.8,2.8,0],[.8,2.8,0],.06,C.metal);const swing=k.group("pendulum-arm",[0,2.7,0]);k.rod([0,0,0],[0,-1.8,0],.025,C.ink,swing);k.ball(.23,C.gold,[0,-1.8,0],swing);k.frames.push((dt,t)=>swing.rotation.z=v.amplitude*Math.cos(t*Math.sqrt(9.8/1.8)));k.text("Con lắc · trao đổi cơ năng",[0,.35,1],.17);}
}

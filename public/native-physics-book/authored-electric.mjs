import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export const magneticForce=(B,I,L,angle)=>B*I*L*Math.sin(angle);
export const flux=(B,area,angle,turns=1)=>turns*B*area*Math.cos(angle);
export const acValues=(peak,frequency,time)=>({instant:peak*Math.sin(2*Math.PI*frequency*time),rms:peak/Math.sqrt(2)});

function fieldArrows(k,root,reverse=false){
  const result=[];for(let i=0;i<9;i++){const x=(i%3-1)*.55,z=(Math.floor(i/3)-1)*.55;
    result.push(k.arrow([x,.5,z],[x,reverse?.05:1.3,z],C.green,root));}return result;
}
function magnet(k,pos,parent=k.root){const g=k.group("bar-magnet",pos,parent);k.box(.8,.35,.45,C.red,[-.4,0,0],g);k.box(.8,.35,.45,C.blue,[.4,0,0],g);k.text("N",[-.4,.3,0],.16,g);k.text("S",[.4,.3,0],.16,g);return g;}
function meter(k,pos,title){const g=k.group("moving-coil-meter",pos);k.box(1,.8,.28,C.ink,[0,.4,0],g);
  const needle=k.group("needle",[0,.32,.18],g);k.rod([0,0,0],[0,.4,0],.015,C.red,needle);k.text(title,[0,.98,0],.16,g);return needle;}

export function magneticScene(k,page){
  const {values:v}=k;k.board();
  k.range("current","Dòng điện",-5,5,2,.1,"A");k.range("field","Cảm ứng từ",.01,.5,.1,.01,"T");
  k.range("angle","Góc giữa I và B",0,180,90,1,"°");
  let rotor,needle,particle;
  if(page===1){magnet(k,[0,1,0]);for(let i=0;i<5;i++){
    const z=(i+1)*.2;k.curve([[-.7,1,0],[-1.2,1,z],[0,1,z+.45],[1.2,1,z],[.7,1,0]],C.green,.015);}
    k.text("Ngoài nam châm: N → S",[0,2.1,0],.22);
  } else if(page===2){k.rod([0,.2,0],[0,2.8,0],.055,C.gold);needle=k.group("compass",[.8,.3,0]);k.arrow([-.3,0,0],[.3,0,0],C.red,needle);k.text("Kim la bàn",[.8,.8,0],.17);}
  else if(page===3){k.coil([0,1.4,0],.65,2.8,12);k.text("Ống dây",[0,2.5,0],.2);fieldArrows(k,k.root);}
  else if(page===7){
    magnet(k,[-1.5,1.2,0]);magnet(k,[1.5,1.2,0]);rotor=k.group("motor-armature",[0,1.3,0]);
    k.rod([-1.1,1.3,0],[1.1,1.3,0],.05,C.metal);k.curve([[-.6,-.5,0],[.6,-.5,0],[.6,.5,0],[-.6,.5,0],[-.6,-.5,0]],C.gold,.035,rotor);
    k.pick(rotor,"Khung dây động cơ","Lực từ tạo mômen trên khung. Bộ góp đảo chiều dòng điện để mômen tiếp tục làm quay khung.");
  } else if(page===8){
    magnet(k,[-1.1,1,0]);rotor=k.group("speaker-cone",[.6,1.25,0]);
    k.mesh(new Cone(.9,.5,32,1,true),C.ink,[0,0,0],rotor);k.coil([.6,.8,0],.35,.6,6);k.text("Màng loa",[1.1,2.2,0],.2);
  } else if(page===9){
    for(const x of [-.7,.7])k.rod([x,.2,0],[x,2.5,0],.04,C.gold);
    k.arrow([-.7,1,0],[.7,1,0],C.red);k.text("Hai dây song song",[0,2.9,0],.2);
  } else if(page===10){
    fieldArrows(k,k.root);particle=k.ball(.09,C.gold,[.8,1.3,0]);k.text("q > 0 · v vuông góc B",[0,2.7,0],.18);
  } else {
    const field=k.group("field-region",[0,.2,0]);fieldArrows(k,field);
    rotor=k.group("current-carrying-bar",[0,1.6,0]);k.rod([-1,0,0],[1,0,0],.05,C.gold,rotor);
    needle=meter(k,[-1.7,.2,1],page===6?"Cân lực":"Lực từ");
  }
  k.frames.push((dt,t)=>{
    if(needle)needle.rotation.z=clamp(v.current*.12,-.6,.6);
    if(rotor){if(page===7)rotor.rotation.x=t*v.current*.7;else if(page===8)rotor.position.y=1.25+.08*Math.sin(t*12)*Math.abs(v.current)/5;else rotor.rotation.y=v.angle*Math.PI/180;}
    if(particle)particle.position.set(.8*Math.cos(t*2),1.3,.8*Math.sin(t*2));
  });
  k.readout=()=>{
    const angle=v.angle*Math.PI/180,F=magneticForce(v.field,v.current,.2,angle),Bwire=2e-7*v.current/.05;
    if(page===2)return `Dây thẳng dài: B = μ₀I/(2πr) = ${fmt(Bwire*1e6)} µT tại r = 5 cm. Đảo chiều I làm đảo chiều B.`;
    if(page===3)return `Ống dây dài lý tưởng: B = μ₀nI = ${fmt(4*Math.PI*1e-7*1000*v.current*1000)} mT, n = 1000 vòng/m. Đường sức ngoài ống dây khép kín.`;
    if(page===7)return `Mômen khung N vòng: τ = NBIS sinθ; với N=20, S=0,01 m², τ = ${fmt(20*v.field*v.current*.01*Math.sin(angle),4)} N·m.<br>Tốc độ quay trong hình chỉ minh họa, không giải phương trình động lực học động cơ.`;
    if(page===8)return `Màng loa dao động theo dòng điện biến thiên. F = BIl; với l=0,2 m, biên độ lực = ${fmt(v.field*Math.abs(v.current)*.2,3)} N. Dao động hình được làm chậm.`;
    if(page===9)return `Hai dòng cùng chiều hút nhau; ngược chiều đẩy nhau. |F|/L = μ₀I²/(2πr) = ${(2e-7*v.current*v.current/.1).toExponential(2)} N/m với r=0,1 m.`;
    if(page===10)return `Lực Lorentz: F = |q|vB sinθ; chuyển động vuông góc B là tròn đều khi chỉ có lực từ. Lực từ không sinh công. Quỹ đạo đang vẽ là minh họa.`;
    if(page===1)return `Đường sức từ là các đường khép kín. Màu đỏ/xanh đánh dấu cực N/S, không phải điện tích.`;
    return `Đoạn dây l=0,2 m: F = BIl sinθ = ${fmt(F,4)} N; B=${fmt(v.field)} T; I=${fmt(v.current)} A; θ=${fmt(v.angle,0)}°.<br>Giữ hai thông số và thay một thông số để đối chiếu.`;
  };return k.finish();
}

export function inductionScene(k,page){
  const {values:v}=k;k.board();k.range("field","Cảm ứng từ",.01,.5,.1,.01,"T");k.range("turns","Số vòng dây",10,200,50,10,"vòng");
  k.range("frequency","Tần số quay",.1,2,.5,.1,"Hz");k.range("angle","Góc pháp tuyến và B",0,180,30,1,"°");
  const needle=meter(k,[1.65,.2,.5],"Suất điện động");let moving,rotating;
  if([2,4,5,10].includes(page)){moving=magnet(k,[-1,1.4,0]);k.coil([.8,1.4,0],.5,1,9);k.text("Nam châm ↔ ống dây",[0,2.5,0],.2);}
  else if(page===3){k.coil([-.9,1.3,0],.5,1,6);k.coil([.6,1.3,0],.5,1,10);k.box(.6,.2,.4,C.ink,[-1,.3,1]);k.text("Đóng/ngắt khóa",[-1,.8,1],.17)}
  else if(page===8){magnet(k,[-.6,1.4,0]);moving=k.box(.5,1.3,.12,C.metal,[.7,1.4,0]);k.text("Dòng điện xoáy trong tấm kim loại",[0,2.5,0],.17)}
  else if(page===9){const a=k.coil([-.9,.7,0],.65,.25,8),b=k.coil([.9,.7,0],.65,.25,8);a.rotation.z=b.rotation.z=Math.PI/2;k.text("Cuộn phát",[-.9,1.8,0],.18);k.text("Cuộn nhận",[.9,1.8,0],.18)}
  else if(page===11){
    for(const z of [-.7,.7])k.rod([-1.7,.5,z],[1.7,.5,z],.04,C.metal);
    moving=k.rod([0,.5,-.7],[0,.5,.7],.06,C.gold);fieldArrows(k,k.root);k.text("Thanh trượt trên ray",[0,2.4,0],.2);
  } else {rotating=k.group("rotating-loop",[0,1.5,0]);k.curve([[-.7,-.7,0],[.7,-.7,0],[.7,.7,0],[-.7,.7,0],[-.7,-.7,0]],C.gold,.03,rotating);fieldArrows(k,k.root);}
  k.frames.push((dt,t)=>{
    const phase=2*Math.PI*v.frequency*t;
    if(moving){if(page===11)moving.position.x=Math.sin(phase);else if(page===8)moving.position.x=.7+.35*Math.sin(phase);else moving.position.x=-1+Math.sin(phase)*.7;}
    if(rotating)rotating.rotation.y=page===1?v.angle*Math.PI/180:phase;
    needle.rotation.z=-.55*Math.sin(phase);
  });
  k.readout=()=>{
    const theta=page===1?v.angle*Math.PI/180:2*Math.PI*v.frequency*k.time,omega=2*Math.PI*v.frequency,phi=flux(v.field,.01,theta,v.turns),emf=v.turns*v.field*.01*omega*Math.sin(theta);
    if(page===1)return `Từ thông qua N vòng: NΦ = NBS cosθ = ${fmt(phi,5)} Wb·vòng. θ đo giữa B và pháp tuyến của mặt khung.`;
    if(page===11)return `Thanh vuông góc vận tốc và B: |e| = Blv. Với l=0,2 m, v=0,5 m/s: |e|=${fmt(v.field*.2*.5,3)} V. Chiều theo quy tắc bàn tay phải.`;
    if(page===8)return `Dòng Foucault xuất hiện khi từ thông qua các vòng dẫn trong tấm thay đổi. Theo Lenz, tác dụng từ chống lại nguyên nhân gây biến thiên.`;
    if(page===9)return `Cuộn phát mang dòng xoay chiều tạo từ thông biến thiên ở cuộn nhận. Không cần tiếp xúc dẫn điện trực tiếp; điện năng truyền qua cảm ứng điện từ.`;
    return `NΦ = ${fmt(phi,5)} Wb·vòng; e = −d(NΦ)/dt = ${fmt(emf,4)} V.<br>Khung quay: e = NBSω sin(ωt). Hướng kim biểu diễn dấu của e; hình nam châm dịch chuyển là minh họa định tính.`;
  };return k.finish();
}

export function alternatingScene(k,page){
  const {values:v}=k;k.board();k.range("peak","Biên độ điện áp",10,400,311,1,"V");k.range("frequency","Tần số điện",10,100,50,1,"Hz");k.range("resistance","Điện trở tải",10,200,100,5,"Ω");
  k.range("ratio","Tỉ số N₂/N₁",.1,5,2,.1);let rotor;
  if(page>=6&&page<=7){k.box(2,1.8,.45,C.metal,[0,1.1,0]);k.coil([-.7,1.1,0],.5,.8,7);k.coil([.7,1.1,0],.5,.8,12);k.text("Sơ cấp",[-.9,2.5,0],.2);k.text("Thứ cấp",[.9,2.5,0],.2)}
  else if(page>=8&&page<=10){for(const x of [-1.7,0,1.7]){k.rod([x,.15,0],[x,2,0],.07,C.metal);k.rod([x-.35,1.8,0],[x+.35,1.8,0],.04,C.ink)}k.curve([[-1.7,1.8,0],[0,1.6,0],[1.7,1.8,0]],C.gold,.025);k.text("Đường dây truyền tải",[0,2.5,0],.2)}
  else if([2,3].includes(page)){magnet(k,[-1.5,1.2,0]);magnet(k,[1.5,1.2,0]);rotor=k.group("alternator-rotor",[0,1.2,0]);k.curve([[-.6,-.5,0],[.6,-.5,0],[.6,.5,0],[-.6,.5,0],[-.6,-.5,0]],C.gold,.035,rotor);k.rod([-1,1.2,0],[1,1.2,0],.04,C.metal)}
  else {
    const wave=[];for(let i=0;i<=80;i++){const x=-2+i*.05;wave.push([x,1.1+.6*Math.sin(x*5),0])}k.line(wave,C.blue);k.rod([-2,.4,0],[2,.4,0],.02,C.ink);k.text("u(t) hình sin",[0,2.4,0],.2);
  }
  const marker=k.ball(.075,C.red,[0,1.2,.1]);
  k.frames.push((dt,t)=>{if(rotor)rotor.rotation.x=t*1.8;marker.position.set(1.8*Math.sin(t),1.1+.6*Math.sin(t*5),.1)});
  k.readout=()=>{
    const U=v.peak/Math.sqrt(2),I=U/v.resistance,P=U*I,secondary=U*v.ratio;
    if(page===4)return `U = U₀/√2 = ${fmt(U)} V; I = ${fmt(I)} A cho tải thuần trở. Giá trị hiệu dụng tạo cùng tác dụng nhiệt như dòng một chiều tương ứng.`;
    if(page===5)return `Tải thuần trở: P = UI = U²/R = ${fmt(P)} W; Q trong 10 s = ${fmt(P*10)} J.`;
    if(page===6||page===7)return `Máy biến áp lý tưởng: U₂/U₁ = N₂/N₁ = ${fmt(v.ratio)}; U₁=${fmt(U)} V; U₂=${fmt(secondary)} V.<br>Giả sử hiệu suất ${page===7?"95%":"100%"}: công suất ra = ${fmt(P*(page===7?.95:1))} W. Máy biến áp cần từ thông biến thiên.`;
    if(page>=8&&page<=10){const transmitted=10000,Rline=2,current=transmitted/Math.max(secondary,1),loss=current*current*Rline;return `Giả sử tải có cosφ=1, P=10 kW, R dây=2 Ω: I=P/U=${fmt(current)} A; ΔP=I²R=${fmt(loss)} W; ΔU=IR=${fmt(current*Rline)} V.<br>${loss>transmitted?"Thông số gây tổn hao vượt công suất tải: cần tăng điện áp hoặc giảm điện trở dây.":"Tăng điện áp làm giảm dòng và tổn hao với cùng công suất truyền."}`}
    const inst=acValues(v.peak,v.frequency,k.time);return `u = U₀ sin(2πft) = ${fmt(inst.instant)} V; U₀=${fmt(v.peak)} V; f=${fmt(v.frequency,0)} Hz; U=${fmt(U)} V.<br>Hình quay/điểm chạy được làm chậm để thấy rõ; t trong số liệu dùng tần số đã chọn.`;
  };return k.finish();
}
import {ConeGeometry as Cone} from "three";

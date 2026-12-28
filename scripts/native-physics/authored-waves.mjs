import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export const waveSample=(x,t,wavelength=2,frequency=1,amplitude=.5)=>amplitude*Math.sin(2*Math.PI*(x/wavelength-frequency*t));
export function electromagneticScene(k,page){
  const {values:v}=k;k.board();k.range("frequency","Tần số",1,10,3,.1,"×10⁸ Hz");k.range("amplitude","Biên độ tương đối",.1,.8,.5,.05);
  if(page===7)k.range("distance","Khoảng cách mục tiêu",100,2000,500,50,"m");
  const arrows=[];
  if(page<=6||page===12){
    k.rod([-2.2,1.2,0],[2.2,1.2,0],.018,C.ink);k.text("Chiều truyền +x",[1.3,.3,0],.18);
    for(let i=0;i<25;i++){
      const x=-2+i/6;const e=k.arrow([x,1.2,0],[x,1.6,0],C.red),b=k.arrow([x,1.2,0],[x,1.2,.4],C.blue);arrows.push({e,b,x});
    }
    k.text("E",[-2.1,2.4,0],.2);k.text("B",[-2.1,.6,.8],.2);
    k.frames.push((dt,t)=>arrows.forEach(({e,b,x})=>{
      const y=waveSample(x,t*.3,2.5,1,v.amplitude),z=y*.7;
      e.setDirection(new Vector(0,y>=0?1:-1,0));e.setLength(Math.max(.005,Math.abs(y)),.06,.035);
      b.setDirection(new Vector(0,0,z>=0?1:-1));b.setLength(Math.max(.005,Math.abs(z)),.06,.035);
    }));
  } else if(page===7){
    const dish=k.mesh(new Sphere(.65,24,12,0,Math.PI*2,0,Math.PI/2),C.metal,[-1.5,1.3,0]);dish.rotation.z=Math.PI/2;
    k.rod([-1.5,.2,0],[-1.5,1.4,0],.06,C.ink);k.box(.5,.9,.7,C.gold,[1.6,.65,0]);
    const pulse=k.ball(.09,C.blue,[-1,1.2,0]);k.frames.push((dt,t)=>{const u=(t*.3)%2;pulse.position.x=u<1?-1.3+u*2.7:1.4-(u-1)*2.7;});
    k.text("Phát / nhận",[-1.5,2.3,0],.18);k.text("Mục tiêu",[1.6,1.5,0],.18);
  } else {
    const bands=["Vô tuyến","Vi sóng","Hồng ngoại","Ánh sáng","Tử ngoại","Tia X","Gamma"],colors=[C.blue,0x4e9cad,C.red,C.gold,0x986ac4,C.green,0x6e7bad];
    for(let i=0;i<7;i++){const x=-2+i*.65;k.box(.56,.18,.9,colors[i],[x,.35+(i%2)*.12,0]);k.text(bands[i],[x,1.1+(i%2)*.3,0],.12);}
    const indicator=k.ball(.09,C.ink,[-2,1.6,0]);k.frames.push((dt,t)=>indicator.position.x=-2+(t*.35%1)*3.9);
    k.text("f tăng → ; λ giảm →",[0,2.2,0],.2);
  }
  k.readout=()=>{
    const frequency=v.frequency*1e8,lambda=299792458/frequency;
    if(page===1)return `Điện trường xoáy xuất hiện khi từ trường biến thiên; đường sức điện trường xoáy là các đường khép kín. Hình vector là sơ đồ, không thể hiện đầy đủ hình dạng trường quanh nguồn.`;
    if(page===5)return `Trong sóng phẳng ở chân không: E ⟂ B ⟂ v; E × B cùng chiều truyền. E và B dao động cùng pha. Mũi tên không phải quỹ đạo hạt vật chất.`;
    if(page===7)return `Radar đơn tĩnh: Δt = 2d/c = ${fmt(2*v.distance/299792458*1e6,3)} µs; d=${fmt(v.distance,0)} m. Xung trong hình đã làm chậm rất nhiều lần để quan sát.`;
    if(page>=8&&page<=11)return `Thang sóng điện từ có cùng bản chất; f tăng thì λ=c/f giảm. Ví dụ hiện tại f=${fmt(v.frequency)}×10⁸ Hz ⇒ λ=${fmt(lambda,3)} m.<br>${page===11?"Tia X/gamma có thể ion hóa; bước sóng ví dụ trên thuộc vùng vô tuyến, không đại diện tia X.":page===10?"Hồng ngoại, ánh sáng nhìn thấy và tử ngoại ứng với những khoảng tần số khác nhau; không dùng màu của hình để suy ra năng lượng chính xác.":"Phân loại ranh giới phổ mang tính quy ước, không phải các miền tách rời vật lí."}`;
    return `Trong chân không: λ=c/f=${fmt(lambda,3)} m; c=299 792 458 m/s. E và B cùng pha; E₀/B₀=c.<br>Animation hiển thị sóng đã làm chậm và phóng đại biên độ.`;
  };return k.finish();
}

export const harmonicState=(A,omega,time,phase=0)=>({x:A*Math.cos(omega*time+phase),v:-A*omega*Math.sin(omega*time+phase),a:-A*omega*omega*Math.cos(omega*time+phase)});
export function mechanicsScene(k,page){
  const {values:v}=k;k.board();k.range("mass","Khối lượng",.2,3,1,.1,"kg");k.range("force","Lực tổng hợp",0,10,2,.2,"N");k.range("amplitude","Biên độ / độ cao",.1,1,.5,.05,"m");k.range("frequency","Tần số",.1,2,.5,.1,"Hz");
  let moving,arrow,rotor;
  if(page===1||page===2){
    k.rod([-2,.35,0],[2,.35,0],.025,C.metal);moving=k.box(.7,.5,.55,C.blue,[-1,.65,0]);
    for(const x of [-.22,.22]){const wheel=k.cylinder(.12,.06,C.ink,[x,-.2,.3],moving);wheel.rotation.x=Math.PI/2;}
    arrow=k.arrow([0,1.5,0],[1,1.5,0],C.red);if(page===2)k.arrow([0,1.1,0],[-1,1.1,0],C.blue);
    k.text(page===1?"Xe trên ray":"Cặp lực tác dụng lên hai vật",[0,2.5,0],.19);
  } else if(page===3){moving=k.box(.6,.6,.6,C.gold,[0,.5,0]);k.rod([-.3,.8,0],[1,1.8,0],.025,C.ink);k.text("Kéo vật qua quãng đường s",[0,2.5,0],.2)}
  else if(page===4){
    k.curve([[-1.7,2.3,0],[-.8,1,0],[0,.5,0],[.8,1,0],[1.7,2.3,0]],C.metal,.04);moving=k.ball(.14,C.red,[-1.5,1.9,0]);k.text("Trao đổi động năng ↔ thế năng",[0,2.8,0],.19);
  } else if(page===5){
    k.box(.6,2,1,C.blue,[-1.5,1.15,0]);k.curve([[-1.1,2,0],[-.7,1.5,0],[.2,.7,0],[1,.5,0]],C.blue,.06);rotor=k.group("water-turbine",[.8,.7,0]);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;k.rod([0,0,0],[.5*Math.cos(a),.5*Math.sin(a),0],.055,C.gold,rotor);}k.text("Tua-bin thủy điện",[.7,2,0],.2);
  } else {
    rotor=k.group("phase-circle",[-1,1.4,0]);k.ring(.7,C.metal,[0,0,0],rotor);
    moving=k.ball(.11,C.red,[-.3,1.4,0]);const spring=k.coil([1,1,0],.15,1.4,8);spring.rotation.z=Math.PI/2;
    k.text("Hình chiếu điều hòa",[.7,2.8,0],.2);
    const curve=[];for(let i=0;i<=70;i++)curve.push([-.2+i*.031,1+.4*Math.sin(i/70*4*Math.PI),.8]);k.line(curve,C.blue);
  }
  k.frames.push((dt,t)=>{
    const omega=2*Math.PI*v.frequency;
    if(page===1)moving.position.x=-1.5+Math.min(3,.5*v.force/v.mass*(t%2)**2);
    else if(page===2)moving.position.x=0;
    else if(page===3)moving.position.x=-1.3+(t*.4%1)*2.6;
    else if(page===4){const x=1.4*Math.cos(t*1.6);moving.position.set(x,.5+.62*x*x,0)}
    else if(page===5)rotor.rotation.z=-t;
    else {moving.position.set(-1+.7*Math.cos(omega*t),1.4+.7*Math.sin(omega*t),0);}
    if(arrow)arrow.setLength(Math.max(.05,v.force/8),.12,.08);
  });
  k.readout=()=>{
    const omega=2*Math.PI*v.frequency,s=harmonicState(v.amplitude,omega,k.time),g=9.8;
    if(page===1)return `Định luật II Newton: a=F/m=${fmt(v.force/v.mass)} m/s². Chuyển động hiển thị theo từng lượt 2 s, không có lực cản.`;
    if(page===2)return `Cặp lực định luật III có cùng độ lớn, ngược chiều, tác dụng lên HAI vật khác nhau. Cân bằng lực của MỘT vật: ΣF=0 ⇒ a=0, không nhất thiết v=0.`;
    if(page===3)return `Lực cùng hướng chuyển dời: A=Fs=${fmt(v.force*2)} J cho s=2 m; nếu hoàn thành trong 5 s: P=A/t=${fmt(v.force*2/5)} W.`;
    if(page===4)return `Bỏ qua ma sát: W=mgH=${fmt(v.mass*g*v.amplitude)} J; tại đáy v=√(2gH)=${fmt(Math.sqrt(2*g*v.amplitude))} m/s. Quỹ đạo hình là sơ đồ trao đổi năng lượng.`;
    if(page===5)return `Giả sử lưu lượng khối lượng 100 kg/s, h=10 m, η=0,8: P=ηṁgh=7840 W. Tua-bin quay minh họa, không mô phỏng thủy động lực học.`;
    if(page===6)return `Chuyển động tròn đều: ω=2πf=${fmt(omega)} rad/s; v=ωr=${fmt(omega*v.amplitude)} m/s; a hướng tâm=ω²r=${fmt(omega*omega*v.amplitude)} m/s².`;
    return `x=Acos(ωt)=${fmt(s.x,3)} m; v=−Aωsin(ωt)=${fmt(s.v,3)} m/s; a=−ω²x=${fmt(s.a,3)} m/s².<br>T=1/f=${fmt(1/v.frequency)} s. Hình tròn pha, dao động và đồ thị biểu diễn cùng một trạng thái.`;
  };return k.finish();
}
import {Vector3 as Vector,SphereGeometry as Sphere} from "three";

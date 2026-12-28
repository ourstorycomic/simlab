import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export const heatingState=(time,mass=.1,power=500)=>{
  const q=Math.max(0,time)*power,a=mass*2100*10,b=a+mass*334000,c=b+mass*4200*100,d=c+mass*2260000;
  if(q<a)return {temperature:-10+q/(mass*2100),ice:mass,water:0,vapor:0,phase:"Đá đang ấm lên"};
  if(q<b){const melted=(q-a)/334000;return {temperature:0,ice:mass-melted,water:melted,vapor:0,phase:"Nóng chảy ở 0 °C"}}
  if(q<c)return {temperature:(q-b)/(mass*4200),ice:0,water:mass,vapor:0,phase:"Nước đang ấm lên"};
  const vapor=clamp((q-c)/2260000,0,mass);return {temperature:100,ice:0,water:mass-vapor,vapor,phase:q<d?"Sôi ở 100 °C":"Đã hóa hơi hết (kết thúc mô hình)"};
};
export function thermalScene(k,page){
  const {values:v}=k;k.board();
  if(page<=2){
    k.range("temperature","Nhiệt độ",100,600,300,10,"K");
    const modes=page===1?["Rắn","Lỏng","Khí"]:["Khuếch tán","Brown"],groups=[];
    for(let j=0;j<(page===1?3:2);j++){
      const x=(j-(page===1?1:.5))*1.45,g=k.group(modes[j],[x,.2,0]);groups.push(g);
      k.box(1.25,1.5,1.2,0xa8cfda,[0,.75,0],g,.12);k.text(modes[j],[0,1.9,0],.2,g);
      for(let i=0;i<27;i++){
        const base=[(i%3-1)*.3,.35+Math.floor(i/9)*.32,(Math.floor(i/3)%3-1)*.3];
        const particle=k.ball(page===2&&i===0?.18:.065,i%2?C.red:C.blue,base,g);
        k.frames.push((dt,t)=>{const speed=Math.sqrt(v.temperature/300),u=t*speed*(page===1&&j===0?.08:.5);particle.position.set(base[0]+(j===0&&page===1?.025:.2)*Math.sin(i*7+u*3),base[1]+(j===0&&page===1?.025:.18)*Math.cos(i*4+u*2),(base[2]+.18*Math.sin(i+u))*(page===1&&j===0?.15:1));});
      }
    }
    k.readout=()=>`T = ${fmt(v.temperature,0)} K · Động năng tịnh tiến trung bình của khí lí tưởng: 3kT/2 = ${(1.5*1.380649e-23*v.temperature).toExponential(2)} J.<br>Chuyển động hạt được làm chậm để quan sát, không phải tốc độ phân tử thực.`;
  } else {
    const cup=k.vessel([-.65,.2,0],.65,1.6),heater=k.box(1.6,.2,1.55,C.ink,[-.65,.17,0]);
    k.pick(heater,"Nguồn nhiệt","Công suất điện cung cấp năng lượng cho hệ; nhiệt lượng phụ thuộc cả công suất và thời gian.");
    const probe=k.rod([-.25,.25,0],[-.25,2.35,0],.035,C.red);k.text("Nhiệt kế",[.45,2.4,0],.17);
    const thermoColumn=k.cylinder(.016,1,0xffdb64,[-.25,.9,.04]);
    k.range("power","Công suất",100,1000,500,50,"W");k.range("mass","Khối lượng",.05,.3,.1,.01,"kg");
    if([4,5].includes(page))k.range("work","Công tác dụng lên khí",-200,200,100,10,"J");
    if(page===3)k.range("celsius","Nhiệt độ Celsius",-50,150,25,1,"°C");
    if([6,9,10,11].includes(page))k.range("duration","Thời gian",0,300,60,1,"s");
    if(page===7||page===8)k.range("elapsed","Thời điểm đối chiếu",0,600,0,1,"s");
    if(page===9){k.range("hot","Nhiệt độ nước nóng",40,100,80,1,"°C");k.range("cold","Nhiệt độ nước lạnh",0,40,20,1,"°C");k.vessel([1.15,.2,0],.5,1.4,C.red)}
    const ice=k.box(.5,.5,.5,0xb8dfeb,[0,.55,0],cup.group,.8);
    const steam=Array.from({length:8},(_,i)=>k.ball(.045,C.paper,[-.65,1.9,0]));
    k.frames.push((dt,t)=>{
      const state=heatingState(v.elapsed+t,v.mass,v.power);ice.visible=page===7&&state.ice>0;
      ice.scale.setScalar(Math.max(.01,Math.cbrt(state.ice/v.mass)));ice.position.y=.3;
      cup.liquid.scale.y=page===7?Math.max(.01,state.water/v.mass):1;
      steam.forEach((p,i)=>{p.visible=(page===7&&state.temperature===100)||page===8;p.position.set(-.65+.2*Math.sin(i*2+t),1.85+(t*.3+i*.13)%1.1,.12*Math.cos(i+t));});
      probe.userData.temperature=state.temperature;
      const displayT=page===3?v.celsius:state.temperature;
      thermoColumn.scale.y=.15+clamp((displayT+50)/200,0,1)*1.7;
      thermoColumn.position.y=.3+thermoColumn.scale.y/2;
    });
    k.readout=()=>{
      if(page===3)return `${fmt(v.celsius)} °C = ${fmt(v.celsius+273.15)} K. Hai thang có cùng độ lớn khoảng chia.`;
      if(page===4||page===5){const q=v.power*2;return `Quy ước công tác dụng lên hệ: ΔU = Q + A = ${fmt(q)} + ${fmt(v.work)} = ${fmt(q+v.work)} J (trong 2 s).`}
      if(page===6)return `Bỏ qua thất thoát và nhiệt dung dụng cụ: ΔT = Pt/(mc) = ${fmt(v.power*v.duration/(v.mass*4200))} K, c nước = 4200 J/(kg·K).`;
      if(page===7){const s=heatingState(v.elapsed+k.time,v.mass,v.power);return `${s.phase} · t = ${fmt(v.elapsed+k.time,1)} s · T = ${fmt(s.temperature)} °C<br>Đá ${fmt(s.ice*1000)} g · Nước ${fmt(s.water*1000)} g · Hơi ${fmt(s.vapor*1000)} g. Nguồn nhiệt lý tưởng, áp suất 1 atm.`}
      if(page===8)return `Ở 1 atm, khi đang sôi T ≈ 100 °C. Sau 10 s: Δm = Pt/L = ${fmt(v.power*10/2260000*1000)} g; L = 2,26×10⁶ J/kg.<br>Bay hơi ở mặt thoáng có thể xảy ra dưới nhiệt độ sôi.`;
      if(page===9)return `Hai lượng nước bằng khối lượng, bỏ qua thất thoát: T cân bằng = ${fmt((v.hot+v.cold)/2)} °C; Q nhường = Q nhận.`;
      if(page===10)return `Hiệu suất giả định 80%: Q ích = 0,8Pt = ${fmt(.8*v.power*v.duration)} J; ΔT = ${fmt(.8*v.power*v.duration/(v.mass*4200))} K (khi chưa chuyển thể).`;
      return `Đối chiếu năng lượng: Q = mcΔT; ΔT = ${fmt(v.power*v.duration/(v.mass*4200))} K trong mô hình chưa chuyển thể. Thay một thông số mỗi lần để so sánh.`;
    };
  }
  return k.finish();
}

export function gasScene(k,page){
  const {values:v}=k;k.board();
  k.range("temperature","Nhiệt độ",150,600,300,10,"K");k.range("moles","Lượng khí",.01,.1,.04,.005,"mol");
  k.range("volume","Thể tích",.5,4,2,.1,"L");
  const cylinder=k.group("gas-cylinder",[0,.18,0]);
  k.mesh(new Cylinder(.85,.85,2.5,32,1,true),0xabd2df,[0,1.25,0],cylinder,.16);
  const piston=k.cylinder(.82,.12,C.metal,[0,2,0],cylinder),stem=k.rod([0,2,0],[0,3,0],.055,C.metal,cylinder);
  k.pick(piston,"Pit-tông","Thể tích khí là phần không gian nằm dưới pit-tông; vị trí pit-tông được liên hệ với thanh thể tích.");
  const particles=Array.from({length:36},(_,i)=>k.ball(.045,i%2?C.red:C.blue,[0,.5,0],cylinder));
  if(page===4){k.coil([1.6,1.3,0],.12,1.2,5);k.text("Bơm",[1.6,2.1,0],.2)}
  if(page===5){k.rod([-1.6,.3,0],[-1.6,2.8,0],.12,0xc8dde2);k.rod([-1.6,1,0],[-1.6,1.9,0],.09,C.metal);k.text("Cột chất lỏng",[-1.6,3,0],.16)}
  k.text(page===6?"p không đổi":page===7?"V không đổi":page===3?"T không đổi":"Khí lí tưởng",[0,3.35,0],.22);
  k.frames.push((dt,t)=>{
    const volume=page===6?2*v.temperature/300:page===7?2:v.volume,h=.5+volume*.45;
    piston.position.y=h;stem.position.y=h+.5;
    particles.forEach((p,i)=>{const speed=Math.sqrt(v.temperature/300),u=t*speed*.6;p.position.set(.63*Math.sin(i*3+u),.15+(h-.25)*(.5+.48*Math.sin(i*4.1+u*1.3)),.63*Math.cos(i*5+u*.7));p.visible=i<Math.round(36*v.moles/.1);});
  });
  k.readout=()=>{
    const T=page===3?300:v.temperature,V=(page===6?2*T/300:page===7?2:v.volume)*.001,n=v.moles,p=n*8.314462618*T/V;
    const base=`p = nRT/V = ${fmt(p/1000)} kPa · V = ${fmt(V*1000)} L · T = ${fmt(T)} K · n = ${fmt(n,3)} mol.`;
    if(page===2)return `${base}<br>Số phân tử N = nNₐ = ${(n*6.02214076e23).toExponential(3)}. Số hạt vẽ là biểu diễn, không phải số phân tử thực.`;
    if(page===3)return `${base}<br>Giữ T = 300 K: pV = ${fmt(p*V)} J không đổi khi giữ lượng khí.`;
    if(page===6)return `${base}<br>n và p cố định trong quá trình đang minh họa: V/T không đổi.`;
    if(page===7)return `${base}<br>V = 2 L cố định: p/T = nR/V.`;
    if(page===10)return `${base}<br>Động năng tịnh tiến trung bình: 3kT/2 = ${(1.5*1.380649e-23*T).toExponential(3)} J.`;
    if(page===11)return `${base}<br>Hai thành phần chiếm 40% và 60% số mol: p₁ = ${fmt(p*.4/1000)} kPa; p₂ = ${fmt(p*.6/1000)} kPa; p = p₁+p₂.`;
    return base+"<br>Chuyển động hạt minh họa va chạm đàn hồi; tốc độ hình được làm chậm để quan sát.";
  };
  return k.finish();
}
import {CylinderGeometry as Cylinder} from "three";

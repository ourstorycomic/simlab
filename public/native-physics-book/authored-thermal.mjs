import {buildPhysicsApparatus,configurePageControls,heatingState} from "./page-apparatus.mjs";
import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export {heatingState} from "./page-apparatus.mjs";

export function thermalScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"vat-li-nhiet",page);
  k.board();buildPhysicsApparatus(k,"vat-li-nhiet",page);
  k.readout=()=>{
      if(page<=2)return `T = ${fmt(v.temperature,0)} K · 3kT/2 = ${(1.5*1.380649e-23*v.temperature).toExponential(2)} J. Chuyển động được làm chậm để quan sát.`;
      if(page===3)return `${fmt(v.celsius)} °C = ${fmt(v.celsius+273.15)} K. Hai thang có cùng độ lớn khoảng chia.`;
      if(page===4||page===5){const q=v.power*2;return `Quy ước công tác dụng lên hệ: ΔU = Q + A = ${fmt(q)} + ${fmt(v.work)} = ${fmt(q+v.work)} J (trong 2 s).`}
      if(page===6)return `Bỏ qua thất thoát và nhiệt dung dụng cụ: ΔT = Pt/(mc) = ${fmt(v.power*v.duration/(v.mass*4200))} K, c nước = 4200 J/(kg·K).`;
      if(page===7){const s=heatingState(v.elapsed+k.time,v.mass,v.power);return `${s.phase} · t = ${fmt(v.elapsed+k.time,1)} s · T = ${fmt(s.temperature)} °C<br>Đá ${fmt(s.ice*1000)} g · Nước ${fmt(s.water*1000)} g · Hơi ${fmt(s.vapor*1000)} g. Nguồn nhiệt lý tưởng, áp suất 1 atm.`}
      if(page===8)return `Ở 1 atm, khi đang sôi T ≈ 100 °C. Sau 10 s: Δm = Pt/L = ${fmt(v.power*10/2260000*1000)} g; L = 2,26×10⁶ J/kg.<br>Bay hơi ở mặt thoáng có thể xảy ra dưới nhiệt độ sôi.`;
      if(page===9)return `Hai lượng nước bằng khối lượng, bỏ qua thất thoát: T cân bằng = ${fmt((v.hot+v.cold)/2)} °C; Q nhường = Q nhận.`;
      if(page===10)return `Hiệu suất giả định 80%: Q ích = 0,8Pt = ${fmt(.8*v.power*v.duration)} J; ΔT = ${fmt(.8*v.power*v.duration/(v.mass*4200))} K (khi chưa chuyển thể).`;
      return `Biểu đồ phân bố: Q = Pt; với hiệu suất giả định 80%, Q ích = ${fmt(.8*v.power*v.duration)} J, thất thoát = ${fmt(.2*v.power*v.duration)} J. Đối chiếu năng lượng: Q = mcΔT; ΔT = ${fmt(v.power*v.duration/(v.mass*4200))} K trong mô hình chưa chuyển thể. Thay một thông số mỗi lần để so sánh.`;
    };
  return k.finish();
}

export function gasScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"khi-li-tuong",page);
  k.board();buildPhysicsApparatus(k,"khi-li-tuong",page);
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

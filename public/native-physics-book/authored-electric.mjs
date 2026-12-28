import {buildPhysicsApparatus,configurePageControls} from "./page-apparatus.mjs";
import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export const magneticForce=(B,I,L,angle)=>B*I*L*Math.sin(angle);
export const flux=(B,area,angle,turns=1)=>turns*B*area*Math.cos(angle);
export const acValues=(peak,frequency,time)=>({instant:peak*Math.sin(2*Math.PI*frequency*time),rms:peak/Math.sqrt(2)});

export function magneticScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"tu-truong",page);
  k.board();buildPhysicsApparatus(k,"tu-truong",page);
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
  };
  return k.finish();
}

export function inductionScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"cam-ung-dien-tu",page);
  k.board();buildPhysicsApparatus(k,"cam-ung-dien-tu",page);
  k.readout=()=>{
    const theta=page===1?v.angle*Math.PI/180:2*Math.PI*v.frequency*k.time,omega=2*Math.PI*v.frequency,phi=flux(v.field,.01,theta,v.turns),emf=v.turns*v.field*.01*omega*Math.sin(theta);
    if(page===1)return `Từ thông qua N vòng: NΦ = NBS cosθ = ${fmt(phi,5)} Wb·vòng. θ đo giữa B và pháp tuyến của mặt khung.`;
    if(page===11)return `Thanh vuông góc vận tốc và B: |e| = Blv. Với l=0,2 m, v=0,5 m/s: |e|=${fmt(v.field*.2*.5,3)} V. Chiều theo quy tắc bàn tay phải.`;
    if(page===8)return `Dòng Foucault xuất hiện khi từ thông qua các vòng dẫn trong tấm thay đổi. Theo Lenz, tác dụng từ chống lại nguyên nhân gây biến thiên.`;
    if(page===9)return `Cuộn phát mang dòng xoay chiều tạo từ thông biến thiên ở cuộn nhận. Không cần tiếp xúc dẫn điện trực tiếp; điện năng truyền qua cảm ứng điện từ.`;
    return `NΦ = ${fmt(phi,5)} Wb·vòng; e = −d(NΦ)/dt = ${fmt(emf,4)} V.<br>Khung quay: e = NBSω sin(ωt). Hướng kim biểu diễn dấu của e; hình nam châm dịch chuyển là minh họa định tính.`;
  };
  return k.finish();
}

export function alternatingScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"xoay-chieu",page);
  k.board();buildPhysicsApparatus(k,"xoay-chieu",page);
  k.readout=()=>{
    const U=v.peak/Math.sqrt(2),I=U/v.resistance,P=U*I,secondary=U*v.ratio;
    if(page===4)return `U = U₀/√2 = ${fmt(U)} V; I = ${fmt(I)} A cho tải thuần trở. Giá trị hiệu dụng tạo cùng tác dụng nhiệt như dòng một chiều tương ứng.`;
    if(page===5)return `Tải thuần trở: P = UI = U²/R = ${fmt(P)} W; Q trong 10 s = ${fmt(P*10)} J.`;
    if(page===6||page===7)return `Máy biến áp lý tưởng: U₂/U₁ = N₂/N₁ = ${fmt(v.ratio)}; U₁=${fmt(U)} V; U₂=${fmt(secondary)} V.<br>Giả sử hiệu suất ${page===7?"95%":"100%"}: công suất ra = ${fmt(P*(page===7?.95:1))} W. Máy biến áp cần từ thông biến thiên.`;
    if(page>=8&&page<=10){const transmitted=10000,Rline=2,current=transmitted/Math.max(secondary,1),loss=current*current*Rline;return `Giả sử tải có cosφ=1, P=10 kW, R dây=2 Ω: I=P/U=${fmt(current)} A; ΔP=I²R=${fmt(loss)} W; ΔU=IR=${fmt(current*Rline)} V.<br>${loss>transmitted?"Thông số gây tổn hao vượt công suất tải: cần tăng điện áp hoặc giảm điện trở dây.":"Tăng điện áp làm giảm dòng và tổn hao với cùng công suất truyền."}`}
    const inst=acValues(v.peak,v.frequency,k.time);return `u = U₀ sin(2πft) = ${fmt(inst.instant)} V; U₀=${fmt(v.peak)} V; f=${fmt(v.frequency,0)} Hz; U=${fmt(U)} V.<br>Hình quay/điểm chạy được làm chậm để thấy rõ; t trong số liệu dùng tần số đã chọn.`;
  };
  return k.finish();
}

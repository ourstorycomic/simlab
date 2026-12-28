import {buildPhysicsApparatus,configurePageControls} from "./page-apparatus.mjs";
import {PALETTE as C,fmt,clamp} from "./authored-kit.mjs";
export const waveSample=(x,t,wavelength=2,frequency=1,amplitude=.5)=>amplitude*Math.sin(2*Math.PI*(x/wavelength-frequency*t));
export function electromagneticScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"song-dien-tu",page);
  k.board();buildPhysicsApparatus(k,"song-dien-tu",page);
  k.readout=()=>{
    const frequency=v.frequency*1e8,lambda=299792458/frequency;
    if(page===1)return `Điện trường xoáy xuất hiện khi từ trường biến thiên; đường sức điện trường xoáy là các đường khép kín. Hình vector là sơ đồ, không thể hiện đầy đủ hình dạng trường quanh nguồn.`;
    if(page===5)return `Trong sóng phẳng ở chân không: E ⟂ B ⟂ v; E × B cùng chiều truyền. E và B dao động cùng pha. Mũi tên không phải quỹ đạo hạt vật chất.`;
    if(page===7)return `Radar đơn tĩnh: Δt = 2d/c = ${fmt(2*v.distance/299792458*1e6,3)} µs; d=${fmt(v.distance,0)} m. Xung trong hình đã làm chậm rất nhiều lần để quan sát.`;
    if(page>=8&&page<=11)return `Thang sóng điện từ có cùng bản chất; f tăng thì λ=c/f giảm. Ví dụ hiện tại f=${fmt(v.frequency)}×10⁸ Hz ⇒ λ=${fmt(lambda,3)} m.<br>${page===11?"Tia X/gamma có thể ion hóa; bước sóng ví dụ trên thuộc vùng vô tuyến, không đại diện tia X.":page===10?"Hồng ngoại, ánh sáng nhìn thấy và tử ngoại ứng với những khoảng tần số khác nhau; không dùng màu của hình để suy ra năng lượng chính xác.":"Phân loại ranh giới phổ mang tính quy ước, không phải các miền tách rời vật lí."}`;
    return `Trong chân không: λ=c/f=${fmt(lambda,3)} m; c=299 792 458 m/s. E và B cùng pha; E₀/B₀=c.<br>Animation hiển thị sóng đã làm chậm và phóng đại biên độ.`;
  };
  return k.finish();
}

export const harmonicState=(A,omega,time,phase=0)=>({x:A*Math.cos(omega*time+phase),v:-A*omega*Math.sin(omega*time+phase),a:-A*omega*omega*Math.cos(omega*time+phase)});
export function mechanicsScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"on-tap-10-11",page);
  k.board();buildPhysicsApparatus(k,"on-tap-10-11",page);
  k.readout=()=>{
    const omega=2*Math.PI*v.frequency,s=harmonicState(v.amplitude,omega,k.time),g=9.8;
    if(page===1)return `Định luật II Newton: a=F/m=${fmt(v.force/v.mass)} m/s². Chuyển động hiển thị theo từng lượt 2 s, không có lực cản.`;
    if(page===2)return `Cặp lực định luật III có cùng độ lớn, ngược chiều, tác dụng lên HAI vật khác nhau. Cân bằng lực của MỘT vật: ΣF=0 ⇒ a=0, không nhất thiết v=0.`;
    if(page===3)return `Lực cùng hướng chuyển dời: A=Fs=${fmt(v.force*2)} J cho s=2 m; nếu hoàn thành trong 5 s: P=A/t=${fmt(v.force*2/5)} W.`;
    if(page===4)return `Bỏ qua ma sát: W=mgH=${fmt(v.mass*g*v.amplitude)} J; tại đáy v=√(2gH)=${fmt(Math.sqrt(2*g*v.amplitude))} m/s. Quỹ đạo hình là sơ đồ trao đổi năng lượng.`;
    if(page===5)return `Giả sử lưu lượng khối lượng 100 kg/s, h=10 m, η=0,8: P=ηṁgh=7840 W. Tua-bin quay minh họa, không mô phỏng thủy động lực học.`;
    if(page===6)return `Chuyển động tròn đều: ω=2πf=${fmt(omega)} rad/s; v=ωr=${fmt(omega*v.amplitude)} m/s; a hướng tâm=ω²r=${fmt(omega*omega*v.amplitude)} m/s².`;
    if(page===12)return `Con lắc dài 1,8 m, g=9,8 m/s²: chu kỳ góc nhỏ T₀=${fmt(2*Math.PI*Math.sqrt(1.8/9.8))} s. Hình là mô hình góc nhỏ; biên độ lớn làm chu kỳ thực dài hơn.`;
    return `x=Acos(ωt)=${fmt(s.x,3)} m; v=−Aωsin(ωt)=${fmt(s.v,3)} m/s; a=−ω²x=${fmt(s.a,3)} m/s².<br>T=1/f=${fmt(1/v.frequency)} s. Hình tròn pha, dao động và đồ thị biểu diễn cùng một trạng thái.`;
  };
  return k.finish();
}

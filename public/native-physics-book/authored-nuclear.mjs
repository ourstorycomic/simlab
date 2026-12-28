import {buildPhysicsApparatus,configurePageControls} from "./page-apparatus.mjs";
import {PALETTE as C,fmt} from "./authored-kit.mjs";
export const decayFraction=(time,halfLife)=>Math.pow(2,-Math.max(0,time)/halfLife);
export const massEnergyMeV=deltaU=>deltaU*931.49410242;

/** Educational schematic: no engineering, reactor design or weapon parameters. */
export function nuclearScene(k,page) {
  const {values:v}=k;
  configurePageControls(k,"hat-nhan",page);
  k.board();buildPhysicsApparatus(k,"hat-nhan",page);
  k.readout=()=>{
    const A=v.protons+v.neutrons,t=v.elapsed+k.time,N=1000*decayFraction(t,v.halfLife);
    if(page===1)return `Phần lớn hạt α truyền thẳng qua lá mỏng; một số ít lệch mạnh. Hình chỉ minh họa kết luận hạt nhân nhỏ, mang điện dương; không phải số liệu tán xạ định lượng.`;
    if(page===2)return `Z=${v.protons} proton; N=${v.neutrons} neutron; A=Z+N=${A}. Đây là cấu hình hạt minh họa, không khẳng định mọi cặp Z,N đều là đồng vị bền.`;
    if(page===3||page===4)return `Ví dụ deuterium: độ hụt khối Δm≈0,002388 u ⇒ E liên kết≈${fmt(massEnergyMeV(.002388),3)} MeV; E/A≈${fmt(massEnergyMeV(.002388)/2,3)} MeV/nuclon.<br>Năng lượng liên kết riêng lớn hơn thường tương ứng hạt nhân bền hơn; không suy ra chỉ từ số hạt trên hình.`;
    if(page===5||page===10)return `Phản ứng hạt nhân bảo toàn tổng số nucleon A và điện tích Z; khối lượng nghỉ riêng từng hạt có thể đổi. Năng lượng toàn phần và động lượng được bảo toàn.`;
    if(page===6)return `Phân hạch là hạt nhân nặng tách thành các mảnh nhẹ hơn kèm neutron và năng lượng. Sơ đồ không mô tả vật liệu, điều kiện hay thiết kế hệ phản ứng.`;
    if(page===7)return `Nhà máy điện chuyển năng lượng hạt nhân thành nhiệt, rồi cơ năng của tua-bin và điện năng. Dòng chất tải nhiệt và mạch phát điện là các hệ khác nhau.`;
    if(page===8)return `Nhiệt hạch: các hạt nhân nhẹ kết hợp thành hạt nhân có năng lượng liên kết riêng lớn hơn. Phải vượt lực đẩy Coulomb; hình là sơ đồ bảo toàn, không mô phỏng điều kiện thực hiện.`;
    if(page===9||page===13)return `α: hạt nhân helium; β: electron/positron; γ: photon năng lượng cao. Mức che chắn phụ thuộc loại, năng lượng và vật liệu; hình không phải hướng dẫn che chắn an toàn thực tế.`;
    return `N(t)=N₀·2^(−t/T): với N₀=1000, t=${fmt(t,1)} s và T=${fmt(v.halfLife,0)} s ⇒ N kỳ vọng=${fmt(N,1)}.<br>H=λN=${fmt(Math.LN2/v.halfLife*N)} Bq; λ=ln2/T. Các chấm biểu diễn kỳ vọng quần thể, không phải lịch phân rã của từng hạt.`;
  };
  return k.finish();
}

import {PALETTE as C,fmt} from "./authored-kit.mjs";
export const decayFraction=(time,halfLife)=>Math.pow(2,-Math.max(0,time)/halfLife);
export const massEnergyMeV=deltaU=>deltaU*931.49410242;

/** Educational schematic: no engineering, reactor design or weapon parameters. */
export function nuclearScene(k,page){
  const {values:v}=k;k.board();k.range("protons","Số proton Z",1,12,6,1);k.range("neutrons","Số neutron N",0,14,6,1);
  k.range("halfLife","Chu kỳ bán rã minh họa",1,20,5,1,"s");k.range("elapsed","Thời điểm đối chiếu",0,60,0,1,"s");
  const nucleus=k.group("nucleus",[0,1.25,0]),nucleons=[];
  for(let i=0;i<26;i++){
    const phi=i*2.399963229728653,r=.18*Math.cbrt(i+1),z=1-2*(i+.5)/26;
    const p=k.ball(.13,i<6?C.red:C.blue,[r*Math.sqrt(1-z*z)*Math.cos(phi),r*z,r*Math.sqrt(1-z*z)*Math.sin(phi)],nucleus);nucleons.push(p);
  }
  const tracks=[];
  if(page===1){
    k.box(.03,1.8,1.7,C.gold,[0,1.2,0],k.root,.3);nucleus.scale.setScalar(.25);
    for(let i=0;i<8;i++){const z=(i-3.5)*.17;tracks.push(k.line([[-2,1.2,z],[-.2,1.2,z],[1.9,1.2,z+(i===4?1.2:.08)]],C.red));}
    k.text("Lá kim loại mỏng / hạt α",[0,2.7,0],.18);
  }
  if([5,6,8,10].includes(page)){
    const product=k.group("reaction-products",[1.4,1.25,0]);for(let i=0;i<8;i++)k.ball(.1,i%2?C.red:C.blue,[(i%2)*.2,Math.floor(i/2)*.17-.25,0],product);
    k.arrow([.5,1.3,0],[1,1.3,0],C.gold);k.text(page===8?"Hai hạt nhẹ → hạt nặng hơn":"Sơ đồ biến đổi hạt nhân",[0,2.7,0],.19);
  }
  if(page===7){
    k.box(.8,1,.6,C.ink,[-1.5,.7,0]);k.coil([1.4,.7,0],.4,.7,7);k.rod([-.9,.7,0],[.9,.7,0],.055,C.metal);k.text("Nhiệt → cơ → điện",[0,2.6,0],.2);
  }
  if(page===9||page===13){
    for(let i=0;i<3;i++){k.arrow([-1.8,1.4,.4-i*.4],[1.8,1.4+(i-1)*.6,.4-i*.4],[C.red,C.blue,C.gold][i]);k.box(.15,1.5,.35,[C.paper,C.metal,C.ink][i],[.9,1.2,.4-i*.4]);}
    k.text("α · β · γ: tính đâm xuyên khác nhau",[0,2.6,0],.18);
  }
  const decayDots=[];if(page>=11||page===14)for(let i=0;i<60;i++)decayDots.push(k.ball(.035,C.green,[-2+(i%12)*.16,.2,1+Math.floor(i/12)*.12]));
  k.frames.push((dt,t)=>{
    nucleons.forEach((p,i)=>{p.visible=i<v.protons+v.neutrons;p.material.color.setHex(i<v.protons?C.red:C.blue)});
    if(decayDots.length){const fraction=decayFraction(v.elapsed+t,v.halfLife);decayDots.forEach((p,i)=>p.material.color.setHex(i<Math.round(60*fraction)?C.green:C.metal));}
    nucleus.rotation.y=t*.08;
  });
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
  };return k.finish();
}

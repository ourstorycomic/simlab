import * as THREE from "three";
import {authoredKit,PALETTE as C} from "./authored-kit.mjs";

/** Original procedural educational specimens. No mesh files or downloaded textures. */
export function authoredBiological(ctx,lesson,root,value,clock,view){
  const a=authoredKit(ctx,`biology-${lesson.scene}`,lesson.title);root.add(a.root);
  a.box(3.6,.06,2.4,C.paper,[0,.03,0]).name="specimen-mount";
  const labels=[],components=[];a.root.userData.modelAuthor="SimLab";
  const component=(object,name,description,pos)=>{
    object.name=name;a.pick(object,name,description);
    const tag=a.text(name,pos,.14);labels.push(tag);components.push(object);return object;
  };
  let animated=[],diaphragm=null;
  if(["plant","animal","photosynthesis"].includes(lesson.scene)){
    const plant=lesson.scene!=="animal";
    if(plant){
      for(const x of [-1.65,1.65])a.box(.14,1.5,2.2,C.green,[x,.9,0]);
      for(const z of [-1.05,1.05])a.box(3.3,1.5,.14,C.green,[0,.9,z],a.root,.28);
      a.box(3.15,.12,2.1,0x9ccf86,[0,.18,0]);
    }else{
      const skin=a.mesh(new THREE.SphereGeometry(1.5,40,24,0,Math.PI*2,Math.PI*.1,Math.PI*.68),0xc8a6cf,[0,1.1,0],a.root,.18);skin.scale.set(1.1,.6,.78);
      component(skin,"Màng tế bào","Màng bao quanh tế bào và tham gia trao đổi chất có chọn lọc.",[1.5,1.2,.9]);
    }
    const cytoplasm=a.mesh(new THREE.SphereGeometry(1.3,28,16),0xdedab2,[0,.65,0],a.root,.13);cytoplasm.scale.set(plant?1.1:1.15,.36,.7);
    component(cytoplasm,"Tế bào chất","Không gian chứa dịch bào tương và nhiều bào quan. Hình là sơ đồ cấu trúc, không theo tỉ lệ.",[0,.3,1.25]);
    const nucleus=a.group("nucleus",[-.8,1.05,.15]);
    a.mesh(new THREE.SphereGeometry(.42,28,20),0x8d6db7,[0,0,0],nucleus,.3);
    a.ball(.13,0x5b3d89,[.06,.02,.04],nucleus);
    for(let j=0;j<3;j++)a.curve(Array.from({length:12},(_,i)=>[.25*Math.cos(i*.7+j),.2*Math.sin(i*.8+j),-.16+i*.03]),0xad8ed1,.018,nucleus);
    component(nucleus,"Nhân","Chứa vật chất di truyền trong tế bào nhân thực. Vùng nhân được cắt mở để thấy cấu trúc bên trong.",[-.9,1.7,.3]);
    const er=a.group("endoplasmic-reticulum",[-.35,.8,-.4]);
    for(let j=0;j<4;j++)a.curve(Array.from({length:12},(_,i)=>[i*.08,.06*j,.1*Math.sin(i+j)]),0x9d79ad,.035,er);
    component(er,"Lưới nội chất","Hệ thống màng nội bào; một số vùng có ribosome gắn trên bề mặt.",[-.1,1.4,-.55]);
    for(let i=0;i<26;i++){const p=[1.25*Math.sin(i*2.4),.5+.14*Math.sin(i*3),.7*Math.cos(i*2.4)];a.ball(.025,C.ink,p);}
    for(let i=0;i<3;i++){
      const x=.45+i*.3,z=-.5+i*.5,mito=a.group("mitochondrion",[x,.7,z]);
      const shell=a.mesh(new THREE.SphereGeometry(.23,24,16,0,Math.PI*2,0,Math.PI*.75),C.red,[0,0,0],mito,.35);shell.scale.set(1.5,.7,.8);
      for(let j=0;j<4;j++)a.curve([[-.2+j*.12,-.02,-.12],[-.16+j*.12,.1,0],[-.2+j*.12,-.02,.12]],C.gold,.02,mito);
      component(mito,`Ti thể ${i+1}`,"Bào quan có màng trong gấp nếp; tham gia hô hấp tế bào và tạo ATP.",[x,1.15,z]);
    }
    if(plant){
      const vac=a.mesh(new THREE.SphereGeometry(.65,32,20),0x6cbed1,[.35,.9,.15],a.root,.3);vac.scale.set(1.2,.65,.85);
      component(vac,"Không bào trung tâm","Không bào lớn chứa dịch; góp phần duy trì sức trương của nhiều tế bào thực vật.",[.45,1.7,.2]);
      for(let i=0;i<4;i++){
        const chl=a.group("chloroplast",[(i%2?1.2:-1.15),.65,(i<2?-.65:.65)]);
        const shell=a.mesh(new THREE.SphereGeometry(.27,28,16,0,Math.PI*2,0,Math.PI*.75),C.green,[0,0,0],chl,.35);shell.scale.set(1.4,.65,.7);
        for(let j=0;j<4;j++)for(let layer=0;layer<3;layer++)a.cylinder(.055,.018,0x287d51,[-.17+j*.11,.02+layer*.025,0],chl);
        component(chl,`Lục lạp ${i+1}`,"Có hệ thống màng thylakoid xếp thành các grana; tham gia quang hợp.",[chl.position.x,1.15,chl.position.z]);
      }
      if(lesson.scene==="photosynthesis"){
        const photon=a.ball(.055,C.gold,[0,2.4,0]);animated.push((t)=>photon.position.set(1.2,2.3-(t*.5%1)*1.5,-.65));
      }
    }
  }else if(lesson.scene==="heart"){
    const chambers=[];
    const names=["Tâm nhĩ phải","Tâm nhĩ trái","Tâm thất phải","Tâm thất trái"];
    for(let i=0;i<4;i++){
      const x=i%2? .52:-.52,y=i<2?2.05:.95,g=a.group(`heart-chamber-${i}`,[x,y,0]);
      const tissue=a.mesh(new THREE.SphereGeometry(i<2?.38:.52,32,24),i%2?C.red:C.blue,[0,0,0],g,.72);tissue.scale.set(i<2?1:.85,i<2?1:1.25,.7);
      component(g,names[i],i<2?"Buồng nhận máu trở về tim, ở phía trên van nhĩ–thất trong sơ đồ.":"Buồng tống máu ra động mạch; co bóp tạo chênh lệch áp suất để máu đi qua van.",[x+(x>0?.4:-.4),y+.3,.4]);
      chambers.push(g);
    }
    a.box(.07,1.8,.5,C.paper,[0,1.35,-.05]);
    a.curve([[-.8,2.85,0],[-.65,2.5,0],[-.52,2.05,0]],C.blue,.1);
    a.curve([[.52,.95,0],[.7,1.8,-.3],[.8,2.8,-.2],[1.2,2.55,0]],C.red,.105);
    a.curve([[-.52,.95,.15],[-.8,1.7,.3],[-.4,2.7,.3],[.2,2.7,.3]],C.blue,.09);
    a.curve([[1.15,2.25,0],[.85,2.1,0],[.52,2.05,0]],C.red,.08);
    for(const x of [-.52,.52]){a.rod([x,1.58,0],[x-.17,1.45,0],.035,C.gold);a.rod([x,1.58,0],[x+.17,1.45,0],.035,C.gold);}
    animated.push(t=>{const phase=(t*value()/60)%1;chambers.forEach((g,i)=>{const contraction=i<2?phase<.2:phase>=.2&&phase<.55;g.scale.setScalar(contraction?.93:1);});});
    a.text("Phải/trái theo cơ thể; màu mã hóa oxygen",[0,.13,1],.14);
  }else if(lesson.scene==="lungs"){
    const lungs=[];
    for(const side of [-1,1]){
      const lobe=a.group(side<0?"right-lung":"left-lung",[side*.65,1.35,0]);
      const tissue=a.mesh(new THREE.SphereGeometry(.62,32,24),0xd7928b,[0,0,0],lobe,.45);tissue.scale.set(.82,1.3,.65);
      component(lobe,side<0?"Phổi phải":"Phổi trái","Nhu mô phổi chứa nhiều nhánh đường dẫn khí và phế nang. Hình lược bỏ chi tiết vi thể.",[side*1.25,1.7,.4]);lungs.push(lobe);
      for(let j=0;j<3;j++){
        const y=1.85-j*.42,x=side*(.28+j*.17);a.rod([side*.2,2,0],[x,y,0],.06,0xe7d8b4);
        for(const z of [-.18,.18])a.rod([x,y,0],[x+side*.3,y-.3,z],.035,0xe7d8b4);
      }
    }
    const trachea=a.rod([0,2.1,0],[0,3,0],.1,0xe7d8b4);component(trachea,"Khí quản","Dẫn khí xuống các phế quản chính; các vòng sụn giữ đường thở mở.",[.55,2.9,0]);
    a.rod([0,2.2,0],[-.45,1.8,0],.075,0xe7d8b4);a.rod([0,2.2,0],[.45,1.8,0],.075,0xe7d8b4);
    diaphragm=a.mesh(new THREE.SphereGeometry(1.15,32,16,0,Math.PI*2,0,Math.PI/2),C.red,[0,.26,0],a.root,.65);diaphragm.scale.set(1,.2,.7);
    component(diaphragm,"Cơ hoành","Hạ xuống khi co, làm tăng thể tích lồng ngực. Phổi giãn theo sự thay đổi áp suất trong hệ lồng ngực.",[0,.2,1]);
    animated.push(t=>{const inhale=.5-.5*Math.cos(t*value()/60*Math.PI*2);lungs.forEach(g=>g.scale.set(1+inhale*.08,1+inhale*.06,1+inhale*.1));diaphragm.position.y=.26-inhale*.15;});
  }else throw new Error(`No authored specimen for ${lesson.scene}`);
  a.root.userData.proceduralComponents=components.length;
  return {update(){labels.forEach(label=>label.visible=view()==="labels");},animate(){for(const frame of animated)frame(clock());}};
}

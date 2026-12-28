/** Map a comfortable central webcam region onto every screen edge. */
export function biologyHandPoint(tip:{x:number;y:number},width:number,height:number){
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const x=clamp(((1-tip.x)-.22)/.56),y=clamp((tip.y-.18)/.58);
  return {x:12+x*Math.max(0,width-24),y:12+y*Math.max(0,height-24)};
}
export function biologyScrollBody(hit:HTMLElement,panel:HTMLElement){
  const body=hit.closest<HTMLElement>("[data-bio-scroll]")||panel.querySelector<HTMLElement>("[data-bio-scroll]")||panel;
  let node:HTMLElement|null=body;
  while(node&&!node.matches(".biology-workspace")){
    const style=typeof getComputedStyle==="function"?getComputedStyle(node):{overflowY:"auto",overflowX:"auto"};
    if((/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+2)||(/auto|scroll/.test(style.overflowX)&&node.scrollWidth>node.clientWidth+2))return node;
    node=node.parentElement;
  }
  return body;
}

/** Relative drag prevents jumping to an arbitrary value when a finger enters the slider. */
export function biologyRangeValue(start:number,dx:number,width:number,min:number,max:number,step:number){
  if(![start,dx,width,min,max].every(Number.isFinite)||width<=0||max<min)return start;
  const raw=Math.max(min,Math.min(max,start+dx/width*(max-min)));
  const snapped=step>0&&Number.isFinite(step)?min+Math.round((raw-min)/step)*step:raw;
  return Number(Math.max(min,Math.min(max,snapped)).toFixed(8));
}
export function moveBiologyRange(el:HTMLInputElement,start:number,dx:number,width:number){
  if(el.disabled||!el.isConnected)return;
  const min=el.min===""?0:Number(el.min),max=el.max===""?100:Number(el.max),step=el.step==="any"?0:el.step===""?1:Number(el.step);
  const next=biologyRangeValue(start,dx,width,min,max,step);
  if(String(next)===el.value)return;
  const view=el.ownerDocument.defaultView;
  const setter=view&&Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype,"value")?.set;
  if(setter)setter.call(el,String(next));else el.value=String(next);
  el.dispatchEvent(new Event("input",{bubbles:true}));
  el.dispatchEvent(new Event("change",{bubbles:true}));
}

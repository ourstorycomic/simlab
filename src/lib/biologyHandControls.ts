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

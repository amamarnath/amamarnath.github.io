import { blossomPath } from './byte-shape.mjs';
let uid=0, state='idle', goal=0, level=0, synth=false, frame=0;
const mascots=new Set(), motion=matchMedia('(prefers-reduced-motion: reduce)');
let px=innerWidth*.55, py=innerHeight*.35, last=-Infinity;
window.addEventListener('pointermove', e=>{px=e.clientX;py=e.clientY;last=performance.now();},{passive:true});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function art(id){ return `
<svg class="byte-svg blossom-svg" viewBox="0 10 220 210" role="img" aria-label="Byte, a goofy white blossom">
<defs>
 <radialGradient id="pearl-${id}" cx=".32" cy=".23" r=".83"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fcfcff"/><stop offset="1" stop-color="#d8d9fb"/></radialGradient>
 <radialGradient id="cheek-${id}"><stop stop-color="#f797c4" stop-opacity=".64"/><stop offset="1" stop-color="#f797c4" stop-opacity="0"/></radialGradient>
</defs>
<ellipse class="blossom-shadow" cx="111" cy="208" rx="61" ry="8" fill="#435a9a" opacity=".17"/>
<g class="blossom-body">
 <path d="${blossomPath}" fill="url(#pearl-${id})" stroke="#a7b7e9" stroke-width="1.25"/>
 <path d="M45 74C53 58 66 54 77 55" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".94"/>
 <ellipse cx="66" cy="126" rx="19" ry="12" fill="url(#cheek-${id})"/><ellipse cx="154" cy="126" rx="19" ry="12" fill="url(#cheek-${id})"/>
 <g class="blossom-gaze">
  <g class="blossom-eye blossom-eye-left"><ellipse cx="85" cy="102" rx="11.5" ry="17" fill="#202640"/><ellipse cx="81.5" cy="96" rx="3.2" ry="4.3" fill="#fff"/></g>
  <g class="blossom-eye blossom-eye-right"><ellipse cx="132" cy="99" rx="14" ry="19" fill="#202640"/><ellipse cx="128" cy="92.5" rx="3.7" ry="5" fill="#fff"/></g>
 </g>
 <g class="blossom-smirk"><path d="M99 127Q111 130 123 121Q121 141 110 142Q102 141 99 127Z" fill="#262343"/><path d="M107 129L115 127L116 132Q112 134 108 133Z" fill="#fff"/><path d="M109 139Q115 135 118 137Q113 142 109 139Z" fill="#f69abb"/></g>
 <ellipse class="blossom-talking" cx="111" cy="131" rx="10" ry="12" fill="#34214e"/>
</g></svg>
`}
export function mountByte(el,{head=false}={}) {
  el.innerHTML=art(++uid);
  el.dataset.state=state; 
  if(head)el.querySelector("svg").setAttribute("viewBox","23 36 174 155");
  mascots.add({el,x:0,y:0,next:performance.now()+1700+Math.random()*1800,n:0});
  start();
}
function tick(now) {
  frame=0;
  level+=(goal-level)*.25;
  const voice=synth&&state==='speaking' ? .36+.32*Math.sin(now/54)*Math.cos(now/173) : clamp(level*4,0,1);
  for(const m of mascots) {
    const {el}=m;
    if(!el.isConnected){mascots.delete(m);continue;}
    const r=el.getBoundingClientRect();
    if(!r.width||r.bottom<0||r.top>innerHeight)continue;
    const live=now-last<3800;
    const x=live?clamp((px-r.left-r.width*.5)/155,-1,1):Math.sin(now/850)*.8;
    const y=live?clamp((py-r.top-r.height*.47)/165,-1,1):Math.cos(now/1220)*.7;
    m.x+=(x*12-m.x)*.17;m.y+=(y*8-m.y)*.17;
    el.style.setProperty('--gaze-x',m.x.toFixed(2)+'px');
    el.style.setProperty('--gaze-y',m.y.toFixed(2)+'px');
    el.style.setProperty('--talk',(.25+voice).toFixed(2));
    if(now>m.next){m.n++;const tag=m.n%3===1?'goofy-wink':'goofy-blink';el.classList.add(tag);setTimeout(()=>el.classList.remove(tag),tag==='goofy-wink'?215:105);m.next=now+2400+Math.random()*2200;}
  }
  start();
}
function start(){if(!frame&&mascots.size&&!motion.matches)frame=requestAnimationFrame(tick);}
motion.addEventListener('change',()=>{if(motion.matches){cancelAnimationFrame(frame);frame=0;for(const {el} of mascots){el.style.removeProperty('--gaze-x');el.style.removeProperty('--gaze-y');}}else start();});
export const byte = {
  get state(){return state;},
  setState(value){state=value;for(const {el} of mascots)el.dataset.state=value;document.documentElement.dataset.byte=value;dispatchEvent(new CustomEvent('byte:state',{detail:value}));},
  setLevel(value){goal=value;},
  setSimulated(value){synth=value;},
  react(value='happy',ms=1400){const prev=state;this.setState(value);setTimeout(()=>{if(state===value)this.setState(prev===value?'idle':prev);},ms);}
};
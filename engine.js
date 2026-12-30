/* Motor de FOOR: reglas fijas, sin aprendizaje automático. Misma clase + mismos ajustes = mismo resultado. */
const DAYS=['L','M','X','J','V'],DAYN=['lunes','martes','miércoles','jueves','viernes'];
const SLOTS=['9-12','12-15','15-18','18-21'];
const ROLES=['Coordinar','Buscar información','Redactar','Presentar','Diseñar','Datos'];
const bit=(d,s)=>1<<(d*4+s);
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mask=str=>(str.match(/[LMXJV][1-4]/g)||[]).reduce((m,c)=>m|bit(DAYS.indexOf(c[0]),+c[1]-1),0);
const sizes=(n,k)=>{const g=Math.max(1,Math.round(n/k)),b=Math.floor(n/g),r=n%g;return Array.from({length:g},(_,i)=>b+(i<r?1:0))};
function facts(team){
  const common=team.reduce((m,s)=>m&s.av,0xFFFFF),hrss=team.map(s=>s.hrs),
    first=new Set(team.map(s=>s.roles[0]).filter(Boolean)),
    all=new Set(team.flatMap(s=>s.roles)),ex=team.filter(s=>s.ex).length;
  return{common,blocks:pop(common),lo:Math.min(...hrss),hi:Math.max(...hrss),spread:Math.max(...hrss)-Math.min(...hrss),first:first.size,cover:all.size,coord:team.some(s=>s.roles.includes('Coordinar')),alone:ex===1&&team.length>1};
}
function score(team,w){
  const f=facts(team),t=Math.min(f.blocks,3)/3,g=1-Math.min(f.spread,4)/4,r=(Math.min(f.first,team.length)/team.length*.7)+(f.coord?.3:0);
  let v=w.time*t+w.effort*g+w.role*r;
  if(!f.blocks)v-=w.time?6:0;
  if(w.ex&&f.alone)v-=3;
  return v;
}
/* Pesa más mejorar al equipo peor parado que redondear a uno que ya está bien. */
const lift=(v,w)=>-((w.time+w.effort+w.role-v)**2);
function form(cls,k,w,seed=7,budget=350){
  const n=cls.length,sz=sizes(n,k);let best=null,bs=-1e9;const R=rng(seed);
  const deal=()=>{const a=[...cls];for(let i=n-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}let p=0;return sz.map(z=>a.slice(p,p+=z))};
  const tries=n<=40?14:n<=80?6:3;
  for(let q=0;q<tries;q++){
    const T=deal(),S=T.map(t=>lift(score(t,w),w));let moved=true,guard=0;
    while(moved&&guard++<40){moved=false;
      for(let a=0;a<T.length;a++)for(let b=a+1;b<T.length;b++)for(let i=0;i<T[a].length;i++)for(let j=0;j<T[b].length;j++){
        const x=T[a][i],y=T[b][j];T[a][i]=y;T[b][j]=x;const sa=lift(score(T[a],w),w),sb=lift(score(T[b],w),w);
        if(sa+sb>S[a]+S[b]+1e-9){S[a]=sa;S[b]=sb;moved=true}else{T[a][i]=x;T[b][j]=y}
      }}
    const tot=S.reduce((p,c)=>p+c,0);if(tot>bs){bs=tot;best=T}
  }
  return best;
}
const summary=T=>{const F=T.map(facts),n=F.length;return{worst:Math.min(...F.map(f=>f.blocks)),meet:F.filter(f=>f.blocks>=2).length/n,effort:F.filter(f=>f.spread<=1).length/n,coord:F.filter(f=>f.coord).length/n,alone:F.filter(f=>f.alone).length,blocks:F.reduce((a,f)=>a+f.blocks,0)/n}};
function chance(cls,k,runs=1000){
  const R=rng(99),sz=sizes(cls.length,k),acc={worst:0,meet:0,effort:0,coord:0,alone:0,blocks:0};
  for(let r=0;r<runs;r++){const a=[...cls];for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}let p=0;const s=summary(sz.map(z=>a.slice(p,p+=z)));for(const q in acc)acc[q]+=s[q]/runs}
  return acc;
}
/* Huecos comunes en palabras: «martes de 15 a 21» */
function slotsText(m){
  const o=[];DAYS.forEach((_,d)=>{let s=0;while(s<4){if(m&bit(d,s)){let e=s;while(e<3&&m&bit(d,e+1))e++;o.push(DAYN[d]+' de '+SLOTS[s].split('-')[0]+' a '+SLOTS[e].split('-')[1]);s=e+1}else s++}});
  return o;
}
function fit(a,b){const h=pop(a.av&b.av),g=Math.abs(a.hrs-b.hrs);return{h,g,comp:a.roles[0]&&a.roles[0]!==b.roles[0],v:Math.min(h,5)/5*3+(1-Math.min(g,4)/4)*2+(a.roles[0]!==b.roles[0]?1:0)}}

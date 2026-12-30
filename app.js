(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='foor-v2',MAX=2,pad=n=>String(n).padStart(2,'0');
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const asDate=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fdate=s=>asDate(s).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1);
const pct=x=>Math.round(x*100)+'\u00a0%',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

let S={cls:null,k:4,w:{time:3,effort:3,role:1,ex:1},seed:7,ids:null,hide:false,who:'e0',team:0,tasks:{},deal:{},rate:{},plans:[],join:{},filter:'',used:{},log:[],closed:false,photos:{},room:null,v:3};
let undo=[],sel=null,said='',mode='foor',Z=null,T=[],ask=null;
const cls=()=>S.cls||SAMPLE,own=()=>!!S.cls&&(S.cls[0].id[0]==='c'||!!S.room?.made);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function build(){
  const by=new Map(cls().map(s=>[s.id,s]));Z=null;
  if(S.ids&&S.ids.flat().length===by.size&&S.ids.flat().every(i=>by.has(i)))T=S.ids.map(t=>t.map(i=>by.get(i)));
  else{T=form(cls(),S.k,S.w,S.seed);S.ids=T.map(t=>t.map(s=>s.id));S.used={};S.log=[];S.closed=false}
  if(S.team>=T.length)S.team=0;
}
const redo=()=>{S.ids=null;undo=[];sel=null;said='';mode='foor';build();save()};
const P=id=>cls().find(s=>s.id===id),left=id=>MAX-(S.used[id]||0),tOf=id=>T.findIndex(t=>t.some(s=>s.id===id));
const nick=s=>{const n=s.name.split(' ')[0];return cls().filter(x=>x.name.split(' ')[0]===n).length>1?s.name:n};
const nLeft=n=>n>1?`le quedan ${n} cambios`:n===1?'le queda 1 cambio':'no le quedan cambios';

/* ---------- piezas ---------- */
const HUES=['#0a7549','#b93a06','#7a2e5d','#1f5f8b','#6a5a12','#8a2b2b'],hue=s=>HUES[[...s.id].reduce((a,c)=>a+c.charCodeAt(0),0)%HUES.length];
const pic=s=>S.photos[s.id]??s.img??'',ini=s=>esc(s.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase());
const face=(s,c='')=>`<span class="face ${c}" style="--h:${hue(s)}">${pic(s)?`<img src="${esc(pic(s))}" alt="" draggable="false">`:ini(s)}</span>`;
const pile=(a,c)=>`<span class="pile" aria-hidden="true">${a.map(s=>face(s,c?.(s)||'')).join('')}</span>`;
const big=s=>pic(s)?`<img src="${esc(pic(s))}" alt="" draggable="false">`:`<span class="ini" aria-hidden="true">${ini(s)}</span>`;
const ring=(t,c='')=>`<span class="ring ${c}">${esc(t)}</span>`;
const seg=(name,leg,opts,val,c='')=>`<fieldset class="${c}"><legend class="${c?'vh':''}">${leg}</legend><div class="seg">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" ${String(v)===String(val)?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>`;
const open=(t,h)=>{const d=$('#dlg');d.innerHTML=`<h2 id="dlgt" style="margin-bottom:14px">${t}</h2>${h}`;if(!d.open)d.showModal();d.scrollTop=0};
async function copy(txt,btn){
  const old=btn.textContent;
  try{await navigator.clipboard.writeText(txt);btn.textContent='Copiado';setTimeout(()=>btn.textContent=old,1600)}
  catch{open('Copia este texto',`<textarea id="cp" rows="12" readonly>${esc(txt)}</textarea><div class="btns" style="margin-top:12px"><button data-a="close">Cerrar</button></div>`);$('#cp').select()}
}
function party(){
  if(calm())return;const c=['#ff8b3e','#0a7549','#4ccb93','#1b1410','#ffffff'],f=document.createDocumentFragment();
  for(let i=0;i<70;i++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${Math.random()*100}vw;background:${c[i%5]};--x:${Math.random()*160-80}px;--t:${1.6+Math.random()*1.6}s`;f.append(e)}
  document.body.append(f);setTimeout(()=>$$('.conf').forEach(e=>e.remove()),3600);
}

/* ---------- equipos: el escenario ---------- */
const azar=()=>{const a=[...cls()],R=rng(S.seed+40);for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}let p=0;return sizes(a.length,S.k).map(z=>a.slice(p,p+=z))};
const shown=()=>mode==='azar'?(Z||=azar()):T;
let base=null,baseKey='',cur=0,raf=0;
function num(to){
  const from=cur,t0=performance.now(),put=v=>{const e=$('#num');if(e)e.textContent=pct(v)};cur=to;cancelAnimationFrame(raf);
  if(calm()||from===to)return put(to);
  const step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/900));put(from+(to-from)*(1-(1-p)**3));if(p<1)raf=requestAnimationFrame(step)};put(from);raf=requestAnimationFrame(step);
  setTimeout(()=>{if(cur===to)put(to)},1000);
}
function marks(){
  const k=cls().map(s=>s.id+s.av+s.hrs).join()+S.k;if(k!==baseKey){base=chance(cls(),S.k);baseKey=k}
  const f=summary(T),z=mode==='azar',v=z?base.meet:f.meet;
  $('#score').innerHTML=`<span class="big" id="num" aria-hidden="true"></span><p><span class="vh">${pct(v)}</span>${z?'de los equipos tendría dos huecos para quedar':'de los equipos tiene dos huecos o más para quedar'}</p><small>${z?'Media de 1.000 repartos al azar de esta misma clase.':`Al azar sale un ${pct(base.meet)} de media. Con dedicación parecida, ${pct(f.effort)} frente a ${pct(base.effort)}.`}</small>`;
  num(v);
}
function ctl(){
  const lv=[[0,'Nada'],[1,'Algo'],[3,'Mucho']],near=v=>v>=3?3:v>=1?1:0,was=$('.rules')?.open;
  $('#ctl').innerHTML=seg('mode','Cómo se reparte la clase',[['azar','Al azar'],['foor','Con FOOR']],mode,'mode')+
  `<details class="rules" ${was?'open':''}><summary>Cambiar las reglas del reparto</summary><div class="in">${seg('k','Personas por equipo',[[3,'3'],[4,'4'],[5,'5']],S.k)}${seg('wt','Horario',lv,near(S.w.time))}${seg('wg','Misma dedicación',lv,near(S.w.effort))}${seg('wr','Papeles distintos',lv,near(S.w.role))}
  <label class="chk"><input type="checkbox" id="ex" ${S.w.ex?'checked':''}>Nadie de intercambio solo en un equipo</label>
  <label class="chk"><input type="checkbox" id="hide" ${S.hide?'checked':''}>Ocultar la dedicación para proyectar en clase</label></div></details><div class="btns"><button data-a="shuffle">Otra propuesta</button><button data-a="klass">${own()?'Mi clase':'Crear mi clase'}</button><button class="p" data-a="prof">Vista del profesor</button></div>`;
}
const RING='M152 8C236 4 293 64 291 150c-2 84-62 142-144 141C64 290 7 230 10 146 13 64 74 11 160 13c33 1 60 10 82 26';
const swapT=(a,b)=>T.map(t=>t.map(s=>s.id===a?P(b):s.id===b?P(a):s));
const nodes=new Map();
function stage(still){
  const X=shown(),box=$('#stage'),tb=$('#tables'),live=mode==='foor'&&!S.closed;if(!box.offsetWidth)return;
  box.classList.toggle('now',!!still);
  while(tb.children.length>X.length)tb.lastChild.remove();
  X.forEach((t,i)=>{
    const f=facts(t),q=f.blocks>1?'good':f.blocks?'mid':'bad',key=mode+t.map(s=>s.id+s.av).join();
    let c=tb.children[i];if(!c){c=document.createElement('div');tb.append(c)}
    if(c._k!==key){c._k=key;c.className='cell '+q+(still?' still':'');c.innerHTML=`<b>Equipo ${i+1}</b><svg viewBox="0 0 300 300" aria-hidden="true"><path pathLength="1" d="${RING}"/></svg><button class="disc" data-a="team" data-i="${i}" aria-label="Equipo ${i+1}: ${f.blocks*3} horas en común. Ver detalles"><strong>${f.blocks*3} h</strong><span>en común</span></button>`}
  });
  const seen=new Set();let n=0;
  X.forEach((t,i)=>{const c=tb.children[i],w=c.offsetWidth,m=t.length,z=Math.max(42,w*(m<5?.275:m===5?.25:.215)),r=w*.335;
    t.forEach((s,j)=>{
      seen.add(s.id);let e=nodes.get(s.id);if(!e){e=document.createElement('button');e.className='pf';e.dataset.a='pick';e.dataset.id=s.id;nodes.set(s.id,e);$('#faces').append(e)}
      const l=left(s.id),key=pic(s).slice(-60)+s.name+l+live;
      if(e._k!==key){e._k=key;e.innerHTML=face(s)+`<span>${esc(nick(s).slice(0,13))}</span>`+(live?`<span class="dots">${Array.from({length:MAX},(_,q)=>`<i class="${q<l?'':'off'}"></i>`).join('')}</span>`:'')}
      e.setAttribute('aria-label',`${s.name}, equipo ${i+1}${live?', '+nLeft(l):''}`);e.setAttribute('aria-pressed',sel===s.id);
      let no=false;if(live&&sel&&sel!==s.id&&tOf(sel)!==i){const N=swapT(sel,s.id);no=!l||!facts(N[i]).blocks||!facts(N[tOf(sel)]).blocks}
      e.classList.toggle('no',no);e.classList.toggle('me',s.id===ME);
      const a=((m===4?-135:m===2?180:-90)+360/m*j)*Math.PI/180;e._x=c.offsetLeft+w/2+(m>1?r*Math.cos(a):0)-z/2;e._y=c.offsetTop+w*.59+(m>1?r*Math.sin(a):-r)-z/2;
      e.classList.toggle('up',m<2||Math.sin(a)<-.1);e.style.width=z+'px';e.style.height=z+'px';e.style.transitionDelay=still?'0s':n+++'0ms';e.style.transform=`translate(${e._x}px,${e._y}px)`;
    })});
  for(const[id,e]of nodes)if(!seen.has(id)){e.remove();nodes.delete(id)}
}
function barra(){
  const b=$('#bar'),s=sel&&P(sel);b.hidden=!(s||undo.length||said);if(b.hidden){b.innerHTML='';return}
  const can=mode==='foor'&&!S.closed;
  b.innerHTML=s?`<span>${face(s)}<span>${!can?esc(s.name):left(s.id)?`<b>¿Con quién se cambia ${esc(nick(s))}?</b> ${nLeft(left(s.id)).replace('l','L')}. En gris, quien no conviene.`:`${esc(nick(s))} ya ha usado sus ${MAX} cambios.`}</span></span><span class="btns"><button data-a="see" data-id="${esc(s.id)}">Ver perfil</button><button data-a="unpick">Cancelar</button></span>`
  :`<span role="status">${esc(said)||'Puedes volver atrás.'}</span>${undo.length?'<span class="btns"><button data-a="undo">Deshacer</button></span>':''}`;
}
function note(){
  $('#clsnote').innerHTML=(own()?`${S.room?.made?`${esc(S.room.name)}: ${cls().length} personas. Los compañeros son inventados.`:`Tu clase: ${cls().length} personas.`} Los datos están solo en este navegador. <button class="t" data-a="wipe">Volver a la clase de ejemplo</button>`:`Clase inventada de ${cls().length} personas. Las fotos son de modelos de Unsplash: no son alumnos. ${S.cls?'<button class="t" data-a="wipe">Restaurar el ejemplo</button>':''}`)+
  ` ${S.closed?'<b>Equipos cerrados por el profesor.</b>':mode==='azar'?'Así queda la clase si se reparte a suertes.':'Para cambiar, pulsa dos caras o arrastra una sobre otra. Los puntos blancos son los cambios que le quedan a cada persona. El número del centro son las horas que tienen en común: púlsalo para ver por qué están juntos.'}`;
}
let intro=true;
function equipos(){
  if(intro&&!calm()&&!S.log.length&&!S.closed){intro=false;mode='azar';ctl();marks();stage(true);barra();note();setTimeout(()=>{if(mode==='azar'&&!sel&&!$('#dlg').open){mode='foor';said=hello||said;hello='';all()}},1300);return}
  intro=false;ctl();marks();stage(true);barra();note();
}
const all=()=>{ctl();marks();stage();barra();note()};
const snap=()=>undo.push({ids:S.ids.map(t=>[...t]),used:{...S.used},log:[...S.log],closed:S.closed});
const refresh=()=>{marks();stage();barra();note()};
function pick(id){
  if(sel===id)sel=null;else if(!sel||mode==='azar'||S.closed||tOf(sel)===tOf(id))sel=id;else return propose(sel,id);
  stage();barra();
}
const eff=(i,out,inn,a,b)=>`<li><b>Equipo ${i+1}</b><span class="${b?'':'warn'}">${a===b?`sigue con ${a} h en común`:`de ${a} a ${b} h en común`}</span><small>Sale ${esc(nick(out))} y entra ${esc(nick(inn))}.${b?'':' Se quedaría sin ningún hueco para quedar.'}</small></li>`;
const ARR='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 17h30m-8-9 9 9-9 9M40 33H10m8-9-9 9 9 9"/></svg>';
const duo=(x,y)=>`<div class="swap"><div>${face(x)}<b>${esc(nick(x))}</b><br><span class="small">${nLeft(left(x.id))}</span></div>${ARR}<div>${face(y)}<b>${esc(nick(y))}</b><br><span class="small">${nLeft(left(y.id))}</span></div></div>`;
function propose(a,b){
  const x=P(a),y=P(b),i=tOf(a),j=tOf(b),N=swapT(a,b),h=t=>facts(t).blocks*3,no=[x,y].filter(s=>!left(s.id));ask={a,b};
  open(`${esc(nick(x))} por ${esc(nick(y))}`,duo(x,y)+`<ul class="rows">${eff(i,x,y,h(T[i]),h(N[i]))}${eff(j,y,x,h(T[j]),h(N[j]))}</ul>
  <p style="margin:16px 0" class="${no.length?'warn':''}">${no.length?`${esc(list(no.map(nick)))} ya no ${no.length>1?'pueden':'puede'} cambiar: ${no.length>1?'han':'ha'} usado sus ${MAX} cambios.`:`El cambio solo se hace si ${esc(nick(y))} acepta. Entonces cada uno gasta uno de sus ${MAX} cambios.`}</p>
  <div class="btns"><button class="p" data-a="send" ${no.length?'disabled':''}>Pedir el cambio</button><button data-a="close">Cancelar</button></div>`);
}
const teamsText=()=>T.map((t,i)=>{const f=facts(t);return`Equipo ${i+1}: ${t.map(s=>s.name+(s.roles[0]?` (${s.roles[0].toLowerCase()})`:'')).join(', ')}\nPodéis quedar: ${f.blocks?slotsText(f.common).join('; '):'sin hueco común, acordad una reunión en línea'}`}).join('\n\n');
function warns(t){const f=facts(t),w=[];
  if(!f.blocks)w.push('No tienen ninguna hora en común.');else if(f.blocks===1)w.push('Solo una franja en común: buscad un plan B en línea.');
  if(f.spread>=3&&!S.hide)w.push(`Dedicación desigual (de ${f.lo} a ${f.hi} horas): que lo pacten el primer día.`);
  if(!f.coord)w.push('Nadie se ofrece a coordinar: que se turnen.');
  if(f.alone&&S.w.ex)w.push('Hay una sola persona de intercambio.');return w}
function team(i){
  const t=shown()[i],f=facts(t),n=t.length;let g='<b></b>'+DAYS.map(d=>`<b>${d}</b>`).join('');
  SLOTS.forEach((s,k)=>{g+=`<span>${s}</span>`;DAYS.forEach((_,d)=>{const c=t.filter(x=>x.av&bit(d,k)).length;g+=`<i data-p="${c===n?2:c>=n-1&&n>2?1:0}"></i>`})});
  open(`Equipo ${i+1}${mode==='azar'?', al azar':''}`,`<p>${f.blocks?'Pueden quedar el '+list(slotsText(f.common))+'.':''} ${S.hide?'':f.lo===f.hi?`Todos dedicarán ${f.lo} horas a la semana.`:`Dedicarán de ${f.lo} a ${f.hi} horas a la semana.`}</p>${warns(t).map(x=>`<p class="warn" style="margin-top:6px">${x}</p>`).join('')}
  <div class="week" role="img" aria-label="Huecos comunes: ${f.blocks?slotsText(f.common).join('; '):'ninguno'}">${g}</div><p class="small">Verde fuerte: puede todo el equipo. Verde claro: falta una persona.</p>
  <div style="margin-top:12px">${t.map(s=>`<div class="who">${face(s)}<div><b>${esc(s.name)}</b><small>${s.ex?'De intercambio. ':''}${s.none?'No dio horario. ':''}${esc(s.bio||'')}</small></div>${s.roles[0]?ring(s.roles[0]):''}</div>`).join('')}</div>
  <div class="btns" style="margin-top:18px">${mode==='foor'?`<button class="p" data-a="goteam" data-i="${i}">Abrir su espacio</button>`:''}<button data-a="close">Cerrar</button></div>`);
}
function prof(){
  mode==='azar'&&(mode='foor',all());
  const u=Object.values(S.used),some=u.filter(Boolean).length,max=u.filter(x=>x>=MAX).length,n=S.log.length,name=id=>esc(P(id)?.name||'');
  open('Vista del profesor',`<p>${S.closed?'Has cerrado los equipos. La lista de cambios se ha borrado.':n?`${n} ${n===1?'cambio':'cambios'} entre compañeros. ${some} de ${cls().length} personas se han movido y ${max?max+(max===1?' ha':' han'):'ninguna ha'} agotado los suyos.`:'Nadie ha pedido cambios todavía. Esta es la propuesta de FOOR tal cual.'}</p>
  <div style="margin-top:12px">${T.map((t,i)=>{const f=facts(t),w=warns(t);return`<div class="who">${pile(t)}<div><b>Equipo ${i+1}</b><small>${f.blocks*3} horas en común${w.length?'':'. Sin avisos'}</small>${w.map(x=>`<small class="warn">${x}</small>`).join('')}</div></div>`}).join('')}</div>
  ${n?`<h3 style="margin:22px 0 4px">Cambios aceptados</h3><ul class="rows">${S.log.map(([a,b,i,j])=>`<li><b>${name(a)} y ${name(b)}</b><span>equipos ${i+1} y ${j+1}</span></li>`).join('')}</ul>`:''}
  <div class="btns" style="margin-top:20px"><button class="p" data-a="${S.closed?'reopen':'lock'}">${S.closed?'Volver a abrir los cambios':'Cerrar los equipos'}</button><button data-a="copyteams">Copiar equipos</button><button class="t" data-a="close">Salir</button></div>`);
}
/* Arrastrar con ratón o lápiz; con el dedo se pulsan dos caras para no estorbar al desplazarse. */
let drag=null,skip=false;
const under=(x,y)=>document.elementsFromPoint(x,y).map(e=>e.closest('.pf')).find(e=>e&&e!==drag?.e);
addEventListener('pointerdown',e=>{skip=false;const b=e.target.closest?.('.pf');if(b&&e.pointerType!=='touch'&&!e.button&&mode==='foor'&&!S.closed)drag={e:b,x:e.clientX,y:e.clientY,on:false}});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on&&Math.hypot(dx,dy)<8)return;
  if(!drag.on){drag.on=true;sel=drag.e.dataset.id;stage();barra();drag.e.classList.add('drag')}
  drag.e.style.transform=`translate(${drag.e._x+dx}px,${drag.e._y+dy}px)`;const o=under(e.clientX,e.clientY);$$('.pf.over').forEach(x=>x!==o&&x.classList.remove('over'));if(o&&tOf(o.dataset.id)!==tOf(sel))o.classList.add('over')});
const drop=e=>{const d=drag;if(!d)return;const o=d.on&&e.type==='pointerup'&&under(e.clientX,e.clientY);drag=null;if(!d.on)return;skip=true;d.e.classList.remove('drag');$$('.pf.over').forEach(x=>x.classList.remove('over'));
  const id=d.e.dataset.id;if(o&&tOf(o.dataset.id)!==tOf(id)){stage();propose(id,o.dataset.id)}else{sel=null;stage();barra()}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
let lastW=0;new ResizeObserver(()=>{const w=$('#tables').offsetWidth;if(w&&w!==lastW){lastW=w;stage(true)}}).observe($('#tables'));

/* ---------- elegir horas: franjas, días y total ---------- */
const FR=[['Mañanas','de 9 a 12'],['Mediodías','de 12 a 15'],['Tardes','de 15 a 18'],['Noches','de 18 a 21']],DY=['Lun','Mar','Mié','Jue','Vie'];
const rowB=k=>DAYS.reduce((m,_,d)=>m|bit(d,k),0),dayB=d=>SLOTS.reduce((m,_,k)=>m|bit(d,k),0);
const tri=(x,full)=>!x?'false':x===full?'true':'mixed',cross=(v,k,d)=>[DAYS.reduce((m,_,e)=>v&dayB(e)?m|bit(e,k):m,0),SLOTS.reduce((m,_,l)=>v&rowB(l)?m|bit(d,l):m,0)];
const rowSt=(v,k)=>tri(v&rowB(k),cross(v,k,0)[0]),daySt=(v,d)=>!!(v&dayB(d));
const total=v=>`<b>${pop(v)*3} h</b> libres a la semana`;
const picker=(ctx,v)=>`<div class="pk" data-ctx="${ctx}" data-v="${v}"><div class="frs">${FR.map(([a,b],k)=>`<button type="button" data-fr="${k}" aria-pressed="${rowSt(v,k)}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>
  <p class="pkq">¿Algún día no puedes? Quítalo.</p><div class="dys">${DY.map((a,d)=>`<button type="button" data-dy="${d}" aria-pressed="${daySt(v,d)}" aria-label="${DAYN[d]}" ${v?'':'disabled'}>${a}</button>`).join('')}</div>
  <p class="tot" role="status">${total(v)}</p>
  <details class="fine"><summary>Ajustar un hueco suelto</summary><div class="av wk"><b></b>${DY.map(d=>`<b>${d}</b>`).join('')}${SLOTS.map((s,k)=>`<span>${s}</span>`+DAYS.map((_,d)=>`<button type="button" data-fs="${bit(d,k)}" aria-pressed="${!!(v&bit(d,k))}" aria-label="${DAYN[d]} de ${s.replace('-',' a ')}"></button>`).join('')).join('')}</div></details></div>`;
function pkSet(el,v,commit){
  el.dataset.v=v;el.querySelectorAll('[data-fr]').forEach((b,k)=>b.setAttribute('aria-pressed',rowSt(v,k)));
  el.querySelectorAll('[data-dy]').forEach((b,d)=>{b.setAttribute('aria-pressed',daySt(v,d));b.disabled=!v});
  el.querySelectorAll('[data-fs]').forEach(b=>b.setAttribute('aria-pressed',!!(v&+b.dataset.fs)));el.querySelector('.tot').innerHTML=total(v);
  if(el.dataset.ctx==='yo'){R().me.av=v;$('#pn1').disabled=!v;if(commit)save()}else if(commit){setMe({av:v,none:false});fits()}
}
function pkTap(b){
  const el=b.closest('.pk'),v=+el.dataset.v;
  if(b.dataset.fr){const k=+b.dataset.fr;return pkSet(el,rowSt(v,k)==='true'?v&~rowB(k):v|(v?cross(v,k,0)[0]:rowB(k)),true)}
  if(b.dataset.dy){const d=+b.dataset.dy;return pkSet(el,v&dayB(d)?v&~dayB(d):v|cross(v,0,d)[1],true)}
  pkSet(el,v^+b.dataset.fs,true);
}
let paint=null;
const brush=b=>{const el=b.closest('.pk'),v=+el.dataset.v,x=+b.dataset.fs;pkSet(el,paint.on?v|x:v&~x,false)};
addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-fs]');if(b){paint={on:b.getAttribute('aria-pressed')!=='true',el:b.closest('.pk')};brush(b)}});
addEventListener('pointermove',e=>{if(!paint)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-fs]');if(b&&(b.getAttribute('aria-pressed')==='true')!==paint.on)brush(b)});
const lay=()=>{if(paint){const el=paint.el;paint=null;pkSet(el,+el.dataset.v,true)}};addEventListener('pointerup',lay);addEventListener('pointercancel',lay);

/* ---------- crear la clase: código y cuatro preguntas ---------- */
const ME='c-yo',DOSIS=[[2,'Lo justo','Unas 2 horas a la semana'],[4,'Lo normal','Unas 4 horas a la semana'],[6,'A tope','6 horas a la semana o más']];
const guests=()=>SAMPLE.slice(1),R=()=>S.room;
let tick=0,hello='';
const seat=(s,c='')=>`<span class="seat ${c}">${face(s)}<small>${c.includes('mine')?'Tú':esc(s.name.split(' ')[0])}</small></span>`;
function clase(){
  clearInterval(tick);const r=R(),box=$('#klass');
  if(!r){box.innerHTML=`<div class="opening"><div class="stackv"><h1>Abre tu clase</h1><p style="font-size:18px">Pon el nombre de la asignatura y nada más. Tus alumnos entran con un código y cada uno responde lo suyo desde el móvil.</p><form id="newroom" class="stackv"><div><label class="l" for="rn">Asignatura</label><input type="text" id="rn" maxlength="40" required autocomplete="off"></div><button class="p">Abrir la clase</button></form></div><img src="img/cafe.webp" alt=""></div>`;return}
  box.innerHTML=`<div class="room"><div class="rhead"><h1>${esc(r.name)}</h1><p style="font-size:18px;margin-top:10px">Entrad en FOOR con este código</p><div class="code" role="img" aria-label="Código ${r.code.split('').join(' ')}">${r.code.split('').map(c=>`<span>${c}</span>`).join('')}</div><div class="btns" style="align-items:center"><button class="p" data-a="formar" id="bf"></button><button class="t" data-a="endroom">Abrir otra clase</button></div></div>
  <div class="phone"><div class="scr" id="phone"></div></div>
  <div class="rlist"><p id="cnt" class="cnt" role="status"></p><div class="seats" id="seats">${r.done?seat(r.me,'mine'):''}${guests().slice(0,r.n).map(s=>seat(s)).join('')}</div><p class="small" style="margin-top:18px">Boceto: los compañeros son inventados y entran solos. La entrada desde otros móviles todavía no está programada.</p></div></div>`;
  phone();count();
  const more=()=>{const s=guests()[r.n];if(!s||R()!==r)return clearInterval(tick);r.n++;$('#seats').insertAdjacentHTML('beforeend',seat(s,'new'));count();if(r.n===guests().length){save();if(r.done)phone()}};
  if(r.n<guests().length){if(calm()){while(r.n<guests().length)more()}else tick=setInterval(()=>$('#seats')&&!$('#v-clase').hidden?more():clearInterval(tick),260)}
}
function count(){const r=R(),n=r.n+(r.done?1:0),b=$('#bf');$('#cnt').innerHTML=`<b>${n}</b> ${n===1?'persona dentro':'personas dentro'}`;b.disabled=n<8;b.textContent=n<8?'Esperando a la clase':`Formar ${sizes(n,S.k).length} equipos`}
const best=(m,a,n)=>a.filter(s=>s.id!==m.id).map(s=>({s,f:fit(m,s)})).filter(x=>x.f.h).sort((a,b)=>b.f.h-a.f.h||b.f.v-a.f.v).slice(0,n);
function phone(){
  const r=R(),m=r.me,st=r.done?4:r.step,nav=(ok,t='Siguiente')=>`<div class="pnav">${st?'<button class="t" data-a="pback">Atrás</button>':''}<button class="p" data-a="pnext" id="pn1" ${ok?'':'disabled'}>${t}</button></div>`;
  const bars=st<4?`<div class="bars" role="img" aria-label="Pregunta ${st+1} de 4">${[0,1,2,3].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`:'';
  $('#phone').innerHTML=bars+[
    ()=>`<h2>¿Cómo te llamas?</h2><p>Vale un alias.</p><input type="text" id="mn" maxlength="24" autocomplete="off" aria-label="Tu nombre o alias" value="${esc(m.name)}"><div class="selfie">${face({...m,name:m.name||'Tú'})}<input type="file" id="mph" accept="image/*" class="vh"><label class="btn" for="mph">${pic(m)?'Cambiar foto':'Poner una foto'}</label></div><p class="small" id="mmsg">Opcional. No cuenta para formar equipos.</p>${nav(m.name)}`,
    ()=>`<h2>¿Cuándo sueles poder?</h2>${picker('yo',m.av)}${nav(m.av)}`,
    ()=>`<h2>¿Cuánto le vas a dedicar?</h2><p>Solo lo ve el profesor.</p><div class="opts">${DOSIS.map(([h,a,b])=>`<button data-a="pdose" data-h="${h}" aria-pressed="${m.hrs===h}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>${nav(m.hrs)}`,
    ()=>`<h2>¿Qué se te da mejor?</h2><p>Elige una cosa o dos.</p><div class="opts two2">${ROLES.map(x=>`<button data-a="prole" data-r="${x}" aria-pressed="${m.roles.includes(x)}"><b>${x}</b></button>`).join('')}</div>${nav(m.roles.length,'Entrar en la clase')}`,
    ()=>`<div class="in">${face(m)}<h2>Estás dentro, ${esc(m.name)}</h2><p>Tienes ${pop(m.av)*3} horas libres a la semana. ${best(m,guests().slice(0,r.n),1).length?'De momento, con quien más coincides es:':'Todavía no coincides con nadie: prueba a marcar alguna más.'}</p><ul class="tops">${best(m,guests().slice(0,r.n),3).map(({s,f})=>`<li>${face(s)}<b>${esc(s.name)}</b><span>${f.h*3} h en común</span></li>`).join('')}</ul><button data-a="pedit">Cambiar mis respuestas</button></div>`][st]();
}

/* ---------- perfil ---------- */
const me=()=>P(S.who)||cls()[0];
function setMe(p,soft){if(!S.cls)S.cls=SAMPLE.map(s=>({...s}));const m=S.cls.find(s=>s.id===me().id);Object.assign(m,p);S.who=m.id;if(!soft)S.ids=null;build();save()}
function poster(){
  const m=me();$('#poster').style.setProperty('--h',hue(m));
  $('#poster').innerHTML=`${big(m)}<input type="file" id="ph" accept="image/*"><label class="btn" for="ph">Cambiar foto</label><div class="cap"><h1>${esc(m.name)}</h1>${m.bio?`<p>${esc(m.bio)}</p>`:''}<div class="tagb">${m.roles.map(r=>ring(r,'w')).join('')}${(m.pr||[]).map(r=>ring(r,'w')).join('')}</div></div>`;
}
function perfil(){
  const m=me();$('#perf').innerHTML='<div class="prof"><div class="poster" id="poster"></div><div class="form" id="form"></div></div><div id="fits" style="margin-top:48px"></div>';poster();
  $('#form').innerHTML=`<div><label class="l" for="who">Estás viendo a</label><select id="who">${cls().map(s=>`<option value="${esc(s.id)}" ${s.id===m.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
  <div><label class="l" for="bio">Tu frase</label><input type="text" id="bio" maxlength="60" value="${esc(m.bio||'')}"></div>
  <div><h3 style="margin-bottom:4px">Tu papel en el grupo</h3><p class="small">Rodea dos: el que prefieres y el segundo.</p><div class="pick" style="margin-top:10px">${ROLES.map(r=>{const n=m.roles.indexOf(r)+1;return`<button data-a="role" data-r="${r}" ${n?`data-n="${n}"`:''} aria-pressed="${!!n}">${r}</button>`}).join('')}</div></div>
  <div><h3 style="margin-bottom:10px">Cuándo puedes quedar</h3>${picker('perfil',m.none?0:m.av)}</div>
  <div><label class="l" for="hrs">Horas a la semana que le dedicarás: <span id="gv">${m.hrs}</span></label><input type="range" id="hrs" min="1" max="10" step="1" value="${m.hrs}"><p class="small">Las ve el profesor. Tus compañeros solo saben que os vais a dedicar de forma parecida.</p></div>
  <div><label class="chk"><input type="checkbox" id="mex" ${m.ex?'checked':''}>Vengo de intercambio (opcional)</label><p class="small">La foto es voluntaria, la ve solo tu clase y no cuenta para formar equipos. ${pic(m)?'<button class="t" data-a="nophoto">Quitar la foto</button>':''}</p><p class="warn" id="phmsg" role="status"></p></div>`;
  fits();
}
function fits(){
  const m=me(),ti=tOf(m.id),f=facts(T[ti]),top=best(m,cls(),10);
  $('#fits').innerHTML=`<div class="who" style="border:0;flex-wrap:wrap">${pile(T[ti])}<div style="flex:1 1 260px"><h2>Tu equipo es el ${ti+1}</h2><p>${f.blocks?'Podéis quedar el '+list(slotsText(f.common))+'.':'No tenéis ninguna hora en común: marca algún hueco más.'}</p></div><button data-a="goteam" data-i="${ti}">Ver mi equipo</button></div>
  <h2 style="margin-top:34px">Con quién encajas</h2><p style="margin-top:6px">De tus ${pop(m.av)*3} horas libres a la semana, ${top.length?'estas son las que compartes con cada persona, de más a menos.':'ninguna coincide todavía con las de tus compañeros. Marca alguna más.'}</p><div class="reel" tabindex="0" role="group" aria-label="Personas con las que encajas">${top.map(({s,f})=>`<button class="pc" data-a="see" data-id="${esc(s.id)}" style="--h:${hue(s)}">${big(s)}<em>${f.h*3} h en común</em><div><h3>${esc(s.name)}</h3><p>${s.roles[0]?esc(s.roles[0])+'. ':''}${f.g<=1?'Se dedicará como tú':'Su dedicación es distinta'}.</p></div></button>`).join('')}</div>`;
}
async function shot(file){
  const b=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.max(480/b.width,580/b.height);c.width=480;c.height=580;
  c.getContext('2d').drawImage(b,(480-b.width*k)/2,(580-b.height*k)/3,b.width*k,b.height*k);return c.toDataURL('image/jpeg',.8);
}
const BADPIC='No he podido abrir esa imagen. Prueba con otra foto.';
async function photo(file){try{S.photos[me().id]=await shot(file);save();perfil();$('#phmsg').textContent='Foto cambiada. Se queda en este navegador.'}catch{$('#phmsg').textContent=BADPIC}}
async function selfie(file){try{S.photos[ME]=await shot(file);save();phone()}catch{$('#mmsg').textContent=BADPIC}}

/* ---------- mi equipo ---------- */
const TASKS=[['Leer el enunciado y anotar dudas',2],['Repartir la búsqueda de fuentes',4],['Primer borrador del índice',7],['Revisión cruzada entre dos',12],['Ensayo de la presentación',14]];
const tkey=()=>S.ids[S.team].join('.');
const tasks=()=>S.tasks[tkey()]||(S.tasks[tkey()]=TASKS.map(([t,d],i)=>({t,due:day(d),o:S.ids[S.team][i%S.ids[S.team].length],ok:i===0})));
const DEAL=['Contestamos en menos de 24 horas entre semana.','Quien no pueda venir avisa el día antes y propone otra hora.','Cada tarea tiene un responsable y una fecha; la cierra esa persona.','La entrega final la confirmamos todos.','Si alguien falla dos veces, lo hablamos juntos. Si sigue igual, avisamos al profesor.'];
const RATE=['Hace su parte','Viene y contesta','Ayuda al resto'];
function espacio(){
  const t=T[S.team],f=facts(t),who=id=>t.find(s=>s.id===id),ts=tasks(),k=tkey(),deal=S.deal[k]||DEAL,rt=S.rate[k]||{},done=ts.filter(q=>q.ok).length,p=ts.length?done/ts.length:0,sl=slotsText(f.common);
  $('#space').innerHTML=`<div class="cover band" style="background-image:url(img/mesa.webp)"><div>${pile(t)}<h1 style="margin-top:14px">Equipo ${S.team+1}</h1><p style="font-size:18px;margin-top:6px">${esc(list(t.map(nick)))}</p>
   <div class="next"><div><b>Próxima reunión</b><br><span class="big" style="font-size:26px">${sl.length?sl[0][0].toUpperCase()+sl[0].slice(1):'Sin hueco común: en línea'}</span></div><div style="display:flex;gap:18px;align-items:center"><label class="vh" for="tm">Elegir equipo</label><select id="tm">${T.map((_,i)=>`<option value="${i}" ${i===S.team?'selected':''}>Equipo ${i+1}</option>`).join('')}</select><div class="prog" style="--v:${p*100}%" role="img" aria-label="${done} de ${ts.length} tareas hechas"><span>${done}/${ts.length}</span></div></div></div></div></div>
  <div class="band"><div class="two"><div><h2>Tareas con dueño</h2><div style="margin-top:12px">${ts.map((q,i)=>{const o=who(q.o);return`<div class="task ${q.ok?'ok':''}"><input type="checkbox" id="tk${i}" data-tk="${i}" ${q.ok?'checked':''} aria-label="Hecha: ${esc(q.t)}">${o?face(o):'<span></span>'}<label for="tk${i}">${q.ok?`<s>${esc(q.t)}</s>`:`<b>${esc(q.t)}</b>`}<small>${o?esc(nick(o)):'Sin asignar'}, ${fdate(q.due)}${!q.ok&&q.due<day()?' (con retraso)':''}</small></label><button class="t" data-a="deltask" data-i="${i}" aria-label="Quitar ${esc(q.t)}">Quitar</button></div>`}).join('')}</div>
   <form id="addtask" class="stackv" style="margin-top:22px"><div><label class="l" for="nt">Nueva tarea</label><input type="text" id="nt" maxlength="90" required></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div><label class="l" for="no">Responsable</label><select id="no">${t.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></div><div><label class="l" for="nd">Para el</label><input type="date" id="nd" value="${day(5)}"></div></div><button class="p">Añadir tarea</button></form></div>
  <div class="stackv"><h2>Acuerdo del equipo</h2><p>${f.blocks?`Tenéis ${f.blocks*3} horas en común: ${list(sl)}. Reservad la misma cada semana.`:'No hay ninguna hora en común. Acordad una reunión en línea o pedid un cambio.'} Se firma antes de empezar.</p><textarea id="deal" rows="12" aria-label="Acuerdo del equipo">${esc(deal.join('\n'))}</textarea><div class="btns"><button data-a="copydeal">Copiar acuerdo</button></div></div></div>
  <div style="margin-top:48px"><h2>Valoración entre compañeros</h2><p style="margin-top:10px">En la semana 3, a mitad y al final. El equipo ve solo su media y el profesor ve los avisos. Aquí se muestra la media de cada uno.</p>
  <div class="rates">${t.map((s,i)=>{const v=RATE.map((_,j)=>rt[s.id+j]??4),a=v.reduce((x,y)=>x+y,0)/v.length;return`<div class="rate"><div class="who">${face(s)}<div><b>${esc(s.name)}</b><small class="${a<3?'warn':''}">${a<3?'Conviene hablarlo ya':'Todo en orden'}</small></div></div>${RATE.map((r,j)=>`<fieldset><legend>${r}</legend><div class="pips">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rt${i}${j}" id="rt${i}${j}${n}" value="${n}" data-rt="${esc(s.id+j)}" ${n===v[j]?'checked':''} aria-label="${n} de 5"><span class="${n<=v[j]?'on':''}"></span></label>`).join('')}</div></fieldset>`).join('')}</div>`}).join('')}</div></div></div>`;
}

/* ---------- campus ---------- */
const E=id=>SAMPLE.find(s=>s.id===id);
function campus(){
  const every=[...PLANS,...S.plans].sort((a,b)=>(a.d-b.d)||a.h.localeCompare(b.h)),tags=[...new Set(every.flatMap(p=>p.t))],q=S.filter,m=me(),sh=every.filter(p=>!q||p.t.includes(q)).sort((a,b)=>(b.id==='p4')-(a.id==='p4'));
  $('#campus').innerHTML=`<div class="next" style="margin:0"><div><h1>Esta semana en el campus</h1><p style="font-size:18px;margin-top:10px">Apúntate y conoce a gente fuera de clase.</p></div><button class="p" data-a="newplan">Proponer un plan</button></div>
  <div class="chips">${['',...tags].map(t=>`<button data-a="tag" data-t="${esc(t)}" aria-pressed="${q===t}">${esc(t||'Todos')}</button>`).join('')}</div>
  <div class="evs">${sh.map(p=>{const j=S.join[p.id]??!!p.go?.includes(m.id),go=(p.go||[]).map(E).filter(s=>s&&s.id!==m.id),n=go.length+(j?1:0),d=asDate(day(p.d));return`<article class="ev">${p.img?`<img src="img/${p.img}.webp" alt="">`:''}<span class="when"><b>${d.getDate()}</b>${d.toLocaleDateString('es-ES',{month:'short'})}</span><div><h3>${esc(p.n)}</h3><p>${esc(d.toLocaleDateString('es-ES',{weekday:'long'}).replace(/^./,c=>c.toUpperCase()))}, ${esc(p.h)}. ${esc(p.w)}</p><div class="row"><span style="display:flex;gap:10px;align-items:center">${pile([...go.slice(0,3),...(j?[m]:[])],s=>j&&s===m&&fresh===p.id?'new':'')}<b>${n===1?'1 persona':n+' personas'}</b></span><button data-a="join" data-id="${esc(p.id)}" aria-pressed="${j}">${j?'Vas':'Me apunto'}</button></div></div></article>`}).join('')}</div>
  <h2 style="margin-top:52px">Tablón colaborativo</h2><div class="items">${BOARD.map(b=>`<article class="item"><img src="img/${b.img}.webp" alt=""><div><h3>${b.n}</h3>${ring(b.m,b.m==='Trueque'?'o':'')}</div><p>${b.t}</p><div class="who">${face(E(b.by))}<span>${esc(E(b.by).name)}</span></div></article>`).join('')}</div>
  <p class="small" style="margin-top:22px">Planes, anuncios y personas de ejemplo, basados en los bocetos del TFG.</p>`;
}
let fresh='';
const newplan=()=>open('Proponer un plan',`<form id="addplan" class="stackv"><div><label class="l" for="pn">Qué</label><input type="text" id="pn" maxlength="60" required></div><div><label class="l" for="pw">Dónde</label><input type="text" id="pw" maxlength="60" required></div><div><label class="l" for="pt">Etiqueta</label><input type="text" id="pt" maxlength="20" required></div><div class="btns"><button class="p">Añadir plan</button><button type="button" data-a="close">Cancelar</button></div></form>`);

/* ---------- navegación ---------- */
const V={clase,equipos,perfil,espacio,campus};
function show(){
  const h=location.hash.slice(1),v=V[h]?h:'equipos';
  Object.keys(V).forEach(k=>$('#v-'+k).hidden=k!==v);
  $$('.top nav a').forEach(a=>a.hash==='#'+(v==='clase'?'equipos':v)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  V[v]();
}
const go=h=>{$('#dlg').close();if(location.hash==='#'+h)show();else location.hash=h};
const A={
  close:()=>$('#dlg').close(),klass(){go('clase');scrollTo(0,0)},
  endroom(){S.room=null;delete S.photos[ME];save();clase();$('#rn').focus()},
  pback(){R().step--;phone()},pedit(){const r=R();r.done=false;r.step=0;$('.seat.mine')?.remove();count();phone()},
  pnext(){const r=R(),m=r.me;if(r.step<3){r.step++;save();phone();$('#phone h2').setAttribute('tabindex','-1');$('#phone h2').focus({preventScroll:true});return}
    r.done=true;save();$('#seats').insertAdjacentHTML('afterbegin',seat(m,'mine new'));count();phone();party()},
  pdose(b){R().me.hrs=+b.dataset.h;save();A.pnext()},
  prole(b){const m=R().me,x=b.dataset.r;m.roles=m.roles.includes(x)?m.roles.filter(y=>y!==x):[...m.roles,x].slice(-2);save();phone();$(`#phone [data-r="${x}"]`).focus()},
  formar(){const r=R();clearInterval(tick);S.cls=[...(r.done?[{...r.me,roles:[...r.me.roles]}]:[]),...guests().slice(0,r.n).map(s=>({...s}))];S.who=S.cls[0].id;r.made=true;redo();
    const t=r.done&&T[tOf(ME)];hello=t?`Estás en el equipo ${tOf(ME)+1}, con ${list(t.filter(s=>s.id!==ME).map(nick))}.`:'';S.team=t?tOf(ME):0;save();intro=true;go('equipos');scrollTo(0,0)},
  shuffle(){snap();S.seed++;S.ids=null;sel=null;mode='foor';build();said='Otra propuesta con las mismas reglas. Todos vuelven a tener sus cambios.';save();all()},
  copyteams:b=>copy(teamsText(),b),pick:b=>pick(b.dataset.id),unpick(){sel=null;stage();barra()},team:b=>team(+b.dataset.i),prof,
  see(b){S.who=b.dataset.id;sel=null;save();go('perfil');scrollTo(0,0)},goteam(b){S.team=+b.dataset.i;save();go('espacio');scrollTo(0,0)},
  send(){const x=P(ask.a),y=P(ask.b);open(`Esto le llega a ${esc(nick(y))}`,duo(y,x)+`<p style="font-size:18px">${esc(nick(x))} te propone cambiaros el sitio. Pasarías del equipo ${tOf(y.id)+1} al ${tOf(x.id)+1}, que tendría ${facts(swapT(x.id,y.id)[tOf(x.id)]).blocks*3} horas en común contigo.</p><p class="small" style="margin:10px 0 18px">En este boceto contestas tú por ${esc(nick(y))}.</p><div class="btns"><button class="p" data-a="accept">Aceptar</button><button data-a="refuse">No, gracias</button></div>`)},
  accept(){const{a,b}=ask,i=tOf(a),j=tOf(b),h=k=>facts(T[k]).blocks*3,p=[h(i),h(j)];if(!left(a)||!left(b))return;snap();
    S.ids=S.ids.map(t=>t.map(q=>q===a?b:q===b?a:q));S.used={...S.used,[a]:(S.used[a]||0)+1,[b]:(S.used[b]||0)+1};S.log=[...S.log,[a,b,i,j]];build();sel=null;
    said=`${nick(P(a))} y ${nick(P(b))} se han cambiado. En común: equipo ${i+1}, de ${p[0]} a ${h(i)} horas; equipo ${j+1}, de ${p[1]} a ${h(j)}.`;save();$('#dlg').close();refresh()},
  refuse(){sel=null;said=`${nick(P(ask.b))} ha dicho que no. Nadie gasta cambios y no se piden motivos.`;$('#dlg').close();stage();barra()},
  lock(){S.closed=true;S.log=[];S.used={};undo=[];sel=null;said='Equipos cerrados. Se ha borrado la lista de cambios.';save();$('#dlg').close();refresh();party()},
  reopen(){S.closed=false;said='Los cambios vuelven a estar abiertos.';save();$('#dlg').close();refresh()},
  undo(){Object.assign(S,undo.pop());said='';sel=null;mode='foor';build();save();all()},
  wipe(){S.cls=null;S.room=null;S.who='e0';S.tasks={};S.deal={};S.rate={};S.photos={};redo();all()},
  role(b){const r=b.dataset.r,m=me();setMe({roles:m.roles.includes(r)?m.roles.filter(x=>x!==r):[...m.roles,r].slice(-2)});perfil();$(`[data-r="${r}"]`).focus()},
  nophoto(){S.photos[me().id]='';save();perfil()},
  deltask(b){tasks().splice(+b.dataset.i,1);save();espacio()},copydeal:b=>copy($('#deal').value,b),newplan,
  tag(b){S.filter=b.dataset.t;save();campus()},join(b){const i=b.dataset.id;S.join[i]=b.getAttribute('aria-pressed')!=='true';fresh=i;save();campus();fresh='';$(`[data-a=join][data-id="${CSS.escape(i)}"]`)?.focus()}
};
document.addEventListener('click',e=>{if(e.target===$('#dlg'))return $('#dlg').close();
  const pb=e.target.closest('[data-fr],[data-dy],[data-fs]');if(pb){if(!pb.dataset.fs||!e.detail)pkTap(pb);return}
  const b=e.target.closest('[data-a]');if(!b||!A[b.dataset.a])return;if(skip&&b.dataset.a==='pick'){skip=false;return}A[b.dataset.a](b)});
$('#dlg').addEventListener('close',()=>{if(sel&&ask){sel=null;stage();barra()}ask=null});
const rule=()=>{redo();marks();stage();barra();note();$('#mode-foor').checked=true};
document.addEventListener('change',e=>{const t=e.target,n=t.name;
  if(n==='mode'){mode=t.value;sel=null;said='';refresh()}
  else if(n==='k'){S.k=+t.value;rule()}
  else if(n==='wt'||n==='wg'||n==='wr'){S.w[{wt:'time',wg:'effort',wr:'role'}[n]]=+t.value;rule()}
  else if(t.id==='ex'){S.w.ex=t.checked?1:0;rule()}
  else if(t.id==='hide'){S.hide=t.checked;save()}
  else if(t.id==='who'){S.who=t.value;save();perfil();$('#who').focus()}
  else if(t.id==='mph'){t.files[0]&&selfie(t.files[0])}
  else if(t.id==='ph'){t.files[0]&&photo(t.files[0])}
  else if(t.id==='mex'){setMe({ex:t.checked});fits()}
  else if(t.id==='tm'){S.team=+t.value;save();espacio();$('#tm').focus()}
  else if(t.dataset.tk){const ts=tasks();ts[+t.dataset.tk].ok=t.checked;save();const i=t.id;espacio();$('#'+i).focus({preventScroll:true});if(t.checked&&ts.every(q=>q.ok))party()}
  else if(t.dataset.rt){(S.rate[tkey()]??={})[t.dataset.rt]=+t.value;save();const i=t.id;espacio();$('#'+i).focus({preventScroll:true})}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='hrs'){$('#gv').textContent=t.value;setMe({hrs:+t.value});fits()}
  if(t.id==='mn'){R().me.name=t.value.trim();$('#pn1').disabled=!R().me.name;const f=$('.selfie .face');if(!f.querySelector('img'))f.textContent=(R().me.name||'Tú').slice(0,1).toUpperCase();save()}
  if(t.id==='bio'){setMe({bio:t.value.trim()},true);poster()}
  if(t.id==='deal'){S.deal[tkey()]=t.value.split('\n');save()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mn'&&R().me.name)A.pnext()});
document.addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id==='newroom'){S.room={name:$('#rn').value.trim(),code:String(1000+Math.random()*9000|0),n:0,step:0,done:false,made:false,me:{id:ME,name:'',hrs:0,roles:[],av:0,ex:false,bio:''}};save();clase();scrollTo(0,0)}
  if(e.target.id==='addtask'){tasks().push({t:$('#nt').value.trim(),due:$('#nd').value||day(5),o:$('#no').value,ok:false});save();espacio();$('#nt').focus()}
  if(e.target.id==='addplan'){const id='u'+Date.now();S.plans.push({id,n:$('#pn').value.trim(),w:$('#pw').value.trim(),t:[$('#pt').value.trim()],d:3,h:'18:00'});S.join[id]=true;S.filter='';save();$('#dlg').close();campus()}
});
addEventListener('hashchange',()=>{show();scrollTo(0,0)});
$('#foot').innerHTML=`<p>${FOOT}</p><details><summary>Créditos de las fotos</summary><p>Fotos de Unsplash, con licencia gratuita que permite usarlas sin pedir permiso. Son modelos: no son estudiantes de esta clase ni tienen relación con FOOR. Autores: ${CREDITS.map(([n,u])=>`<a href="https://unsplash.com/photos/${u}">${esc(n)}</a>`).join(', ')}.</p></details>`;
function start(d){
  let prev=null;
  try{const o=d&&d.w?d:JSON.parse(localStorage.getItem(KEY));if(o&&o.w){S={...S,...o};if(o.v!==3&&o.ids&&!o.log?.length)prev=o.ids}}catch{}
  S.v=3;
  /* Quien guardó el primer boceto recupera ahora las fotos y las frases. */
  if(S.cls)S.cls=S.cls.map(s=>{const e=s.id[0]==='e'&&E(s.id);return e?{...e,...s,name:e.name,img:e.img,bio:s.bio??e.bio}:s});
  /* Los intercambios de antes de la regla de dos cambios no cuentan: se parte de la propuesta y se pueden recuperar. */
  if(prev)S.ids=null;build();
  const flat=a=>a.map(t=>[...t].sort().join()).join('|');
  if(prev&&prev.flat().length===cls().length&&flat(prev)!==flat(S.ids)){undo.push({ids:prev,used:{},log:[],closed:false});said='Empiezas con la propuesta de FOOR. Con Deshacer vuelves al reparto que tenías.'}
  show();
}
start();
})();

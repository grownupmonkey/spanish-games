/* ===== Game engine: map -> stops -> dialogue steps. Data comes from GAME, INTRO, STOPS, NPC, SCENES. ===== */
(function(){
const $=s=>document.querySelector(s);
const SPEAK_ICON=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
let P=null, PR=null, stop=null, stepI=0, mistakes=0;
const ALL=[Object.assign({id:'intro',name:GAME.introName||'Llegada',sub:'La misión',scene:'map'},INTRO)].concat(STOPS);
const MAP_LABELS=GAME.mapLabels||'';

function save(){ P.prog=P.prog||{}; P.prog[GAME.id]=PR; Store.set(P); }
function starsFor(m){ return m<=1?3:m<=3?2:1; }
function show(id){ ['scrCreate','scrMap','scrStop','scrEnd'].forEach(s=>$('#'+s).hidden=(s!==id)); window.scrollTo({top:0}); }
function toast(t){ const el=$('#toast'); el.textContent=t; el.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>el.hidden=true,2600); }

/* ---------- text with costeño glosses ---------- */
function rich(s){
 s=fmt(s,P);
 return esc(s).replace(/\[\[([^|\]]+)\|([^|\]]+)\|([^\]]+)\]\]/g,(m,w,std,en)=>{
  const key=w.toLowerCase();
  return `<button type="button" class="qc" data-std="${std}" data-en="${en}">${w}</button>`;
 });
}
function plain(s){ return fmt(s,P).replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g,'$1'); }
function updateCount(){ $('#carnetCount').textContent=PR.clues.length+Object.keys(PR.qc).length; }
document.addEventListener('click',e=>{
 const q=e.target.closest('.qc'), pop=$('#pop');
 if(!q){ pop.hidden=true; return; }
 const key=q.textContent.toLowerCase(); if(PR&&!PR.qc[key]){ PR.qc[key]=[q.textContent,q.dataset.std,q.dataset.en]; save(); updateCount(); }
 pop.innerHTML=`<b>${esc(q.textContent)}</b> = ${esc(q.dataset.std)}<br><span style="opacity:.8">${esc(q.dataset.en)}</span>`;
 pop.hidden=false; const r=q.getBoundingClientRect();
 pop.style.left=Math.min(window.innerWidth-270,Math.max(8,r.left))+'px'; pop.style.top=(r.bottom+8)+'px';
});

/* ---------- voice: one Spanish voice only (Natural/Online, then Google; es-MX > es-US > es-419 > es-ES). Never an English voice. ---------- */
let VOICE=null;
function rankVoice(v){ const l=v.lang.replace('_','-'), n=v.name||'';
 let r=/natural|online/i.test(n)?0:/google/i.test(n)?10:20;
 r+=/^es-MX/i.test(l)?0:/^es-US/i.test(l)?1:/^es-419/i.test(l)?2:/^es-ES/i.test(l)?3:4; return r; }
function pickVoice(){ if(!('speechSynthesis' in window)) return; const es=speechSynthesis.getVoices().filter(x=>/^es/i.test(x.lang));
 VOICE=es.sort((a,b)=>rankVoice(a)-rankVoice(b))[0]||null; document.body.classList.toggle('no-tts',!VOICE); syncText(); }
/* 30-3Y: audio first. People's lines are hidden until the student turns on text (or this computer has no Spanish voice). */
let voicesSettled=false; setTimeout(()=>{ voicesSettled=true; syncText(); },1500);
function textShown(){ return $('#optText').checked||(voicesSettled&&!VOICE)||!('speechSynthesis' in window); }
function syncText(){ const on=textShown(); document.body.classList.toggle('show-text',on); if(PR&&on){ PR.textUsed=PR.textUsed||($('#optText').checked?'student':'novoice'); } }
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; } else document.body.classList.add('no-tts');
function speak(text,who){
 if(!('speechSynthesis' in window)) return;
 pickVoice(); if(!VOICE) return;
 speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(plain(text));
 u.lang=VOICE.lang; u.voice=VOICE; u.rate=.95; u.pitch=(NPC[who]&&NPC[who].pitch)||1;
 speechSynthesis.speak(u);
}

/* ---------- creator ---------- */
function ensureProfile(then){
 P=Store.get();
 if(P&&P.name){ then(); return; }
 show('scrCreate'); mountCreator($('#scrCreate'),p=>{P=p; then();});
}

/* ---------- map ---------- */
function renderMap(){
 show('scrMap');
 $('#mapSvg').innerHTML=sceneMap();
 const nextI=PR.i;
 const ov=$('#mapOverlay');
 ov.innerHTML=MAP_LABELS
  +STOPS.map((s,k)=>{ const i=k+1, [x,y]=MAP_PINS[s.id], st=i<nextI?'done':i===nextI?'next':'locked';
   return `<button class="pin ${st}" style="left:${x/9.6}%;top:${y/5.4}%" data-i="${i}" ${st==='next'?'':'disabled'} aria-label="${s.name}${st==='done'?' (hecha)':''}"><span class="dot"><i>${st==='done'?'✓':i}</i></span><span class="lbl">${s.name}</span></button>`; }).join('');
 ov.querySelectorAll('.pin.next').forEach(b=>b.addEventListener('click',()=>travel(+b.dataset.i)));
 $('#mapLede').innerHTML=esc(fmt(GAME.lede,P))+(GAME.ledeEn?`<span class="en">${esc(fmt(GAME.ledeEn,P))}</span>`:'');
 $('#mapSvg').setAttribute('aria-label',GAME.mapAria||'Mapa');
 $('#missionList').innerHTML=STOPS.map((s,k)=>{const i=k+1, st=i<nextI?'done':i===nextI?'next':'';
  return `<li class="${st}"><span class="n">${st==='done'?'✓':i}</span><span>${s.name}<small>${s.sub}</small></span><span class="st">${PR.stars[s.id]?'★'.repeat(PR.stars[s.id]):''}</span></li>`;}).join('');
 const nx=STOPS[nextI-1];
 $('#mapAction').innerHTML= nx?`<button class="btn accent" id="goNext" type="button">Ir a: ${nx.name}</button>`:'';
 if(nx) $('#goNext').addEventListener('click',()=>travel(nextI));
}
function travel(i){ toast(ALL[i].toast||`Rumbo a: ${ALL[i].name}`); runStop(i); }

/* ---------- stop ---------- */
function runStop(i){
 stop=ALL[i]; stepI=0; mistakes=0; PR.cur=i;
 show('scrStop');
 const svg=$('#stageSvg');
 svg.ondrop=svg.onclick=svg.ondragover=null;
 if(stop.page){ PR.comic=PR.comic||{}; PR.comic[stop.id]={placed:[null,null,null,null],bubbles:{}}; }
 svg.innerHTML = stop.scene==='map' ? sceneMap() : stop.page ? comicSVG() : SCENES[stop.id](P);
 svg.setAttribute('aria-label', stop.name);
 const ov=$('#stageOverlay');
 ov.innerHTML = stop.scene==='map' ? MAP_LABELS : '';
 if(stop.sign){ const [l,t,w,h]=stop.signPos; ov.innerHTML+=`<div class="sign" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">${esc(stop.sign)}</div>`; }
 (stop.signs||[]).forEach(([txt,l,t,w,h,cls])=>{ ov.innerHTML+=`<div class="sign ${cls||''}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">${esc(txt)}</div>`; });
 $('#stopName').textContent=stop.name; $('#stopSub').textContent=stop.sub; $('#stopStars').textContent='';
 setNpc(stop.who);
 $('#log').innerHTML=''; $('#act').innerHTML='';
 step();
}
function setNpc(id){ const n=NPC[id]; $('#npcFace').innerHTML=faceSVG(n.look); $('#npcName').textContent=n.name; $('#npcRole').textContent=n.role; }
function scrollLog(){ const l=$('#log'); l.scrollTop=l.scrollHeight; }
function npcBubble(who,text,en){
 const n=NPC[who]; const row=document.createElement('div'); row.className='row npc';
 row.innerHTML=`<div class="mini">${faceSVG(n.look)}</div><div class="bubble"><span class="who">${esc(n.name)}</span><span class="tx">${rich(text)}</span><span class="aud"><span class="wave">${Array.from({length:18},(_,i)=>`<i style="height:${5+Math.abs(Math.sin(i*1.7+text.length))*14}px"></i>`).join('')}</span></span><button class="say" type="button" aria-label="Escuchar otra vez">${SPEAK_ICON}</button>${en?`<span class="en">${esc(fmt(en,P))}</span>`:''}</div>`;
 row.querySelector('.say').addEventListener('click',()=>speak(text,who));
 $('#log').appendChild(row); scrollLog();
 if($('#optVoice').checked) speak(text,who);
}
function meBubble(text){
 const row=document.createElement('div'); row.className='row me';
 row.innerHTML=`<div class="mini">${faceSVG(playerLook(P,GAME.playerExtra))}</div><div class="bubble">${esc(fmt(text,P))}</div>`;
 $('#log').appendChild(row); scrollLog();
}
function contBtn(label,fn){
 const b=document.createElement('button'); b.className='btn primary cont'; b.type='button'; b.textContent=label||'Continuar'; b.addEventListener('click',fn);
 $('#act').innerHTML=''; $('#act').appendChild(b); b.focus({preventScroll:true});
}
function promptHTML(s){ return `<p class="prompt">${esc(fmt(s.prompt,P))}</p>${s.en?`<p class="en">${esc(fmt(s.en,P))}</p>`:''}`; }
function feedback(kind,fr,en){ let fb=$('#act .fb'); if(!fb){ fb=document.createElement('div'); $('#act').appendChild(fb);} fb.className='fb '+kind; fb.innerHTML=esc(fmt(fr,P))+(en?`<span class="en">${esc(fmt(en,P))}</span>`:''); }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
const PRAISE=['¡Muy bien!','¡Excelente!','¡Perfecto!','¡Bien hecho!','¡Eso es!','¡Exacto!'];

/* ---------- comic pages (Bruxelles): stage shows a 2x2 page; panels and bubbles fill in ---------- */
const FRAMES=[[20,20],[490,20],[20,280],[490,280]], FW=450, FH=240;
function comicState(){ PR.comic=PR.comic||{}; return PR.comic[stop.id]=PR.comic[stop.id]||{placed:[null,null,null,null],bubbles:{}}; }
function wrapWords(t,n){ const w=String(t).split(' '), out=[]; let line=''; w.forEach(x=>{ if((line+' '+x).trim().length>n){ if(line) out.push(line); line=x; } else line=(line+' '+x).trim(); }); if(line) out.push(line); return out; }
function bubbleSVG(b,txt,solved){
 const fs=b.fs||16, lines=wrapWords(txt,b.chars||Math.round(b.w/(fs*.52))), h=lines.length*fs*1.18+16, tx=b.tail==='r'?b.x+b.w-30:b.x+30;
 return `<g class="bub"><path d="M${b.x+12},${b.y} H${b.x+b.w-12} Q${b.x+b.w},${b.y} ${b.x+b.w},${b.y+12} V${b.y+h-12} Q${b.x+b.w},${b.y+h} ${b.x+b.w-12},${b.y+h} H${tx+10} L${tx+(b.tail==='r'?14:-6)},${b.y+h+18} L${tx-4},${b.y+h} H${b.x+12} Q${b.x},${b.y+h} ${b.x},${b.y+h-12} V${b.y+12} Q${b.x},${b.y} ${b.x+12},${b.y} Z" fill="#fff" stroke="#1F2433" stroke-width="2"/>
 <text font-family="'Comic Neue','Comic Sans MS','Chalkboard SE',Inter,sans-serif" font-size="${fs}" font-weight="${solved?700:400}" fill="${solved?'#1F2433':'#9AA3AE'}">${lines.map((l,i)=>`<tspan x="${b.x+10}" y="${b.y+8+fs*(i+1)*1.1}">${esc(l)}</tspan>`).join('')}</text></g>`;
}
function panelSVG(p,withBubbles,cs,pi,caption){
 let s=`<svg x="0" y="0" width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}" overflow="hidden">${PANEL_ART[p.art](P)}`;
 if(withBubbles) (p.bubbles||[]).forEach((b,j)=>{ const solved=cs.bubbles[`${pi}-${j}`]; s+=bubbleSVG(b,solved?fmt((b.lead||'')+b.text,P):(b.lead?fmt(b.lead,P)+'…':'…'),solved); });
 const cap=wrapWords(fmt(caption||p.caption||'',P),46); const ch=cap.length*17+10;
 s+=`<rect x="0" y="0" width="${Math.min(FW,Math.max(...cap.map(l=>l.length))*8.2+20)}" height="${ch}" fill="#FFE98A" stroke="#1F2433" stroke-width="2"/><text font-family="Inter,Arial,sans-serif" font-size="14" font-weight="600" fill="#1F2433">${cap.map((l,i)=>`<tspan x="9" y="${19+i*17}">${esc(l)}</tspan>`).join('')}</text>`;
 return s+'</svg>';
}
function comicSVG(pg,cs){
 pg=pg||stop.page; cs=cs||comicState(); const arranged=!!cs.done;
 let s=`<rect width="960" height="540" fill="#F4F1E8"/><rect width="960" height="540" fill="url(#bdDots)" opacity=".5"/>`;
 FRAMES.forEach(([x,y],k)=>{ const id=cs.placed[k], p=id&&pg.panels.concat(pg.decoys||[]).find(q=>q.id===id);
  s+=`<g transform="translate(${x} ${y})" data-frame="${k}"><rect x="4" y="5" width="${FW}" height="${FH}" fill="#1F2433" opacity=".25"/>`;
  s+= p ? panelSVG(p,arranged,cs,k,pg.panels[k].caption) : `<rect width="${FW}" height="${FH}" fill="#FFFFFF"/><rect x="10" y="10" width="${FW-20}" height="${FH-20}" fill="none" stroke="#C3CCD6" stroke-width="2" stroke-dasharray="8 8"/><text x="${FW/2}" y="${FH/2+16}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="48" font-weight="700" fill="#D5DCE3">${k+1}</text>`;
  s+=`<rect width="${FW}" height="${FH}" fill="none" stroke="#1F2433" stroke-width="4"/></g>`; });
 return s;
}
function renderComic(){ $('#stageSvg').innerHTML=comicSVG(); }
function thumbSVG(p){ return `<svg viewBox="0 0 ${FW} ${FH}" aria-hidden="true"><svg width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}" overflow="hidden">${PANEL_ART[p.art](P)}</svg><rect width="${FW}" height="${FH}" fill="none" stroke="#1F2433" stroke-width="6"/></svg>`; }
/* ---------- helpers for the newer step types ---------- */
const DOCS=[];
function docLink(){ return document.querySelector('#log .doc')?`<p class="doclink"><button type="button" class="linkbtn" onclick="document.querySelector('#log .doc:last-of-type')?.scrollIntoView({behavior:'smooth',block:'center'})">Releer el documento</button></p>`:''; }
function next(){ stepI++; step(); }
function wrong(){ mistakes++; }

function step(){
 const s=stop.steps[stepI];
 if(!s){ finishStop(); return; }
 const act=$('#act'); act.innerHTML='';
 if(s.t==='npc'){
  const who=s.who||stop.who; if(who!==stop.who||$('#npcName').textContent!==NPC[who].name) setNpc(who);
  npcBubble(who,s.text,s.en); contBtn('Continuar',next);
 }
 else if(s.t==='choice'){
  act.innerHTML=promptHTML(s)+`<div class="opts"></div>`;
  const box=act.querySelector('.opts');
  shuffle(s.opts).forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.textContent=fmt(o.txt,P);
   b.addEventListener('click',()=>{
    if(o.ok){ b.classList.add('right'); box.querySelectorAll('button').forEach(x=>x.disabled=true); meBubble(o.txt); feedback('ok',PRAISE[Math.floor(Math.random()*PRAISE.length)]); setTimeout(next,750); }
    else{ b.classList.add('wrong'); b.disabled=true; wrong(); feedback('err',o.why||'Inténtalo otra vez.',o.whyEn); }
   }); box.appendChild(b); });
 }
 else if(s.t==='fill'){
  act.innerHTML=promptHTML(s)+`<p class="sentence">${esc(fmt(s.before,P))} <span class="blank">?</span> ${esc(fmt(s.after,P))}</p><div class="optrow"></div>`;
  const box=act.querySelector('.optrow');
  shuffle(s.opts).forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.textContent=o;
   b.addEventListener('click',()=>{
    if(o===s.ans){ b.classList.add('right'); box.querySelectorAll('button').forEach(x=>x.disabled=true); act.querySelector('.blank').textContent=o;
     const joined=(fmt(s.before,P)+' '+o+' '+fmt(s.after,P)).replace(/\s+/g,' ').replace(/ ([!?.,])/g,'$1');
     meBubble(joined); feedback('ok',PRAISE[Math.floor(Math.random()*PRAISE.length)]); setTimeout(next,750); }
    else{ b.classList.add('wrong'); b.disabled=true; wrong(); feedback('err',(s.why&&s.why[o])||'Inténtalo otra vez.'); }
   }); box.appendChild(b); });
 }
 else if(s.t==='order'){
  const items=s.items.map(x=>fmt(x,P)); let k=0;
  act.innerHTML=promptHTML(s)+`<ol class="orderBuilt"></ol><div class="opts"></div>`;
  const built=act.querySelector('.orderBuilt'), box=act.querySelector('.opts');
  shuffle(items).forEach(it=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.textContent=it;
   b.addEventListener('click',()=>{
    if(it===items[k]){ k++; const li=document.createElement('li'); li.textContent=it; built.appendChild(li); b.remove(); act.querySelector('.fb')?.remove();
     if(k===items.length){ meBubble(items.join(' ')); feedback('ok',s.done||'¡Muy bien!'); setTimeout(next,900); } }
    else{ wrong(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); feedback('err','Todavía no. ¿Qué hiciste antes?','What did you do before that?'); }
   }); box.appendChild(b); });
 }
 /* ----- 30-3Y: a short free-writing step, checked for a comparative and a possessive ----- */
 else if(s.t==='write'){
  act.innerHTML=promptHTML(s)+`<ul class="need">${s.need.map(([k,t])=>`<li data-k="${k}">○ ${esc(t)}</li>`).join('')}</ul>
   <div class="accentbar">${['á','é','í','ó','ú','ñ','¡','¿'].map(c=>`<button type="button" class="ac" data-c="${c}">${c}</button>`).join('')}</div>
   <textarea id="wr" rows="4" placeholder="Escribe tu brindis…" spellcheck="false"></textarea><div class="row2"><button class="btn primary" id="wrSend" type="button">Brindar</button><button class="btn" id="wrModel" type="button" hidden>Ver un ejemplo</button></div>`;
  const ta=act.querySelector('#wr'); let tries=0;
  act.querySelectorAll('.ac').forEach(b=>{ b.addEventListener('pointerdown',e=>e.preventDefault()); b.addEventListener('click',()=>{ const a=ta.selectionStart, z=ta.selectionEnd; ta.value=ta.value.slice(0,a)+b.dataset.c+ta.value.slice(z); ta.focus(); ta.setSelectionRange(a+1,a+1); live(); }); });
  const live=()=>{ const r=WRITE_CHECK(ta.value); act.querySelectorAll('.need li').forEach(li=>{ const on=r[li.dataset.k]; li.classList.toggle('ok',on); li.textContent=(on?'✓ ':'○ ')+s.need.find(n=>n[0]===li.dataset.k)[1]; }); };
  ta.addEventListener('input',live); setTimeout(()=>ta.focus({preventScroll:true}),50);
  act.querySelector('#wrModel').addEventListener('click',()=>feedback('info','Ejemplo: '+fmt(s.model,P)));
  act.querySelector('#wrSend').addEventListener('click',()=>{
   const v=ta.value.trim(); if(!v) return; const r=WRITE_CHECK(v);
   if(r.english){ feedback('err','En español, por favor.','Write it in Spanish.'); return; }
   tries++;
   const ok=r.comp&&r.pos&&r.len&&!r.slips.length;
   if(ok||tries>=3){ if(!ok) wrong(); PR.writing=PR.writing||[]; PR.writing.push(v); save(); meBubble(v); act.querySelector('#wrSend').disabled=true; ta.disabled=true;
    feedback(ok?'ok':'info', ok?'¡Salud! Toda la familia levanta los vasos.':'¡Salud! (Next time, check the list above.)'); setTimeout(next,1100); return; }
   wrong(); act.querySelector('#wrModel').hidden=tries<2;
   const tips=[...r.slips, !r.comp&&'Add a comparison: más … que, tan … como, mejor, el más …', !r.pos&&'Add a possessive: mi, su, nuestra familia, la mía, la suya…', !r.len&&`A little longer (${r.words} words; about 30).`].filter(Boolean);
   feedback('err',tips.join(' · '));
  });
 }
 else if(s.t==='card'){
  const c=document.createElement('div'); c.className='culture';
  c.innerHTML=`<span class="k">¿Sabías que…?</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${s.en?`<p class="en">${esc(s.en)}</p>`:''}`;
  $('#log').appendChild(c); scrollLog(); contBtn('Continuar',next);
 }
 /* ----- shared learning steps (doc, plan, tiles, pack, number, letter): steps.js ----- */
 else if(['doc','plan','tiles','pack','number','letter'].includes(s.t)){
  PR.letter=PR.letter||{};
  STEPS.run(s,{ act, P, store:PR.letter, save, toast, docLink, me:meBubble, fb:feedback, wrong, done:()=>next(),
   log:el=>{ $('#log').appendChild(el); scrollLog(); if(el.classList.contains('doc')) DOCS.push(el.outerHTML); },
   cont:contBtn,
   onTilesOk:st=>{ if(st.bubble){ comicState().bubbles[st.bubble.join('-')]=1; save(); renderComic(); } } });
 }
 /* ----- animated finale (unlocked by the step before) ----- */
 else if(s.t==='finale'){
  const svg=$('#stageSvg'); const f=FINALES[s.scene]; svg.innerHTML=f.svg(P); $('#stageOverlay').innerHTML=s.sign?`<div class="sign" style="left:${s.signPos[0]}%;top:${s.signPos[1]}%;width:${s.signPos[2]}%;height:${s.signPos[3]}%">${esc(s.sign)}</div>`:'';
  if(f.start) f.start(svg);
  window.scrollTo({top:0,behavior:'smooth'});
  if(s.text) npcBubble(s.who||stop.who,s.text,s.en);
  contBtn(s.btn||'Continuar',()=>{ if(f.stop) f.stop(); next(); });
  if(f.download){ const d=document.createElement('button'); d.type='button'; d.className='btn accent'; d.textContent=s.downloadLabel||'Descargar'; d.style.marginRight='8px'; d.addEventListener('click',()=>f.download(P,PR)); $('#act').prepend(d); }
 }
 /* ----- comic: drag (or tap) each picture into the frame whose caption it shows ----- */
 else if(s.t==='arrange'){
  const cs=comicState(), pg=stop.page, all=shuffle(pg.panels.concat(pg.decoys||[])); let sel=null;
  act.innerHTML=promptHTML(s)+`<ol class="caps">${pg.panels.map((p,k)=>`<li><span class="capn">${k+1}</span><span class="capt">${esc(fmt(p.caption,P))}</span><button type="button" class="slot capslot" data-k="${k}"></button></li>`).join('')}</ol><p class="muted">Arrastra cada dibujo a su viñeta (o toca un dibujo y luego una viñeta). ${pg.decoys&&pg.decoys.length?'¡Ojo! Sobra un dibujo.':''}</p><div class="thumbs"></div><div class="row2"><button class="btn primary check" type="button">Comprobar la página</button></div>`;
  const thumbs=act.querySelector('.thumbs');
  const placeAt=(id,k)=>{ const old=cs.placed.indexOf(id); if(old>-1) cs.placed[old]=null; cs.placed[k]=id; sel=null; act.querySelector('.fb')?.remove(); save(); render(); };
  const render=()=>{
   thumbs.innerHTML=''; all.forEach(p=>{ if(cs.placed.includes(p.id)) return; const b=document.createElement('button'); b.type='button'; b.className='thumb'+(sel===p.id?' sel':''); b.draggable=true; b.innerHTML=thumbSVG(p); b.setAttribute('aria-label','Dibujo: '+fmt(p.alt||p.caption,P)); b.setAttribute('aria-pressed',sel===p.id);
    b.addEventListener('click',()=>{ sel=sel===p.id?null:p.id; render(); });
    b.addEventListener('dragstart',e=>{ e.dataTransfer.setData('text/plain',p.id); sel=p.id; }); thumbs.appendChild(b); });
   act.querySelectorAll('.capslot').forEach(b=>{ const k=+b.dataset.k, id=cs.placed[k], p=all.find(q=>q.id===id); b.classList.toggle('full',!!p); b.classList.toggle('ready',!p&&!!sel); b.innerHTML=p?thumbSVG(p):(sel?'Ponerlo aquí':'Viñeta vacía'); });
   renderComic();
  };
  act.querySelectorAll('.capslot').forEach(b=>{ const k=+b.dataset.k;
   b.addEventListener('click',()=>{ if(sel) placeAt(sel,k); else if(cs.placed[k]){ cs.placed[k]=null; save(); render(); } });
   b.addEventListener('dragover',e=>e.preventDefault()); b.addEventListener('drop',e=>{ e.preventDefault(); placeAt(e.dataTransfer.getData('text/plain'),k); }); });
  const svg=$('#stageSvg');
  const frameAt=e=>{ const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)*960/r.width, y=(e.clientY-r.top)*540/r.height; return FRAMES.findIndex(([fx,fy])=>x>=fx&&x<=fx+FW&&y>=fy&&y<=fy+FH); };
  svg.ondragover=e=>e.preventDefault();
  svg.ondrop=e=>{ e.preventDefault(); const k=frameAt(e); if(k>-1) placeAt(e.dataTransfer.getData('text/plain'),k); };
  svg.onclick=e=>{ if(stop.page&&sel&&!cs.done){ const k=frameAt(e); if(k>-1) placeAt(sel,k); } };
  render();
  act.querySelector('.check').addEventListener('click',()=>{
   if(cs.placed.some(x=>!x)){ feedback('err','Llena las cuatro viñetas antes de comprobar.','Fill all four frames first.'); return; }
   const badK=cs.placed.map((id,k)=>id===pg.panels[k].id?-1:k).filter(k=>k>-1);
   act.querySelectorAll('.capslot').forEach((b,k)=>b.classList.toggle('bad',badK.includes(k)));
   if(badK.length){ wrong(); const k=badK[0], id=cs.placed[k], p=all.find(q=>q.id===id);
    feedback('err',`Viñeta ${k+1}: ${p.decoy?p.why:(pg.panels[k].why||'Relee la leyenda: ¿quién hace qué?')}`+(badK.length>1?` (Hay ${badK.length-1} más para revisar.)`:''),p.decoy?p.whyEn:pg.panels[k].whyEn); return; }
   cs.done=true; save(); svg.ondrop=svg.onclick=null; renderComic();
   act.querySelectorAll('button').forEach(b=>b.disabled=true); feedback('ok',s.done||'¡Muy bien! La página está en orden.'); setTimeout(next,1100);
  });
 }
 else if(s.t==='clue'){
  if(!PR.clues.includes(s.text)) PR.clues.push(s.text); save(); updateCount();
  toast('Nueva nota en tu libreta'); next();
 }
}
function finishStop(){
 const i=PR.cur, st=starsFor(mistakes);
 if(stop.id!=='intro'){ PR.stars[stop.id]=Math.max(PR.stars[stop.id]||0,st); $('#stopStars').textContent='★'.repeat(st); }
 if(PR.i<=i) PR.i=i+1; save();
 const last=i===ALL.length-1;
 contBtn(last?'Ver mi resumen':'Volver al mapa', ()=> last?endScreen():renderMap());
 if(stop.id!=='intro') feedback('ok', `¡Parada terminada! ${'★'.repeat(st)}${'☆'.repeat(3-st)}`);
}

/* ---------- end: summary (#summary feeds the end-of-session report in kit/report.js) ---------- */
function endScreen(){
 show('scrEnd');
 const vals=STOPS.map(s=>PR.stars[s.id]||1), tot=vals.reduce((a,b)=>a+b,0), max=STOPS.length*3;
 const perfect=STOPS.filter(s=>(PR.stars[s.id]||0)===3).length, nqc=Object.keys(PR.qc).length, wr=PR.writing||[];
 const badges=[['Como de la familia','Every stop scored 3 stars',perfect===STOPS.length],['Costeñ{o|a} honorari{o|a}','Tapped all 5 costeño words in the dialogue to learn them',nqc>=5],['¡Salud!','Wrote the toast for the family',wr.length>0]];
 $('#scrEnd .endart').innerHTML=`<svg viewBox="0 0 960 540" role="img" aria-label="La cena con la familia Palacios">${sceneCena(P)}</svg>`;
 const sum=$('#summary'); sum.innerHTML=`<p class="eyebrow">Resumen · Cartagena</p><h2>${esc(fmt('¡Gracias, [nom]!',P))}</h2>
  <p>${esc(fmt(GAME.endText,P))}</p><p class="en">${esc(fmt(GAME.endTextEn,P))}</p>
  <div class="stats"><div class="stat"><span class="v">${tot} / ${max}</span><span class="k">Estrellas</span></div><div class="stat"><span class="v">${STOPS.length}</span><span class="k">Paradas</span></div><div class="stat"><span class="v">${nqc}</span><span class="k">Palabras costeñas (de 5)</span></div></div>
  <div class="mrows">${STOPS.map(s=>`<div class="mrow"><span>${esc(s.name)}</span><span>${'★'.repeat(PR.stars[s.id]||1)}${'☆'.repeat(3-(PR.stars[s.id]||1))}</span></div>`).join('')}</div>
  <div class="badges">${badges.map(([n,t,on])=>`<span class="badge${on?'':' off'}" title="${esc(t)}">★ ${esc(fmt(n,P))}</span>`).join('')}</div>
  ${wr.length?`<div><h3 class="lbl">Tu brindis</h3><p class="toast-text">${esc(wr[wr.length-1])}</p></div>`:''}
  <p class="outcomes">${PR.textUsed?'Text was turned on during this session'+(PR.textUsed==='novoice'?' (no Spanish voice on this computer). ':'. '):'Played audio-first (choices and culture cards are always written). '}Practised (30-3Y): relationships with a host family (tú and usted) · possessive adjectives (mi, tu, su, nuestro) and possessive pronouns (el mío, la tuya, es suyo) · comparatives and superlatives (más/menos … que, tan … como, tanto como, mejor, peor, mayor, menor, el más … de, -ísimo). Culture: costeño Spanish, the walled city and Getsemaní, Bazurto market and the mochila wayuu, San Basilio de Palenque and Benkos Biohó, la Selección, arroz con coco and the palenqueras.</p>
  <div class="endbtns"><button class="btn" id="again" type="button" data-again>Jugar otra vez</button><a class="btn" href="../index.html#n30">← Los juegos</a></div>`;
 sum.hidden=false;
 $('#again').addEventListener('click',()=>{ sum.hidden=true; sum.innerHTML=''; PR={i:0,stars:{},clues:[],qc:PR.qc,cur:0}; save(); runStop(0); });
}

/* ---------- writing check (comparatives, possessives) ---------- */
const WTOK=t=>t.toLowerCase().split(/[^a-záéíóúüñ]+/).filter(Boolean);
const EN_W=new Set(['the','and','is','my','your','thank','thanks','you','for','family','best','more','than','very','this','was','are']);
function WRITE_CHECK(raw){
 const w=WTOK(raw), j=' '+w.join(' ')+' ', slips=[];
 const comp=/ (más|menos) [a-záéíóúñ]+( [a-záéíóúñ]+)? (que|de) /.test(j)||/ (el|la|los|las) (más|menos) /.test(j)||/ tan [a-záéíóúñ]+ como /.test(j)||/ tant[oa]s? .*como /.test(j)||/ (mejor|mejores|peor|peores|mayor|mayores|menor|menores) /.test(j)||/ísim[oa]s? /.test(j);
 const pos=/ (mi|mis|tu|tus|su|sus|nuestr[oa]s?|mí[oa]s?|tuy[oa]s?|suy[oa]s?) /.test(j);
 if(/ más (mejor|peor|mayor|menor)/.test(j)) slips.push('Mejor, peor, mayor and menor are already comparative: no más.');
 if(/ tan [a-záéíóúñ]+ que /.test(j)) slips.push('Tan … como (not tan … que) to say “as … as”.');
 if(/ más [a-záéíóúñ]+ como /.test(j)) slips.push('Más … que (not más … como).');
 const english=w.filter(x=>EN_W.has(x)).length>=3;
 return {comp,pos,len:w.length>=25,words:w.length,slips,english};
}

/* ---------- carnet ---------- */
function openCarnet(){
 $('#clueList').innerHTML=PR.clues.length?PR.clues.map(c=>`<li>${esc(c)}</li>`).join(''):'<li style="list-style:none;color:var(--muted)">Todavía no hay notas.</li>';
 const q=Object.values(PR.qc); $('#qcList').innerHTML=q.length?q.map(([w,s,e])=>`<dt>${esc(w)}</dt><dd>${esc(s)} · <i>${esc(e)}</i></dd>`).join(''):'<dd style="grid-column:1/-1">Todavía no hay palabras.</dd>';
 $('#carnet').hidden=false; $('#closeCarnet').focus();
}
$('#btnCarnet').addEventListener('click',openCarnet);
$('#closeCarnet').addEventListener('click',()=>{ $('#carnet').hidden=true; $('#btnCarnet').focus(); });
$('#carnet').addEventListener('click',e=>{ if(e.target.id==='carnet') $('#carnet').hidden=true; });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ $('#carnet').hidden=true; $('#pop').hidden=true; } });
$('#optEn').addEventListener('change',e=>{ document.body.classList.toggle('showEn',e.target.checked); try{localStorage.setItem('sgCasa.en',e.target.checked?'1':'0');}catch(_){} });
$('#optText').addEventListener('change',()=>{ syncText(); try{localStorage.setItem('sgCasa.text',$('#optText').checked?'1':'0');}catch(_){} });
if(new URLSearchParams(location.search).get('texto')==='1'){ $('#optText').checked=true; }
try{ if(localStorage.getItem('sgCasa.text')==='1') $('#optText').checked=true; }catch(_){}
$('#optVoice').addEventListener('change',e=>{ if(!e.target.checked&&'speechSynthesis' in window) speechSynthesis.cancel(); try{localStorage.setItem('sgCasa.voice',e.target.checked?'1':'0');}catch(_){} });
try{ if(localStorage.getItem('sgCasa.en')==='1'){ $('#optEn').checked=true; document.body.classList.add('showEn'); } if(localStorage.getItem('sgCasa.voice')==='0') $('#optVoice').checked=false; }catch(_){}

/* ---------- start ---------- */
$('#eyebrow').textContent=GAME.eyebrow; $('#title').textContent=GAME.title;
ensureProfile(()=>{
 P.prog=P.prog||{}; PR=P.prog[GAME.id]||{i:0,stars:{},clues:[],qc:{},cur:0};
 PR.qc=PR.qc||{}; PR.clues=PR.clues||[]; PR.stars=PR.stars||{};
 updateCount(); syncText();
 if(PR.i===0) runStop(0);
 else if(PR.i>=ALL.length) endScreen();
 else renderMap();
});
window.__game={runStop,renderMap,endScreen,WRITE_CHECK,get state(){return {P,PR,stepI,stop:stop&&stop.id,step:stop&&stop.steps[stepI]};}};
})();

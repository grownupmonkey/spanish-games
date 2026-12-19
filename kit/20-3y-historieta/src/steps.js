/* ===== Word-tile step (Spanish), trimmed from the French kit's shared steps.
   STEPS.run(s, ctx) renders step s into ctx.act. ctx = { act, P, done(), wrong(), me(text), fb(kind, es, en), onTilesOk(s) } ===== */
const STEPS=(()=>{
 const PRAISE=['¡Muy bien!','¡Excelente!','¡Perfecto!','¡Bien hecho!','¡Eso es!','¡Exacto!'];
 const praise=()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];
 function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
 function deaccent(s){ return s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’]/g,"'"); }
 function normTxt(s){ return deaccent(s.toLowerCase()).replace(/\s+([.,!?])/g,'$1').replace(/([¿¡])\s+/g,'$1').replace(/\s+/g,' ').trim(); }
 const PUNCT_ES={'.':'un punto (.)','!':'signos de exclamación (¡ !)','?':'signos de interrogación (¿ ?)'};
 /* If the words match an accepted answer and only the end punctuation differs, return [es, en] feedback; else null. */
 function punctMsg(txt,answers){
  const end=s=>{ const m=normTxt(s).match(/[.!?]+$/); return m?m[0].slice(-1):''; }, core=s=>normTxt(s).replace(/[.!?¿¡]+/g,'').trim();
  const mine=end(txt), c=core(txt), hit=answers.filter(a=>core(a)===c);
  if(!hit.length) return null;
  const want=end(hit[0]);
  if(want&&mine!==want) return [`Tus palabras están bien, pero falta la puntuación: esta frase lleva ${PUNCT_ES[want]}.`,`Your words are right, but the punctuation is missing: this sentence needs ${want==='.'?'a period':want==='!'?'¡ and !':'¿ and ?'}.`];
  return ['Tus palabras están bien. Revisa los signos: en español, ¿ y ¡ abren la frase, y ? y ! la cierran.','Your words are right. Check the marks: in Spanish, ¿ and ¡ open the sentence, ? and ! close it.'];
 }
 function joinTiles(a){ return a.reduce((acc,t)=>acc+(acc===''||/[¿¡]$/.test(acc)||/^[.,!?]/.test(t)?'':' ')+t,''); }
 const promptHTML=(s,P)=>`<p class="prompt">${esc(fmt(s.prompt,P))}</p>${s.en?`<p class="en">${esc(fmt(s.en,P))}</p>`:''}`;

 function run(s,ctx){
  const act=ctx.act, P=ctx.P, fb=ctx.fb;
  act.innerHTML='';
  if(s.t!=='tiles') return false;
  const built=[];
  act.innerHTML=promptHTML(s,P)+`<p class="sentence built" aria-live="polite"><span class="muted">Toca las palabras en orden.</span></p><div class="tilebank"></div><div class="row2"><button class="btn" type="button" data-a="clear">Borrar</button><button class="btn primary check" type="button">Comprobar</button></div>`;
  const bank=act.querySelector('.tilebank'), out=act.querySelector('.built');
  const tiles=shuffle(s.tiles.map((t,i)=>({t:fmt(t,P),i})));
  const render=()=>{
   bank.innerHTML=''; tiles.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='tile'; b.textContent=o.t; b.disabled=built.includes(o);
    b.addEventListener('click',()=>{ built.push(o); act.querySelector('.fb')?.remove(); render(); }); bank.appendChild(b); });
   out.innerHTML=built.length?'':'<span class="muted">Toca las palabras en orden.</span>';
   built.forEach((o,k)=>{ const b=document.createElement('button'); b.type='button'; b.className='tile on'; b.textContent=o.t; b.setAttribute('aria-label','Quitar '+o.t);
    b.addEventListener('click',()=>{ built.splice(k,1); render(); }); out.appendChild(b); });
  };
  render();
  act.querySelector('[data-a=clear]').addEventListener('click',()=>{ built.length=0; act.querySelector('.fb')?.remove(); render(); });
  act.querySelector('.check').addEventListener('click',()=>{
   const txt=joinTiles(built.map(o=>o.t)), answers=(s.answers||[s.answer]).map(a=>fmt(a,P));
   const hit=answers.find(a=>normTxt(a)===normTxt(txt));
   if(hit!==undefined){ act.querySelectorAll('button').forEach(b=>b.disabled=true); ctx.me(hit); ctx.onTilesOk&&ctx.onTilesOk(s,hit); fb('ok',s.okMsg||praise()); setTimeout(()=>ctx.done(hit),850); return; }
   ctx.wrong(); const dg=s.diagnose&&s.diagnose(txt);
   if(dg){ fb('err',dg); return; }
   const pm=punctMsg(txt,answers);
   if(pm){ fb('err',pm[0],pm[1]); return; }
   const h=built.map(o=>o.t).find(t=>s.hints&&s.hints[t]);
   fb('err',h?s.hints[h]:(built.length<(s.min||3)?'Tu frase no está completa.':(s.why||'Todavía no. Revisa el pronombre y el orden de las palabras.')),h?null:(built.length<(s.min||3)?'Your sentence is not complete.':s.whyEn));
  });
  return true;
 }
 return { run, shuffle, deaccent, normTxt, joinTiles, praise };
})();

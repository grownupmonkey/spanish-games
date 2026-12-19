/* ===== Player profile for La historieta del verano (Spanish). No passport on the Spanish site, so the game asks for a name and a look. ===== */
const STORE_KEY='sgHistorieta.v1';
const Store={
 get(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY))||null; }catch(e){ return Store._mem||null; } },
 set(p){ Store._mem=p; try{ localStorage.setItem(STORE_KEY, JSON.stringify(p)); }catch(e){} },
 clear(){ Store._mem=null; try{ localStorage.removeItem(STORE_KEY); }catch(e){} }
};
/* agreement helper: {m|f} picks the masculine or feminine form for the player */
function agree(p){ return p && (p.agree||(p.gender==='fille'?'f':'m')); }
function fmt(text,p){
 const a=agree(p);
 return String(text).replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,mm,ff)=>a==='f'?ff:mm).replace(/\[nom\]/g,(p&&p.name)||'amigo');
}
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
const SKIN_ES=['Muy clara','Clara','Media','Morena clara','Morena','Muy morena'], HAIR_ES=['Negro','Castaño oscuro','Castaño','Pelirrojo','Rubio'];

/* Character creator. host: element; onDone(profile). */
function mountCreator(host, onDone, existing){
 const p=Object.assign({name:'',gender:'fille',agree:'f',skin:2,hair:0,style:null}, existing||{});
 const opt=(name,val,label,checked,extra='')=>`<label ${extra}><input type="radio" name="${name}" value="${val}" ${checked?'checked':''}>${label}</label>`;
 host.innerHTML=`<form class="card creator" novalidate>
  <div class="preview"><svg viewBox="-70 -250 140 262" role="img" aria-label="Tu personaje"><g class="pv"></g></svg></div>
  <div>
   <h2>Crea tu personaje</h2>
   <p class="note" style="margin:0 0 14px">You'll star in Diego's comic. Choose your name and your look.</p>
   <div class="field"><label class="lab" for="cr-name">¿Cómo te llamas?</label>
    <input type="text" id="cr-name" maxlength="20" autocomplete="off" value="${esc(p.name)}" placeholder="Tu nombre"></div>
   <fieldset class="field"><legend>Eres…</legend><div class="choices">
    ${opt('gender','fille','una chica',p.gender==='fille')}${opt('gender','garcon','un chico',p.gender==='garcon')}${opt('gender','nb','no binario',p.gender==='nb')}</div></fieldset>
   <fieldset class="field agreeRow" ${p.gender==='nb'?'':'hidden'}><legend>Para la concordancia (bienvenido / bienvenida), usa:</legend><div class="choices">
    ${opt('agree','m','el masculino',p.agree==='m')}${opt('agree','f','el femenino',p.agree==='f')}</div></fieldset>
   <fieldset class="field"><legend>Piel</legend><div class="choices">
    ${SKIN.map((s,i)=>opt('skin',i,`<span style="background:${s.m}"></span>`,p.skin===i,`class="swatch" title="${SKIN_ES[i]}" aria-label="${SKIN_ES[i]}"`)).join('')}</div></fieldset>
   <fieldset class="field"><legend>Pelo</legend><div class="choices">
    ${HAIR.map((s,i)=>opt('hair',i,`<span style="background:${s.c}"></span>`,p.hair===i,`class="swatch" title="${HAIR_ES[i]}" aria-label="${HAIR_ES[i]}"`)).join('')}</div>
    <div class="choices" style="margin-top:8px">${opt('style','long','largo',p.style==='long')}${opt('style','mid','mediano',p.style==='mid')}${opt('style','short','corto',p.style==='short')}</div></fieldset>
   <button class="btn primary" type="submit">¡Listo! Vamos</button>
   <p class="note err" hidden>Escribe tu nombre para continuar. (Write your name to continue.)</p>
  </div></form>`;
 const f=host.querySelector('form'), pv=host.querySelector('.pv');
 const read=()=>{
  const g=f.gender.value; p.gender=g; p.name=f.querySelector('#cr-name').value.trim();
  p.agree = g==='fille'?'f': g==='garcon'?'m': (f.agree.value||'m');
  p.skin=+f.skin.value; p.hair=+f.hair.value;
  p.style = f.style.value || (g==='fille'?'long':g==='garcon'?'short':'mid');
  f.querySelector('.agreeRow').hidden = g!=='nb';
  pv.innerHTML = person(Object.assign(playerLook(p),{x:0,y:0,noShadow:false}));
 };
 if(!p.style){ p.style = p.gender==='fille'?'long':p.gender==='garcon'?'short':'mid'; f.querySelector(`input[name=style][value=${p.style}]`).checked=true; }
 f.addEventListener('input', e=>{
  if(e.target.name==='gender'){ const d=e.target.value==='fille'?'long':e.target.value==='garcon'?'short':'mid'; f.querySelector(`input[name=style][value=${d}]`).checked=true; }
  read();
 });
 f.addEventListener('submit', e=>{ e.preventDefault(); read();
  if(!p.name){ f.querySelector('.err').hidden=false; f.querySelector('#cr-name').focus(); return; }
  p.name=p.name.charAt(0).toUpperCase()+p.name.slice(1);
  Store.set(p); onDone(p);
 });
 read();
}

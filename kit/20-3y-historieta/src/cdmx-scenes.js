/* ===== Ciudad de México: comic panel art (450 x 240 each), animated album finale, map. (Art adapted from the French Bruxelles game.) ===== */
const NPC={
 diego:{name:'Diego', role:'Estudiante de artes visuales', look:{skin:4,hair:'#1E1612',style:'short',coat:'olive',noHat:true,scarf:''}},
 lupe:{name:'Tía Lupe', role:'Dueña de la taquería', look:{skin:3,hair:'#2A1A12',style:'mid',coat:'rust',noHat:true,apron:'#EFE6D6'}},
 ortega:{name:'Sra. Ortega', role:'Editora de historietas', pitch:.95, look:{skin:5,hair:'#B9B4AC',style:'mid',grey:true,coat:'navy',noHat:true,glasses:true,collar:'#F2EFE8'}}
};
const XTRA={client:{skin:1,hair:'#C7A160',style:'short',coat:'blue',noHat:true}, t1:{skin:0,hair:'#A2502B',style:'long',coat:'yellow',noHat:true}, t2:{skin:3,hair:'#1E1612',style:'short',coat:'magenta',noHat:true}};
function npcFig(id,o){ return person(Object.assign({},NPC[id].look,o)); }
function faceSVG(look){ return `<svg viewBox="-19 -232 38 46" aria-hidden="true"><rect x="-19" y="-232" width="38" height="46" fill="#C9D6E3"/>${person(Object.assign({},look,{x:0,y:0,noShadow:true}))}</svg>`; }
const ME=(pl,o)=>person(Object.assign(playerLook(pl,GAME.playerExtra),o));
const F=(look,x,y,sc,o)=>person(Object.assign({},look,{x,y,sc:sc||.66},o||{}));

const BX_DEFS=(()=>{
 const lg=(id,stops,x2=1,y2=0)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 return `<defs><pattern id="bdDots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#C9C1B0"/></pattern>
 <pattern id="bxTiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#F6F7F5"/><path d="M30,0 V30 H0" stroke="#D9DEDF" stroke-width="1.5" fill="none"/></pattern>
 <pattern id="bxBrick" width="36" height="18" patternUnits="userSpaceOnUse"><rect width="36" height="18" fill="#B8664A"/><path d="M0,9 H36 M0,18 H36 M18,0 V9 M0,9 V18 M36,9 V18" stroke="#8E4A34" stroke-width="1.2"/></pattern>
 <pattern id="bxCobble" width="22" height="14" patternUnits="userSpaceOnUse"><rect width="22" height="14" fill="#6E6A70"/><rect x="1" y="1" width="9" height="5" rx="2" fill="#86818A"/><rect x="12" y="1" width="9" height="5" rx="2" fill="#7E7A82"/><rect x="6" y="8" width="9" height="5" rx="2" fill="#8A858E"/></pattern>
 <pattern id="bxStripe" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#C8282E"/><rect x="12" width="12" height="10" fill="#F4F1E8"/></pattern>
 <pattern id="bxKernel" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="#E8B832"/><rect x=".6" y=".6" width="4.6" height="3.6" rx="1.6" fill="#F7D658"/></pattern>
 <pattern id="bxPave" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#8E8579"/><path d="M0,20 H40 M20,0 V10 M0,10 H40 M0,10 V20 M40,10 V20" stroke="#6F675D" stroke-width="1.4"/></pattern>
 <pattern id="bxCantera" width="40" height="22" patternUnits="userSpaceOnUse"><rect width="40" height="22" fill="#C9A98A"/><path d="M0,22 H40 M20,0 V11 M0,11 H40" stroke="#A9876A" stroke-width="1.2"/></pattern>
 ${lg('bxSky',['#7FB0DA','#CFE3F0'],0,1)}${lg('bxEve',['#1E2A52','#3E4F86','#7A6F9E'],0,1)}${lg('bxCounter',['#E3417A','#A82558'],0,1)}${lg('bxMeat',['#C8562A','#8E3418'],1,0)}${lg('bxSteel',['#E3E7EC','#9AA3AE'],0,1)}
 ${lg('bxGold',['#F2D27A','#C9952F'],0,1)}${lg('bxStone',['#D9CDB4','#B3A586'],0,1)}${lg('bxCream',['#F6EEDC','#E6D8BA'],0,1)}${lg('bxGlass',['#CFE6F2','#A3C8DD'],0,1)}${lg('bxFries',['#F7D56A','#E2A93A'],0,1)}${lg('bxChurro',['#D9963F','#A5652A'],0,1)}${lg('bxTortilla',['#F4E3B5','#E3C686'],0,1)}</defs>`;
})();
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${BX_DEFS}</svg>`);

/* ---------- props ---------- */
function cornet(x,y,s){ s=s||1; /* a plate of three tacos al pastor */
 const t=(dx,r)=>`<g transform="rotate(${r} ${x+dx*s} ${y-4*s})"><path d="M${x+dx*s-13*s},${y-2*s} A13 13 0 0 1 ${x+dx*s+13*s},${y-2*s} Z" transform="" fill="url(#bxTortilla)" stroke="#C9A55E" stroke-width="${.8*s}"/>
  <path d="M${x+dx*s-10*s},${y-4*s} q4,${-7*s} ${10*s},${-8*s} q6,${1*s} ${10*s},${8*s}" fill="url(#bxMeat)"/><circle cx="${x+dx*s-3*s}" cy="${y-9*s}" r="${2.2*s}" fill="#F2C94C"/><circle cx="${x+dx*s+4*s}" cy="${y-8*s}" r="${1.6*s}" fill="#4FA34A"/><circle cx="${x+dx*s+1*s}" cy="${y-11*s}" r="${1.4*s}" fill="#F4F1E8"/></g>`;
 return `<ellipse cx="${x}" cy="${y+2*s}" rx="${30*s}" ry="${7*s}" fill="#F4F1E8" stroke="#9AA3AE" stroke-width="${1*s}"/>${t(-14,-8)}${t(0,0)}${t(14,8)}`; }
function churros(x,y){ return `<rect x="${x-46}" y="${y+16}" width="92" height="8" rx="2" fill="#8A5E3A"/>${[-30,-12,6,24].map((d,i)=>`<rect x="${x+d}" y="${y-18}" width="8" height="36" rx="4" fill="url(#bxChurro)" transform="rotate(${(i-1.5)*9} ${x+d+4} ${y+16})"/><path d="M${x+d+2},${y-14} v28 M${x+d+6},${y-14} v28" stroke="#7E4A1E" stroke-width=".8" opacity=".6" transform="rotate(${(i-1.5)*9} ${x+d+4} ${y+16})"/>`).join('')}<rect x="${x+30}" y="${y+2}" width="16" height="16" rx="3" fill="#5A2E1A"/><ellipse cx="${x+38}" cy="${y+3}" rx="8" ry="2.5" fill="#7A3E22"/>`; }
function elote(x,y,rot){ return `<g transform="rotate(${rot||0} ${x} ${y})"><rect x="${x-1.5}" y="${y}" width="3" height="16" fill="#C9A577"/><ellipse cx="${x}" cy="${y-12}" rx="7" ry="15" fill="url(#bxKernel)" stroke="#C99A1F" stroke-width="1"/><path d="M${x-6},${y-16} q6,4 12,0 M${x-6},${y-8} q6,4 12,0" stroke="#F4F1E8" stroke-width="2.4" fill="none"/><path d="M${x-4},${y-20} l2,3 l2,-3 l2,3" stroke="#C8282E" stroke-width="1.2" fill="none"/></g>`; }
function sauce(x,y,rot){ return `<g transform="rotate(${rot||0} ${x} ${y})"><rect x="${x-6}" y="${y-30}" width="12" height="30" rx="3" fill="#F2F2EE"/><rect x="${x-6}" y="${y-22}" width="12" height="12" fill="#3E9B4A"/><path d="M${x-3},${y} L${x},${y+8} L${x+3},${y} Z" fill="#3E9B4A"/></g>`; }
function apronProp(x,y){ return `<path d="M${x-12},${y-20} H${x+12} L${x+16},${y+22} Q${x},${y+26} ${x-16},${y+22} Z" fill="#2B3A5E"/><path d="M${x-12},${y-20} q-6,-10 0,-16 M${x+12},${y-20} q6,-10 0,-16" stroke="#2B3A5E" stroke-width="2" fill="none"/><rect x="${x-7}" y="${y}" width="14" height="8" rx="1" fill="#3E5384"/>`; }
function coins(x,y){ return [0,6,12].map(d=>`<ellipse cx="${x+d}" cy="${y-d*.2}" rx="5" ry="2.2" fill="url(#bxGold)" stroke="#9C6A1C" stroke-width=".6"/>`).join(''); }
function phone(x,y,s,rot){ s=s||1; return `<g transform="rotate(${rot||0} ${x} ${y})"><rect x="${x-7*s}" y="${y-12*s}" width="${14*s}" height="${24*s}" rx="${2.5*s}" fill="#22252E"/><rect x="${x-5.5*s}" y="${y-10*s}" width="${11*s}" height="${19*s}" rx="${1.2*s}" fill="#7FB8E0"/></g>`; }
function sheets(x,y){ return `<g transform="rotate(-6 ${x} ${y})"><rect x="${x-22}" y="${y-28}" width="44" height="56" fill="#FBFAF6" stroke="#1F2433" stroke-width="1.2"/><path d="M${x-18},${y-24} h36 v22 h-36 z M${x-18},${y+2} h17 v22 h-17 z M${x+1},${y+2} h17 v22 h-17 z" fill="none" stroke="#5A6172" stroke-width="1"/><circle cx="${x-6}" cy="${y-14}" r="4" fill="#E9A93A"/></g>`; }
function boom(x,y,txt,c){ return `<g transform="translate(${x} ${y}) rotate(-8)"><path d="M0,-30 L9,-12 L30,-18 L18,-2 L32,12 L12,12 L8,32 L-4,15 L-24,24 L-16,4 L-32,-6 L-12,-10 Z" fill="${c||'#FFE98A'}" stroke="#1F2433" stroke-width="2"/><text y="6" text-anchor="middle" font-family="'Comic Neue','Comic Sans MS',Inter,sans-serif" font-weight="800" font-size="14" fill="#C8282E">${txt}</text></g>`; }

/* ---------- backgrounds ---------- */
function papel(y,cols){ cols=cols||['#E3417A','#F2A93A','#3E9BC9','#4FA34A','#8E5FC9']; let o=`<path d="M0,${y} Q225,${y+8} 450,${y}" stroke="#5A6172" stroke-width="1" fill="none"/>`;
 for(let i=0;i<11;i++){ const x=8+i*40, c=cols[i%cols.length]; o+=`<path d="M${x},${y+2} h30 v20 l-5,4 l-5,-4 l-5,4 l-5,-4 l-5,4 l-5,-4 Z" fill="${c}" opacity=".92"/><circle cx="${x+9}" cy="${y+10}" r="2.6" fill="#F4F1E8"/><circle cx="${x+21}" cy="${y+10}" r="2.6" fill="#F4F1E8"/><path d="M${x+13},${y+15} h4" stroke="#F4F1E8" stroke-width="2.4"/>`; } return o; }
function trompo(x,y){ return `<rect x="${x-2}" y="${y-92}" width="4" height="104" fill="#7A7F88"/><path d="M${x-20},${y-70} L${x+20},${y-70} L${x+12},${y} L${x-12},${y} Z" fill="url(#bxMeat)"/>${[-58,-44,-30,-16].map(d=>`<path d="M${x-18+((d+70)/70)*6},${y+d} H${x+18-((d+70)/70)*6}" stroke="#7A2A10" stroke-width="2" opacity=".55"/>`).join('')}
 <ellipse cx="${x}" cy="${y-78}" rx="11" ry="9" fill="#F2C94C" stroke="#C99A1F" stroke-width="1.4"/><path d="M${x-6},${y-86} L${x-9},${y-98} L${x-2},${y-90} L${x},${y-102} L${x+2},${y-90} L${x+9},${y-98} L${x+6},${y-86} Z" fill="#4FA34A"/>
 <rect x="${x+24}" y="${y-74}" width="10" height="78" rx="3" fill="#C8562A" opacity=".5"/><rect x="${x+26}" y="${y-70}" width="6" height="70" rx="2" fill="#F2A93A" opacity=".55"/>`; }
function bgFrit(){ return `<rect width="450" height="240" fill="url(#bxTiles)"/><rect y="96" width="450" height="10" fill="#2F8F6B"/>
 <rect x="258" y="40" width="176" height="56" rx="3" fill="#2B2D42"/><text x="346" y="60" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#F2C46D">TACOS · AL PASTOR</text>
 <text x="300" y="80" font-family="Georgia,serif" font-size="11" fill="#E8E2D6" opacity=".85">pastor $18</text><text x="372" y="80" font-family="Georgia,serif" font-size="11" fill="#E8E2D6" opacity=".85">suadero $18</text><text x="300" y="92" font-family="Georgia,serif" font-size="11" fill="#E8E2D6" opacity=".85">gringa $45</text><text x="372" y="92" font-family="Georgia,serif" font-size="11" fill="#E8E2D6" opacity=".85">agua $25</text>
 ${trompo(70,200)}${papel(4)}`; }
function counterFrit(){ return `<polygon points="0,202 450,202 450,210 0,210" fill="#E6E9ED"/><rect y="210" width="450" height="30" fill="url(#bxCounter)"/><rect y="210" width="450" height="5" fill="#000" opacity=".15"/>`; }
function bgMural(){ return `<rect width="450" height="240" fill="url(#bxSky)"/><rect x="0" y="16" width="450" height="190" fill="url(#bxBrick)"/>
 <rect x="30" y="34" width="250" height="150" fill="#F2E6C8"/><rect x="30" y="34" width="250" height="150" fill="none" stroke="#1F2433" stroke-width="4"/>
 <g transform="translate(155 112)"><circle r="48" fill="#F2A93A" stroke="#1F2433" stroke-width="3"/><path d="M-40,-24 L-30,-62 L-12,-42 Z M40,-24 L30,-62 L12,-42 Z" fill="#F2A93A" stroke="#1F2433" stroke-width="3"/>
  <ellipse cx="-16" cy="-8" rx="8" ry="11" fill="#fff" stroke="#1F2433" stroke-width="2"/><ellipse cx="16" cy="-8" rx="8" ry="11" fill="#fff" stroke="#1F2433" stroke-width="2"/><circle cx="-14" cy="-6" r="4" fill="#1F2433"/><circle cx="18" cy="-6" r="4" fill="#1F2433"/>
  <path d="M-6,10 L6,10 L0,16 Z" fill="#C8282E"/><path d="M-16,22 Q0,34 16,22" stroke="#1F2433" stroke-width="3" fill="none"/><path d="M-30,12 h-24 M-30,18 h-22 M30,12 h24 M30,18 h22" stroke="#1F2433" stroke-width="2"/>
  <path d="M-34,-40 Q0,-70 34,-40 Q0,-50 -34,-40 Z" fill="#2F6FB5" stroke="#1F2433" stroke-width="2"/></g>
 <path d="M226,50 h44 v26 h-30 l-10,10 v-10 h-4 z" fill="#fff" stroke="#1F2433" stroke-width="2"/><text x="248" y="69" text-anchor="middle" font-family="'Comic Sans MS',Inter,sans-serif" font-weight="800" font-size="16" fill="#C8282E">!!</text>
 <rect y="200" width="450" height="40" fill="#B9B4AA"/><path d="M0,206 H450" stroke="#9A958C" stroke-width="2"/>`; }
function bgWaffle(){ return `<rect width="450" height="240" fill="url(#bxSky)"/><rect y="150" width="450" height="90" fill="#B9B4AA"/>
 <path d="M10,62 Q110,10 210,62 Z" fill="#F2A93A"/><path d="M10,62 Q60,30 110,36 L110,62 Z" fill="#E3417A"/><path d="M110,36 Q160,30 210,62 L110,62 Z" fill="#3E9BC9"/><rect x="108" y="58" width="4" height="40" fill="#5A6172"/>
 <rect x="26" y="96" width="168" height="64" rx="6" fill="#F4EFE6" stroke="#2F8F6B" stroke-width="3"/><text x="110" y="118" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#2F8F6B">ELOTES · ESQUITES</text>
 ${[56,84,112,140,168].map((x,i)=>elote(x,150,(i-2)*6)).join('')}<rect x="26" y="152" width="168" height="10" fill="#2F8F6B"/><circle cx="50" cy="180" r="13" fill="#3A3D45"/><circle cx="170" cy="180" r="13" fill="#3A3D45"/><circle cx="50" cy="180" r="5" fill="#9AA3AE"/><circle cx="170" cy="180" r="5" fill="#9AA3AE"/>`; }
function bgCentre(){ return `<rect width="450" height="240" fill="url(#bxCream)"/>
 <rect x="0" y="0" width="450" height="60" fill="url(#bxCantera)"/>${[0,90,180,270,360].map(x=>`<path d="M${x+8},60 V30 Q${x+45},-2 ${x+82},30 V60" fill="#7FA6C2" stroke="#A9876A" stroke-width="5"/>`).join('')}<path d="M0,60 H450" stroke="#A9876A" stroke-width="6"/>
 ${[40,150,260,370].map(x=>`<rect x="${x}" y="80" width="60" height="78" fill="#FBFAF6" stroke="#5A3A20" stroke-width="3"/><path d="M${x+6},${86} h48 v30 h-48z M${x+6},${120} h22 v32 h-22z M${x+32},${120} h22 v32 h-22z" fill="none" stroke="#9AA3AE" stroke-width="1.4"/>`).join('')}
 <text x="225" y="76" text-anchor="middle" font-family="Georgia,serif" font-size="10" letter-spacing="2" fill="#5A3A20">MUSEO DEL ESTANQUILLO</text>
 <rect y="196" width="450" height="44" fill="#B79C76"/><path d="M0,196 H450" stroke="#8A6E4A" stroke-width="2"/>`; }
function bgGP(){ let s=`<rect width="450" height="240" fill="url(#bxEve)"/>`;
 /* the cathedral: two bell towers and a dome */
 const st='url(#bxStone)';
 s+=`<rect x="150" y="70" width="150" height="130" fill="${st}"/><rect x="120" y="40" width="40" height="160" fill="${st}"/><rect x="290" y="40" width="40" height="160" fill="${st}"/>`;
 [140,310].forEach(x=>{ s+=`<path d="M${x-16},40 Q${x},6 ${x+16},40 Z" fill="#B3A586"/><rect x="${x-3}" y="4" width="6" height="10" fill="#B3A586"/>${[52,90,128].map(y=>`<rect x="${x-8}" y="${y}" width="16" height="24" rx="8" fill="#F2C46D" opacity=".85"/>`).join('')}`; });
 s+=`<path d="M190,70 Q225,24 260,70 Z" fill="#9E9078"/><rect x="221" y="18" width="8" height="12" fill="#9E9078"/><path d="M180,70 L225,52 L270,70 Z" fill="#C9BC9E"/>`;
 s+=`<path d="M206,200 V150 Q225,124 244,150 V200 Z" fill="#3A2E28"/><rect x="214" y="96" width="22" height="30" rx="11" fill="#F2C46D" opacity=".9"/>${[166,272].map(x=>`<rect x="${x}" y="110" width="14" height="30" rx="7" fill="#F2C46D" opacity=".7"/>`).join('')}`;
 /* Palacio Nacional to the right */
 s+=`<rect x="340" y="120" width="110" height="80" fill="#8E5A48"/>${[350,372,394,416,438].map(x=>`<rect x="${x}" y="134" width="10" height="16" fill="#F2C46D" opacity=".75"/><rect x="${x}" y="162" width="10" height="16" fill="#F2C46D" opacity=".6"/>`).join('')}`;
 /* the giant flag */
 s+=`<rect x="58" y="22" width="4" height="178" fill="#C9CCD2"/><g><rect x="62" y="24" width="22" height="40" fill="#1F7A45"/><rect x="84" y="24" width="22" height="40" fill="#F4F1E8"/><rect x="106" y="24" width="22" height="40" fill="#C8282E"/><circle cx="95" cy="44" r="5" fill="#8A5E3A"/></g>`;
 s+=`<rect x="0" y="150" width="50" height="50" fill="#5A4A3A"/>${[8,28].map(x=>`<rect x="${x}" y="162" width="12" height="16" fill="#F2C46D" opacity=".6"/>`).join('')}`;
 return s+`<rect y="196" width="450" height="44" fill="url(#bxPave)"/><rect y="196" width="450" height="44" fill="#1E2A52" opacity=".3"/>`; }

/* ---------- panels ---------- */
const Y=340, S=.95;
const PANEL_ART={
 f1:pl=>`${bgFrit()}${npcFig('lupe',{x:120,y:Y,sc:S,noShadow:true})}${ME(pl,{x:330,y:Y,sc:S,noShadow:true})}${apronProp(225,178)}${counterFrit()}`,
 f2:pl=>`${bgFrit()}${npcFig('lupe',{x:350,y:Y,sc:S,noShadow:true})}${counterFrit()}${F(XTRA.client,150,Y,S)}`,
 f3:pl=>`${bgFrit()}${ME(pl,{x:180,y:Y,sc:S,noShadow:true})}${counterFrit()}${cornet(250,180,1.3)}${sauce(240,154,-150)}${F(XTRA.client,380,Y,S)}`,
 f4:pl=>`${bgFrit()}${ME(pl,{x:250,y:Y,sc:S,noShadow:true})}${npcFig('lupe',{x:395,y:Y,sc:S,noShadow:true})}${counterFrit()}${cornet(190,176,1.2)}${coins(230,204)}${F(XTRA.client,90,Y,S)}`,
 fx:pl=>`${bgFrit()}${npcFig('lupe',{x:180,y:Y,sc:S,noShadow:true})}${ME(pl,{x:350,y:Y,sc:S,noShadow:true})}${counterFrit()}${cornet(250,180,1.3)}${sauce(240,154,-150)}`,
 p1:pl=>`${bgMural()}${npcFig('diego',{x:90,y:Y,sc:S})}${ME(pl,{x:350,y:Y,sc:S})}${phone(372,150,1.4,-10)}`,
 p2:pl=>`${bgMural()}${npcFig('diego',{x:140,y:Y,sc:S})}${F(XTRA.t1,300,Y,S)}${F(XTRA.t2,390,Y,S)}<g transform="rotate(-8 340 205)"><rect x="315" y="188" width="54" height="36" fill="#F4EFE6" stroke="#9AA3AE"/><path d="M320,198 h40 M324,208 h28 M330,216 l10,-16" stroke="#2F6FB5" stroke-width="2"/></g>`,
 p3:pl=>`${bgWaffle()}${npcFig('diego',{x:140,y:Y,sc:S})}${coins(170,214)}${ME(pl,{x:330,y:Y,sc:S})}${elote(361,208,-14)}`,
 p4:pl=>`${bgMural()}<rect width="450" height="240" fill="#1F2433" opacity=".25"/>${ME(pl,{x:120,y:Y,sc:S})}${phone(150,204,1.3,0)}
  <rect x="236" y="54" width="150" height="176" rx="16" fill="#22252E"/><rect x="246" y="66" width="130" height="152" rx="8" fill="#F4F6F8"/><rect x="254" y="74" width="114" height="66" rx="4" fill="#F2A93A"/><circle cx="311" cy="104" r="20" fill="#F2A93A" stroke="#1F2433" stroke-width="2"/><circle cx="304" cy="100" r="3" fill="#1F2433"/><circle cx="318" cy="100" r="3" fill="#1F2433"/>
  <rect x="270" y="150" width="96" height="40" rx="10" fill="#2F6FB5"/><text x="318" y="168" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600" fill="#fff">¡Hola, mamá!</text><text x="318" y="183" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" fill="#fff">CDMX ♥</text>`,
 px:pl=>`${bgWaffle()}${ME(pl,{x:140,y:Y,sc:S})}${coins(170,214)}${npcFig('diego',{x:330,y:Y,sc:S})}${elote(361,208,-14)}`,
 c1:pl=>`${bgCentre()}${npcFig('diego',{x:130,y:Y,sc:S})}${sheets(190,196)}${npcFig('ortega',{x:340,y:Y,sc:S})}`,
 c2:pl=>`${bgCentre()}${npcFig('diego',{x:120,y:Y,sc:S})}${npcFig('ortega',{x:340,y:Y,sc:S})}<text x="222" y="196" font-family="'Comic Sans MS',Inter,sans-serif" font-size="34" font-weight="800" fill="#2F6FB5">?</text>`,
 c3:pl=>`${bgCentre()}${npcFig('diego',{x:70,y:Y,sc:S})}${npcFig('ortega',{x:225,y:Y,sc:S})}${sheets(262,200)}${ME(pl,{x:385,y:Y,sc:S})}${boom(330,86,'¡JA, JA!')}`,
 c4:pl=>`${bgCentre()}${npcFig('ortega',{x:110,y:Y,sc:S})}${npcFig('diego',{x:270,y:Y,sc:S})}${ME(pl,{x:385,y:Y,sc:S})}<circle cx="300" cy="74" r="22" fill="#FBFAF6" stroke="#1F2433" stroke-width="3"/><path d="M300,74 V60 M300,74 L310,80" stroke="#1F2433" stroke-width="3" stroke-linecap="round"/>`,
 cx:pl=>`${bgCentre()}${npcFig('diego',{x:70,y:Y,sc:S})}${npcFig('ortega',{x:225,y:Y,sc:S})}${sheets(262,200)}${ME(pl,{x:385,y:Y,sc:S})}<text x="270" y="86" font-family="'Comic Sans MS',Inter,sans-serif" font-size="22" font-weight="800" fill="#5A6172">Zzz…</text>`,
 g1:pl=>`${bgGP()}${ME(pl,{x:150,y:Y,sc:S})}${npcFig('diego',{x:350,y:Y,sc:S})}${[[110,108],[136,90],[90,88]].map(([x,y])=>`<path d="M${x},${y-6} L${x+2},${y-2} L${x+6},${y} L${x+2},${y+2} L${x},${y+6} L${x-2},${y+2} L${x-6},${y} L${x-2},${y-2} Z" fill="#F2C46D"/>`).join('')}`,
 g2:pl=>`${bgGP()}${npcFig('diego',{x:330,y:Y,sc:S})}<ellipse cx="250" cy="212" rx="70" ry="12" fill="#E8E2D6"/><rect x="246" y="216" width="8" height="30" fill="#3A3D45"/>${sheets(236,196)}<rect x="272" y="180" width="5" height="30" fill="#E9A93A" transform="rotate(30 274 195)"/>`,
 g3:pl=>`${bgGP()}${ME(pl,{x:70,y:Y,sc:S})}${npcFig('lupe',{x:225,y:Y,sc:S})}${churros(226,180)}${npcFig('diego',{x:385,y:Y,sc:S})}${boom(330,86,'¡ÑAM!')}`,
 g4:pl=>`${bgGP()}<rect x="30" y="60" width="140" height="170" rx="16" fill="#22252E"/><rect x="40" y="72" width="120" height="146" rx="8" fill="#DDE6EE"/>
  <g transform="translate(78 300) scale(.62)">${person({x:0,y:0,skin:pl.skin??1,hair:'#6B6460',style:'short',coat:'navy',noHat:true,noShadow:true})}</g><g transform="translate(124 300) scale(.62)">${person({x:0,y:0,skin:pl.skin??1,hair:'#3A2418',style:'long',coat:'plum',noHat:true,noShadow:true})}</g>
  <rect x="30" y="218" width="140" height="22" fill="#22252E"/>${ME(pl,{x:320,y:Y,sc:S})}${phone(350,204,1.3,0)}`,
 gx:pl=>`${bgGP()}${npcFig('diego',{x:150,y:Y,sc:S})}${phone(176,150,1.4,-10)}${ME(pl,{x:350,y:Y,sc:S})}`
};

/* ---------- Animated finale: the album ---------- */
function bdCover(pl){
 const name=esc(pl.name||'');
 return `<rect width="960" height="540" fill="#2F6FB5"/><rect width="960" height="540" fill="url(#bdDots)" opacity=".35"/>
 <g transform="translate(250 300)"><path d="M0,-210 L40,-90 L170,-140 L90,-30 L200,40 L70,50 L90,190 L0,90 L-90,190 L-70,50 L-200,40 L-90,-30 L-170,-140 L-40,-90 Z" fill="#FFE98A" stroke="#1F2433" stroke-width="5"/></g>
 <g transform="translate(250 470) scale(1.45)">${ME(pl,{x:0,y:0})}</g>
 <text x="640" y="150" text-anchor="middle" font-family="'Comic Sans MS',Inter,sans-serif" font-weight="800" font-size="34" fill="#FFE98A" stroke="#1F2433" stroke-width="1.5">LAS AVENTURAS DE</text>
 <text x="640" y="250" text-anchor="middle" font-family="Unbounded,Manrope,Arial,sans-serif" font-weight="800" font-size="${Math.min(84,600/Math.max(4,name.length))}" fill="#fff" stroke="#1F2433" stroke-width="3">${name.toUpperCase()}</text>
 <text x="640" y="320" text-anchor="middle" font-family="'Comic Sans MS',Inter,sans-serif" font-weight="800" font-size="30" fill="#FFE98A" stroke="#1F2433" stroke-width="1.5">EN LA CIUDAD DE MÉXICO</text>
 <g transform="translate(500 340) scale(.95)"><svg width="450" height="170" viewBox="0 30 450 170" overflow="hidden">${bgGP().replace(/url\(#bxEve\)/,'#1E2A52')}</svg></g><rect y="502" width="960" height="38" fill="#1F2433" opacity=".85"/>
 <text x="640" y="525" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="15" font-weight="600" fill="#fff">Guion: ${name} · Dibujo: Diego · Editorial Ortega</text>`;
}
const FINALES={bd:(()=>{
 let timer=0;
 const pages=pr=>STOPS.map(s=>({pg:s.page, cs:(pr.comic&&pr.comic[s.id])||{placed:s.page.panels.map(p=>p.id),bubbles:{},done:true}}));
 const sfx=['¡ÑAM!','¡CLIC!','¡GUAU!','¡BRAVO!'];
 return {
  svg(pl){
   const pr=window.__game.state.PR;
   const pgs=pages(pr).map((o,i)=>`<g class="pg" id="bdpg${i+1}">${window.__comic.page(o.pg,o.cs)}${boom(880,500,sfx[i])}</g>`).join('');
   return `<style>.pg{opacity:0;transition:opacity .5s}.pg.on{opacity:1}.pg.on [data-frame]{animation:pop .55s cubic-bezier(.3,1.5,.6,1) backwards}.pg.on [data-frame="1"]{animation-delay:.45s}.pg.on [data-frame="2"]{animation-delay:.9s}.pg.on [data-frame="3"]{animation-delay:1.35s}
   @keyframes pop{0%{opacity:0}100%{opacity:1}}@media (prefers-reduced-motion:reduce){.pg.on [data-frame]{animation:none}.pg{transition:none}}</style>
   <g class="pg on" id="bdpg0">${bdCover(pl)}</g>${pgs}`;
  },
  start(svg){
   let i=0; const all=[...svg.querySelectorAll('.pg')];
   timer=setInterval(()=>{ all[i].classList.remove('on'); i=(i+1)%all.length; void all[i].offsetWidth; all[i].classList.add('on'); }, 4200);
  },
  stop(){ clearInterval(timer); },
  download(pl,pr){
   const defs=[...document.querySelectorAll('svg[width="0"] defs, body > svg defs')].map(d=>d.outerHTML).join('');
   const body=`<g>${bdCover(pl)}</g>`+pages(pr).map((o,i)=>`<g transform="translate(0 ${540*(i+1)})">${window.__comic.page(o.pg,o.cs)}</g>`).join('');
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="2700" viewBox="0 0 960 2700">${defs}${body}</svg>`;
   const img=new Image(), name='historieta-'+(pl.name||'yo').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-cdmx.png';
   img.onload=()=>{ const c=document.createElement('canvas'); c.width=1440; c.height=4050; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
    c.toBlob(b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); a.remove(); },'image/png'); };
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
 };
})()};

/* ---------- Map: the Centro Histórico ---------- */
function sceneMap(){
 let s=`<rect width="960" height="540" fill="#EFEAE0"/>`;
 s+=`<g fill="#E2DACA">${Array.from({length:9},(_,c)=>Array.from({length:6},(_,r)=>`<rect x="${70+c*96}" y="${40+r*84}" width="80" height="68" rx="4"/>`).join('')).join('')}</g>`;
 s+=`<rect x="454" y="196" width="148" height="120" fill="#D6CBB2" stroke="#B3A586" stroke-width="3"/><rect x="524" y="250" width="8" height="12" fill="#9C6A1C"/><path d="M528,250 V214" stroke="#7A7F88" stroke-width="3"/><path d="M528,214 h18 v12 h-18z" fill="#1F7A45"/>`;
 s+=`<rect x="470" y="130" width="116" height="60" fill="#C9BC9E" stroke="#9E9078" stroke-width="2"/><text x="528" y="166" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#5A4A3A">Catedral</text>`;
 s+=`<rect x="614" y="200" width="70" height="116" fill="#C9A08E" stroke="#8E5A48" stroke-width="2"/><text x="649" y="262" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#5A3A30" transform="rotate(-90 649 262)">Palacio Nacional</text>`;
 s+=`<rect x="440" y="80" width="46" height="40" fill="#B9A48A"/><text x="463" y="74" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#5A4A3A">Templo Mayor</text>`;
 s+=`<path d="M60,300 H900 M500,30 V520" stroke="#D7CDB8" stroke-width="10"/>`;
 s+=`<path d="M220,420 C300,380 340,330 380,300 M380,300 C330,240 300,190 330,160 M330,160 C420,170 480,220 528,258" stroke="#E3417A" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" fill="none"/>`;
 return s;
}
const MAP_PINS={taqueria:[220,420], murales:[380,300], museo:[330,160], zocalo:[528,258]};
const SCENES={};

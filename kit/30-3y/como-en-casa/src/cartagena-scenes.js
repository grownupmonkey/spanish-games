/* ===== Cartagena scenes (960 x 540). Caribbean sun from the top left, three tones, contact shadows.
   Adapted from the French Dakar scenes (La teranga): colonial houses with wooden balconies and bougainvillea,
   Bazurto market with Wayuu bags, the plaza of San Basilio de Palenque with Benkos Biohó, a barrio pitch, a night patio. ===== */
const NPC={
 vale:{name:'Vale', role:'Tu hermana anfitriona', look:{skin:4,hair:'#1E1612',style:'long',coat:'magenta',noHat:true,scarf:''}},
 yolanda:{name:'Yolanda Palacios', role:'Tu mamá anfitriona', look:{skin:4,hair:'#1E1612',style:'mid',coat:'saffron',noHat:true,collar:'#F4EFE6'}},
 dona:{name:'Doña Rosa', role:'Vendedora de mochilas', look:{skin:3,hair:'#2A1A12',style:'mid',coat:'emerald',noHat:true,glasses:true,collar:'#F2C46D'}},
 ruben:{name:'Rubén', role:'Fabricante de tambores, Palenque', pitch:.85, look:{skin:5,hair:'#1E1612',style:'short',coat:'olive',noHat:true,collar:'#F4EFE6'}},
 samuel:{name:'Samuel', role:'10 años, tu hermano anfitrión', pitch:1.35, look:{skin:4,hair:'#1E1612',style:'short',coat:'yellow',noHat:true,collar:'#2A4E9A'}},
 wilson:{name:'Wilson Palacios', role:'Tu papá anfitrión, músico', look:{skin:5,hair:'#1E1612',style:'short',coat:'blue',noHat:true,glasses:true}},
 carmen:{name:'Abuela Carmen', role:'La abuela', look:{skin:4,hair:'#CFCBC4',style:'mid',grey:true,coat:'plum',noHat:true}}
};
function npcFig(id,o){ return person(Object.assign({},NPC[id].look,o)); }
function faceSVG(look){ return `<svg viewBox="-19 -232 38 46" aria-hidden="true"><rect x="-19" y="-232" width="38" height="46" fill="#C9D6E3"/>${person(Object.assign({},look,{x:0,y:0,noShadow:true}))}</svg>`; }
const ME=(pl,o)=>person(Object.assign(playerLook(pl,GAME.playerExtra),o));

const CT_DEFS=(()=>{
 const lg=(id,stops,x2=1,y2=0)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const pat=(id,bg,body)=>`<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${bg}"/>${body}</pattern>`;
 return `<defs>${lg('ctSky',['#3D9BDB','#8CCBF0','#F4E3B8'],0,1)}${lg('ctSea',['#3FC1C9','#1E95A8','#156B82'],0,1)}${lg('ctSand',['#F2DDB0','#DDBF86'],0,1)}
 ${lg('ctYellow',['#F6C64E','#E0A62E'],0,1)}${lg('ctBlue',['#4FA3D6','#2E7DB0'],0,1)}${lg('ctPink',['#E77FA0','#C8577C'],0,1)}${lg('ctOrange',['#F09A4A','#D2752A'],0,1)}${lg('ctGreen',['#6CC08A','#3E9A62'],0,1)}
 ${lg('ctWall',['#F6D98A','#E8BF62'],0,1)}${lg('ctStone',['#D9C7A2','#B8A27A'],0,1)}${lg('ctWood',['#8A5A34','#5E3A1E'],0,1)}${lg('ctDoor',['#2E7D6A','#1E5A4C'],0,1)}
 ${lg('ctTarp',['#E2483D','#B8332B'],0,1)}${lg('ctNight',['#14213F','#28406A','#3E5683'],0,1)}${lg('ctNightWall',['#5A4A3A','#3A2E24'],0,1)}${lg('ctBronze',['#6E5A3E','#3E3020'],0,1)}${lg('ctGrass',['#5FA84E','#3E7E34'],0,1)}
 ${pat('ctW1','#E2483D','<path d="M0,10 L5,4 L10,10 L15,4 L20,10" stroke="#F2C230" stroke-width="2.4" fill="none"/><path d="M0,18 L5,12 L10,18 L15,12 L20,18" stroke="#1F2433" stroke-width="1.6" fill="none"/>')}
 ${pat('ctW2','#2A7DB0','<rect x="6" y="6" width="8" height="8" transform="rotate(45 10 10)" fill="#F4EFE6"/><rect x="8.5" y="8.5" width="3" height="3" transform="rotate(45 10 10)" fill="#E2483D"/>')}
 ${pat('ctW3','#3FA36B','<path d="M0,5 H20 M0,15 H20" stroke="#F2C230" stroke-width="2"/><path d="M5,0 L10,10 L15,0" stroke="#C2477A" stroke-width="2" fill="none"/>')}
 ${pat('ctW4','#F2B84B','<rect x="2" y="2" width="7" height="7" fill="#7A2E5A"/><rect x="11" y="11" width="7" height="7" fill="#2A7DB0"/>')}
 ${pat('ctW5','#7A2E5A','<path d="M0,0 L20,20 M20,0 L0,20" stroke="#F2B84B" stroke-width="2"/><circle cx="10" cy="10" r="2.5" fill="#3FC1C9"/>')}
 ${pat('ctTiles','#C9784A','<path d="M0,0 H20 V20" stroke="#9C5630" stroke-width="1" fill="none" opacity=".6"/><rect x="7" y="7" width="6" height="6" fill="#F4E6C6" opacity=".35" transform="rotate(45 10 10)"/>')}
 ${pat('ctCobble','#B8A27A','<ellipse cx="5" cy="5" rx="4" ry="3" fill="#A68E66"/><ellipse cx="15" cy="15" rx="4" ry="3" fill="#A68E66"/>')}</defs>`;
})();
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${CT_DEFS}</svg>`);

/* ---------- shared pieces ---------- */
function bougainvillea(x,y,n,seed){
 let s=seed||3; const r=()=>(s=(s*9301+49297)%233280)/233280; let g=`<path d="M${x},${y+40} C${x+20},${y} ${x+60},${y-10} ${x+n*14},${y+6}" stroke="#4A6E2E" stroke-width="3" fill="none"/>`;
 for(let i=0;i<n*5;i++){ const px=x+r()*n*14, py=y-14+r()*44; g+=`<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${(4+r()*4).toFixed(1)}" fill="${r()<.25?'#3E7A3A':['#D6337A','#E2509A','#B8205E'][i%3]}"/>`; }
 return g;
}
function palm(x,y,s){
 return `${shadow(x+20*s,y+2,40*s,6*s,.28,'blurS')}<path d="M${x},${y} C${x+6*s},${y-80*s} ${x+2*s},${y-150*s} ${x+18*s},${y-210*s}" stroke="#7A5A3A" stroke-width="${10*s}" fill="none" stroke-linecap="round"/>
 ${[[-70,-10],[-40,-40],[0,-50],[40,-38],[70,-6],[55,20],[-55,22]].map(([dx,dy])=>`<path d="M${x+18*s},${y-210*s} Q${x+18*s+dx*.5*s},${y-226*s+dy*.4*s} ${x+18*s+dx*s},${y-210*s+dy*s+30*s}" stroke="#3E7A3A" stroke-width="${7*s}" fill="none" stroke-linecap="round"/>`).join('')}`;
}
/* a colonial house of the walled city: bright wall, wooden balcony on posts, tall green doors */
function colonialHouse(x,w,h,wall,door){
 const y=420-h;
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${wall})"/><rect x="${x+w-10}" y="${y}" width="10" height="${h}" fill="#000" opacity=".12"/>
 <rect x="${x-6}" y="${y-10}" width="${w+12}" height="12" fill="#B8603A"/><path d="M${x-6},${y-10} h${w+12}" stroke="#8A4228" stroke-width="2"/>
 ${[.12,.58].map(a=>`<rect x="${x+w*a}" y="${y+18}" width="${w*.28}" height="${h*.3}" fill="${door}"/><path d="M${x+w*a+w*.14},${y+18} V${y+18+h*.3}" stroke="#000" stroke-width="1" opacity=".3"/>`).join('')}
 <rect x="${x+4}" y="${y+h*.42}" width="${w-8}" height="8" fill="url(#ctWood)"/>${Array.from({length:Math.floor((w-16)/9)},(_,i)=>`<path d="M${x+10+i*9},${y+h*.42} v-26" stroke="#4A2E18" stroke-width="2"/>`).join('')}<path d="M${x+4},${y+h*.42-26} H${x+w-4}" stroke="#4A2E18" stroke-width="3"/>
 <path d="M${x+14},${y+h*.42+8} l-6,18 M${x+w-14},${y+h*.42+8} l6,18" stroke="#4A2E18" stroke-width="3"/>
 <rect x="${x+w*.34}" y="${y+h*.6}" width="${w*.32}" height="${h*.4}" rx="3" fill="${door}"/><path d="M${x+w*.5},${y+h*.6} V${y+h}" stroke="#000" stroke-width="1.4" opacity=".35"/>`;
}

/* ---------- 1. La casa de los Palacios (patio in Getsemaní) ---------- */
function sceneCasa(pl){
 return `<rect width="960" height="540" fill="url(#ctSky)"/>
 ${palm(860,300,1)}
 <rect x="0" y="110" width="960" height="320" fill="url(#ctWall)"/><rect x="0" y="104" width="960" height="12" fill="#B8603A"/>
 <rect x="0" y="380" width="960" height="50" fill="#D9A84A" opacity=".45"/>
 ${bougainvillea(10,100,16,4)}${bougainvillea(640,100,12,9)}
 <!-- tall green door with an iron knocker -->
 ${shadow(140,432,70,5,.25,'blurS')}<rect x="80" y="200" width="120" height="230" rx="4" fill="url(#ctDoor)"/><path d="M140,204 V430" stroke="#123E34" stroke-width="2"/>
 ${[240,290,340,390].map(y=>`<rect x="90" y="${y}" width="40" height="34" fill="none" stroke="#123E34" stroke-width="1.4" opacity=".6"/><rect x="150" y="${y}" width="40" height="34" fill="none" stroke="#123E34" stroke-width="1.4" opacity=".6"/>`).join('')}
 <circle cx="128" cy="318" r="7" fill="none" stroke="#C9A24A" stroke-width="3"/>
 <!-- window with wooden bars -->
 <rect x="690" y="170" width="140" height="140" fill="#F4EFE6"/><rect x="698" y="178" width="124" height="124" fill="#3A2A1A"/>
 ${Array.from({length:9},(_,i)=>`<rect x="${704+i*13}" y="178" width="6" height="124" fill="url(#ctWood)"/>`).join('')}<rect x="690" y="306" width="140" height="10" fill="url(#ctWood)"/>
 <!-- family photo on the wall -->
 ${shadow(450,250,74,5,.2,'blurS')}<rect x="370" y="150" width="160" height="104" rx="2" fill="#7A4E2C"/><rect x="380" y="160" width="140" height="84" fill="#E8D9B8"/>
 <rect x="380" y="160" width="140" height="84" fill="url(#ctSky)" opacity=".5"/>
 <g transform="translate(450 244) scale(.3)">${npcFig('wilson',{x:-150,y:0,noShadow:true})}${npcFig('carmen',{x:-50,y:0,noShadow:true})}${npcFig('yolanda',{x:50,y:0,noShadow:true})}${npcFig('samuel',{x:150,y:0,sc:.8,noShadow:true})}</g>
 <!-- rocking chair -->
 ${shadow(620,432,50,5,.25,'blurS')}<path d="M590,430 Q620,440 650,430" stroke="url(#ctWood)" stroke-width="5" fill="none"/><path d="M596,428 L600,360 M644,428 L640,360 M600,394 H640 M600,360 H640" stroke="#5E3A1E" stroke-width="5"/>${Array.from({length:5},(_,i)=>`<path d="M${604+i*8},362 V392" stroke="#C9A86A" stroke-width="2"/>`).join('')}
 <!-- floor -->
 <rect data-gfx="gloss" y="430" width="960" height="110" fill="url(#ctTiles)"/><rect y="430" width="960" height="110" fill="#000" opacity=".06"/>
 ${npcFig('yolanda',{x:500,y:478,sc:1.02})}
 ${npcFig('vale',{x:760,y:490,sc:1})}
 ${ME(pl,{x:280,y:512,sc:1.1})}`;
}

/* ---------- 2. El mercado de Bazurto: Wayuu bags ---------- */
function mochila(x,y,p,s=1){
 return `${shadow(x+26*s,y+60*s,20*s,3*s,.25,'blurS')}<path d="M${x+6*s},${y} Q${x+26*s},${y-46*s} ${x+46*s},${y}" stroke="#3A2A1A" stroke-width="${3*s}" fill="none"/>
 <path d="M${x},${y} H${x+52*s} L${x+48*s},${y+58*s} Q${x+26*s},${y+64*s} ${x+4*s},${y+58*s} Z" fill="url(#${p})"/><rect x="${x}" y="${y}" width="${52*s}" height="${6*s}" fill="#1F2433" opacity=".35"/>
 <path d="M${x+40*s},${y+2*s} L${x+38*s},${y+58*s}" stroke="#000" stroke-width="${6*s}" opacity=".12"/>${[0,1,2].map(i=>`<path d="M${x+(14+i*12)*s},${y+58*s} v${10*s}" stroke="#F2C230" stroke-width="${2*s}"/>`).join('')}`;
}
function sceneBazurto(pl){
 return `<rect width="960" height="540" fill="url(#ctSky)"/>
 <rect y="140" width="960" height="290" fill="#EBD8B0"/>
 <path d="M0,40 H960 V84 H0 Z" fill="url(#ctTarp)"/><path d="M0,84 Q60,96 120,84 Q180,96 240,84 Q300,96 360,84 Q420,96 480,84 Q540,96 600,84 Q660,96 720,84 Q780,96 840,84 Q900,96 960,84" fill="#B8332B"/>
 <path d="M0,84 H960" stroke="#7E2620" stroke-width="2"/>${[120,480,840].map(x=>`<rect x="${x-5}" y="84" width="10" height="346" fill="url(#ctWood)"/>`).join('')}
 <path d="M130,120 H460 M500,120 H830" stroke="#3A2A1A" stroke-width="3"/>
 ${[['ctW1',150],['ctW2',220],['ctW3',290],['ctW4',360],['ctW5',530],['ctW2',600],['ctW1',670],['ctW3',740]].map(([p,x],i)=>mochila(x,150+(i%2)*14,p,1.05)).join('')}
 <!-- fruit crates -->
 ${shadow(830,430,70,5,.25,'blurS')}<rect x="760" y="380" width="140" height="50" fill="url(#ctWood)"/>${Array.from({length:12},(_,i)=>`<circle cx="${772+(i%6)*24}" cy="${376-Math.floor(i/6)*12}" r="11" fill="${['#F2C230','#E2483D','#7CC243'][i%3]}"/>`).join('')}
 <rect y="430" width="960" height="110" fill="url(#ctCobble)"/><rect y="430" width="960" height="8" fill="#000" opacity=".08"/>
 ${npcFig('dona',{x:470,y:410,sc:1,noShadow:true})}
 <polygon points="300,350 680,350 700,366 280,366" fill="url(#counterTop)"/>
 <rect x="280" y="366" width="420" height="80" fill="url(#ctWood)"/><rect x="684" y="366" width="16" height="80" fill="#000" opacity=".16"/>${shadow(490,452,220,7,.3)}
 ${mochila(320,300,'ctW1',.8)}${mochila(400,300,'ctW2',.8)}${mochila(560,300,'ctW3',.8)}
 <g font-family="Manrope,Arial,sans-serif" font-weight="800" font-size="13" fill="#1F2433"><rect x="318" y="356" width="50" height="16" rx="3" fill="#FFF8EC"/><text x="343" y="368" text-anchor="middle">$120.000</text><rect x="398" y="356" width="50" height="16" rx="3" fill="#FFF8EC"/><text x="423" y="368" text-anchor="middle">$90.000</text><rect x="558" y="356" width="50" height="16" rx="3" fill="#FFF8EC"/><text x="583" y="368" text-anchor="middle">$90.000</text></g>
 ${npcFig('vale',{x:820,y:500,sc:1})}
 ${ME(pl,{x:170,y:512,sc:1.1})}`;
}

/* ---------- 3. San Basilio de Palenque: the plaza, Benkos Biohó, drums ---------- */
function benkos(x,y){ /* bronze figure on a plinth, one arm raised, a broken chain */
 return `${shadow(x,y+4,70,7,.3,'blurS')}<rect x="${x-56}" y="${y-60}" width="112" height="60" fill="url(#ctStone)"/><rect x="${x-62}" y="${y-68}" width="124" height="10" fill="#A68E66"/><rect x="${x+44}" y="${y-60}" width="12" height="60" fill="#000" opacity=".12"/>
 <g fill="url(#ctBronze)"><path d="M${x-16},${y-68} L${x-12},${y-150} Q${x},${y-160} ${x+12},${y-150} L${x+16},${y-68} Z"/><circle cx="${x}" cy="${y-170}" r="14"/>
 <path d="M${x+10},${y-148} L${x+34},${y-196} L${x+42},${y-192} L${x+20},${y-140} Z"/><path d="M${x-10},${y-148} L${x-30},${y-110} L${x-22},${y-106} L${x-4},${y-138} Z"/></g>
 <g stroke="#8A7A5A" stroke-width="3" fill="none"><circle cx="${x+40}" cy="${y-200}" r="5"/><circle cx="${x+48}" cy="${y-210}" r="5"/><circle cx="${x-28}" cy="${y-104}" r="5"/></g>`;
}
function tambor(x,y,s,c){
 return `${shadow(x,y+2,22*s,4*s,.28,'blurS')}<path d="M${x-18*s},${y-70*s} L${x-14*s},${y} H${x+14*s} L${x+18*s},${y-70*s} Z" fill="url(#ctWood)"/><ellipse cx="${x}" cy="${y-70*s}" rx="${18*s}" ry="${5*s}" fill="#E8D9B8"/>
 ${[0,1,2,3].map(i=>`<path d="M${x-16*s+i*10*s},${y-66*s} L${x-12*s+i*8*s},${y-4*s}" stroke="${c}" stroke-width="${2*s}"/>`).join('')}<path d="M${x-17*s},${y-40*s} H${x+17*s}" stroke="${c}" stroke-width="${3*s}"/>`;
}
function scenePalenque(pl){
 return `<rect width="960" height="540" fill="url(#ctSky)"/>
 <path d="M0,300 Q200,250 420,280 T960,260 V360 H0Z" fill="#6FA35A"/>
 ${colonialHouse(-10,200,240,'ctBlue','#2E7D6A')}${colonialHouse(660,150,210,'ctOrange','#2E5A8A')}${colonialHouse(806,170,250,'ctPink','#2E7D6A')}
 <path d="M300,420 C300,330 340,280 380,262 C420,250 470,250 500,270" stroke="#5E3A1E" stroke-width="14" fill="none"/>
 <g fill="#3E8E3A">${[[360,250],[400,232],[450,240],[500,262],[330,276],[420,262]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="34"/>`).join('')}</g>
 ${benkos(520,420)}
 <rect y="420" width="960" height="120" fill="url(#ctSand)"/><g fill="#C9A86A" opacity=".5">${Array.from({length:30},(_,i)=>`<circle cx="${(i*67)%960}" cy="${440+(i*37)%90}" r="1.6"/>`).join('')}</g>
 <!-- drum stand -->
 ${shadow(170,152,100,4,.18,'blurS')}<rect x="60" y="120" width="220" height="30" rx="4" fill="#2B2D42"/><rect x="63" y="123" width="214" height="24" rx="3" fill="none" stroke="#E9C77B" stroke-width="1" opacity=".55"/>
 ${shadow(170,454,120,6,.3)}<rect x="56" y="380" width="228" height="70" fill="url(#ctWood)"/><rect x="50" y="374" width="240" height="8" fill="#5E3A1E"/>
 ${tambor(96,374,1,'#E2483D')}${tambor(160,374,1.25,'#F2C230')}${tambor(232,374,1.05,'#3FA36B')}
 ${npcFig('ruben',{x:350,y:500,sc:1.05})}
 ${npcFig('vale',{x:780,y:506,sc:.98})}
 ${ME(pl,{x:640,y:512,sc:1.1})}`;
}

/* ---------- 4. La cancha del barrio ---------- */
function sceneCancha(pl){
 return `<rect width="960" height="540" fill="url(#ctSky)"/>
 ${colonialHouse(-20,180,220,'ctYellow','#2E7D6A')}${colonialHouse(170,160,190,'ctGreen','#8A4228')}${colonialHouse(640,170,230,'ctPink','#2E5A8A')}${colonialHouse(820,160,200,'ctBlue','#2E7D6A')}
 ${palm(380,380,.9)}${palm(560,390,.8)}
 <rect y="380" width="960" height="160" fill="url(#ctGrass)"/><path d="M0,380 H960" stroke="#2E5E26" stroke-width="3"/>
 <path d="M120,520 L210,400 H750 L840,520" stroke="#F4F4F0" stroke-width="3" fill="none" opacity=".75"/><ellipse cx="480" cy="452" rx="60" ry="14" stroke="#F4F4F0" stroke-width="3" fill="none" opacity=".75"/>
 ${shadow(480,404,60,4,.25,'blurS')}<path d="M430,404 V340 H530 V404" stroke="#F4F4F0" stroke-width="6" fill="none" stroke-linecap="round"/>
 ${[0,1,2,3,4].map(i=>`<path d="M${438+i*22},342 L${444+i*20},400" stroke="#E8E2D6" stroke-width="1" opacity=".7"/>`).join('')}
 ${shadow(560,500,10,3,.3,'blurS')}<circle cx="560" cy="490" r="10" fill="#F4F4F0"/><path d="M556,484 l3,4 l5,-1 l-1,5 l3,3 l-5,1 l-1,4 l-3,-4 l-5,1 l2,-5 z" fill="#F2C230"/>
 ${shadow(250,510,10,3,.3,'blurS')}<circle cx="250" cy="500" r="10" fill="#F4F4F0"/><path d="M245,496 l7,-3 l6,4 l-2,7 l-8,0 z" fill="#2B2D42"/>
 ${[120,200,880].map((x,i)=>`<g transform="translate(${x} ${400+i*4}) scale(.45)">${person({x:0,y:0,coat:['yellow','blue','rust'][i],skin:[4,5,3][i],hair:'#1E1612',style:'short',noHat:true})}</g>`).join('')}
 ${npcFig('samuel',{x:680,y:505,sc:.9})}
 ${ME(pl,{x:330,y:512,sc:1.1})}`;
}

/* ---------- 5. La gran cena (night patio) ---------- */
function sceneCena(pl){
 let s=4; const r=()=>(s=(s*9301+49297)%233280)/233280; let stars='';
 for(let i=0;i<50;i++) stars+=`<circle cx="${(r()*960).toFixed(0)}" cy="${(r()*110).toFixed(0)}" r="${(.5+r()*1).toFixed(1)}" fill="#fff" opacity="${(.3+r()*.6).toFixed(2)}"/>`;
 const bulbs=Array.from({length:22},(_,i)=>{const x=i*45+10,y=118+Math.sin(i/21*Math.PI)*38;return `<circle cx="${x}" cy="${y+5}" r="10" fill="url(#glowStrong)"/><circle cx="${x}" cy="${y+5}" r="2.8" fill="${['#FFE2A0','#FFB4A8','#A9D8FF'][i%3]}"/>`;}).join('');
 return `<rect width="960" height="540" fill="url(#ctNight)"/>${stars}
 <rect x="0" y="130" width="960" height="300" fill="url(#ctNightWall)"/><rect x="0" y="124" width="960" height="10" fill="#6A3A28"/>
 ${bougainvillea(20,130,14,7)}
 <rect x="80" y="220" width="120" height="210" rx="4" fill="#173A32"/>
 <path d="M0,118 Q480,170 960,118" stroke="#1A1D26" stroke-width="1.2" fill="none"/>${bulbs}
 <rect data-gfx="gloss" y="430" width="960" height="110" fill="url(#ctTiles)"/><rect y="430" width="960" height="110" fill="#0E1630" opacity=".45"/>
 <circle cx="480" cy="380" r="300" fill="url(#glow)" opacity=".6"/>
 ${npcFig('wilson',{x:250,y:450,sc:.95})}${npcFig('carmen',{x:360,y:446,sc:.92})}${npcFig('yolanda',{x:600,y:450,sc:.95})}${npcFig('samuel',{x:700,y:456,sc:.8})}
 <!-- table: fried fish, coconut rice, patacones -->
 ${shadow(480,520,240,10,.35)}<rect x="250" y="452" width="460" height="16" rx="5" fill="#E8D9B8"/><rect x="270" y="468" width="16" height="60" fill="#5E3A1E"/><rect x="674" y="468" width="16" height="60" fill="#5E3A1E"/>
 <ellipse cx="400" cy="448" rx="60" ry="12" fill="#F4F4F0"/><path d="M356,446 Q390,428 430,444 L452,434 L448,452 L430,450 Q392,462 356,446 Z" fill="#C9822E"/><circle cx="370" cy="443" r="2" fill="#1F2433"/>
 <ellipse cx="520" cy="448" rx="50" ry="11" fill="#F4F4F0"/><ellipse cx="520" cy="444" rx="38" ry="8" fill="#B88A5A"/><g fill="#8A5A2E">${Array.from({length:10},(_,i)=>`<circle cx="${492+i*6}" cy="${443+(i%2)*2}" r="1.6"/>`).join('')}</g>
 <ellipse cx="620" cy="448" rx="36" ry="9" fill="#F4F4F0"/>${[0,1,2,3].map(i=>`<ellipse cx="${604+i*10}" cy="${444-(i%2)*2}" rx="8" ry="5" fill="#E2B05A" stroke="#B8862E"/>`).join('')}
 ${npcFig('vale',{x:830,y:500,sc:1})}
 ${ME(pl,{x:130,y:512,sc:1.08})}`;
}

/* ---------- Map: Cartagena bay, the walled city, the road to Palenque ---------- */
function sceneMap(){
 return `<rect width="960" height="540" fill="url(#ctSea)"/>
 <g stroke="#7FD6DE" stroke-width="1" opacity=".35">${Array.from({length:25},(_,i)=>`<path d="M${i*40},0 V540"/>`).join('')}${Array.from({length:14},(_,i)=>`<path d="M0,${i*40} H960"/>`).join('')}</g>
 <path d="M220,0 H960 V540 H520 C480,500 470,450 430,420 C390,390 350,400 320,360 C290,320 300,270 260,230 C230,200 200,160 220,110 Z" fill="url(#ctSand)" stroke="#C9A86A" stroke-width="3"/>
 <path d="M430,420 C470,440 520,470 560,540" stroke="#1E95A8" stroke-width="40" fill="none" opacity=".9"/>
 <g fill="#6FA35A" opacity=".7">${[[700,120],[780,200],[860,140],[820,320],[900,420],[700,420],[640,300]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="38"/>`).join('')}</g>
 <!-- the walled city -->
 <path d="M280,150 L400,130 L450,190 L430,270 L350,290 L290,240 Z" fill="#E8C67A" stroke="#8A6A3C" stroke-width="7" stroke-linejoin="round"/>
 <g fill="#D8A85A">${[[310,170],[350,165],[390,160],[320,210],[360,205],[400,200],[340,250],[380,245]].map(([x,y])=>`<rect x="${x}" y="${y}" width="24" height="16" rx="2"/>`).join('')}</g>
 ${[[280,150],[400,130],[450,190],[430,270],[350,290],[290,240]].map(([x,y])=>`<path d="M${x-9},${y} l9,-9 l9,9 l-9,9 z" fill="#8A6A3C"/>`).join('')}
 <!-- Getsemaní and the fortress -->
 <g fill="#E2CC9E">${[[440,300],[470,320],[500,300],[420,330]].map(([x,y])=>`<rect x="${x}" y="${y}" width="24" height="16" rx="2"/>`).join('')}</g>
 <!-- road to Palenque -->
 <path d="M520,360 C600,330 700,250 780,170 C820,130 880,80 950,40" stroke="#2B2D42" stroke-width="3" stroke-dasharray="6 7" fill="none"/>
 <path d="M370,210 C420,250 460,300 470,330 C520,370 600,390 640,410 M640,410 C720,330 790,220 840,120 M840,120 C760,260 600,450 260,440 M260,440 C380,380 480,300 560,280" stroke="#9B2F2F" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" fill="none"/>`;
}
const MAP_PINS={casa:[470,330], bazurto:[640,410], palenque:[840,120], cancha:[260,440], cena:[560,280]};
const SCENES={casa:sceneCasa, bazurto:sceneBazurto, palenque:scenePalenque, cancha:sceneCancha, cena:sceneCena};

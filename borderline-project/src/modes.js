/* ---------- extra games ---------- */
const FL=C.filter(c=>c.p>3e5);
const sig=c=>COLORS.f[C.indexOf(c)];
const sigDist=(a,b)=>sig(a).reduce((s,v,i)=>s+Math.abs(v-sig(b)[i]),0);
const four=(R,c,pool)=>shuffle(R,[c,...sample(R,pool.filter(x=>x!==c),3)]);

function qZoom(R){
  const c=pick(R,FL),o=four(R,c,FL.filter(x=>sigDist(c,x)<110).length>3?FL.filter(x=>sigDist(c,x)<110):FL),x=20+R()*60,y=20+R()*60;
  const q=choice('Flag Zoom','Whose flag is zooming out?','Answer early for more points.',o.map(z=>z.n),c.n,'');
  const base=q.render,rev=q.reveal;
  q.render=(host,done,solo)=>{const t0=Date.now(),frame=h(`<div class="zoomframe">${flag(c)}</div>`),f=frame.firstChild;f.style.transformOrigin=`${x}% ${y}%`;f.style.transform='scale(5)';host.appendChild(frame);
    [3.8,2.8,2,1.4,1].forEach((s,i)=>after((i+1)*2000,()=>f.style.transform=`scale(${s})`));
    base(host,(r,w)=>{if(r.pts)r.pts=Math.max(250,Math.round(1000-(Date.now()-t0)/14));f.style.transform='scale(1)';done(r,w)},solo)};
  q.reveal=host=>{host.appendChild(h(`<div class="pic">${flag(c)}</div>`));rev(host)};
  return q;
}
const stripes=c=>`<div class="stripes">${sig(c).map((v,i)=>[v,i]).filter(a=>a[0]>=2).sort((a,b)=>b[0]-a[0]).map(([v,i])=>`<i style="flex:${v};background:${COLORS.pal[i]}"></i>`).join('')}</div>`;
function qThief(R){
  for(;;){const c=pick(R,FL),o=sample(R,FL.filter(x=>x!==c&&sigDist(c,x)>55),3);if(o.length<3)continue;
    const q=choice('Colour Thief','Which flag were these colours stolen from?','Bigger stripe means more of that colour.',shuffle(R,[c,...o]).map(z=>z.n),c.n,stripes(c));
    const rev=q.reveal;q.reveal=host=>{rev(host);host.appendChild(h(`<div class="pic">${flag(c)}</div>`))};return q}
}
function qFlash(R){
  const c=pick(R,FL),o=shuffle(R,[c,...FL.filter(x=>x!==c).sort((a,b)=>sigDist(c,a)-sigDist(c,b)).slice(0,3)]);
  return {tag:'Flag Flashback',title:'Memorise it!',sub:'One quick look, then find it among its lookalikes.',quick:true,
    render(host,done,solo){const ready=h('<button class="primary">Show me the flag</button>');host.appendChild(ready);
      ready.onclick=()=>{const big=h(`<div class="pic">${flag(c)}</div>`);ready.replaceWith(big);after(1100,()=>{const box=h('<div class="options flags"></div>');big.replaceWith(box);
        o.forEach((x,i)=>{const b=h(`<button aria-label="Flag ${i+1}">${flag(x,'Flag '+(i+1))}</button>`);b.onclick=()=>{const ok=x===c;box.querySelectorAll('button').forEach((e,j)=>{e.disabled=true;if(solo&&o[j]===c)e.classList.add('right')});if(solo){if(!ok)b.classList.add('wrong');sfx(ok)}
          done({pts:ok?1000:0,note:ok?`Correct, that was ${c.n}`:`That was ${x.n}. You saw ${c.n}`},solo?1500:0)};box.appendChild(b)})})}},
    reveal(host){host.appendChild(h(`<div class="stack center"><h3>${esc(c.n)}</h3>${flag(c)}</div>`))}};
}

/* capitals and cities */
const CAPS=C.filter(c=>c.cap&&c.cl&&c.p>1e6&&!['ISR','PSE'].includes(c.i));
function qImpostor(R){
  const set=sample(R,CAPS,4),bad=set[0],fake=pick(R,CAPS.filter(c=>c.r===bad.r&&!set.includes(c))||CAPS).cap;
  const label=c=>`${c.n}: ${c===bad?fake:c.cap}`;
  return choice('Capital Impostor','Three are true. Tap the lie!','',shuffle(R,set).map(label),label(bad),'',`${bad.n}’s capital is ${bad.cap}`);
}
const DIRS=['North','North-east','East','South-east','South','South-west','West','North-west'],ARROW='↑↗→↘↓↙←↖';
function bearing(a,b){let dl=(b[0]-a[0])*rad;if(Math.abs(dl)>Math.PI)dl-=Math.sign(dl)*2*Math.PI;const m=x=>Math.log(Math.tan(Math.PI/4+x*rad/2));return (Math.atan2(dl,m(b[1])-m(a[1]))/rad+360)%360}
function qWay(R){
  for(;;){const [a,b]=sample(R,CAPS,2),d=dist(a.cl,b.cl),br=bearing(a.cl,b.cl),k=Math.round(br/45)%8,off=Math.abs(((br-k*45+540)%360)-180);
    if(d<500||d>5000||off>14)continue;const lab=i=>`${ARROW[i]} ${DIRS[i]}`;
    const q=choice('Which Way?',`You’re in ${a.cap}. Which way is ${b.cap}?`,`${a.n} to ${b.n}, as seen on a flat map.`,[7,0,1,6,2,5,4,3].map(lab),lab(k),'',`${fmtDist(d)} away`);
    q.grid='compass';return q}
}
function qTug(R){
  const big=CT.filter(c=>c[4]>1e6);
  for(;;){const [a,b]=sample(R,big,2),gap=Math.abs(a[3]-b[3]);if(gap<2||gap>14||a[1]===b[1])continue;
    const north=R()<.6,win=(a[3]>b[3])===north?a:b,lab=c=>`${c[0]}, ${BY[c[1]].n}`,lat=c=>`${Math.abs(c[3]).toFixed(0)}°${c[3]>=0?'N':'S'}`;
    return choice('City Tug-of-War',`Which city is farther ${north?'north':'south'}?`,'',[lab(a),lab(b)],lab(win),'',`${a[0]} ${lat(a)}, ${b[0]} ${lat(b)}`)}
}

/* maps and shapes */
function mainRings(id){const rs=SHAPE[id],size=r=>(r.max-r.min)*(Math.max(...r.pts.map(p=>p[1]))-Math.min(...r.pts.map(p=>p[1]))),big=rs.reduce((a,r)=>size(r)>size(a)?r:a),mid=r=>[(r.min+r.max)/2,r.pts[0][1]],m=mid(big),reach=Math.max(8,(big.max-big.min)*.8);
  return rs.filter(r=>Math.abs(mid(r)[0]-m[0])<reach&&Math.abs(mid(r)[1]-m[1])<reach)}
/* rings in kilometres around their own centre */
function flat(id){const rs=mainRings(id),all=rs.flatMap(r=>r.pts),lats=all.map(p=>p[1]),lons=all.map(p=>p[0]),la=(Math.min(...lats)+Math.max(...lats))/2,lo=(Math.min(...lons)+Math.max(...lons))/2,k=Math.cos(la*rad);
  return rs.map(r=>r.pts.map(p=>[(p[0]-lo)*k*111,(la-p[1])*111]))}
function silhouette(rings,rot=0,half){const a=rot*rad,R2=rings.map(r=>r.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])),m=half||Math.max(...R2.flat().map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))*1.08;
  return `<svg class="shape" viewBox="${-m} ${-m} ${2*m} ${2*m}" aria-label="Country silhouette"><path fill-rule="evenodd" d="${R2.map(r=>'M'+r.map(p=>p[0].toFixed(0)+' '+p[1].toFixed(0)).join('L')+'Z').join('')}"/></svg>`}
const SHAPED=C.filter(c=>SHAPE[c.i]&&c.ar>20000&&c.p>1e6);
function qShadow(R){
  const c=pick(R,SHAPED),o=four(R,c,SHAPED.filter(x=>x.r===c.r)),rot=Math.round(40+R()*280);
  const q=choice('Shadow Country','Whose shadow is this?','Careful, it has been spun around.',o.map(z=>z.n),c.n,silhouette(flat(c.i),rot),'');
  const rev=q.reveal;q.reveal=host=>{host.appendChild(h(`<div class="pic">${silhouette(flat(c.i))}</div>`));host.appendChild(h(`<p class="tip">It was <b>${esc(c.n)}</b>, shown here the right way up.</p>`))};return q;
}
function qMissing(R){
  const c=pick(R,SHAPED.filter(x=>x.b.length>1&&x.ar<2e6)),z=Math.max(2.5,Math.min(9,2400/Math.sqrt(c.ar)));
  const map=(host,fill)=>worldMap(host,{fills:{[c.i]:fill},marks:fill==='--warn'?[{p:c.c,label:'?',color:'--warn'}]:[],focus:[c.c[0],c.c[1],z]});
  return {tag:'Missing Neighbour',title:'Which country is the mystery patch?',sub:'Look at who surrounds it.',
    render(host,done){map(host,'--warn');askCountry(host,g=>done({pts:g===c?1000:c.b.includes(g.i)?300:0,note:g===c?`Yes, ${c.n}`:`${g.n} is wrong${c.b.includes(g.i)?', but it is next door':''}`}))},
    reveal(host){host.appendChild(h(`<p class="tip">It was <b>${esc(c.n)}</b></p>`));map(host,'--good')}};
}
function qSize(R){
  for(;;){const [a,b]=sample(R,SHAPED,2).sort((x,y)=>y.ar-x.ar),ratio=a.ar/b.ar;if(ratio<1.5||ratio>30)continue;
    return {tag:'True Size',title:`How many times does ${b.n} fit inside ${a.n}?`,sub:'By land area. Slide, then lock it in.',
      render(host,done){const el=h(`<div class="stack center"><div class="points" id="val">5×</div><input type="range" min="1" max="30" step="0.5" value="5" aria-label="Times bigger"><button class="primary">Lock it in</button></div>`);host.appendChild(el);const s=$('input',el);
        s.oninput=()=>$('#val',el).textContent=s.value+'×';$('button',el).onclick=()=>{const g=+s.value;done({pts:Math.round(1000*Math.exp(-2.5*Math.abs(Math.log(g/ratio)))),note:`You said ${g}×. It is about ${ratio.toFixed(1)}×`})}},
      reveal(host){const A=flat(a.i),B=flat(b.i),m=Math.max(...A.flat().map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))*1.08;
        host.appendChild(h(`<div class="pair"><figure>${silhouette(A,0,m)}<figcaption>${esc(a.n)}</figcaption></figure><figure>${silhouette(B,0,m)}<figcaption>${esc(b.n)}</figcaption></figure></div>`))}}}
}

/* brain twisters */
const ODD=[['have no sea coast',c=>c.ll],['are island countries',c=>ISLANDS.includes(c.i)],['are crossed by the equator',c=>EQUATOR.includes(c.i)],['use the euro',c=>EURO.includes(c.i)],['have French as an official language',c=>c.l.includes('French')],['have Spanish as an official language',c=>c.l.includes('Spanish')],['have Arabic as an official language',c=>c.l.includes('Arabic')],['border China',c=>c.b.includes('CHN')],['border Brazil',c=>c.b.includes('BRA')]];
function qOdd(R){
  for(;;){const [secret,f]=pick(R,ODD),yes=C.filter(c=>f(c)&&c.p>3e5);if(yes.length<3)continue;const three=sample(R,yes,3);
    const regs=three.map(c=>c.r),no=C.filter(c=>!f(c)&&c.p>3e5&&regs.includes(c.r));if(!no.length)continue;const x=pick(R,no);
    return choice('Odd One Out','Three share a secret. Who doesn’t?','',shuffle(R,[...three,x]).map(c=>c.n),x.n,'',`The other three ${secret}`)}
}
const EMOJI={JPN:'🗻🍣🌸',FRA:'🥐🗼🧀',ITA:'🍕🛶🏛️',EGY:'🐪🔺🏜️',BRA:'⚽🎭🌳',AUS:'🦘🐨🏄',CAN:'🍁🏒🦫',IND:'🐅🏏🕌',CHN:'🐼🧱🥢',MEX:'🌮🌵💀',NLD:'🌷🚲🧀',CHE:'⛰️⌚🍫',RUS:'🪆❄️🩰',GRC:'🏺🫒🏛️',KEN:'🦒🦁🏃',NPL:'🏔️🧗🛕',ESP:'💃🐂🥘',USA:'🗽🍔🦅',GBR:'☕👑🚌',DEU:'🥨🍺🏰',THA:'🐘🛺🍜',PER:'🦙⛰️🥔',ISL:'🌋🧊♨️',KOR:'🎤🥬📱',ARG:'🥩⚽💃',NZL:'🥝🐑🏉',CUB:'🚗🎺🌴',IRL:'☘️🍀🎻',NOR:'🛳️❄️🌌',MDG:'🐒🌳🏝️',JAM:'🎶🏃🌴',TUR:'🎈🕌☕',COL:'☕💐🦜',PAN:'🚢🔀🌎',BTN:'🐉😊🏔️',MNG:'🐎⛺🏜️',ZAF:'🦏💎🍇',SGP:'🦁🌆🧼',BEL:'🧇🍟🍫',MDV:'🏝️🐠🤿'};
function qEmoji(R){
  const id=pick(R,Object.keys(EMOJI)),c=BY[id],o=four(R,c,Object.keys(EMOJI).map(i=>BY[i]));
  return choice('Emoji Atlas','Which country is famous for these?','Think food, animals and landmarks, not how the emoji sound.',o.map(z=>z.n),c.n,`<div class="emoji">${EMOJI[id]}</div>`);
}

Object.assign(MODES,{
  zoom:{k:'Z',name:'Flag Zoom',c:'#e11d48',desc:'Name it before it zooms out.',gen:qZoom},
  flash:{k:'F',name:'Flag Flashback',c:'#9333ea',desc:'One second. Remember it!',gen:qFlash},
  thief:{k:'C',name:'Colour Thief',c:'#d97706',desc:'Only the colours are left.',gen:qThief},
  impostor:{k:'M',name:'Capital Impostor',c:'#4338ca',desc:'One of these is a liar.',gen:qImpostor},
  way:{k:'W',name:'Which Way?',c:'#0d9488',desc:'Point from one capital to another.',gen:qWay},
  tug:{k:'G',name:'City Tug-of-War',c:'#be185d',desc:'Which is farther north or south?',gen:qTug},
  shadow:{k:'A',name:'Shadow Country',c:'#475569',desc:'Know it by its outline.',gen:qShadow},
  missing:{k:'X',name:'Missing Neighbour',c:'#15803d',desc:'Name the mystery patch.',gen:qMissing},
  size:{k:'V',name:'True Size',c:'#0369a1',desc:'How many times does it fit?',gen:qSize},
  odd:{k:'Y',name:'Odd One Out',c:'#c2410c',desc:'Crack the secret.',gen:qOdd},
  emoji:{k:'E',name:'Emoji Atlas',c:'#7e22ce',desc:'The emoji show what a country is famous for.',how:['Three emoji are clues about one country: its food, animals, landmarks or habits.','They are not sounds or letters from its name.','Example: 🗼 🥐 🧀 = France'],gen:qEmoji}
});
/* home page groups */
const SHELVES=[['🚩 Flags',['zoom','quiz','flash','thief']],['🏙️ Capitals & cities',['impostor','near','way','tug']],['🗺️ Maps & shapes',['pin','shadow','missing','run','size','hl']],['🧠 Brain twisters',['under','secret','odd','emoji','twist']]];

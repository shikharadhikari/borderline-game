/* ---------- questions. Each has: title, sub, render(host,done), reveal(host,results) ---------- */
const REGIONS=['Africa','Asia','Europe','North America','South America','Oceania'];
const inR={Africa:'in Africa',Asia:'in Asia',Europe:'in Europe','North America':'in North America','South America':'in South America',Oceania:'in Oceania'};
const EURO='AUT BEL BGR HRV CYP EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD PRT SVK SVN ESP AND MCO SMR VAT MNE UNK'.split(' ');
const EQUATOR='ECU COL BRA STP GAB COG COD UGA KEN SOM IDN MDV KIR'.split(' ');
const ISLANDS='ATG AUS BHS BHR BRB CPV COM CUB CYP DMA DOM FJI GRD HTI ISL IDN IRL JAM JPN KIR MDG MDV MLT MHL MUS FSM NRU NZL PLW PNG PHL KNA LCA VCT WSM STP SYC SGP SLB LKA TLS TTO TON TUV GBR VUT TWN'.split(' ');
const INDEP={USA:1776,HTI:1804,BRA:1822,BEL:1830,NOR:1905,FIN:1917,IDN:1945,IND:1947,ISR:1948,MAR:1956,GHA:1957,NGA:1960,JAM:1962,DZA:1962,KEN:1963,MLT:1964,SGP:1965,BWA:1966,FJI:1970,BGD:1971,BHS:1973,PNG:1975,AGO:1975,ZWE:1980,NAM:1990,UZB:1991,ERI:1993,TLS:2002,MNE:2006,SSD:2011};
const names=(ids,n=8)=>ids.slice(0,n).map(i=>BY[i].n).join(', ')+(ids.length>n?` and ${ids.length-n} more`:'');

/* Don't Bust: biggest country that stays under a number */
function meter(limit,fmt,res=[]){
  const max=limit*1.4,cut=limit/max*100;
  return h(`<div class="meter"><div class="track"><div class="ok" style="width:${cut}%"></div><div class="boom">BUST</div></div>
    <div class="goal" style="left:${cut}%"><span>${fmt(limit)}</span></div>
    ${res.filter(r=>r.value).map(r=>`<div class="you ${r.pts?'':'out'}" style="--to:${Math.min(96,r.value/max*100)}%"><span>${esc(r.who||'You')}</span></div>`).join('')}</div>`);
}
function qLimit(R){
  for(;;){
    const metric=R()<.8?'p':'ar',limit=metric==='p'?pick(R,[5,10,20,30,50,100])*1e6:pick(R,[50000,100000,300000,500000,1000000]);
    const kind=pick(R,['none','none','region','landlocked']),reg=pick(R,REGIONS.slice(0,4));
    const test=c=>kind==='region'?c.r===reg:kind==='landlocked'?!!c.ll:true;
    const fmt=metric==='p'?n=>fmtPop(n).replace('.0 ',' '):fmtArea;
    const ok=c=>c[metric]&&test(c)&&c[metric]<limit;
    const score=c=>ok(c)?Math.round(1000*c[metric]/limit):0;
    const valid=C.filter(ok);if(valid.length<4)continue;
    const where=kind==='region'?' '+inR[reg]:kind==='landlocked'?' with no sea coast':'';
    const title=metric==='p'?`Name a country${where} with fewer than ${fmt(limit)} people`:`Name a country${where} smaller than ${fmt(limit)}`;
    return {tag:'Stay under!',title,sub:`The ${metric==='p'?'more people':'bigger'} it is, the more you score. Go over and you get 0.`,
      render(host,done){host.appendChild(meter(limit,fmt));askCountry(host,c=>{const why=!test(c)?' · wrong kind of country':!c[metric]?' · no data':c[metric]>=limit?' · BUST!':'';
        done({pts:score(c),note:`${c.n}: ${c[metric]?fmt(c[metric]):'no data'}${why}`,value:test(c)?c[metric]:0})})},
      reveal(host,res){host.appendChild(meter(limit,fmt,res));
        const best=valid.slice().sort((a,b)=>score(b)-score(a)).slice(0,3);
        host.appendChild(h(`<p class="tip">Top picks: ${best.map(c=>`<b>${esc(c.n)}</b> (${fmt(c[metric])})`).join(', ')}</p>`))}};
  }
}

/* Type any country that fits the clues */
function qSet(R){
  for(;;){
    const k=pick(R,['euro','both','count','lang','island','equator','letter']);let ids,title,tag;
    const has=C.filter(c=>c.b.length>=3&&c.p>2e6);
    if(k==='euro'){const x=pick(R,['FRA','DEU','AUT','ITA','GRC','LTU','HRV','BGR']);ids=BY[x].b.filter(i=>!EURO.includes(i));title=`Name a country that borders ${BY[x].n} but does not use the euro`;tag='But'}
    if(k==='both'){const x=pick(R,has),y=pick(R,x.b);ids=x.b.filter(i=>BY[y].b.includes(i));title=`Name a country that borders both ${x.n} and ${BY[y].n}`;tag='Double'}
    if(k==='count'){const n=pick(R,[1,2,3,4]);ids=C.filter(c=>c.ll&&c.b.length===n).map(c=>c.i);title=`Name a country with no coastline and exactly ${n} neighbour${n>1?'s':''}`;tag='Double'}
    if(k==='lang'){const [L,r]=pick(R,[['French','Europe'],['Spanish','South America'],['English','Europe'],['Arabic','Asia'],['Portuguese','Europe'],['French','Africa'],['English','Africa']]);ids=C.filter(c=>c.l.includes(L)&&c.r!==r).map(c=>c.i);title=`Name a country where ${L} is an official language, but not ${inR[r]}`;tag='Ban'}
    if(k==='island'){const r=pick(R,['Oceania','North America','Asia']);ids=ISLANDS.filter(i=>BY[i]&&BY[i].r!==r);title=`Name an island country that is not ${inR[r]}`;tag='Ban'}
    if(k==='equator'){const r=pick(R,['Africa','South America',null]);ids=EQUATOR.filter(i=>!r||BY[i].r!==r);title=`Name a country the equator passes through${r?`, but not ${inR[r]}`:''}`;tag='Where'}
    if(k==='letter'){const L=pick(R,'ABCGKLMNPST'.split('')),r=pick(R,REGIONS.slice(0,3));ids=C.filter(c=>c.cap.startsWith(L)&&c.r===r).map(c=>c.i);title=`Name a country ${inR[r]} whose capital starts with ${L}`;tag='Which'}
    if(!ids||ids.length<2)continue;
    return {tag,title,sub:'Any correct answer scores 1,000.',
      render(host,done){askCountry(host,c=>{const ok=ids.includes(c.i);done({pts:ok?1000:0,note:c.n+(ok?' fits':' does not fit')})})},
      reveal(host){host.appendChild(h(`<p>Correct answers: ${esc(names(ids,14))}</p>`))}};
  }
}

/* 4 options: colours show the answer, then it moves on */
function choice(tag,title,sub,options,right,extra,info){
  return {tag,title,sub:sub||'',quick:true,answer:right,extra:info,
    render(host,done,solo){if(extra)host.appendChild(h(`<div class="pic">${extra}</div>`));const box=h(`<div class="options ${this.grid||''}"></div>`),msg=h('<p class="msg" aria-live="polite"></p>');host.append(box,msg);const t0=Date.now();
      options.forEach(o=>{const b=h(`<button>${esc(o)}</button>`);b.onclick=()=>{const ok=o===right,res={pts:ok?Math.max(700,Math.round(1000-(Date.now()-t0)/40)):0,note:o+(ok?' is right':' is wrong')};
        box.querySelectorAll('button').forEach(x=>{x.disabled=true;if(solo&&x.textContent===right)x.classList.add('right')});
        if(solo){if(!ok)b.classList.add('wrong');sfx(ok);msg.textContent=(ok?`+${res.pts}`:'Nope!')+(info?' · '+info:'');msg.className='msg pop '+(ok?'good':'bad')}
        done(res,solo?(info?2300:1300):0)};box.appendChild(b)})},
    reveal(host){if(extra)host.appendChild(h(`<div class="pic">${extra}</div>`));host.appendChild(h(`<p class="tip">Answer: <b>${esc(right)}</b>${info?'. '+esc(info):''}</p>`))}};
}
const big=C.filter(c=>c.p>1.5e6);
function qChoice(R){
  for(;;){
    const k=pick(R,['flag','flag','capital','neigh','locked','notborder','indep','pop','lang']);
    if(k==='flag'){const c=pick(R,big),o=sample(R,C.filter(x=>x.sr===c.sr&&x!==c),3);while(o.length<3){const x=pick(R,big);if(x!==c&&!o.includes(x))o.push(x)}return choice('Flags','Whose flag is this?','',shuffle(R,[c,...o]).map(x=>x.n),c.n,flag(c))}
    if(k==='capital'){const c=pick(R,big.filter(x=>x.cap&&x.i!=='PSE'&&x.i!=='ISR')),o=sample(R,C.filter(x=>x.r===c.r&&x!==c&&x.cap),3);return choice('Capitals',`What is the capital of ${c.n}?`,'',shuffle(R,[c,...o]).map(x=>x.cap),c.cap)}
    if(k==='neigh'){const o=sample(R,big.filter(c=>c.b.length),4),m=Math.max(...o.map(c=>c.b.length)),top=o.filter(c=>c.b.length===m);if(top.length>1)continue;return choice('Which','Which of these has the most neighbours?','Land borders only.',o.map(c=>c.n),top[0].n,'',`It has ${m}`)}
    if(k==='locked'){const r=pick(R,['Africa','Europe','Asia']),a=pick(R,big.filter(c=>c.r===r&&c.ll)),o=sample(R,big.filter(c=>c.r===r&&!c.ll),3);return choice('Which','Which of these has no coastline?','',shuffle(R,[a,...o]).map(c=>c.n),a.n)}
    if(k==='notborder'){const x=pick(R,big.filter(c=>c.b.length>=4)),no=pick(R,big.filter(c=>c.r===x.r&&c!==x&&!x.b.includes(c.i)));if(!no)continue;return choice('Borders',`Which of these does not border ${x.n}?`,'',shuffle(R,[no.i,...sample(R,x.b,3)]).map(i=>BY[i].n),no.n)}
    if(k==='indep'){const o=sample(R,Object.keys(INDEP),4).sort((a,b)=>INDEP[a]-INDEP[b]);if(INDEP[o[1]]-INDEP[o[0]]<8)continue;return choice('When','Which of these became independent first?','',shuffle(R,o).map(i=>BY[i].n),BY[o[0]].n,'',`Independence in ${INDEP[o[0]]}`)}
    if(k==='pop'){const o=sample(R,big,4).sort((a,b)=>b.p-a.p);if(o[0].p<o[1].p*1.2)continue;return choice('Population','Which of these has the most people?','',shuffle(R,o).map(c=>c.n),o[0].n,'',`About ${fmtPop(o[0].p)}`)}
    if(k==='lang'){const c=pick(R,big.filter(x=>x.l.length===1&&x.l[0]!=='English')),L=c.l[0],others=[...new Set(big.map(x=>x.l[0]).filter(x=>x&&!c.l.includes(x)))];return choice('Languages',`Which is an official language of ${c.n}?`,'',shuffle(R,[L,...sample(R,others,3)]),L)}
  }
}

/* Pin It */
function qPin(R){
  const isCity=R()<.55;let target,label,id=null;
  if(isCity){const c=pick(R,CT.filter(c=>c[5]||c[4]>3e6));target=[c[2],c[3]];label=`${c[0]}, ${BY[c[1]].n}`}
  else{const c=pick(R,C.filter(c=>SHAPE[c.i]&&c.p>5e5));id=c.i;target=c.c;label=c.n}
  return {tag:'Pin Drop',title:`Put a pin on ${label}`,sub:'Drag and zoom the map, tap your spot, then lock it in.',
    render(host,done){let p=null;const btn=h('<button class="primary" disabled>Lock in pin</button>');worldMap(host,{onPick:q=>{p=q;btn.disabled=false}});host.appendChild(btn);
      const finish=()=>{const d=id?shapeDist(p,id):Math.max(0,dist(p,target)-50);done({pts:Math.round(1000*Math.exp(-d/(id?900:1500))),note:d<1?'Direct hit':`${fmtDist(d)} away`,p})};btn.onclick=finish},
    reveal(host,res){worldMap(host,{fills:id?{[id]:'--good'}:{},marks:[...(id?[]:[{p:target,color:'--good',label}]),...res.filter(r=>r.p).map(r=>({p:r.p,label:r.who||'you'}))],lines:res.filter(r=>r.p&&!id).map(r=>[r.p,target]),focus:[target[0],target[1],2.5]})}};
}

/* Nearest City */
function qNearest(R){
  let p;for(;;){const c=pick(R,CT);p=[c[2]+(R()-.5)*14,c[3]+(R()-.5)*10];if(p[1]<75&&p[1]>-55&&Math.abs(p[0])<178&&countryAt(p[0],p[1]))break}
  const best=CT.reduce((a,c)=>dist(p,[c[2],c[3]])<dist(p,[a[2],a[3]])?c:a);const bd=dist(p,[best[2],best[3]]);
  return {tag:'Nearest City',title:'Name the closest city to the pin',sub:'The list holds capitals and cities with 500,000 people or more.',
    render(host,done){worldMap(host,{marks:[{p}],focus:[p[0],p[1],4]});answerBox(host,{list:CITYLIST,placeholder:'Type a city',onSubmit(v,say){const f=CITYNAME[norm(v)];if(!f){say('That city is not in the list. Try another.','bad');return}
      const c=f.reduce((a,c)=>dist(p,[c[2],c[3]])<dist(p,[a[2],a[3]])?c:a),d=dist(p,[c[2],c[3]]);done({pts:Math.round(1000*Math.exp(-Math.max(0,d-bd)/700)),note:`${c[0]} is ${fmtDist(d)} from the pin`,p:[c[2],c[3]],city:c[0]})}})},
    reveal(host,res){host.appendChild(h(`<p>Closest: <b>${esc(best[0])}, ${esc(BY[best[1]].n)}</b>, ${fmtDist(bd)} away</p>`));
      worldMap(host,{marks:[{p,label:'pin'},{p:[best[2],best[3]],color:'--good',label:best[0]},...res.filter(r=>r.p&&r.city!==best[0]).map(r=>({p:r.p,color:'--warn',label:r.city}))],lines:[[p,[best[2],best[3]]]],focus:[p[0],p[1],4]})}};
}

/* Secret Country */
function qSecret(R){
  const c=pick(R,C.filter(c=>c.p>2e6&&c.cap&&SHAPE[c.i]&&c.i!=='PSE'&&c.i!=='ISR'));
  const clues=[`It is ${inR[c.r]||'in '+c.r} and ${c.ll?'has no coastline':'has a coastline'}.`,`About ${fmtPop(c.p)} people live there, on ${fmtArea(c.ar)}.`,
    c.b.length?`It has ${c.b.length} land neighbour${c.b.length>1?'s':''}.`:'It has no land neighbours.',`Official language${c.l.length>1?'s':''}: ${c.l.join(', ')}.`,
    c.b.length?`One neighbour is ${BY[pick(R,c.b)].n}.`:`Its part of the world is ${c.sr}.`,`Its capital starts with “${c.cap[0]}”.`,'Here is its flag.'];
  return {tag:'Secret Country',title:'Find the secret country',sub:'Each extra clue costs 120 points. A wrong guess costs 50.',
    render(host,done){let n=1,wrong=0;const list=h('<div class="stack"></div>'),more=h('<button>Show next clue</button>'),give=h('<button class="link">Give up</button>');
      const show=()=>{list.innerHTML=clues.slice(0,n).map((t,i)=>`<p class="clue">${esc(t)}</p>${i===6?flag(c):''}`).join('');more.disabled=n>=clues.length};
      host.appendChild(list);show();const row=h('<div class="row"></div>');row.append(more,give);host.appendChild(row);
      more.onclick=()=>{n++;show()};give.onclick=()=>done({pts:0,note:'Gave up'});
      askCountry(host,(g,say,clear)=>{if(g===c)done({pts:Math.max(100,1000-(n-1)*120-wrong*50),note:`Found with ${n} clue${n>1?'s':''}`});else{wrong++;say(`Not ${g.n}. It is ${fmtDist(dist(g.c,c.c))} away.`,'bad');clear()}})},
    reveal(host){host.appendChild(h(`<div class="stack"><h3>${esc(c.n)}</h3>${flag(c)}</div>`));worldMap(host,{fills:{[c.i]:'--good'},focus:[c.c[0],c.c[1],3]})}};
}

/* Border Run */
function bfs(a){const d={[a]:0},prev={},q=[a];while(q.length){const x=q.shift();for(const y of BY[x].b)if(!(y in d)){d[y]=d[x]+1;prev[y]=x;q.push(y)}}return {d,prev}}
function qBorder(R){
  let a,b,T;for(;;){a=pick(R,C.filter(c=>c.b.length>1&&c.p>3e6)).i;T=bfs(a);const far=Object.keys(T.d).filter(i=>T.d[i]>=3&&T.d[i]<=5&&BY[i].p>3e6);if(far.length){b=pick(R,far);break}}
  const best=[b];while(best[0]!==a)best.unshift(T.prev[best[0]]);
  return {tag:'Border Run · Chain',title:`Travel from ${BY[a].n} to ${BY[b].n}`,sub:'Name one neighbour at a time. Fewer moves and mistakes score more.',
    render(host,done){const path=[a];let bad=0;const info=h('<p class="mono"></p>');host.appendChild(info);
      const map=worldMap(host,{fills:{[a]:'--accent',[b]:'--good'},focus:[BY[a].c[0],BY[a].c[1],3]});
      const show=()=>info.textContent=path.map(i=>BY[i].n).join(' → ')+` … goal: ${BY[b].n}`;show();
      askCountry(host,(c,say,clear)=>{const cur=path[path.length-1];if(!BY[cur].b.includes(c.i)){bad++;say(`${c.n} does not border ${BY[cur].n}.`,'bad');clear();return}
        path.push(c.i);clear();say(`Moved to ${c.n}.`,'good');map.state.fills[c.i]=c.i===b?'--good':'--warn';map.redraw();show();
        if(c.i===b){const extra=path.length-best.length+bad;done({pts:Math.max(100,1000-extra*150),note:`${path.length-1} moves, ${bad} mistake${bad===1?'':'s'}`})}});
      const give=h('<button class="link">Give up</button>');give.onclick=()=>done({pts:0,note:'Gave up'});host.appendChild(give)},
    reveal(host){host.appendChild(h(`<p>A shortest route: <b>${esc(best.map(i=>BY[i].n).join(' → '))}</b></p>`));worldMap(host,{fills:Object.fromEntries(best.map(i=>[i,'--good'])),focus:[BY[a].c[0],BY[a].c[1],3]})}};
}

/* Higher or Lower */
function qStreak(R){
  const metric=R()<.7?'p':'ar',fmt=metric==='p'?fmtPop:fmtArea,word=metric==='p'?'people':'land';
  const seq=sample(R,C.filter(c=>c[metric]&&c.p>5e5),26);
  return {tag:'Higher or Lower',title:`Which way does the ${metric==='p'?'population':'area'} go?`,sub:'200 points for each correct call. One miss ends the run.',
    render(host,done){let i=0;const box=h('<div class="stack"></div>');host.appendChild(box);
      const step=()=>{const a=seq[i],b=seq[i+1];box.innerHTML=`<p class="mono">Streak ${i}</p><div class="panel"><h3>${esc(a.n)}</h3><p>${fmt(a[metric])}</p></div><p>Does <b>${esc(b.n)}</b> have more or less ${word}?</p><div class="options"><button data-d="1">More</button><button data-d="0">Less</button></div>`;
        box.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{const ok=(b[metric]>a[metric])===(btn.dataset.d==='1');if(ok&&i<seq.length-2){i++;step()}else{const s=i+(ok?1:0);done({pts:s*200,note:`Streak of ${s}. ${b.n}: ${fmt(b[metric])}`})}})};step()},
    reveal(){}};
}

const MODES={
  daily:{k:'D',name:'Daily Voyage',c:'#f59e0b',desc:'7 surprises. One try a day. Keep your streak!',make:R=>[qChoice(R),qLimit(R),qSet(R),qPin(R),qChoice(R),qLimit(R),qSecret(R)]},
  under:{k:'U',name:'Don’t Bust!',c:'#ef4444',desc:'Go big, but stay under the number.',gen:qLimit},
  pin:{k:'P',name:'Pin Drop',c:'#0ea5e9',desc:'Stab the map in the right spot.',gen:qPin},
  quiz:{k:'Q',name:'Flag Frenzy',c:'#db2777',desc:'Rapid fire flags, capitals and more.',gen:qChoice},
  secret:{k:'S',name:'Who’s Hiding?',c:'#059669',desc:'Unmask the mystery country.',gen:qSecret},
  run:{k:'B',name:'Border Hop',c:'#ea580c',desc:'Jump neighbour to neighbour.',gen:qBorder},
  near:{k:'N',name:'City Radar',c:'#4f46e5',desc:'Ping! Which city is closest?',gen:qNearest},
  hl:{k:'H',name:'Size Wars',c:'#2563eb',desc:'More or less? Don’t break the streak.',gen:qStreak,fixed:1},
  twist:{k:'T',name:'Loophole',c:'#7c3aed',desc:'Sneak a country past tricky rules.',gen:qSet}
};

/* ---------- app shell, game loop, pages ---------- */
const app=$('#app');let timerId=null,later=[];
const stop=()=>{clearInterval(timerId);timerId=null;later.forEach(clearTimeout);later=[]};
const after=(ms,f)=>later.push(setTimeout(f,ms));
const ROUNDS=[3,5,7,10],TIMES=[0,20,30,60],ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const dayStr=(back=0)=>{const d=new Date();d.setDate(d.getDate()-back);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
let audio;
function sfx(ok){if(opts.mute)return;try{audio=audio||new AudioContext();audio.resume();(ok?[660,880,1320]:[220,160]).forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;o.type=ok?'triangle':'sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.17)})}catch(e){}}
function makeCode(mode,ri,ti){let s=MODES[mode].k+ABC[ri*4+ti];for(let i=0;i<4;i++)s+=ABC[Math.floor(Math.random()*ABC.length)];return s}
function readCode(c){c=c.trim().toUpperCase();const mode=Object.keys(MODES).find(m=>MODES[m].k===c[0]),x=ABC.indexOf(c[1]);
  if(c.length!==6||!mode||mode==='daily'||x<0||x>15||[...c].slice(2).some(ch=>!ABC.includes(ch)))return null;return {code:c,mode,rounds:ROUNDS[x>>2],time:TIMES[x&3]}}
function page(html,mode,playing){stop();document.body.classList.toggle('playing',!!playing);app.innerHTML='';
  const el=h(`<div class="stack">${html}</div>`);if(mode)el.style.setProperty('--c',MODES[mode].c);app.appendChild(el);window.scrollTo(0,0);return el}
function go(hash){if(location.hash===hash||(!hash&&!location.hash))route();else location.hash=hash}
function applyTheme(){if(opts.theme)document.documentElement.dataset.theme=opts.theme;else delete document.documentElement.dataset.theme}
async function copy(text,btn){try{await navigator.clipboard.writeText(text);btn.textContent='Copied!'}catch(e){const t=h('<textarea readonly></textarea>');t.value=text;btn.after(t);t.select();btn.textContent='Copy the text below'}}
const hosted=()=>/^https?:$/.test(location.protocol)&&!/claude|anthropic/.test(location.hostname);
const linkFor=code=>hosted()?location.origin+location.pathname+'#p-'+code:'';

/* Set the address in window.SITE at the top of index.html: an email, or a link to a form. */
const reportTo=()=>((window.SITE||{}).report||'').trim();
function reportBox(text){
  const to=reportTo(),mail=/^[^@\s\/]+@[^@\s]+$/.test(to),href=mail?`mailto:${to}?subject=${encodeURIComponent('Borderline report')}&body=${encodeURIComponent(text)}`:to;
  const box=h(`<div class="panel stack center report-box"><p>${mail?'Send this to '+esc(to):'Copy this, then paste it into the form'}</p><a href="${esc(href)}" target="_blank" rel="noopener">${mail?'Open email':'Open the form'}</a><button type="button">Copy details</button></div>`);
  $('button',box).onclick=e=>copy(text,e.target);return box;
}

function home(){
  const day=store.get('daily',{}),played=day.date===dayStr(),st=store.get('streak',{}),streak=st.date===dayStr()||st.date===dayStr(1)?st.n:0;
  const cover=(k,m,cls='')=>`<button class="cover ${cls}" style="--c:${m.c}" data-m="${k}" ${k==='daily'?'id="daily"':''}>${ART[k]}<b>${m.name}</b><small>${k==='daily'&&played?`Done! You scored ${day.score}`:m.desc}${k==='daily'&&streak?` · ${streak} day streak`:''}</small></button>`;
  const el=page(`<div class="hero">${ART.hero}<h1>Borderline</h1></div>
    <nav class="chips" aria-label="Game types">${SHELVES.map((s,i)=>`<button data-s="${i}">${s[0]}</button>`).join('')}</nav>
    <div class="shelf">${cover('daily',MODES.daily,'wide')}</div>
    ${SHELVES.map(([t,ks],i)=>`<section class="stack" id="shelf${i}"><h2>${t}</h2><div class="shelf">${ks.map(k=>cover(k,MODES[k])).join('')}</div></section>`).join('')}
    <a class="dev-credit" href="https://shikharadhikari.com.np" target="_blank" rel="noopener noreferrer">More games at shikharadhikari.com.np</a>`);
  el.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>$('#shelf'+b.dataset.s,el).scrollIntoView({behavior:'smooth'}));
  el.querySelectorAll('.cover').forEach(b=>b.onclick=()=>{const k=b.dataset.m;if(k==='daily'&&played)results(day);else title(k)});
}
/* every game has its own title screen */
function title(mode,party,joined){
  const m=MODES[mode],daily=mode==='daily';
  const sel=(id,label,list,def,show)=>`<label>${label} <select id="${id}">${list.map((v,i)=>`<option value="${i}" ${v===def?'selected':''}>${show(v)}</option>`).join('')}</select></label>`;
  const el=page(`<div class="hud"><button id="back" aria-label="Back to all games">←</button></div>
    <div class="stack center title">${ART[mode]}<h2>${m.name}</h2><p>${m.desc}</p>
    ${m.how?`<div class="panel how"><b>How to play</b>${m.how.map(t=>`<p>${t}</p>`).join('')}</div>`:''}
    ${party&&!joined?`<label>Game <select id="mode">${Object.entries(MODES).filter(([k])=>k!=='daily').map(([k,v])=>`<option value="${k}" ${k===mode?'selected':''}>${v.name}</option>`).join('')}</select></label>`:''}
    <div id="codebox"></div><button class="primary" id="go">PLAY</button>
    ${daily?'':`${joined?'':`<details ${party?'open':''}><summary>Rounds and timer</summary><div class="stack"><div class="row">${m.fixed?'':sel('rounds','Rounds',ROUNDS,5,v=>v)}${sel('time','Timer',TIMES,party?30:0,v=>v?v+' s':'Off')}</div></div></details>`}
    <details class="turns"><summary>Sharing one phone? Take turns</summary><div class="stack"><label class="stack">Type two or more names, with commas. Playing on your own phone? Leave this empty.<input id="players" placeholder="Asha, Ravi" maxlength="90" autocomplete="off"></label></div></details>`}</div>`,mode,true);
  let code=joined?joined.code:null;
  const val=(id,d)=>$('#'+id,el)?+$('#'+id,el).value:d;
  const showCode=()=>{const b=$('#codebox',el);b.innerHTML=`<div class="panel stack center"><p>Party code</p><div class="code ${opts.stream?'blur':''}" tabindex="0">${code}</div><button id="cc">Copy ${linkFor(code)?'invite link':'code'}</button></div>`;
    $('.code',b).onclick=e=>e.target.classList.remove('blur');$('#cc',b).onclick=e=>copy(linkFor(code)||code,e.target)};
  if(party&&!joined){const fresh=()=>{code=makeCode($('#mode',el).value,val('rounds',1),val('time',2));showCode()};el.querySelectorAll('select').forEach(s=>s.onchange=()=>{if(s.id==='mode')title(s.value,true);else fresh()});fresh()}else if(joined)showCode();
  $('#back',el).onclick=()=>go('');
  $('#go',el).onclick=()=>{if(daily)return start({mode,seed:'daily-'+dayStr(),players:['You'],time:0});
    let pl=$('#players',el).value.split(',').map(s=>s.trim().slice(0,14)).filter(Boolean).slice(0,6);if(!pl.length)pl=['You'];
    if(code){const p=readCode(code);start({mode:p.mode,seed:code,code,players:pl,rounds:p.rounds,time:p.time})}
    else start({mode,seed:String(Math.random()),players:pl,rounds:ROUNDS[val('rounds',1)],time:TIMES[val('time',0)]})};
}
function start(cfg){
  const m=MODES[cfg.mode],R=rng(cfg.seed);
  const qs=m.make?m.make(R):Array.from({length:m.fixed||cfg.rounds},()=>m.gen(R));
  turn({cfg,qs,i:0,p:0,res:[],totals:cfg.players.map(()=>0),marks:cfg.players.map(()=>'')});
}
const hud=S=>`<div class="hud"><button id="quit" aria-label="Quit game">✕</button><div class="dots" aria-label="Question ${S.i+1} of ${S.qs.length}">${S.qs.map((_,i)=>`<i class="${i<=S.i?'on':''}"></i>`).join('')}</div><span class="score">${S.cfg.players.length>1?esc(S.cfg.players[S.p])+' · ':''}★ ${S.totals[S.p]}</span></div>`;
function turn(S){
  const {cfg,qs}=S,q=qs[S.i],multi=cfg.players.length>1,who=cfg.players[S.p];
  if(multi&&!S.ready){const el=page(`${hud(S)}<div class="panel stack center"><h2>Pass to ${esc(who)}</h2><p class="mute">No peeking, everyone else!</p><button class="primary" id="ready">I’m ${esc(who)}</button></div>`,cfg.mode,true);$('#ready',el).onclick=()=>{S.ready=true;turn(S)};$('#quit',el).onclick=()=>go('');return}
  S.ready=false;
  const timed=cfg.time&&cfg.mode!=='hl';
  const el=page(`${hud(S)}${timed?'<div class="timer"><i style="width:100%"></i></div>':''}<div class="panel question"><p>${esc(q.tag)}</p><h2>${esc(q.title)}</h2><p>${esc(q.sub)}</p></div><div class="stack" id="body"></div>`,cfg.mode,true);
  let over=false;
  const done=(r,wait=0)=>{if(over||!el.isConnected)return;over=true;clearInterval(timerId);if(multi)r.who=who;S.res.push(r);S.totals[S.p]+=r.pts;S.marks[S.p]+=r.pts>=700?'🟩':r.pts>0?'🟨':'🟥';
    (S.log=S.log||[]).push(`${S.i+1}. ${q.title}${q.answer?` [game's answer: ${q.answer}${q.extra?', '+q.extra:''}]`:''} (${r.note})`);
    const move=()=>{if(S.p<cfg.players.length-1){S.p++;turn(S)}else if(q.quick&&!multi)advance(S);else reveal(S)};
    if(wait){$('.score',el).textContent='★ '+S.totals[S.p];after(wait,move)}else move()};
  $('#quit',el).onclick=()=>go('');
  q.render($('#body',el),done,!multi);
  if(timed){const end=Date.now()+cfg.time*1000,bar=$('.timer i',el);timerId=setInterval(()=>{const left=end-Date.now();bar.style.width=Math.max(0,left/cfg.time/10)+'%';if(left<=0)done({pts:0,note:'Time ran out'})},100)}
}
function advance(S){if(S.i<S.qs.length-1){S.i++;S.p=0;S.res=[];turn(S)}else finish(S)}
/* answer screen moves on by itself; touching the map holds it */
function reveal(S){
  const q=S.qs[S.i],solo=S.cfg.players.length===1,top=Math.max(...S.res.map(r=>r.pts));
  const cheer=top>=900?'Brilliant!':top>=700?'Great!':top>0?'Not bad!':'Ouch!';
  const el=page(`${hud(S)}<div class="stack center">${solo?`<div class="points">+${top}</div><h2>${cheer}</h2>`:'<h2>Results</h2>'}
    ${S.res.map(r=>`<p class="${r.pts?'good':'bad'}">${r.who?`${esc(r.who)} +${r.pts} · `:''}${esc(r.note)}</p>`).join('')}</div><div class="stack" id="body"></div>
    <button class="next" id="next"><span></span><i><span></span></i></button>`,S.cfg.mode,true);
  sfx(top>0);q.reveal($('#body',el),S.res);
  if(reportTo()){const rep=h('<button class="report" type="button">Report a wrong answer</button>');$('#body',el).after(rep);
    rep.onclick=()=>{stop();const b=$('#next i span',el);if(b)b.style.animationPlayState='paused';$('#next',el).firstElementChild.textContent='Paused. Tap here to go on';
      rep.replaceWith(reportBox(`Game: ${MODES[S.cfg.mode].name}\nQuestion: ${q.title}\nWhat the game said: ${$('#body',el).innerText.trim()}\nWhat is wrong: `))}}
  const btn=$('#next',el),label=btn.firstElementChild,bar=$('i span',btn),ms=$('.map',el)?6000:4200;let held=false;
  label.textContent=S.i<S.qs.length-1?'Next one coming… tap to skip':'Final score coming… tap to skip';
  bar.style.animationDuration=ms+'ms';after(ms,()=>advance(S));
  btn.onclick=()=>advance(S);
  $('#quit',el).onclick=()=>go('');
  const map=$('.map',el);if(map)map.addEventListener('pointerdown',()=>{if(held)return;held=true;stop();bar.style.animationPlayState='paused';label.textContent='Paused while you look. Tap here to go on'});
}
function finish(S){
  const {cfg}=S,out={mode:cfg.mode,code:cfg.code||'',date:dayStr(),players:cfg.players,totals:S.totals,marks:S.marks,score:S.totals[0],log:S.log||[]};
  const best=store.get('best',{}),top=Math.max(...S.totals);if(top>((best[cfg.mode]||{}).score||0)){best[cfg.mode]={score:top,date:out.date};store.set('best',best)}
  if(cfg.mode==='daily'){store.set('daily',out);const st=store.get('streak',{});store.set('streak',{date:out.date,n:st.date===dayStr(1)?st.n+1:1})}
  sfx(true);results(out);
}
function results(o){
  const order=o.players.map((n,i)=>({n,s:o.totals[i],m:o.marks[i]})).sort((a,b)=>b.s-a.s),multi=order.length>1;
  const share=`Borderline · ${MODES[o.mode].name}${o.mode==='daily'?' '+o.date:''}\n${order.map(p=>`${multi?p.n+': ':''}${p.s} points ${p.m}`).join('\n')}${o.code?`\nSame questions: ${linkFor(o.code)||'code '+o.code}`:hosted()?'\n'+location.origin+location.pathname:''}`;
  const el=page(`<div class="stack center title">${ART[o.mode]}<p>${MODES[o.mode].name}</p>
    ${multi?`<h2>${order[0].s===order[1].s?'It’s a tie!':esc(order[0].n)+' wins!'}</h2>`:`<div class="points">${order[0].s}</div><p>${order[0].m}</p>`}
    ${o.mode!=='daily'?'<button class="primary" id="again">Play again</button>':''}<div class="row"><button id="share">Share score</button><button id="home">All games</button></div></div>
    ${multi?`<div class="panel scroll"><table>${order.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.n)}</td><td>${p.s}</td><td>${p.m}</td></tr>`).join('')}</table></div>`:''}
    ${o.code?`<div class="panel stack"><h3>Friends’ scores</h3><form class="row" id="add"><input id="fn" placeholder="Name" aria-label="Friend’s name" maxlength="14"><input id="fs" type="number" min="0" placeholder="Score" aria-label="Friend’s score"><button>Add</button></form><div class="scroll"><table id="board"></table></div></div>`:''}`,o.mode,true);
  $('#share',el).onclick=e=>copy(share,e.target);$('#home',el).onclick=()=>go('');
  if(reportTo()){const rep=h('<button class="report" type="button">Report a wrong answer</button>');$('.title',el).appendChild(rep);
    rep.onclick=()=>rep.replaceWith(reportBox(`Game: ${MODES[o.mode].name}${o.code?' (code '+o.code+')':''}\n${(o.log||[]).join('\n')}\n\nWhich one is wrong, and why: `))}
  const again=$('#again',el);if(again)again.onclick=()=>title(o.mode);
  if(o.code){const list=order.map(p=>[p.n,p.s]);const draw=()=>$('#board',el).innerHTML=list.sort((a,b)=>b[1]-a[1]).map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p[0])}</td><td>${p[1]}</td></tr>`).join('');draw();
    $('#add',el).onsubmit=e=>{e.preventDefault();const n=$('#fn',el).value.trim();if(n&&$('#fs',el).value!==''){list.push([n,+$('#fs',el).value]);draw();e.target.reset()}}}
}
const PAGES={
  '#party'(){const el=page(`<h2>Play with friends</h2>
    <div class="panel stack center"><h3>Start a party</h3><p class="mute">Get a code and send it to friends. You all get the same questions, anywhere, any time.</p><button class="primary" id="make">Make a party</button></div>
    <div class="panel stack center"><h3>Join a party</h3><form class="row" id="join"><input id="code" placeholder="Got a code?" maxlength="6" aria-label="Party code" autocomplete="off"><button>Join</button></form><p class="bad" id="err"></p></div>
    <button id="home">All games</button>`);
    $('#make',el).onclick=()=>title('under',true);$('#home',el).onclick=()=>go('');
    $('#join',el).onsubmit=e=>{e.preventDefault();const p=readCode($('#code',el).value);if(p)go('#p-'+p.code);else $('#err',el).textContent='That code doesn’t work. Codes are 6 characters.'}},
  '#how'(){page(`<h2>How to play</h2><div class="panel stack">
    <h3>Don’t Bust!</h3><p>“Name a country with fewer than 50 million people.” Say the biggest one you can think of. 45 million is a great answer. 51 million is bust and scores 0.</p>
    <h3>Emoji Atlas</h3><p>The emoji show things a country is famous for, not the sound of its name. 🗼 🥐 🧀 means France.</p>
    <h3>Every other game</h3><p>The rule is on its title screen. Closer and quicker answers score more.</p>
    <h3>Friends</h3><p>Make a party and send the code so friends get the same questions on their own phones. Sharing one phone? Open “Take turns” on a game’s title screen.</p></div>`)},
  '#scores'(){const b=store.get('best',{});page(`<h2>Best scores</h2><div class="panel scroll"><table>${Object.entries(MODES).map(([k,m])=>`<tr><td>${m.name}</td><td>${b[k]?b[k].score:'not played'}</td></tr>`).join('')}</table></div>`)},
  '#options'(){const el=page(`<h2>Options</h2><div class="panel stack">
    <label>Theme <select id="th"><option value="">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
    <label>Units <select id="un"><option value="km">Kilometres</option><option value="mi">Miles</option></select></label>
    <label><input type="checkbox" id="snd" ${opts.mute?'':'checked'}> Sound effects</label>
    <label><input type="checkbox" id="st" ${opts.stream?'checked':''}> Streamer mode: hide party codes until tapped</label></div>`);
    $('#th',el).value=opts.theme;$('#un',el).value=opts.units;
    el.onchange=()=>{opts.theme=$('#th',el).value;opts.units=$('#un',el).value;opts.mute=!$('#snd',el).checked;opts.stream=$('#st',el).checked;store.set('opts',opts);applyTheme()}},
  '#about'(){const to=reportTo(),el=page(`<h2>About</h2>
    <div class="panel stack"><h3>Privacy</h3><p>No account, no ads, no tracking. Your scores, streak and settings stay in this browser, and clearing the site’s data removes them. The company hosting the site may keep ordinary server logs.</p></div>
    <div class="panel stack"><h3>Where the data comes from</h3>
    <p>Population: <a href="https://data.worldbank.org/indicator/SP.POP.TOTL" target="_blank" rel="noopener">World Bank</a> (CC BY 4.0), through datasets/population. Taiwan and Vatican City have no figure there.</p>
    <p>Countries, areas, capitals and languages: <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">world-countries</a> by mledoze (ODbL 1.0), with corrections.</p>
    <p>Cities: <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0), through all-the-cities.</p>
    <p>Map: <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a> (public domain). Flags: <a href="https://github.com/lipis/flag-icons" target="_blank" rel="noopener">flag-icons</a> (MIT). Fonts: Lilita One and Nunito (SIL Open Font License).</p></div>
    <div class="panel stack"><h3>About the map</h3><p>“Country” means the 193 UN members plus Kosovo, Palestine, Taiwan and Vatican City. India’s borders follow India’s official map. Outlines are simplified for play and are not a legal reference.</p></div>
    <a class="dev-credit" href="https://shikharadhikari.com.np" target="_blank" rel="noopener noreferrer">More games at shikharadhikari.com.np</a>
    ${to?'<div id="contact"></div>':''}`);
    if(to)$('#contact',el).appendChild(reportBox('About Borderline: '))}
};
function route(){const k=location.hash;if(PAGES[k])return PAGES[k]();if(k.startsWith('#p-')){const p=readCode(k.slice(3));if(p)return title(p.mode,true,p)}home()}
$('#friends').onclick=()=>go('#party');
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;opts.theme=dark?'light':'dark';store.set('opts',opts);applyTheme();dispatchEvent(new Event('bl-theme'));if(location.hash==='#options')route()};
document.querySelectorAll('header a,footer a').forEach(a=>a.onclick=e=>{e.preventDefault();go(a.getAttribute('href')==='#home'?'':a.getAttribute('href'))});
window.addEventListener('hashchange',route);applyTheme();route();

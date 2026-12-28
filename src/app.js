'use strict';
/* ---------- data ---------- */
const {C,CT,G}=DATA, BY=Object.fromEntries(C.map(c=>[c.i,c]));
const SHAPES=G.filter(g=>g[0]!=='ATA').map(([id,rings])=>{
  const rs=rings.map(r=>{let x=0,y=0,prev=null,shift=0,pts=[];for(let k=0;k<r.length;k+=2){x+=r[k];y+=r[k+1];let lon=x/25+shift;const lat=y/25;
    if(prev!==null){if(lon-prev>180){shift-=360;lon-=360}else if(prev-lon>180){shift+=360;lon+=360}}prev=lon;pts.push([lon,lat])}
    const xs=pts.map(p=>p[0]);return {pts,min:Math.min(...xs),max:Math.max(...xs)}});
  return {id,rs}});
const SHAPE={};SHAPES.forEach(s=>{if(s.id)SHAPE[s.id]=(SHAPE[s.id]||[]).concat(s.rs)});

/* neighbouring countries never share a colour */
const TINT={};C.slice().sort((a,b)=>b.b.length-a.b.length).forEach(c=>{const used=c.b.map(i=>TINT[i]);let k=hash32(c.i)%6;for(let t=0;t<6&&used.includes(k);t++)k=(k+1)%6;TINT[c.i]=k});

/* ---------- helpers ---------- */
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const h=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild};
const store={get(k,d){try{const v=localStorage.getItem('bl-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bl-'+k,JSON.stringify(v))}catch(e){}}};
const opts=Object.assign({theme:'',units:'km',stream:false},store.get('opts',{}));
function hash32(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=hash32(seed);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(R,a)=>a[Math.floor(R()*a.length)];
const shuffle=(R,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(R,a,n)=>shuffle(R,a).slice(0,n);
const fmtPop=n=>n>=1e9?(n/1e9).toFixed(2)+' billion':n>=1e6?(n/1e6).toFixed(1)+' million':Math.round(n).toLocaleString('en-US');
const fmtArea=n=>opts.units==='mi'?Math.round(n*0.386102).toLocaleString('en-US')+' sq mi':Math.round(n).toLocaleString('en-US')+' km²';
const fmtDist=km=>Math.round(opts.units==='mi'?km*0.621371:km).toLocaleString('en-US')+(opts.units==='mi'?' mi':' km');
const rad=Math.PI/180;
function dist(a,b){const x=Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[0]-a[0])*rad/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(x)))}
function inRing(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const inShape=(lon,lat,rs)=>[lon,lon+360,lon-360].some(x=>{let n=0;for(const r of rs)if(x>=r.min&&x<=r.max&&inRing(x,lat,r.pts))n++;return n%2===1});
const countryAt=(lon,lat)=>{for(const s of SHAPES)if(inShape(lon,lat,s.rs))return s.id;return null};
function shapeDist(p,id){if(!SHAPE[id])return dist(p,BY[id].c);if(inShape(p[0],p[1],SHAPE[id]))return 0;let m=1e9;for(const r of SHAPE[id])for(const q of r.pts){const d=dist(p,q);if(d<m)m=d}return m}

/* ---------- names ---------- */
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/\bst\b\.?/g,'saint').replace(/^the /,'').replace(/[^a-z0-9]/g,'');
const NAME={};
C.forEach(c=>c.a.forEach(a=>{const k=norm(a);if(k&&!(k in NAME))NAME[k]=c.i}));
C.forEach(c=>NAME[norm(c.n)]=c.i);
Object.entries({usa:'USA',us:'USA',america:'USA',uk:'GBR',britain:'GBR',greatbritain:'GBR',uae:'ARE',ivorycoast:'CIV',burma:'MMR',holland:'NLD',czechrepublic:'CZE',drc:'COD',drcongo:'COD',congokinshasa:'COD',congo:'COG',republicofcongo:'COG',congobrazzaville:'COG',swaziland:'SWZ',eastimor:'TLS',easttimor:'TLS',turkey:'TUR',capeverde:'CPV',macedonia:'MKD',vaticancity:'VAT',southkorea:'KOR',northkorea:'PRK',bosnia:'BIH',car:'CAF'}).forEach(([k,v])=>NAME[k]=v);
const findCountry=t=>NAME[norm(t)]||null;
const CITYNAME={};CT.forEach(c=>(CITYNAME[norm(c[0])]=CITYNAME[norm(c[0])]||[]).push(c));
const FLAGN=14,FLAGR=Math.ceil(C.length/14);
const flag=(c,label)=>{const k=C.indexOf(c);return `<span class="flag" role="img" aria-label="${label||'Flag'}" style="background-image:url(${FLAGS});background-size:${FLAGN*100}% ${FLAGR*100}%;background-position:${(k%FLAGN)/(FLAGN-1)*100}% ${Math.floor(k/FLAGN)/(FLAGR-1)*100}%"></span>`};

/* ---------- map ---------- */
const HI={'--good':'--hi-good','--accent':'--hi-start','--warn':'--hi-path'};
function worldMap(host,{onPick,marks=[],lines=[],fills={},focus}={}){
  const el=h('<div class="map"><canvas aria-label="World map. Drag to move, scroll or pinch to zoom, tap to choose."></canvas><div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Show whole world">◎</button></div></div>');
  host.appendChild(el);const cv=$('canvas',el),g=cv.getContext('2d');
  const state={marks,lines,fills,pin:null};let W=0,H=0,z=1,cx=0,cy=15;
  const base=()=>Math.max(W/360,H/170);
  const sc=()=>base()*z;
  const X=lon=>W/2+(lon-cx)*sc(),Y=lat=>H/2-(lat-cy)*sc();
  const inv=(x,y)=>[((x-W/2)/sc()+cx+540)%360-180,cy-(y-H/2)/sc()];
  function clamp(){z=Math.max(Math.min(1,W/360/base()),Math.min(40,z));cx=((cx+540)%360)-180;const half=H/2/sc();cy=half>=75?12:Math.max(-60+half,Math.min(85-half,cy))}
  function draw(){
    if(!el.isConnected)return;const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();
    const d=window.devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);clamp();
    g.fillStyle=v('--sea');g.fillRect(0,0,W,H);g.lineJoin=g.lineCap='round';
    g.strokeStyle='#fff';g.lineWidth=1;g.globalAlpha=.18;
    for(let lon=-540;lon<=540;lon+=30){g.beginPath();g.moveTo(X(lon),0);g.lineTo(X(lon),H);g.stroke()}
    for(let lat=-60;lat<=60;lat+=30){g.beginPath();g.moveTo(0,Y(lat));g.lineTo(W,Y(lat));g.stroke()}
    g.globalAlpha=.8;g.lineWidth=1.5;g.setLineDash([3,6]);g.beginPath();g.moveTo(0,Y(0));g.lineTo(W,Y(0));g.stroke();g.setLineDash([]);g.globalAlpha=1;
    const trace=s=>{g.beginPath();for(const r of s.rs)for(const off of [-360,0,360]){if(X(r.max+off)<0||X(r.min+off)>W)continue;r.pts.forEach((p,i)=>i?g.lineTo(X(p[0]+off),Y(p[1])):g.moveTo(X(p[0]+off),Y(p[1])));g.closePath()}};
    // shallow water rings, then the coastline; land fills cover their inner halves
    const k=Math.min(1.8,.55+z*.18);
    for(const [colour,width] of [['--shallow1',16],['--shallow2',8],['--coast',3]]){g.strokeStyle=v(colour);g.lineWidth=width*k;for(const s of SHAPES){trace(s);g.stroke()}}
    for(const s of SHAPES){trace(s);g.fillStyle=v('--land'+(TINT[s.id]||0));g.fill('evenodd')}
    g.strokeStyle=v('--border');g.lineWidth=Math.min(1.8,.5+z*.14);for(const s of SHAPES){trace(s);g.stroke()}
    // highlighted answers on top with a thick ring
    for(const s of SHAPES)if(state.fills[s.id]){trace(s);g.fillStyle=v(HI[state.fills[s.id]]);g.fill('evenodd');g.strokeStyle=v('--coast');g.lineWidth=5;g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
    const near=lon=>lon+Math.round((cx-lon)/360)*360;
    g.strokeStyle=v('--accent');g.lineWidth=2;g.setLineDash([5,4]);
    for(const [a,b] of state.lines){const ax=near(a[0]);let bx=b[0];bx+=Math.round((ax-bx)/360)*360;g.beginPath();g.moveTo(X(ax),Y(a[1]));g.lineTo(X(bx),Y(b[1]));g.stroke()}
    g.setLineDash([]);
    const all=state.pin?state.marks.concat({p:state.pin,color:'--accent'}):state.marks;
    g.font='600 12px system-ui';
    for(const m of all){const x=X(near(m.p[0])),y=Y(m.p[1]);g.fillStyle=v('--coast');g.globalAlpha=.3;g.beginPath();g.ellipse(x,y+1,8,3,0,0,7);g.fill();g.globalAlpha=1;
      g.fillStyle=v(m.color||'--accent');g.strokeStyle=v('--coast');g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-4,y-10,x-11,y-13,x-11,y-21);g.arc(x,y-21,11,Math.PI,0);g.bezierCurveTo(x+11,y-13,x+4,y-10,x,y);g.fill();g.stroke();
      g.fillStyle='#fff';g.beginPath();g.arc(x,y-21,4,0,7);g.fill();
      if(m.label){const w=g.measureText(m.label).width+14;g.fillStyle=v('--panel');g.beginPath();g.roundRect(x+14,y-31,w,21,10);g.fill();g.stroke();g.fillStyle=v('--ink');g.fillText(m.label,x+21,y-16)}}
  }
  function zoom(f,x=W/2,y=H/2){const lon=(x-W/2)/sc()+cx,lat=cy-(y-H/2)/sc();z*=f;z=Math.max(.5,Math.min(40,z));cx=lon-(x-W/2)/sc();cy=lat+(y-H/2)/sc();draw()}
  const P=new Map();let moved=0,pinch=0;
  const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!P.size)moved=0;P.set(e.pointerId,xy(e));pinch=0};
  cv.onpointermove=e=>{if(!P.has(e.pointerId))return;const [x,y]=xy(e),o=P.get(e.pointerId);P.set(e.pointerId,[x,y]);
    if(P.size===1){moved+=Math.abs(x-o[0])+Math.abs(y-o[1]);if(moved>6){cx-=(x-o[0])/sc();cy+=(y-o[1])/sc();draw()}}
    else{moved=99;const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}};
  cv.onpointerup=e=>{const [x,y]=xy(e);P.delete(e.pointerId);if(!P.size&&moved<=6&&onPick){state.pin=inv(x,y);draw();onPick(state.pin)}};
  cv.onpointercancel=e=>P.delete(e.pointerId);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8,...xy(e))},{passive:false});
  const [zi,zo,zr]=el.querySelectorAll('.zoom button');zi.onclick=()=>zoom(1.6);zo.onclick=()=>zoom(.625);zr.onclick=()=>{z=1;cx=0;cy=15;draw()};
  new ResizeObserver(()=>draw()).observe(el);
  const onTheme=()=>el.isConnected?draw():removeEventListener('bl-theme',onTheme);addEventListener('bl-theme',onTheme);
  if(focus){cx=focus[0];cy=focus[1];z=focus[2]||3}
  draw();
  return {redraw:draw,state};
}

/* ---------- answer box ---------- */
function answerBox(host,{list,placeholder,onSubmit}){
  const el=h(`<div class="stack"><form class="row"><input id="answer" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder}"><button class="primary">Answer</button></form><div class="sugg"></div><p class="msg" aria-live="polite"></p></div>`);
  host.appendChild(el);const inp=$('input',el),sugg=$('.sugg',el),msg=$('.msg',el);
  const send=v=>{if(!v.trim())return;sugg.innerHTML='';onSubmit(v.trim(),(t,cls)=>{msg.textContent=t;msg.className='msg '+(cls||'')},()=>{inp.value=''})};
  inp.oninput=()=>{const q=norm(inp.value);sugg.innerHTML='';if(q.length<2)return;
    list.filter(n=>norm(n).startsWith(q)).slice(0,6).forEach(n=>{const b=h(`<button type="button">${esc(n)}</button>`);b.onclick=()=>{inp.value=n;send(n)};sugg.appendChild(b)})};
  $('form',el).onsubmit=e=>{e.preventDefault();send(inp.value)};
  inp.focus({preventScroll:true});
  return el;
}
const COUNTRYLIST=C.map(c=>c.n).sort();
const CITYLIST=[...new Set(CT.map(c=>c[0]))].sort();
function askCountry(host,cb){answerBox(host,{list:COUNTRYLIST,placeholder:'Type a country',onSubmit(v,say,clear){const id=findCountry(v);if(!id){say('I don’t know that country. Check the spelling.','bad');return}cb(BY[id],say,clear)}})}

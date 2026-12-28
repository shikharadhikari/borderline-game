// Usage: node build_data.js <data dir with node_modules and pop.csv>
const fs=require('fs'),path=require('path'),D=process.argv[2],req=m=>require(path.join(D,'node_modules',m));
const wc=req('world-countries'),topo=req('topojson-client'),atlas=req('world-atlas/countries-50m.json'),cities=req('all-the-cities');
const pop={};for(const line of fs.readFileSync(D+'/pop.csv','utf8').trim().split('\n').slice(1)){const p=line.trim().split(',');const v=+p.pop(),y=+p.pop(),c=p.pop();if(!pop[c]||y>pop[c][1])pop[c]=[v,y]}
const extra=['PSE','VAT','TWN','UNK'];
const list=wc.filter(c=>c.unMember||extra.includes(c.cca3)).sort((a,b)=>a.cca3<b.cca3?-1:1);
const capOverride={BOL:'Sucre',ZAF:'Pretoria',NRU:'Yaren',PSE:'Ramallah',CHE:'Bern',LKA:'Sri Jayawardenepura Kotte',BDI:'Gitega',TZA:'Dodoma',GNQ:'Ciudad de la Paz',CIV:'Yamoussoukro',BEN:'Porto-Novo',MYS:'Kuala Lumpur',ISR:'Jerusalem'};
// official languages, where the source lists a dialect or a non-official one
const langFix={IND:['Hindi','English'],AFG:['Dari','Pashto'],AUT:['German'],CHE:['German','French','Italian','Romansh'],MDA:['Romanian'],LIE:['German'],IRN:['Persian (Farsi)']};
const C=list.map(c=>{const cap=capOverride[c.cca3]||c.capital[0]||'';
 const hit=cities.filter(x=>x.country===(c.cca2)&&(x.name===cap||x.featureCode==='PPLC')).sort((a,b)=>(b.name===cap)-(a.name===cap))[0];
 const alts=[c.name.official,...c.altSpellings.filter(a=>a.length>3)];
 const p=pop[c.cca3==='UNK'?'XKX':c.cca3];
 return {i:c.cca3,c2:c.cca2,n:c.name.common,a:alts,cap,cl:hit?[+hit.loc.coordinates[0].toFixed(2),+hit.loc.coordinates[1].toFixed(2)]:null,
 r:c.region==='Americas'?(c.subregion==='South America'?'South America':'North America'):c.region,sr:c.subregion,l:langFix[c.cca3]||Object.values(c.languages||{}),ll:c.landlocked?1:0,b:c.borders,ar:c.area,p:p?p[0]:null,c:[c.latlng[1],c.latlng[0]]}});
C.find(c=>c.i==='GNQ').cl=[10.82,1.59];
const ids=new Set(C.map(c=>c.i));
// India's official boundary reaches Afghanistan
for(const [x,y] of [['IND','AFG'],['AFG','IND']]){const c=C.find(c=>c.i===x);if(!c.b.includes(y))c.b.push(y)}C.forEach(c=>c.b=c.b.filter(x=>ids.has(x)));
// cities: capitals plus large cities
const byC2=Object.fromEntries(C.map(c=>[c.c2,c.i]));
let ct=cities.filter(x=>byC2[x.country]&&x.featureCode!=='PPLX'&&!(x.country==='GQ'&&x.featureCode==='PPLC')&&(x.population>=500000||x.featureCode==='PPLC')).sort((a,b)=>b.population-a.population)
 .map(x=>[x.name,byC2[x.country],+x.loc.coordinates[0].toFixed(2),+x.loc.coordinates[1].toFixed(2),x.population,x.featureCode==='PPLC'?1:0]);
// map: integer (1/50 degree), delta-encoded rings
const num=Object.fromEntries(wc.map(c=>[c.ccn3,c.cca3]));
const names={Kosovo:'UNK',Somaliland:'SOM','N. Cyprus':'CYP'};
// Outlines come from borders.py (India's official boundary), simplified with shared edges kept together.
const tsrv=req('topojson-server'),simp=req('topojson-simplify');
let wt=tsrv.topology({w:JSON.parse(fs.readFileSync(D+'/world.geojson','utf8'))},1e5);
wt=simp.presimplify(wt);wt=simp.simplify(wt,+(process.env.SIMPLIFY||0.002));
const kosovo=topo.feature(atlas,atlas.objects.countries).features.filter(f=>f.properties.name==='Kosovo');
const G=topo.feature(wt,wt.objects.w).features.concat(kosovo).map(f=>{const id=names[f.properties.name]||num[f.id]||num[f.properties.n3]||(ids.has(f.properties.a3)?f.properties.a3:'')||{SDS:'SSD',PSX:'PSE'}[f.properties.a3]||'';
 const polys=!f.geometry?[]:f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 const rings=[];for(const poly of polys)for(const ring of poly){let px=0,py=0,out=[],lx,ly;for(const [x,y] of ring){const X=Math.round(x*25),Y=Math.round(y*25);if(X===lx&&Y===ly)continue;out.push(X-px,Y-py);px=lx=X;py=ly=Y}if(out.length>=6)rings.push(out)}
 return [id,rings]}).filter(g=>g[1].length);
// tiny islands vanish when simplified: take those countries from the 50m atlas instead
const have=new Set(G.map(g=>g[0]));
for(const f of topo.feature(atlas,atlas.objects.countries).features){const id=num[f.id];if(!id||have.has(id)||!ids.has(id)||!f.geometry)continue;
 const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 const rings=[];for(const poly of polys)for(const ring of poly){let px=0,py=0,out=[],lx,ly;for(const [x,y] of ring){const X=Math.round(x*25),Y=Math.round(y*25);if(X===lx&&Y===ly)continue;out.push(X-px,Y-py);px=lx=X;py=ly=Y}if(out.length>=6)rings.push(out)}
 if(rings.length)G.push([id,rings])}
fs.writeFileSync('data.json',JSON.stringify({C,CT:ct,G}));
console.log(C.length,'countries',ct.length,'cities',G.length,'shapes; no pop:',C.filter(c=>!c.p).map(c=>c.i).join(),'; no capital coords:',C.filter(c=>!c.cl).map(c=>c.n).join(),'; no shape:',C.filter(c=>!G.some(g=>g[0]===c.i)).map(c=>c.n).join());
console.log(C.find(c=>c.i==='NPL'),ct.find(c=>c[0]==='Kathmandu'),C.map(c=>c.i).includes('UNK'));

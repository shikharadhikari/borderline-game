# Renders all flags into one sprite image. Usage: python3 flags.py <data dir>
import json,sys,base64
from playwright.sync_api import sync_playwright
D=sys.argv[1]; C=json.load(open('data.json'))['C']
codes=['xk' if c['c2']=='XK' else c['c2'].lower() for c in C]
srcs=['data:image/svg+xml;base64,'+base64.b64encode(open(f'{D}/node_modules/flag-icons/flags/4x3/{x}.svg','rb').read()).decode() for x in codes]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    url=pg.evaluate('''async s=>{const W=160,H=120,N=14,cv=document.createElement('canvas');cv.width=W*N;cv.height=H*Math.ceil(s.length/N);const g=cv.getContext('2d');
    for(let i=0;i<s.length;i++){const im=new Image();im.src=s[i];await im.decode();g.drawImage(im,(i%N)*W,Math.floor(i/N)*H,W,H)}return cv.toDataURL('image/webp',.85)}''',srcs)
    open('flags.txt','w').write(url); print(len(url))
    b.close()

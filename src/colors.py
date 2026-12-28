# Colour share of every flag, read from the sprite -> colors.json
import base64,io,json
from PIL import Image
n=len(json.load(open('data.json'))['C'])
im=Image.open(io.BytesIO(base64.b64decode(open('flags.txt').read().split(',')[1]))).convert('RGB')
PAL=['#d7142a','#ffffff','#14389c','#5cb8e6','#0d8a3c','#fcd116','#111111','#f47b20','#7a1f3d']
rgb=[tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in PAL]
out=[]
for k in range(n):
    x,y=(k%14)*160,(k//14)*120
    px=list(im.crop((x+2,y+2,x+158,y+118)).resize((52,39),Image.NEAREST).get_flattened_data())
    cnt=[0]*len(PAL)
    for p in px: cnt[min(range(len(PAL)),key=lambda i:sum((a-b)**2 for a,b in zip(p,rgb[i])))]+=1
    out.append([round(c*100/len(px)) for c in cnt])
json.dump({'pal':PAL,'f':out},open('colors.json','w'),separators=(',',':'))

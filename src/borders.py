"""Map outlines with India's official boundary. Source: Natural Earth 10m, India point of view (public domain).
Usage: python3 borders.py <data dir>  (needs ind.geojson and disp.geojson from nvkelso/natural-earth-vector) -> <data dir>/world.geojson"""
import json,sys
from shapely.geometry import shape,mapping
from shapely.ops import unary_union
D=sys.argv[1]
load=lambda f:json.load(open(f'{D}/{f}'))['features']
shaksgam=unary_union([shape(f['geometry']).buffer(0) for f in load('disp.geojson') if f['properties']['BRK_NAME']=='Shaksam Valley'])
assert not shaksgam.is_empty
out=[]
for f in load('ind.geojson'):
    p=f['properties'];g=shape(f['geometry'])
    if p['NAME']=='India': g=unary_union([g.buffer(0),shaksgam.buffer(0.002)])
    elif p['NAME'] in ('China','Pakistan'): g=g.buffer(0).difference(shaksgam.buffer(0.002))
    out.append({'type':'Feature','properties':{'name':p['NAME'],'n3':p.get('ISO_N3_EH'),'a3':p.get('ADM0_A3')},'geometry':mapping(g)})
json.dump({'type':'FeatureCollection','features':out},open(f'{D}/world.geojson','w'))
print(len(out),'outlines')

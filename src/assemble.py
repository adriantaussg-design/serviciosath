import base64,io
from PIL import Image
s=open('template.html').read()
if 'href="#consulta-ath">' not in s:
    s=s.replace('<a href="#catalogo">Catálogo completo</a></div>','<a href="#catalogo">Catálogo completo</a><a href="#consulta-ath">Lista de materiales</a></div>')
def uri(f,h=None):
    im=Image.open(f)
    if h and im.height>h: im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
import os
os.makedirs('img',exist_ok=True)
def save(src,dst,h=None):
    im=Image.open(src)
    if h and im.height>h: im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    im.save('img/'+dst,'PNG',optimize=True)
save('at_mark.png','mark-at.png',96);save('ath_mark.png','mark-ath.png',96);save('at_d_logo.png','logo-at.png');save('ath_logo.png','logo-ath.png')
# icono de la pestaña: cuadrado, con el logo entero centrado para que no se achate
m=Image.open('ath_mark.png').convert('RGBA');n=max(m.size);ic=Image.new('RGBA',(n,n),(0,0,0,0));ic.paste(m,((n-m.width)//2,(n-m.height)//2));ic.resize((192,192),Image.LANCZOS).save('img/icono-ath.png','PNG',optimize=True)
for k,v in {'__AT_MARK__':'img/mark-at.png','__ATH_MARK__':'img/mark-ath.png','__AT_LOGO_D__':'img/logo-at.png','__ATH_LOGO__':'img/logo-ath.png'}.items(): s=s.replace(k,v)
import json as _j
_at=_j.load(open('../datos-at.json',encoding='utf8'))
s=s.replace('__AT_ANOS__',str(_at['anos_experiencia'])).replace('__AT_WA_VISIBLE__',_at['whatsapp_visible']).replace('__AT_ZONA__',_at['zona']).replace('__AT_WA__',_at['whatsapp_numero'])
s=s.replace('/*DATA*/[]',open('products.json').read())
import json
s=s.replace("/*ANUNCIOS*/''",json.dumps(open('../anuncios.txt').read(),ensure_ascii=False).replace('</','<\\/'))
s=s.replace('/*GMAP*/{}',open('gmap.json').read())
assert '__A' not in s
open('adrian-taus-ath.html','w').write(s)
open('test.html','w').write('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body>'+s+'</body></html>')

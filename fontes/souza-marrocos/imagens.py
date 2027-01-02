# recorta e comprime as fotos do site atual do cliente (M = pasta com as originais)
import sys
from PIL import Image,ImageOps
import numpy as np
M=sys.argv[1]+'/';O=sys.argv[2]+'/'
def op(i):
    import glob; return ImageOps.exif_transpose(Image.open(glob.glob(M+str(i)+'.*')[0]))
def save(i,n,w,h,cy=.5,cx=.5,q=78):
    im=op(i).convert('RGB'); ImageOps.fit(im,(min(w,im.width*3),h),Image.LANCZOS,centering=(cx,cy)).save(O+n+'.webp',quality=q,method=6)
R={'deserto-5':2272,'agafay':969,'merzouga-2':1293,'casablanca':3067,'saara-3':2269,'chefchaouen':4647,'marrakech-fez':997,'agadir':994,'fez-deserto':2271,'ourika':4316,'ouzoud':4396,'marrakech':4706}
for n,i in R.items():
    save(i,'r-'+n,800,1000,.6); 
    im=op(i).convert('RGB'); W=1800 if im.width>=1280 else 1200
    save(i,'h-'+n,W,int(W*.62),.55)
for n,i,cy in [('camelo',965,.75),('trajes',1009,.5),('jantar',961,.8),('gargantas',1000,.6)]: save(i,'e-'+n,900,1200,cy)
def rec(i,n,cx): op(i).convert('RGB').crop(cx).resize((900,1200),Image.LANCZOS).save(O+n+'.webp',quality=80,method=6)
rec(972,'e-henna',(210,0,990,1040)); op(2270).convert('RGB').crop((240,240,960,960)).resize((1100,1100),Image.LANCZOS).save(O+'e-fogueira.webp',quality=80,method=6)
save(1002,'cledina',1100,1467,.5)
for k,(i,cy) in enumerate([(986,.5),(1007,.6),(960,.9),(994,.6),(990,.9),(1004,.5),(985,.7),(1006,.8),(959,.6),(998,.8),(977,.5),(974,.8)]):
    im=op(i).convert('RGB'); r=im.width/im.height; w=760 if r>1.2 else (620 if r>.9 else 440); save(i,f'g{k+1}',w,560,cy)
for n,i in [('x-souk',4710),('x-riad',982),('x-azul',4650),('x-medersa',4707),('x-especiarias',4709),('x-atlas',4395),('x-ponte',4315),('x-barco',4398)]: save(i,n,900,1125)
save(3067,'fallback',1600,1000)
# emblema da logo (sem o nome, que esta escrito com 3 R no original)
lg=op(1019).convert('RGBA').crop((262,0,738,362)); lg.save(O+'emblema.webp',quality=90)
sq=Image.new('RGBA',(520,520),(255,226,208,255)); l2=lg.resize((440,int(440*362/476)));sq.alpha_composite(l2,(40,92))
for s,n in((180,'apple-touch-icon'),(64,'favicon')): sq.resize((s,s),Image.LANCZOS).save(O+n+'.png')
# caravana: silhueta da foto 1463, sem o chao
a=np.asarray(op(1463).convert('RGB')).astype(float); lum=a@[.5,.4,.1]
al=np.clip((95-lum)/50,0,1); H,W=al.shape
g=np.full(W,np.nan)
bot=int(H*.60)
for x in range(W):
    c=al[:,x]>.5; y=int(H*.72)
    while y>0 and c[y]: y-=1
    g[x]=y
xs=np.arange(W)
# so colunas onde o chao aparece livre: y proximo do maximo local
lo=np.array([np.max(g[max(0,x-170):x+170]) for x in xs]); ok=g>lo-14
gg=np.interp(xs,xs[ok],g[ok]); k=np.ones(81)/81; gg=np.convolve(np.pad(gg,40,'edge'),k,'valid')
Y=np.arange(H)[:,None]; al[Y>gg[None,:]+10]=0
# endireita o chao para a base da textura
T=900;out=np.zeros((T,W))
for x in range(W):
    b=int(gg[x]+10); s=al[max(0,b-T):b,x]; out[T-len(s):,x]=s
cols=np.where(out.max(0)>.5)[0]; rows=np.where(out.max(1)>.5)[0]
out=out[max(0,rows[0]-6):,max(0,cols[0]-10):cols[-1]+10]
im=Image.fromarray((out*255).astype('uint8')); im=im.resize((1024,int(1024*im.height/im.width)),Image.LANCZOS)
print('caravana',im.size); z=Image.new('RGBA',im.size,(255,255,255,0)); z.putalpha(im); z.save(O+'caravana.png',optimize=True)
# emblema para fundo escuro: miolo transparente vira areia clara
from PIL import ImageDraw
a=lg.split()[3].point(lambda v:255 if v>60 else 0).convert('L'); p=Image.new('L',(lg.width+2,lg.height+2),0); p.paste(a,(1,1)); ImageDraw.floodfill(p,(0,0),128)
m=p.crop((1,1,lg.width+1,lg.height+1)).point(lambda v:0 if v==128 else 255)
from PIL import ImageFilter
m=m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1))
b=Image.new('RGBA',lg.size,(255,233,218,0)); b.putalpha(m)
# halo cinza some: pixels claros e pouco opacos ficam so com o fundo
n=np.asarray(lg).copy(); n[...,3]=np.where((n[...,:3].min(-1)>120)&(n[...,2]>110),0,n[...,3]); b.alpha_composite(Image.fromarray(n))
b=b.crop((0,0,476,345)); b.resize((320,int(320*345/476)),Image.LANCZOS).save(O+'emblema.webp',quality=92)

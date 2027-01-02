import numpy as np
from PIL import Image,ImageFilter,ImageOps
from scipy import ndimage as nd
def ceu(i,test,W=1920):
    import glob
    im=ImageOps.exif_transpose(Image.open(glob.glob(f'/tmp/sm/m/{i}.*')[0])).convert('RGB');im=im.resize((W,int(im.height*W/im.width)),Image.LANCZOS) if im.width!=W else im
    a=np.asarray(im).astype(float);m=test(a[...,0],a[...,1],a[...,2],np.arange(a.shape[0])[:,None]/a.shape[0])
    lb,n=nd.label(m);top=set(lb[0])-{0};s=np.isin(lb,list(top));s=nd.binary_closing(s,iterations=2)|s
    fg=Image.fromarray((~s*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1));o=im.convert('RGBA');o.putalpha(fg);return im,o
T={'saara':(3067,lambda r,g,b,y:(b>150)|(r+g+b>560)),
'grupo':(986,lambda r,g,b,y:(b>r+22)&(b>g+2)&(b>95)),
'chefchaouen':(4647,lambda r,g,b,y:(r+g+b>430)&(b>=r)&(y<.45)),
'atlas':(4395,lambda r,g,b,y:(b>r+12)&(r+g+b>300)&(y<.42)),
'ouzoud':(4396,lambda r,g,b,y:(b>r)&(b>g-8)&(r+g+b>330)&(y<.4))}
S=Image.new('RGB',(5*480,420),(255,0,200))
import sys,os
for k,(n,(i,t)) in enumerate(T.items()):
    im,o=ceu(i,t);o.save(f'/tmp/w/fg-{n}.png');im.save(f'/tmp/w/bg-{n}.png');x=o.resize((476,int(476*o.height/o.width)));S.paste(x,(k*480,0),x)
S.save('/tmp/w/ceu.jpg')

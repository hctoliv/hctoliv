import glob,sys,numpy as np
from PIL import Image,ImageOps
from rembg import remove,new_session
s=new_session('isnet-general-use')
S=Image.new('RGB',(6*330,520),(40,60,210))
for k,i in enumerate([1002,965,970,1009,963,977]):
    im=ImageOps.exif_transpose(Image.open(glob.glob(f'/tmp/sm/m/{i}.*')[0])).convert('RGB');im.thumbnail((1500,1500))
    o=remove(im,session=s);b=o.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox();o=o.crop(b);o.save(f'/tmp/w/c-{i}.png');o.thumbnail((326,515));S.paste(o,(k*330,0),o)
S.save('/tmp/w/cut.jpg')
# linha do horizonte
for n in('atlas','chefchaouen','ouzoud','saara'):
    o=Image.open(f'/tmp/w/fg-{n}.png');a=np.asarray(o).copy();m=a[...,3]>128
    run=m.copy()
    for d in range(1,9): run[:-d]&=m[d:]
    y=np.where(run.any(0),run.argmax(0),a.shape[0]);Y=np.arange(a.shape[0])[:,None];a[...,3]=np.where(Y>y[None]+1,255,a[...,3]*(Y>=y[None]-1));Image.fromarray(a).save(f'/tmp/w/fg-{n}.png')

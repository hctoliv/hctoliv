# Gera os carimbos (SVG com textura de tinta) em PNG/WebP. Uso: python3 carimbos.py
import subprocess,os,io,sys
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/img/')
def arco(r,sw=6):return f'<circle cx="250" cy="250" r="{r}" stroke-width="{sw}"/>'
TREVO='<g transform="translate(250 {y}) scale({s})" fill="currentColor" stroke="none">'+''.join(f'<path transform="rotate({a})" d="M0 0C-10-22-46-30-44-62-42-92-8-96 0-76 8-96 42-92 44-62 46-30 10-22 0 0Z"/>' for a in(0,-110,110))+'<path d="M-3 0C0 30-8 60-24 84L-12 90C4 62 8 32 4 0Z"/></g>'
def T(t,y,s,ls=0,x=250):return f'<text x="{x}" y="{y}" font-size="{s}" letter-spacing="{ls}" text-anchor="middle">{t}</text>'
def curva(t,r,s,ls,baixo=False):
    i='b' if baixo else 'c'
    d=f'M{250-r} 250A{r} {r} 0 0 0 {250+r} 250' if baixo else f'M{250-r} 250A{r} {r} 0 0 1 {250+r} 250'
    return f'<path id="{i}" d="{d}" stroke="none"/><text font-size="{s}" letter-spacing="{ls}"><textPath href="#{i}" startOffset="50%" text-anchor="middle">{t}</textPath></text>'
C={
 'chegada':('#22407e',-9,arco(222,8)+arco(206,3)+curva('BEM-VINDO À IRLANDA',170,40,3)+'<path d="M60 222H440M60 312H440" stroke-width="5"/>'+T('CHEGADA',297,86,3)+curva('PRIMEIRO REGISTRO',196,38,3,True)),
 'irp':('#1d6b45',7,'<rect x="30" y="100" width="440" height="300" rx="26" stroke-width="9"/><rect x="46" y="116" width="408" height="268" rx="14" stroke-width="3"/>'+T('RENOVADO',176,46,8)+T('IRP',308,150,12)+'<path d="M70 326H430" stroke-width="4"/>'+T('NO PRAZO CERTO',368,38,5)),
 'stamp4':('#8f1f33',-6,'<path d="M140 50H360L470 250 360 450H140L30 250Z" stroke-width="9" stroke-linejoin="round"/><path d="M149 68H351L449 250 351 432H149L51 250Z" stroke-width="3"/>'+T('STAMP',170,82,8)+T('4',352,230)+T('SEM WORK PERMIT',400,28,1)),
 'longo':('#22407e',8,'<ellipse cx="250" cy="250" rx="226" ry="160" stroke-width="9"/><ellipse cx="250" cy="250" rx="208" ry="143" stroke-width="3"/>'+T('RESIDÊNCIA DE',178,42,4)+T('60 MESES',282,104,2)+T('LONGO PRAZO',338,46,5)),
 'cidadania':('#1d6b45',-8,arco(226,9)+arco(208,3)+curva('CIDADANIA',158,64,8)+TREVO.format(y=262,s=1.02)+curva('IRLANDESA',200,56,8,True)),
 'taxback':('#8f1f33',9,'<rect x="40" y="130" width="420" height="240" stroke-width="9"/>'+T('TAX BACK',240,112,2)+'<path d="M62 262H438" stroke-width="4"/>'+T('DINHEIRO DE VOLTA',326,52,2)),
}
H='''<style>@font-face{font-family:B;src:url(file://%s)}body{margin:0;background:transparent}svg{font-family:B;fill:none;display:block}text{fill:currentColor}</style><svg width="500" height="500" viewBox="0 0 500 500" style="color:%s"><defs><filter id="t" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="%d" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 5.1" result="m"/><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="4" result="g"/><feDisplacementMap in="SourceGraphic" in2="g" scale="4" result="d"/><feComposite in="d" in2="m" operator="in"/></filter></defs><g filter="url(#t)" stroke="currentColor"><g transform="rotate(%d 250 250) translate(250 250) scale(.9) translate(-250 -250)">%s</g></g></svg>'''
os.makedirs('/tmp/carimbos',exist_ok=True)
for k,(n,(cor,rot,corpo)) in enumerate(C.items()):
    open(f'/tmp/carimbos/{n}.html','w').write('<meta charset=utf-8>'+H%(os.path.abspath(OUT+'../fonts/barlow-condensed-latin-600-normal.woff2'),cor,k+3,rot,corpo))
js="""const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const g=await b.newPage({viewport:{width:500,height:500},deviceScaleFactor:1.6});
for(const n of %s){await g.goto('file:///tmp/carimbos/'+n+'.html');await g.waitForTimeout(250);await g.screenshot({path:'/tmp/carimbos/'+n+'.png',omitBackground:true})}await b.close()})()"""%list(C)
subprocess.run(['node','-e',js],check=True)
for n in C: Image.open(f'/tmp/carimbos/{n}.png').save(OUT+f'carimbo-{n}.webp',quality=82)

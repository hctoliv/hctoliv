/* Um dia no Saara: dunas, sol, caravana e estrelas em WebGL puro. A rolagem controla a hora. */
(function(){
var cv=document.getElementById('deserto');if(!cv)return;
var gl=cv.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision){document.documentElement.classList.add('sem-gl');return}
var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,mob=matchMedia('(max-width:800px)').matches;
var H='precision highp float;uniform vec3 cam;uniform float cx,tm;'+
'float hs(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}'+
'float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}'+
'float pf(float t){return t<.7?pow(t/.7,1.45):pow(1.-(t-.7)/.3,1.5);}'+
'float du(vec2 p,float L,float s){float w=no(p/L*vec2(.55,.8)+s)*1.5;float t=fract((p.x*.52+p.y*.62)/L+w);return pf(t)*(.25+.75*no(p/L*.8+s*3.));}'+
'float hh(vec2 p){float h=du(p,58.,3.)*10.+du(vec2(p.x*.8-p.y*.5,p.y),21.,9.)*1.7+no(p/95.)*5.;'+
'float z=p.y-150.-5.*sin(p.x*.035+.6);h*=mix(1.,.28,exp(-z*z/900.));h+=13.5*exp(-pow(abs(z)/17.,1.55))*(.75+.25*exp(-pow((p.x-cx)/46.,2.)));'+
'return h*smoothstep(0.,26.,p.y-cam.z+6.);}';
var P='uniform float f,asp,sh;vec4 pj(vec3 w){vec3 r=w-cam;return vec4(r.x*f/asp,r.y*f+sh*r.z,1.002*r.z-2.,r.z);}';
var S='uniform vec3 top,hor,sunC,ld,lc,amb,sd;uniform float nt;'+
'vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(hor,top,1.-exp(-y*3.4));float a=max(dot(d,sd),0.);'+
'c+=sunC*(pow(a,14.)*.22+pow(a,90.)*.3)*(1.-nt);return c;}';
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}
function pr(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p:p,u:u}}
var ceu,dun,car,ten,gra;
try{
ceu=pr('attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,1.,1.);}',
H+S+'varying vec2 v;uniform float f,asp,sh;void main(){vec3 d=normalize(vec3(v.x*asp/f,(v.y-sh)/f,1.));vec3 c=sky(d);'+
'float a=acos(clamp(dot(d,sd),-1.,1.));float R=.115;float disc=smoothstep(R+.0018,R-.0018,a);'+
'vec3 sc=mix(sunC,vec3(1.,.97,.86),smoothstep(.12,.5,sd.y));c=mix(c,sc,disc*(1.-nt)*smoothstep(1.15,.7,sd.y));'+
'if(nt>.01){vec2 q=vec2(atan(d.x,d.z),d.y)*vec2(1.,1.1);float m=exp(-pow((q.x*.75-q.y*.55+.12)/.17,2.));float cl=no(q*9.)*.6+no(q*23.)*.4;'+
'c+=vec3(.34,.33,.62)*m*cl*cl*.75*nt*smoothstep(0.,.25,d.y);'+
'for(int i=0;i<3;i++){float k=70.+float(i)*65.;vec2 g=q*k,c0=floor(g);float h=hs(c0+float(i)*17.);vec2 o=vec2(hs(c0+3.1),hs(c0+7.7))*.6+.2;float r=length(fract(g)-o);'+
'float b=step(.86-m*.14,h)*smoothstep(.16,.0,r);c+=b*mix(vec3(1.,.82,.66),vec3(.8,.88,1.),hs(c0+1.3))*(.55+.45*sin(tm*(1.+h*2.)+h*90.))*nt*smoothstep(.0,.12,d.y)*(1.2-.25*float(i));}}'+
'gl_FragColor=vec4(c,1.);}');
dun=pr(H+P+'attribute vec2 a;varying vec3 w;void main(){float z=4.*pow(190.,a.y);float x=a.x*(z*asp/f*1.15+3.);vec2 p=vec2(x,cam.z+z);w=vec3(x,hh(p),p.y);gl_Position=pj(w);}',
(mob?'':'#define SOMBRA\n')+H+S+'varying vec3 w;uniform vec4 fogo;void main(){float ds=w.z-cam.z;float e=.12+ds*.0035;vec2 p=w.xz;float h0=hh(p);'+
'vec3 N=normalize(vec3(h0-hh(p+vec2(e,0.)),e,h0-hh(p+vec2(0.,e))));'+
'float rw=no(p*.16)*6.;float rp=sin(p.x*2.1+p.y*3.4+rw*2.+no(p*.9)*2.6);float rk=exp(-ds*.03)*.17;N=normalize(N+vec3(rp*rk*.6,0.,rp*rk));'+
'float di=max(dot(N,ld),0.);float so=1.;\n#ifdef SOMBRA\nfor(int i=1;i<7;i++){float t=float(i)*float(i)*.9+1.;vec3 q=w+ld*t;so=min(so,smoothstep(-.9,.5,q.y-hh(q.xz)));}\n#endif\n'+
'vec3 al=mix(vec3(.93,.50,.25),vec3(.98,.63,.36),no(p*.05));vec3 c=al*(amb*(.65+.35*N.y)+lc*di*so);'+
'vec3 V=normalize(cam-w);c+=lc*pow(1.-max(dot(N,V),0.),4.)*.16*so;'+
'float gr=hs(floor(p*26.));c*=.965+.07*gr*exp(-ds*.05);c+=step(.9975,gr)*exp(-ds*.06)*lc*.5*so;'+
'vec3 fd=fogo.xyz-w;float fl=dot(fd,fd);c+=al*vec3(1.,.5,.16)*fogo.w*max(dot(N,normalize(fd)),.12)*34./(fl*.55+14.);'+
'vec3 rd=normalize(vec3(w.x-cam.x,max(w.y-cam.y,0.)*.3,w.z-cam.z));float fg=1.-exp(-pow(ds/330.,1.5));c=mix(c,sky(rd),clamp(fg,0.,1.));'+
'gl_FragColor=vec4(c,1.);}');
var BB='attribute vec2 a;varying vec2 v;uniform vec4 b;uniform vec2 sz;void main(){v=vec2(a.x,1.-a.y);float x=b.x+(a.x-.5)*sz.x;float g=hh(vec2(x,b.z));g=mix(g,hh(vec2(b.x,b.z)),b.w);gl_Position=pj(vec3(x,g+a.y*sz.y-b.y,b.z));}';
car=pr(H+P+BB,H+'varying vec2 v;uniform sampler2D tx;uniform vec3 cor,bor;void main(){float a=texture2D(tx,v).a;float r=texture2D(tx,v+vec2(.006,-.008)).a;if(a<.02)discard;gl_FragColor=vec4(mix(cor,bor,clamp(a-r,0.,1.)*.8),a);}');
ten=pr(H+P+BB,H+'varying vec2 v;uniform sampler2D tx;uniform float op;void main(){vec4 c=texture2D(tx,v);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb/max(c.a,.001)*(.92+.08*sin(tm*9.)*sin(tm*5.3)),c.a*op);}');
gra=pr(H+P+'attribute vec2 a;varying float o;void main(){float s=hs(a*91.);float z=6.+s*70.;float x=mod(a.x*160.+tm*(7.+s*9.),160.)-80.;x*=.35+z/90.;vec2 p=vec2(x,cam.z+z);float y=hh(p)+.15+hs(a*37.)*hs(a*53.)*5.+sin(tm*1.3+s*30.)*.25;gl_Position=pj(vec3(x,y,p.y));gl_PointSize=clamp(46./z,1.,4.5);o=.5*(1.-s*.5);}',
'precision highp float;varying float o;uniform vec3 lc;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(lc*.75+.12,o*smoothstep(.5,.1,r));}');
}catch(e){console.warn('deserto',e);document.documentElement.classList.add('sem-gl');return}
function buf(t,d){var b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b}
var q=buf(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]));
var nx=mob?150:255,ny=mob?200:255,g=new Float32Array(nx*ny*2),ix=new Uint16Array((nx-1)*(ny-1)*6),k=0;
for(var j=0;j<ny;j++)for(var i=0;i<nx;i++){g[k++]=i/(nx-1)*2-1;g[k++]=j/(ny-1)}k=0;
for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var z=j*nx+i;ix[k++]=z;ix[k++]=z+1;ix[k++]=z+nx;ix[k++]=z+1;ix[k++]=z+nx+1;ix[k++]=z+nx}
var gb=buf(gl.ARRAY_BUFFER,g),ib=buf(gl.ELEMENT_ARRAY_BUFFER,ix);
var NB=24,bb=[];for(i=0;i<NB;i++){var a=i/NB,c=(i+1)/NB;bb.push(a,0,c,0,a,1,c,0,c,1,a,1)}var bq=buf(gl.ARRAY_BUFFER,new Float32Array(bb));
var NP=mob?260:700,pp=new Float32Array(NP*2);for(i=0;i<NP*2;i++)pp[i]=Math.random();var pb=buf(gl.ARRAY_BUFFER,pp);
function tex(img){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
/* acampamento: tres tendas acesas e a fogueira */
var tc=document.createElement('canvas');tc.width=1024;tc.height=300;(function(x){
function tenda(cx,w,h){var b=290,g=x.createRadialGradient(cx,b-h*.25,4,cx,b-h*.3,w*.62);g.addColorStop(0,'#fff0b8');g.addColorStop(.4,'#ffb347');g.addColorStop(1,'#a8481a');x.fillStyle=g;x.beginPath();x.moveTo(cx-w*.5,b);x.lineTo(cx-w*.46,b-h*.5);x.quadraticCurveTo(cx-w*.2,b-h*.62,cx,b-h);x.quadraticCurveTo(cx+w*.2,b-h*.62,cx+w*.46,b-h*.5);x.lineTo(cx+w*.5,b);x.fill();
x.strokeStyle='rgba(70,22,8,.55)';x.lineWidth=3;[-.46,-.24,0,.24,.46].forEach(function(s){x.beginPath();x.moveTo(cx+w*s,b);x.lineTo(cx+w*s,b-h*.5);x.quadraticCurveTo(cx+w*s*.5,b-h*.64,cx,b-h);x.stroke()});x.fillStyle='#3a1208';x.beginPath();x.moveTo(cx-w*.08,b);x.lineTo(cx-w*.06,b-h*.38);x.lineTo(cx+w*.06,b-h*.38);x.lineTo(cx+w*.08,b);x.fill()}
tenda(190,250,165);tenda(835,270,180);tenda(560,190,130);
var f=x.createRadialGradient(385,262,2,385,262,48);f.addColorStop(0,'#fff6cf');f.addColorStop(.35,'rgba(255,170,60,.95)');f.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=f;x.fillRect(330,205,110,90)})(tc.getContext('2d'));
var tt=tex(tc),ct=null,im=new Image();im.onload=function(){ct=tex(im);sujo=1};im.src=cv.dataset.caravana;
/* chaves do dia */
var K=[ // t, topo, horizonte, sol, luz, ambiente, noite, altura do sol
[0,[.20,.13,.38],[1,.56,.36],[1,.80,.52],[1.25,.62,.36],[.36,.25,.40],0,.115],
[.10,[.17,.20,.50],[1,.66,.44],[1,.84,.58],[1.3,.78,.5],[.38,.32,.42],0,.24],
[.33,[.03,.27,.62],[.50,.74,.88],[1,.97,.86],[1.12,1.02,.86],[.36,.42,.50],0,1.15],
[.52,[.18,.16,.44],[1,.58,.28],[1,.72,.30],[1.3,.68,.30],[.34,.24,.34],0,.34],
[.66,[.27,.06,.24],[1,.38,.13],[1,.50,.17],[1.35,.46,.16],[.32,.15,.24],0,.10],
[.76,[.10,.05,.22],[.62,.20,.24],[1,.4,.2],[.5,.2,.2],[.20,.12,.26],.25,-.08],
[.86,[.022,.030,.100],[.085,.085,.23],[1,.4,.2],[.20,.26,.48],[.075,.085,.19],1,-.35],
[1,[.020,.026,.090],[.072,.075,.21],[1,.4,.2],[.20,.26,.48],[.070,.080,.18],1,-.4]];
function mix(a,b,t){return a.length?a.map(function(v,i){return v+(b[i]-v)*t}):a+(b-a)*t}
function em(t){for(var i=0;i<K.length-2&&t>K[i+1][0];i++);var A=K[i],B=K[i+1],s=Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0])));s=s*s*(3-2*s);return A.map(function(v,k){return mix(v,B[k],s)})}
function nor(v){var l=Math.hypot(v[0],v[1],v[2]);return v.map(function(x){return x/l})}
var W=0,Hh=0,dpr,f0,asp,sujo=1,alvo=0,p=0,vis=true,palco=document.getElementById('dia'),px=0,pxa=0;
function med(){var w=cv.clientWidth,h=cv.clientHeight;if(!w)return;dpr=Math.min(devicePixelRatio||1,mob?1.5:1.5);if(!mob&&w*dpr>2100)dpr=2100/w;if(w===W&&Math.abs(h-Hh)<2)return;W=w;Hh=h;cv.width=w*dpr;cv.height=h*dpr;sujo=1;asp=w/h;f0=asp<1?2.0:2.15;ler()}
function ler(){var r=palco.getBoundingClientRect();alvo=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));vis=r.bottom>-50&&r.top<innerHeight}
var lento=0,ult=0,t0=performance.now();
function des(now){requestAnimationFrame(des);if(!vis||document.hidden){ult=now;return}
var dt=now-ult;ult=now;if(dt>34&&dt<200){if(++lento>50&&dpr>.8){dpr*=.8;cv.width=W*dpr;cv.height=Hh*dpr;lento=0}}else if(lento>0)lento-=.5;
var d=alvo-p;if(calmo){if(Math.abs(d)<.0005&&!sujo)return;p=alvo}else p+=d*Math.min(1,dt*.007);pxa+=(px-pxa)*.05;sujo=0;quadro(p,calmo?0:(now-t0)/1000)}
function quadro(t,tm){
var e=em(t),ny=e[6],cx=asp<1?1:34+Math.min(12,(asp-1.5)*14),camZ=t*46,cam=[pxa*2.2,16.5,camZ];
var dz=150-camZ,azC=Math.atan2(cx-cam[0],dz),az0=asp<1?.17:.40,s=Math.min(1,t/.6),az=az0+(azC-az0)*s*s,el=e[7];
var sd=nor([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]);
var ld=nor([sd[0]*(1-ny)+ny*-.55+(1-ny)*(el<.5?.55:.35),Math.max(sd[1],.16)*(1-ny)+ny*.5,(sd[2]*.55)*(1-ny)+ny*.25]);
gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
var shf=asp<1?-.30:-.26;
function us(o,bf,n){var u=o.u;gl.useProgram(o.p);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function f3(k,v){if(u[k])gl.uniform3fv(u[k],v)}function f1(k,v){if(u[k])gl.uniform1f(u[k],v)}
f3('cam',cam);f1('cx',cx);f1('tm',tm);f1('f',f0);f1('asp',asp);f1('sh',shf);f3('top',e[1]);f3('hor',e[2]);f3('sunC',e[3]);f3('lc',e[4]);f3('amb',e[5]);f3('sd',sd);f3('ld',ld);f1('nt',ny);return u}
gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);us(ceu,q);gl.drawArrays(gl.TRIANGLES,0,3);
var tx=asp<1?1.5:15,tz=camZ+(asp<1?52:58),fo=ny*(.9+.1*Math.sin(tm*11)*Math.sin(tm*7.1));
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);var u=us(dun,gb);gl.uniform4f(u.fogo,tx-3,9.5,tz-5,fo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
if(ct){u=us(car,bq);var cw=asp<1?31:50,an=(t-.5)*5;gl.bindTexture(gl.TEXTURE_2D,ct);gl.uniform4f(u.b,cx+an,cw*.45*.11,150,0);gl.uniform2f(u.sz,cw,cw*.45);var k=e[5];gl.uniform3f(u.cor,k[0]*.36,k[1]*.26,k[2]*.28);gl.uniform3f(u.bor,e[4][0]*.8,e[4][1]*.7,e[4][2]*.6);gl.drawArrays(gl.TRIANGLES,0,NB*6)}
if(ny>.02){u=us(ten,bq);gl.bindTexture(gl.TEXTURE_2D,tt);var tw=asp<1?19:30;gl.uniform4f(u.b,tx,.7,tz,.0);gl.uniform2f(u.sz,tw,tw*.293);gl.uniform1f(u.op,ny);gl.drawArrays(gl.TRIANGLES,0,NB*6)}
if(!calmo&&ny<.9){us(gra,pb);gl.drawArrays(gl.POINTS,0,NP)}
gl.depthMask(true)}
addEventListener('scroll',ler,{passive:true});addEventListener('resize',med);new ResizeObserver(med).observe(cv);
if(!mob)addEventListener('pointermove',function(e){px=e.clientX/innerWidth*2-1},{passive:true});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();document.documentElement.classList.add('sem-gl')});
med();ler();p=alvo;requestAnimationFrame(des);window.__q=function(t){p=alvo=t;quadro(t,3)};
})();

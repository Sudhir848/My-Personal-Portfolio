#ifdef GL_ES
precision highp float;
#endif
uniform vec2 uResolution;
uniform vec3 uEye, uAim;
uniform float uTime, uReveal, uJourney;
#define PI 3.14159265
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.53+noise(p*2.03+6.1)*.27+noise(p*4.13+12.7)*.13+noise(p*8.3)*.07;}
float boxD(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cyl(vec3 p,float r,float h){vec2 q=abs(vec2(length(p.xz),p.y))-vec2(r,h);return length(max(q,0.))+min(max(q.x,q.y),0.);}
float ring(vec3 p,float r,float t){return length(vec2(length(p.xy)-r,p.z))-t;}
vec2 best(vec2 a,float d,float id){return d<a.x?vec2(d,id):a;}
const vec3 center=vec3(2.3,2.85,0.);
// An authored optical landscape: a lens plinth, a circular instrument, terraces, and light wells.
vec2 world(vec3 p){
 vec2 o=vec2(100.,0.);
 // A suspended optical seed and its fine orbital cradle, visible through the monument.
 vec3 core=p-center;
 o=best(o,length(core)-.22,4.);
 o=best(o,ring(core, .60,.024),3.);
 vec3 cc=core;cc.xy=mat2(.707,-.707,.707,.707)*cc.xy;
 o=best(o,ring(cc.yzx,.74,.019),3.);
 vec3 a=p-vec3(2.3,0.,0.);
 o=best(o,cyl(a-vec3(0,.12,0),3.25,.12),1.);
 o=best(o,cyl(a-vec3(0,.29,0),2.65,.09),2.);
 o=best(o,cyl(a-vec3(0,.43,0),1.95,.09),1.);
 o=best(o,cyl(a-vec3(0,.57,0),1.54,.06),3.);
 // Curved instrument at the other end of the same causeway.
 vec3 q=p-vec3(2.3,0.,8.1);
 o=best(o,cyl(q-vec3(0,.16,0),4.4,.16),1.);
 o=best(o,cyl(q-vec3(0,.39,0),3.85,.12),2.);
 o=best(o,cyl(q-vec3(0,.62,0),3.45,.11),1.);
 o=best(o,cyl(q-vec3(0,.78,0),2.65,.05),3.);
 // Thin brass/cyan tracks on the disc, radial piers and apertures.
 vec3 l=q-vec3(0,2.8,0);
 o=best(o,ring(l,2.26,.10),2.);
 o=best(o,ring(l-vec3(0,0,.15),2.06,.031),3.);
 o=best(o,ring(l-vec3(0,0,-.18),1.81,.065),2.);
 vec3 r=l;r.xy=mat2(.707,-.707,.707,.707)*r.xy;
 o=best(o,ring(r.yzx,1.38,.037),3.);
 // Three offset lenses in the instrument, with a warm central light.
 o=best(o,length(l-vec3(0,.05,0))-.30,4.);
 // Radial fins, each rotated to face the central instrument.
 float ang=atan(q.z,q.x);float seg=2.*PI/12.;float theta=floor(ang/seg+.5)*seg;
 vec2 rr=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*q.xz;
 vec3 f=vec3(rr.x-3.22,q.y,rr.y);
 float ht=1.05+.28*sin(theta*3.+.6);
 o=best(o,boxD(f-vec3(0,1.04+ht*.5,0),vec3(.18,ht*.5,.51)),2.);
 o=best(o,boxD(f-vec3(-.19,1.05+ht*.55,0),vec3(.014,ht*.31,.35)),4.);
 // Long low terraces and slender reflecting fins flank the causeway, not a fake facility.
 vec3 b=p-vec3(2.3,0.,4.1);b.x=abs(b.x);
 o=best(o,boxD(b-vec3(3.0,.20,0),vec3(.65,.20,1.3)),1.);
 float z=mod(b.z+.52,1.04)-.52;
 float height=1.25+.32*sin(floor((b.z+.52)/1.04)*2.1);
 if(abs(b.z)<1.50){
  o=best(o,boxD(vec3(b.x-3.0,b.y-height*.5-.40,z),vec3(.12,height*.5,.35)),2.);
  o=best(o,boxD(vec3(b.x-2.87,b.y-height*.53-.4,z),vec3(.018,height*.36,.27)),4.);
 }
 // Floating light points in the optical apparatus, not data or statistics.
 vec3 k=q-vec3(0,3.0,0);float aa=atan(k.y,k.x);float st=PI/4.;float ta=floor(aa/st+.5)*st;vec2 pr=mat2(cos(ta),-sin(ta),sin(ta),cos(ta))*k.xy;
 o=best(o,length(vec3(pr.x-1.66,pr.y,k.z+.42))-.044,3.);
 return o;
}
vec2 trace(vec3 ro,vec3 rd,float maxD){float t=.025;float id=0.;for(int i=0;i<68;i++){vec2 d=world(ro+rd*t);if(d.x<max(.002,t*.00055)){id=d.y;break;}t+=max(d.x*.91,.008);if(t>maxD){t=maxD;break;}}return vec2(t,id);}
vec3 normalAt(vec3 p){vec2 e=vec2(.003,0.);return normalize(vec3(world(p+e.xyy).x-world(p-e.xyy).x,world(p+e.yxy).x-world(p-e.yxy).x,world(p+e.yyx).x-world(p-e.yyx).x));}
vec3 sunDir(){return normalize(vec3(.57,.20,.79));}
vec3 sky(vec3 d){
 float y=max(d.y,0.);float sun=max(dot(d,sunDir()),0.);
 vec3 c=mix(vec3(.44,.57,.61),vec3(.055,.12,.19),pow(y,.45));
 c+=vec3(.74,.42,.21)*pow(sun,19.)*.42+vec3(1.,.77,.48)*pow(sun,900.)*3.3;
 float clouds=fbm(d.xz/(.22+y)*3.3+vec2(3.7,1.9));c=mix(c,c*1.28+vec3(.065,.06,.055),smoothstep(.54,.77,clouds)*.65);
 // Mountain ridges on the distant horizon; multi-scale angular silhouettes.
 float a=atan(d.z,d.x);float ridge=.018+.085*fbm(vec2(a*5.,4.))+.042*noise(vec2(a*17.,5.))+.018*noise(vec2(a*67.,1.));
 float ridge2=.015+.037*fbm(vec2(a*12.+4.,9.));
 c=mix(c,vec3(.19,.28,.32),1.-smoothstep(ridge-.002,ridge+.003,d.y));
 c=mix(c,vec3(.095,.17,.21),1.-smoothstep(ridge2-.002,ridge2+.003,d.y));
 return c;
}
vec3 shade(vec3 p,vec3 rd,float id){vec3 n=normalAt(p),s=sunDir();float dif=max(dot(n,s),0.);float fres=pow(1.-max(dot(n,-rd),0.),3.);float spec=pow(max(dot(reflect(rd,n),s),0.),26.);vec3 env=sky(reflect(rd,n));
 if(id>3.5)return vec3(1.0,.62,.27)*1.65+vec3(.13,.12,.11)*dif;
 if(id>2.5)return vec3(.03,.54,.90)*(1.0+.48*sin(p.z*1.1-uTime*1.6));
 vec3 base=id>1.5?vec3(.18,.24,.26):vec3(.072,.105,.12);
 float grain=hash(p.xz*130.+p.y*43.)*.022;
 float oc=clamp(world(p+n*.14).x/.14,.15,1.);
 float etch=pow(abs(sin(length((p-vec3(2.3,0.,8.1)).xz)*22.)),32.)*step(.7,n.y);
 vec3 c=(base+grain)*(.55+dif*.76)+env*(id>1.5?.25:.13)+fres*vec3(.10,.29,.36)+spec*vec3(.9,.64,.4)*.5;
 c*=.78+.22*oc; c+=etch*vec3(.028,.04,.05);
 return c;
}
vec3 fog(vec3 c,vec3 rd,float t){return mix(c,sky(vec3(rd.x,.035,rd.z)),1.-exp(-t*.024));}
// Plane intersection for the faceted, beveled optical monument. Each ray has genuine entry and exit refraction.
void planeClip(vec3 ro,vec3 rd,vec3 n,float b,inout float lo,inout float hi,inout vec3 en,inout vec3 ex){float v=dot(rd,n),h=b-dot(ro,n);if(abs(v)<.00001){if(h<0.){lo=1e5;hi=-1e5;}return;}float t=h/v;if(v<0.){if(t>lo){lo=t;en=n;}}else{if(t<hi){hi=t;ex=n;}}}
vec2 crystal(vec3 ro,vec3 rd,out vec3 en,out vec3 ex){ro-=center;float lo=-1e5,hi=1e5;en=vec3(0,0,-1);ex=-en;
 planeClip(ro,rd,vec3(1,0,0),1.13,lo,hi,en,ex);planeClip(ro,rd,vec3(-1,0,0),1.13,lo,hi,en,ex);
 planeClip(ro,rd,vec3(0,1,0),2.26,lo,hi,en,ex);planeClip(ro,rd,vec3(0,-1,0),2.26,lo,hi,en,ex);
 planeClip(ro,rd,vec3(0,0,1),.80,lo,hi,en,ex);planeClip(ro,rd,vec3(0,0,-1),.80,lo,hi,en,ex);
 // Broad diagonal facets and the sliced top make the silhouette asymmetric.
 planeClip(ro,rd,normalize(vec3(1,0,1)),1.15,lo,hi,en,ex);planeClip(ro,rd,normalize(vec3(-1,0,1)),1.20,lo,hi,en,ex);
 planeClip(ro,rd,normalize(vec3(1,0,-1)),1.13,lo,hi,en,ex);planeClip(ro,rd,normalize(vec3(-1,0,-1)),1.19,lo,hi,en,ex);
 planeClip(ro,rd,normalize(vec3(1,1,0)),1.91,lo,hi,en,ex);planeClip(ro,rd,normalize(vec3(-1,1,0)),2.22,lo,hi,en,ex);
 planeClip(ro,rd,normalize(vec3(0,1,-1)),1.91,lo,hi,en,ex);planeClip(ro,rd,normalize(vec3(0,1,1)),2.02,lo,hi,en,ex);
 return vec2(lo,hi);
}
vec3 groundColor(vec3 p,vec3 rd){
 float rip=fbm(p.xz*2.0);float s=noise(p.xz*vec2(2.,12.)+vec2(0.,uTime*.07))-.5;vec3 n=normalize(vec3((rip-.5)*.055,1.,s*.018));
 vec3 refl=reflect(rd,n);vec3 env=sky(refl);float fres=.22+.62*pow(1.-abs(rd.y),3.);
 vec3 c=mix(vec3(.045,.089,.112)+rip*.045,env,fres);
 // Fine etched seams, slightly irregular like wet slate, and a cyan light guide.
 vec2 g=abs(fract(p.xz*.48+.5)-.5);float grout=smoothstep(.475,.498,max(g.x,g.y));c*=1.-grout*.22;
 float x=abs(p.x-2.3);float path=exp(-x*19.)*.95+exp(-abs(x-.45)*38.)*.25;
 float pulse=.64+.36*sin(p.z*1.8-uTime*1.5);c+=vec3(.017,.38,.60)*path*pulse*step(p.z,12.);
 // soft pools of light on the reflective surface
 c+=vec3(.02,.22,.37)*exp(-length((p.xz-vec2(2.3,0.))*vec2(.47,.7))*1.4);
 c+=vec3(.23,.12,.043)*exp(-length(p.xz-vec2(2.3,8.1))*.6);
 return c;
}
vec3 solidRay(vec3 ro,vec3 rd,float maxD){float floorT=rd.y<-.0001?max(0.,(-ro.y)/rd.y):maxD;float lim=min(maxD,floorT);vec2 h=trace(ro,rd,lim);if(h.y>0. && h.x<lim)return fog(shade(ro+rd*h.x,rd,h.y),rd,h.x);if(floorT<maxD)return fog(groundColor(ro+rd*floorT,rd),rd,floorT);return sky(rd);}
vec3 glassColor(vec3 ro,vec3 rd,vec2 hit,vec3 en,vec3 ex){
 bool inside=hit.x<0.;float t=inside?hit.y:hit.x;vec3 p=ro+rd*t;vec3 n=inside?-ex:en;
 vec3 trans=refract(rd,n,inside?1.18:1./1.18);if(length(trans)<.01)trans=reflect(rd,n);
 vec3 q=p;
 if(!inside){vec3 n1,n2;vec2 h=crystal(p+trans*.008,trans,n1,n2);q=p+trans*max(h.y,.02);vec3 outD=refract(trans,-n2,1.18);if(length(outD)>.1)trans=outD;}
 vec3 tr=solidRay(q+trans*.025,trans,50.);
 if(!inside){vec2 internal=trace(p+trans*.028,trans,max(.01,length(q-p)-.04));if(internal.y>0.)tr=shade(p+trans*(internal.x+.028),trans,internal.y);}
 vec3 rf=sky(reflect(rd,n));float facing=max(dot(-rd,n),0.);float f=.075+.75*pow(1.-facing,3.);
 vec3 local=p-center;float band=pow(abs(sin(local.y*8.4+local.x*3.)),18.);float top=exp(-abs(local.y-2.12)*11.);float base=exp(-abs(local.y+2.15)*12.);
 vec3 c=mix(tr*vec3(.69,.94,1.03),rf,f);
 float edge=exp(-abs(abs(local.x)-1.08)*38.)+exp(-abs(abs(local.z)-.77)*38.);
 c+=vec3(.055,.35,.48)*(band*.08+top*.55+base*.55+edge*.28);
 c+=vec3(.09,.42,.57)*exp(-abs(local.y)*9.)*.16;
 c+=vec3(.44,.30,.14)*pow(max(dot(reflect(rd,n),sunDir()),0.),60.)*1.5;
 // Reveal mode reduces reflection to make the structure through the lens easier to see.
 c=mix(c,tr*vec3(.88,1.0,1.05)+vec3(.025,.075,.10),uReveal*.72);
 return fog(c,rd,t);
}
vec3 render(vec3 ro,vec3 rd){float floorT=rd.y<-.0001?max(0.,-ro.y/rd.y):60.;float limit=min(60.,floorT);vec2 h=trace(ro,rd,limit);float dist=h.y>0.?h.x:limit;
 vec3 en,ex;vec2 cl=crystal(ro,rd,en,ex);float ct=cl.x>0.?cl.x:cl.y;
 if(cl.y>=cl.x && ct>0. && ct<dist)return glassColor(ro,rd,cl,en,ex);
 if(h.y>0. && h.x<limit)return fog(shade(ro+rd*h.x,rd,h.y),rd,h.x);
 if(floorT<60.){
  vec3 p=ro+rd*floorT;vec3 c=groundColor(p,rd);vec3 rr=reflect(rd,vec3(0,1,0));vec3 a,b;vec2 gh=crystal(p+vec3(0,.015,0),rr,a,b);vec2 sh=trace(p+vec3(0,.025,0),rr,22.);
  float fr=.28+.37*pow(1.-abs(rd.y),2.);
  if(gh.y>gh.x && gh.x>0. && gh.x<22. && (sh.y==0. || gh.x<sh.x))c=mix(c,glassColor(p+vec3(0,.015,0),rr,gh,a,b),fr*.64);
  else if(sh.y>0.)c=mix(c,shade(p+vec3(0,.025,0)+rr*sh.x,rr,sh.y),fr*.75);
  return fog(c,rd,floorT);
 }
 return sky(rd);
}
void main(){vec2 uv=(gl_FragCoord.xy-.5*uResolution)/uResolution.y;
 vec3 forward=normalize(uAim-uEye),right=normalize(cross(forward,vec3(0.,1.,0.))),up=cross(right,forward);
 vec3 rd=normalize(forward*1.26+right*uv.x+up*uv.y);vec3 c=render(uEye,rd);
 // Atmospheric floating specks are visual texture; no simulated metrics.
 vec2 s=gl_FragCoord.xy/uResolution;float star=hash(floor(s*vec2(154.,100.)));vec2 cell=fract(s*vec2(154.,100.));float spot=exp(-dot(cell-.5,cell-.5)*150.);c+=vec3(.36,.65,.76)*spot*step(.993,star)*.13;
 c*=1.-.25*dot(s-.5,s-.5);c+=hash(gl_FragCoord.xy+uTime)*.010;
 c=pow(max(c,vec3(0.)),vec3(.79));c=c/(1.+c*.30);gl_FragColor=vec4(clamp(c,0.,1.),1.);
}

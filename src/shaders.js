export const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(
    i.z+vec4(0.0,i1.z,i2.z,1.0))+
    i.y+vec4(0.0,i1.y,i2.y,1.0))+
    i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){
  float f=0.0;
  float a=0.5;
  for(int i=0;i<6;i++){
    f+=a*snoise(p);
    p*=2.02;
    a*=0.5;
  }
  return f;
}
`

export const PLANET_VERT = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
varying vec2 vUv;
void main(){
  vUv=uv;
  vPos=position;
  vNormal=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const PLANET_FRAG = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;
uniform float uTime;
uniform float uType;
uniform float uLight;
varying vec3 vPos;
varying vec3 vNormal;
varying vec2 vUv;
${NOISE}
void main(){
  vec3 nrm=normalize(vNormal);
  vec3 p=normalize(vPos);
  float n=fbm(p*3.2);
  float n2=fbm(p*7.4+2.1);
  vec3 col=uColorA;
  if(uType<0.5){
    float land=smoothstep(-0.05,0.12,n);
    float ice=smoothstep(0.62,0.82,abs(p.y));
    col=mix(uColorA,uColorB,land);
    col=mix(col,uColorC,smoothstep(0.18,0.55,n2)*land*0.55);
    col=mix(col,vec3(0.92,0.95,0.98),ice);
    float city=smoothstep(0.45,0.72,n2)*land;
    float night=pow(1.0-uLight,2.0);
    col+=vec3(1.0,0.82,0.45)*city*night*0.85;
  }else if(uType<1.5){
    float bands=sin(p.y*18.0+n*4.0+uTime*0.15);
    col=mix(uColorA,uColorB,smoothstep(-0.4,0.6,bands));
    col=mix(col,uColorC,smoothstep(0.35,0.8,n2));
    float spot=smoothstep(0.55,0.75,1.0-length(p-vec3(0.45,-0.15,0.7)));
    col=mix(col,vec3(0.72,0.22,0.12),spot*0.85);
  }else if(uType<2.5){
    float bands=sin(p.y*10.0+n*2.4);
    col=mix(uColorA,uColorB,0.5+0.5*bands);
    col=mix(col,uColorC,n2*0.35);
  }else{
    float crater=smoothstep(0.28,0.55,n);
    col=mix(uColorA,uColorB,crater);
    col=mix(col,uColorC,smoothstep(0.4,0.8,n2)*0.4);
    col*=0.85+0.2*n;
  }
  float fres=pow(1.0-max(dot(nrm,vec3(0.0,0.0,1.0)),0.0),2.4);
  col+=uColorC*fres*0.18;
  float ndl=max(0.12,uLight);
  col*=0.22+0.9*ndl;
  gl_FragColor=vec4(col,1.0);
}
`

export const SUN_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;
void main(){
  vUv=uv;
  vNormal=normalize(normalMatrix*normal);
  vPos=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const SUN_FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;
${NOISE}
void main(){
  vec3 p=normalize(vPos);
  float n=fbm(p*3.0+vec3(uTime*0.12,uTime*0.07,-uTime*0.05));
  float n2=fbm(p*6.5+n*1.4+uTime*0.2);
  vec3 dark=vec3(0.42,0.08,0.01);
  vec3 mid=vec3(0.86,0.36,0.04);
  vec3 hot=vec3(0.95,0.68,0.28);
  vec3 core=vec3(0.98,0.86,0.55);
  vec3 col=mix(dark,mid,smoothstep(-0.3,0.25,n));
  col=mix(col,hot,smoothstep(0.1,0.55,n2));
  col=mix(col,core,smoothstep(0.45,0.85,n2));
  float fres=pow(1.0-abs(dot(normalize(vNormal),vec3(0.0,0.0,1.0))),2.0);
  col+=vec3(1.0,0.6,0.2)*fres*0.55;
  gl_FragColor=vec4(col,1.0);
}
`

export const ATMO_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorld;
void main(){
  vNormal=normalize(normalMatrix*normal);
  vec4 w=modelMatrix*vec4(position,1.0);
  vWorld=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}
`

export const ATMO_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCam;
varying vec3 vNormal;
varying vec3 vWorld;
void main(){
  vec3 view=normalize(uCam-vWorld);
  float f=pow(1.0-max(dot(normalize(vNormal),view),0.0),3.4);
  float rim=smoothstep(0.02,0.22,f);
  gl_FragColor=vec4(uColor,f*0.72*rim);
}
`

export const DISK_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vPos;
void main(){
  vUv=uv;
  vPos=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const DISK_FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying vec3 vPos;
${NOISE}
void main(){
  vec2 p=vPos.xy;
  float r=length(p);
  float a=atan(p.y,p.x);
  float bands=sin(r*18.0-uTime*1.6+fbm(vec3(p*2.2,uTime*0.15))*6.0);
  float ring=smoothstep(2.1,2.6,r)*smoothstep(9.4,7.2,r);
  float gap=smoothstep(0.08,0.0,abs(r-5.1));
  ring*=1.0-gap*0.85;
  vec3 cold=vec3(0.55,0.75,1.0);
  vec3 hot=vec3(1.0,0.62,0.22);
  vec3 col=mix(hot,cold,smoothstep(3.0,8.0,r));
  col+=vec3(1.0,0.9,0.6)*max(bands,0.0)*0.25;
  float doppler=0.55+0.45*sin(a-uTime*0.8);
  col*=doppler;
  float alpha=ring*(0.7+0.35*abs(bands));
  gl_FragColor=vec4(col*1.25,alpha);
}
`

export const RING_FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying vec3 vPos;
${NOISE}
void main(){
  float r=vUv.x;
  float n=fbm(vec3(r*14.0,vPos.x*0.35,uTime*0.02));
  float band=smoothstep(0.54,0.6,r)*smoothstep(1.0,0.94,r);
  float cassini=smoothstep(0.025,0.0,abs(r-0.74));
  float gap2=smoothstep(0.018,0.0,abs(r-0.86));
  band*=1.0-cassini;
  band*=1.0-gap2*0.7;
  vec3 col=mix(vec3(0.55,0.44,0.26),vec3(0.96,0.9,0.72),0.45+0.55*n);
  float a=band*(0.55+0.4*n);
  gl_FragColor=vec4(col,a);
}
`

export const GRAIN_FRAG = /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec4 c=texture2D(tDiffuse,vUv);
  float g=hash(vUv*vec2(1920.0,1080.0)+uTime)*0.075;
  float vig=smoothstep(1.15,0.25,length(vUv-0.5));
  c.rgb=c.rgb*(0.82+0.18*vig)+g;
  gl_FragColor=c;
}
`

export const GRAIN_VERT = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const CLOUD_VERT = /* glsl */ `
varying vec3 vPos;
void main(){
  vPos=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const CLOUD_FRAG = /* glsl */ `
uniform float uTime;
varying vec3 vPos;
${NOISE}
void main(){
  vec3 p=normalize(vPos);
  float n=fbm(p*3.6+vec3(uTime*0.03,0.0,-uTime*0.02));
  float mask=smoothstep(0.12,0.42,n);
  float poles=smoothstep(0.78,0.55,abs(p.y));
  float alpha=mask*poles*0.55;
  if(alpha<0.04) discard;
  gl_FragColor=vec4(vec3(0.93,0.95,0.98),alpha);
}
`

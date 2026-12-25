// Imagen: cielo pintado, niebla del mar seco, oclusión, luz que se riega y acabado de película vieja.
import * as T from 'three';
export const SUN = new T.Vector3(-0.18, 0.27, -0.95).normalize();
export const NOISE = /* glsl */`float H1(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float N2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H1(i),H1(i+vec2(1,0)),f.x),mix(H1(i+vec2(0,1)),H1(i+vec2(1,1)),f.x),f.y);}
float FB(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*N2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
export const HAZE = /* glsl */`uniform vec3 uSun;uniform float uStorm;
vec3 hazeC(vec3 d){float s=max(dot(d,uSun),0.);vec3 c=mix(vec3(.135,.125,.185),vec3(.50,.235,.15),smoothstep(-.1,.95,s));c+=vec3(1.05,.46,.15)*pow(s,7.)*.62+vec3(1.3,.72,.34)*pow(s,42.)*.35;return mix(c,vec3(.50,.25,.13)+vec3(.5,.22,.07)*pow(s,4.),uStorm*.75);}`;
export const GU = { uSun: { value: SUN }, uTime: { value: 0 }, uStorm: { value: 0 } };
const SKY = /* glsl */`precision highp float;in vec3 vD;out vec4 o;uniform float uTime,uEnv;${NOISE}${HAZE}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 zen=vec3(.022,.052,.085),mid=vec3(.115,.085,.155),lo=vec3(.46,.20,.17);
 vec3 c=mix(mid,zen,smoothstep(.22,.85,h));c=mix(lo,c,smoothstep(.0,.36,h));float s=max(dot(d,uSun),0.);c+=vec3(.95,.36,.12)*pow(s,5.)*.5;
 // pinceladas de nube, cada capa con su luz
 vec2 p=d.xz/(max(h,.0)+.16);float w=FB(p*.9+uTime*.004);vec2 q=vec2(dot(p,vec2(.96,.27))*.42,dot(p,vec2(-.27,.96))*1.7)+w*1.4;float a=FB(q*1.15+vec2(uTime*.006,0.)),b=FB(q*2.6+a*2.2+7.);float cl=smoothstep(.42,.78,a*.72+b*.36)*smoothstep(.015,.2,h);
 float lit=smoothstep(.28,.8,FB(q*1.15+vec2(.09,-.16)+vec2(uTime*.006,0.))-a+.56);vec3 cc=mix(vec3(.085,.055,.10),mix(vec3(.62,.26,.19),vec3(1.5,.72,.32),pow(s,3.)),lit*(.35+.65*s));cc+=vec3(.05,.07,.09)*b*(1.-s);c=mix(c,cc,cl*.86);
 // sol negro y su corona
 vec3 r=normalize(cross(uSun,vec3(0,1,0))),u=cross(r,uSun);vec2 e=vec2(dot(d,r),dot(d,u));float R=length(e),an=atan(e.y,e.x);if(dot(d,uSun)>0.&&uEnv<.5){float ray=.55+.45*N2(vec2(an*5.,uTime*.12))+.4*N2(vec2(an*17.,uTime*.2+4.));float cor=exp(-max(R-.062,0.)*(26.-9.*ray))*ray;c+=vec3(4.6,2.0,.75)*cor*step(.06,R)*(1.-cl*.55);c+=vec3(9.,5.2,2.6)*smoothstep(.0055,.0,abs(R-.0625))*(.55+.45*ray);c=mix(c,vec3(.012,.008,.014)+c*.03,smoothstep(.0625,.0605,R));
  // anillo roto de escombros
  vec2 g=mat2(.94,.34,-.34,.94)*e;float rr=length(g*vec2(1.,3.6)),bd=smoothstep(.30,.31,rr)*smoothstep(.375,.36,rr)+.6*smoothstep(.392,.396,rr)*smoothstep(.43,.41,rr);float br=step(.32,N2(vec2(atan(g.y*3.6,g.x)*9.,rr*30.)));float front=step(g.y,0.)+step(.066,R);c+=vec3(1.1,.62,.36)*bd*br*min(front,1.)*.36*(1.-cl)*(.4+.6*N2(vec2(rr*160.,1.)));}
 vec2 st=floor(d.xz/(abs(h)+.35)*150.);float sr=H1(st);c+=step(.9968,sr)*smoothstep(.35,.8,h)*(1.-cl)*vec3(.7,.85,1.)*(.4+.6*sin(uTime*2.+sr*900.))*.7;
 c=mix(c,hazeC(d),exp(-max(h,0.)*(11.-7.*uStorm)));if(h<0.)c=mix(hazeC(d),vec3(.20,.115,.075),smoothstep(0.,-.25,h));o=vec4(c*mix(1.,1.25,uEnv),1.);}`;
export function sky() {
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.BackSide, depthWrite: false, uniforms: { ...GU, uEnv: { value: 0 } }, vertexShader: 'out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: SKY });
  const s = new T.Mesh(new T.SphereGeometry(10, 48, 24), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
export function envFrom(r) { const s = sky(), sc = new T.Scene(); s.material.uniforms.uEnv.value = 1; s.material.vertexShader = 'out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'; sc.add(s); const g = new T.PMREMGenerator(r), t = g.fromScene(sc, 0, 0.1, 100).texture; g.dispose(); return t; }
const HD = /* glsl */`precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D tC,tZ,tA,tF,tB0,tB1,tB2,tB3;uniform vec2 uR,uD;uniform mat4 uIP,uIV;uniform vec3 uEye,uFlash;uniform vec2 uSP;uniform float uTime,uNear,uFar,uGl,uBar,uFade,uHurt,uRed,uExp,uDof,uFoc,uSunV,uCold;${NOISE}
float Z(vec2 u){float d=textureLod(tZ,u,0.).r;return uNear*uFar/(uFar-d*(uFar-uNear));}
vec3 VP(vec2 u){float z=Z(u);vec4 p=uIP*vec4(u*2.-1.,.5,1.);p.xyz/=p.w;return p.xyz*(z/-p.z);}`;
const P = {
  ao: `void main(){vec3 p=VP(v);if(-p.z>220.){o=vec4(1.);return;}vec2 e=1./uR;vec3 a=VP(v+vec2(e.x,0.)),b=VP(v-vec2(e.x,0.)),c=VP(v+vec2(0.,e.y)),d=VP(v-vec2(0.,e.y));vec3 dx=abs(a.z-p.z)<abs(b.z-p.z)?a-p:p-b,dy=abs(c.z-p.z)<abs(d.z-p.z)?c-p:p-d;vec3 n=normalize(cross(dx,dy));
  float R=clamp(.75*uR.y*.9/-p.z,3.,uR.y*.12),s=0.,j=H1(gl_FragCoord.xy+fract(uTime)*37.)*6.283;for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,t=j+float(i)*2.4;vec3 q=VP(v+vec2(cos(t),sin(t))*R*f/uR)-p;float l=length(q);s+=max(0.,dot(n,q)/(l+.001)-.09)*smoothstep(1.3,.2,l);}
  o=vec4(clamp(1.-s*.24,0.,1.));}`,
  blr: `void main(){float z=Z(v),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 u=v+(vec2(x,y)+.5)/uR;float k=exp(-abs(Z(u)-z)*4./(1.+z*.08));s+=texture(tA,u).r*k;w+=k;}o=vec4(s/max(w,.001));}`,
  comp: `${HAZE}void main(){vec3 c=texture(tC,v).rgb;float d=textureLod(tZ,v,0.).r;vec3 p=VP(v),w=(uIV*vec4(p,1.)).xyz,r=w-uEye;float D=length(r);r/=D;bool sk=d>=.99999;if(!sk){float ao=texture(tA,v).r;c*=mix(vec3(ao*ao*.7+.3*ao,ao*ao*.8+.2*ao,ao),vec3(1.),min(1.,dot(c,vec3(.12))));}
  if(sk)D=2600.;float b=.055,a=(.0030+.018*uStorm)*exp(-max(uEye.y,-5.)*b),ry=r.y*b;float od=abs(ry)<1e-4?a*D:a*(1.-exp(-D*ry))/ry;od+=D*(.00055+.003*uStorm);od*=mix(smoothstep(4.,70.,D)*.9+.1,1.,uStorm*.6);float nz=.72+.56*FB(w.xz*.022+vec2(uTime*.35,uTime*.12));if(!sk)od*=nz;float f=1.-exp(-max(od,0.));if(sk)f*=.55*exp(-max(r.y,0.)*9.);c=mix(c,hazeC(r),f);o=vec4(min(c,vec3(60.)),1.);}`,
  fxm: `void main(){vec4 f=texture(tF,v);o=vec4(texture(tC,v).rgb*(1.-f.a)+f.rgb,1.);}`,
  dn: `void main(){vec2 e=1./uR;vec3 s=texture(tC,v).rgb*4.;s+=texture(tC,v+e).rgb+texture(tC,v-e).rgb+texture(tC,v+vec2(e.x,-e.y)).rgb+texture(tC,v+vec2(-e.x,e.y)).rgb;s/=8.;if(uD.x>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.75,2.4,l);}o=vec4(min(s,vec3(30.)),1.);}`,
  up: `void main(){vec2 e=.75/uR;vec3 s=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)s+=texture(tA,v+vec2(x,y)*e).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(texture(tC,v).rgb+s/16.*uD.y,1.);}`,
  ray: `void main(){vec2 d=(uSP-v)/30.;float j=H1(gl_FragCoord.xy+fract(uTime)*91.);vec2 u=v+d*j;vec3 s=vec3(0.);float w=1.;for(int i=0;i<30;i++){s+=textureLod(tC,u,0.).rgb*step(.99999,textureLod(tZ,u,0.).r)*w;w*=.955;u+=d;}o=vec4(min(s/30.,vec3(3.))*uSunV,1.);}`,
  fin: `vec3 tone(vec3 x){x*=uExp;const mat3 A=mat3(.842479,.042328,.042376,.078434,.878469,.078434,.079223,.079166,.879143),B=mat3(1.196879,-.052897,-.052972,-.098021,1.151903,-.098043,-.099030,-.098961,1.151074);x=A*x;x=clamp((log2(max(x,1e-6))+12.47393)/16.5,0.,1.);vec3 y=x*x,z=y*y;x=15.5*z*y-40.14*z*x+31.96*z-6.868*y*x+.4298*y+.1191*x-.00232;x=pow(max(x,0.),vec3(1.42,1.36,1.34));float l=dot(x,vec3(.21,.72,.07));x=l+1.38*(x-l);x=B*x;return clamp(x,0.,1.);}
  vec3 im(vec2 u){vec3 c=texture(tC,u).rgb;if(uDof>.01){float z=Z(u),k=clamp(abs(z-uFoc)/max(z,.5)*1.4-.12,0.,1.)*uDof;if(k>.02){vec3 s=c;float a0=H1(gl_FragCoord.xy)*6.28;for(int i=0;i<22;i++){float t=a0+float(i)*2.4,rr=sqrt((float(i)+.5)/22.)*k*uR.y*.013;vec3 q=texture(tC,u+vec2(cos(t),sin(t))*rr/uR).rgb;s+=min(q,vec3(6.));}c=s/23.;}}return c;}
  void main(){vec2 u=v;float t=floor(uTime*24.);u+=(vec2(H1(vec2(t,1.)),H1(vec2(t,7.)))-.5)*.0007;float g=uGl;if(g>.01){float y=floor(u.y*uR.y/6.),bl=floor(u.y*9.+H1(vec2(t,3.))*9.);u.x+=(H1(vec2(y,t))-.5)*.016*g+(step(.72,H1(vec2(bl,t)))*(H1(vec2(bl,t+5.))-.5))*.16*g;u.y=fract(u.y+step(.93,H1(vec2(t,11.)))*.05*g);}
  vec2 q=u-.5;float r2=dot(q,q);vec2 ca=q*r2*(.0085+.03*g)+vec2(.004*g,0.);vec3 c;c.g=im(u).g;c.r=im(u+ca).r;c.b=im(u-ca).b;vec3 bl=texture(tB0,u).rgb;c+=bl*vec3(.12,.085,.07);c+=texture(tB1,u).rgb*vec3(.42,.28,.19);c+=uFlash;
  c*=1.-smoothstep(.12,.78,r2)*.72;c=mix(c,c*vec3(.7,.95,1.25),uCold);c=tone(c);float l=dot(c,vec3(.3,.6,.1));c=mix(c,c*vec3(.86,1.03,1.12)+vec3(.006,.013,.022),smoothstep(.42,.0,l));c=mix(c,c*vec3(1.05,1.,.9),smoothstep(.4,.95,l));c=c*.965+.018;
  c=mix(c,vec3(l)*vec3(1.1,.5,.4),uHurt*smoothstep(.05,.5,r2)*.85);c=mix(c,vec3(l)*vec3(1.3,.35,.25),uRed);if(g>.01){float s=.5+.5*sin(v.y*uR.y*1.6);c*=1.-.16*g*s;c=mix(c,vec3(l),.3*g);}
  float gr=H1(floor(v*uR/1.35)+t*13.7)-.5,g2=H1(floor(v*uR/2.7)+t*5.1)-.5;c+=(gr*.034+g2*.016)*(1.1-l)*.9;float sx=H1(vec2(floor(t/3.),21.));c+=step(.93,H1(vec2(floor(t/2.),4.)))*smoothstep(.0009,.0,abs(v.x-sx))*.05;float b=uBar*.5*max(0.,1.-uR.x/uR.y/2.2);if(uR.x<uR.y)b=uBar*.1;c*=step(b,v.y)*step(v.y,1.-b);o=vec4(c*uFade,1.);}`,
};
export class Post {
  constructor(r) {
    this.r = r; const H = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }), val = (x) => ({ value: x }); this.main = H({ depthBuffer: true, samples: 4 }); this.main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.a = H(); this.b = H(); this.fx = H(); this.ao = [H(), H()]; this.dn = [0, 1, 2, 3, 4, 5].map(() => H()); this.up = [0, 1, 2, 3, 4].map(() => H()); this.ry = H(); this.uf = {};
    for (const k of ['tC', 'tA', 'tF', 'tB0', 'tB1']) this.uf[k] = val(null); Object.assign(this.uf, GU, { tZ: val(this.main.depthTexture), uR: val(new T.Vector2()), uD: val(new T.Vector2()), uIP: val(new T.Matrix4()), uIV: val(new T.Matrix4()), uEye: val(new T.Vector3()), uSP: val(new T.Vector2()), uFlash: val(new T.Color(0, 0, 0)), uNear: val(0.1), uFar: val(3000), uGl: val(0), uBar: val(0), uFade: val(1), uHurt: val(0), uRed: val(0), uExp: val(1.0), uDof: val(0), uFoc: val(6), uSunV: val(1), uCold: val(0) });
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.m = {}; for (const k in P) this.m[k] = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.uf, vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HD + P[k], depthTest: false, depthWrite: false }); this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.m.fin); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  size(w, h, msaa = 4) { this.w = w; this.h = h; this.main.samples = msaa; this.main.setSize(w, h); this.a.setSize(w, h); this.b.setSize(w, h); const s = (t, k) => t.setSize(Math.max(2, Math.ceil(w / k)), Math.max(2, Math.ceil(h / k))); s(this.fx, 2); s(this.ao[0], 2); s(this.ao[1], 2); s(this.ry, 4); this.dn.forEach((t, i) => s(t, 2 << i)); this.up.forEach((t, i) => s(t, 2 << i)); }
  pass(k, to, c, a) { const u = this.uf; this.q.material = this.m[k]; if (c !== undefined) u.tC.value = c.texture; if (a) u.tA.value = a.texture; const t = to || { width: this.w, height: this.h }; u.uR.value.set(t.width, t.height); this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, fxs, cam, to = null) {
    const r = this.r, u = this.uf; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uIP.value.copy(cam.projectionMatrixInverse); r.setRenderTarget(this.main); r.render(scene, cam); u.uIV.value.copy(cam.matrixWorld); u.uEye.value.setFromMatrixPosition(cam.matrixWorld);
    const p = SUN.clone().multiplyScalar(900).add(u.uEye.value).project(cam), f = new T.Vector3(); cam.getWorldDirection(f); u.uSP.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); u.uSunV.value = T.MathUtils.smoothstep(f.dot(SUN), 0.1, 0.65) * (1 - GU.uStorm.value * 0.6);
    this.pass('ao', this.ao[0]); this.pass('blr', this.ao[1], undefined, this.ao[0]); this.pass('comp', this.a, this.main, this.ao[1]);
    r.setRenderTarget(this.fx); r.setClearColor(0, 0); r.clear(); fxs.res.value.set(this.fx.width, this.fx.height); fxs.z.value = this.main.depthTexture; r.render(fxs.scene, cam); u.tF.value = this.fx.texture; this.pass('fxm', this.b, this.a);
    if (u.uSunV.value > 0.01) this.pass('ray', this.ry, this.b); else { r.setRenderTarget(this.ry); r.clear(); }
    let s = this.b; this.dn.forEach((t, i) => { u.uD.value.set(i === 0 ? 1 : 0, 0); const src = s; this.pass('dn', t, src); s = t; }); s = this.dn[5]; for (let i = 4; i >= 0; i--) { u.uD.value.set(0, 0.95); this.pass('up', this.up[i], this.dn[i], s); s = this.up[i]; }
    u.tB0.value = this.up[0].texture; u.tB1.value = this.ry.texture; this.pass('fin', to, this.b);
  }
}

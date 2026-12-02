/* Second Brain Galaxy for Obsidian, v1.0.0. Single file, no dependencies. */
'use strict';
/* Second Brain Galaxy — rendering engine.
   WebGL2, no dependencies. HDR scene, ray-traced Schwarzschild black hole with
   gravitational lensing, bloom, ACES tone mapping. Used by the web page and the
   Obsidian plugin. */
var SecondBrain = (function () {
'use strict';

/* ------------------------------------------------------------------ styles */
const CSS = `
.sb-host{padding:0!important;position:relative;overflow:hidden}
.sb-root{position:absolute;inset:0;overflow:hidden;background:#020203;color:#ecebe6;font-family:var(--sb-font,Inter,system-ui,-apple-system,"Segoe UI",sans-serif);font-size:14px;line-height:1.45;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;outline:none}
.sb-root *{box-sizing:border-box;min-width:0}
.sb-root canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.sb-gl{touch-action:none;cursor:grab}
.sb-gl.sb-drag{cursor:grabbing}.sb-gl.sb-point{cursor:pointer}
.sb-labels{pointer-events:none}
.sb-hud{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 16px) 18px 0;pointer-events:none}
.sb-title{display:block;font-weight:600;font-size:14px;color:#f3f1ea}
.sb-meta{font-size:12px;color:#8a8780}
.sb-sub:not(:empty)::after{content:" \\00B7\\00A0"}
.sb-root .sb-btn{pointer-events:auto;appearance:none;-webkit-appearance:none;font-family:inherit;font-size:13px;font-weight:500;color:#ecebe6;background:rgba(18,18,22,.66);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:0 16px;height:40px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;box-shadow:none;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);white-space:nowrap;position:relative;margin:0;line-height:1}
.sb-root .sb-btn:hover{border-color:rgba(255,255,255,.26);background:rgba(28,28,34,.78)}
.sb-root .sb-btn:focus-visible,.sb-root .sb-btn:focus-within{outline:2px solid #ffc982;outline-offset:2px}
.sb-root .sb-btn input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.sb-bar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 16px);pointer-events:none}
.sb-hint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 68px);font-size:12px;color:#9a968d;pointer-events:none;text-align:center;width:max-content;max-width:calc(100% - 32px);transition:opacity .8s}
.sb-tip{position:absolute;left:0;top:0;pointer-events:none;padding:5px 9px;border-radius:8px;background:rgba(14,14,18,.86);border:1px solid rgba(255,255,255,.1);font-size:12px;color:#f3f1ea;white-space:nowrap;max-width:280px;overflow:hidden;text-overflow:ellipsis}
.sb-tip[hidden]{display:none}
.sb-panel{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 66px);bottom:calc(env(safe-area-inset-bottom,0px) + 72px);width:340px;background:rgba(14,14,18,.76);border:1px solid rgba(255,255,255,.09);border-radius:18px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;flex-direction:column;overflow:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s}
.sb-panel.sb-off{transform:translateX(24px);opacity:0;pointer-events:none}
.sb-ph{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;padding:16px 16px 6px}
.sb-root .sb-pt{margin:0;font-size:17px;font-weight:600;line-height:1.25;color:#f6f4ee;overflow-wrap:anywhere}
.sb-root .sb-pm{margin:4px 0 0;color:#8a8780;font-size:12px}
.sb-root .sb-close{width:40px;padding:0;flex:none;font-size:18px}
.sb-body{padding:4px 16px 0;color:#cfccc4;font-size:13px;line-height:1.5;max-height:9.6em;overflow:hidden;user-select:text;-webkit-user-select:text}
.sb-body:empty{display:none}
.sb-acts{padding:12px 16px 0}
.sb-acts.sb-none{display:none}
.sb-root .sb-open{background:#f1e3cd;color:#1a140c;border-color:transparent;width:100%}
.sb-root .sb-open:hover{background:#fff1dc;color:#1a140c}
.sb-root .sb-q{display:block;margin:10px 16px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#ecebe6;font-family:inherit;font-size:16px;padding:0 12px;width:calc(100% - 32px);box-shadow:none}
.sb-root .sb-q:focus{outline:2px solid #ffc982;outline-offset:0}
.sb-root .sb-list{list-style:none;margin:0;padding:0 8px 12px;overflow-y:auto;flex:1}
.sb-root .sb-list li{padding:9px 10px;border-radius:10px;cursor:pointer;display:flex;justify-content:space-between;gap:10px;margin:0}
.sb-root .sb-list li::before,.sb-root .sb-list li::marker{content:none}
.sb-root .sb-list li:hover{background:rgba(255,255,255,.06)}
.sb-root .sb-list li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sb-root .sb-list small{color:#8a8780;white-space:nowrap;font-size:12px}
.sb-root .sb-list .sb-sec{color:#8a8780;font-size:12px;padding-top:12px;cursor:default}
.sb-root .sb-list .sb-sec:hover{background:none}
.sb-root .sb-list .sb-back{color:#e9c99c;cursor:pointer}
.sb-fallback{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#cfccc4}
.sb-fallback[hidden]{display:none}
.sb-narrow .sb-panel{left:10px;right:10px;width:auto;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);height:56%}
.sb-narrow .sb-btn{padding:0 13px}
.sb-narrow .sb-panel.sb-off{transform:translateY(24px)}
@media (prefers-reduced-motion:reduce){.sb-panel,.sb-hint{transition:none}}
`;
function injectStyle() {
  if (document.getElementById('sb-style')) return;
  const s = document.createElement('style'); s.id = 'sb-style'; s.textContent = CSS;
  document.head.appendChild(s);
}
function removeStyle() { const s = document.getElementById('sb-style'); if (s) s.remove(); }

const TEMPLATE = `
<canvas class="sb-gl" aria-label="3D galaxy of notes. Drag to orbit, pinch or scroll to zoom, tap a star or cluster."></canvas>
<canvas class="sb-labels" aria-hidden="true"></canvas>
<div class="sb-hud"><div><b class="sb-title"></b><span class="sb-meta"><span class="sb-sub"></span><span class="sb-fps">60</span> fps</span></div><button class="sb-btn sb-pages" type="button">Pages</button></div>
<div class="sb-tip" hidden></div>
<div class="sb-hint"></div>
<div class="sb-bar"><button class="sb-btn sb-home" type="button">Home</button><button class="sb-btn sb-dive" type="button">Dive in</button></div>
<aside class="sb-panel sb-off" aria-live="polite">
 <div class="sb-ph"><div><h2 class="sb-pt"></h2><p class="sb-pm"></p></div><button class="sb-btn sb-close" type="button" aria-label="Close panel">×</button></div>
 <div class="sb-body"></div>
 <div class="sb-acts sb-none"><button class="sb-btn sb-open" type="button">Open note</button></div>
 <input class="sb-q" type="search" placeholder="Search notes" autocomplete="off" spellcheck="false">
 <ul class="sb-list"></ul>
</aside>
<div class="sb-fallback" hidden>This device can’t run WebGL2, which the galaxy needs. Try a recent version of Chrome, Safari, Edge or Firefox.</div>`;

/* ------------------------------------------------------------------ utils */
function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gaussOf(r) { return () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }; }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function lookAt(e, f, r, u) {
  return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]);
}
function persp(fovy, asp, n, fa, sx, sy) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (n - fa);
  return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -(sx || 0), -(sy || 0), (fa + n) * nf, -1, 0, 0, 2 * fa * n * nf, 0]);
}
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const FOV = 45 * Math.PI / 180;
const RS = 10;            // Schwarzschild radius in world units
const DISK_IN = 2.6, DISK_OUT = 11; // accretion disk, in units of RS

/* ------------------------------------------------------------------ shaders */
const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\n';
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.07+vec3(5.1,1.3,7.7);a*=.5;}return s;}
`;
const FS_VS = HEAD + `out vec2 vUv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;

const RAY = `
uniform vec3 uRight,uUp,uFwd;uniform float uTanHalf,uAspect;uniform vec2 uShift;
vec3 rayDir(vec2 uv){vec2 n=uv*2.-1.-uShift;return normalize(uFwd+n.x*uTanHalf*uAspect*uRight+n.y*uTanHalf*uUp);}
`;

/* deep-sky background: dust clouds and a faint galactic band */
const SKY_FS = HEAD + NOISE + RAY + `in vec2 vUv;out vec4 o;uniform float uTime;
void main(){
 vec3 d=rayDir(vUv);
 vec3 bn=normalize(vec3(.28,1.,.36));
 float bd=dot(d,bn);
 float band=exp(-bd*bd/.10);
 float f=fbm(d*2.4+vec3(0.,0.,uTime*.003));
 float g=fbm3(d*6.5+3.1);
 float dust=smoothstep(.32,.9,f);
 vec3 col=mix(vec3(.030,.023,.019),vec3(.075,.056,.042),g)*dust*(.35+band*1.6);
 col+=vec3(.010,.014,.030)*smoothstep(.45,.95,fbm3(d*3.1+7.))*(1.-band*.6);
 col*=mix(1.,.3,smoothstep(.5,.72,fbm3(d*11.+1.3))*band);
 col+=vec3(.0035,.0035,.005);
 o=vec4(col,1.);
}`;

/* point sprites: stars, dust, notes */
const PT_VS = HEAD + `
layout(location=0) in vec3 aPos;layout(location=1) in float aSize;layout(location=2) in vec4 aCol;
layout(location=3) in float aSpin;layout(location=4) in float aSel;layout(location=5) in float aBirth;
uniform mat4 uView,uProj;uniform float uTime,uFocal,uSky,uDpr;
out vec3 vCol;out float vDepth;
void main(){
 vec3 p=aPos;
 if(aSpin!=0.){float a=uTime*aSpin;float c=cos(a),s=sin(a);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);}
 float px;
 if(uSky>.5){vec4 vp=vec4(mat3(uView)*p,1.);gl_Position=uProj*vp;gl_Position.z=gl_Position.w*.99999;px=aSize*uDpr;vDepth=1e9;}
 else{vec4 vp=uView*vec4(p,1.);gl_Position=uProj*vp;vDepth=-vp.z;px=aSize*uFocal/max(vDepth,1.);}
 float hi=step(.5,aSel),lo=step(aSel,-.5);
 float flash=aBirth<0.?0.:exp(-max(uTime-aBirth,0.)*.9);
 px*=1.+hi*.6+flash*2.5;
 vec3 c=aCol.rgb*aCol.a*(1.+hi*2.2+flash*8.)*(1.-lo*.78);
 if(uSky>.5)c*=.78+.22*sin(uTime*(1.3+fract(aPos.x*37.17)*2.6)+aPos.y*91.);
 float s=max(px,1.6);
 c*=min(1.,px*px/(s*s)+.04);
 s=uSky>.5?s:min(s,30.*uDpr);
 gl_PointSize=min(s,128.);
 vCol=c;
}`;
const PT_FS = HEAD + `in vec3 vCol;in float vDepth;uniform float uSide,uHoleDepth;out vec4 o;
void main(){
 if(uSide!=0.&&(vDepth-uHoleDepth)*uSide<0.)discard;
 vec2 c=gl_PointCoord*2.-1.;float r2=dot(c,c);if(r2>1.)discard;
 float f=(exp(-r2*16.)+exp(-r2*3.2)*.16)*(1.-r2);
 o=vec4(vCol*f,1.);
}`;

/* links, orbit rings, comet trails */
const LN_VS = HEAD + `layout(location=0) in vec3 aPos;layout(location=2) in vec4 aCol;
uniform mat4 uView,uProj;out vec3 vCol;out float vDepth;
void main(){vec4 vp=uView*vec4(aPos,1.);gl_Position=uProj*vp;vDepth=-vp.z;
 float fade=clamp(1.25-vDepth/4200.,.3,1.);vCol=aCol.rgb*aCol.a*fade;}`;
const LN_FS = HEAD + `in vec3 vCol;in float vDepth;uniform float uSide,uHoleDepth;out vec4 o;
void main(){if(uSide!=0.&&(vDepth-uHoleDepth)*uSide<0.)discard;o=vec4(vCol,1.);}`;

/* black hole: geodesic ray-march through Schwarzschild space, lensing the scene behind it */
const LENS_FS = HEAD + NOISE + RAY + `in vec2 vUv;out vec4 o;
uniform sampler2D uScene;uniform vec3 uCam;uniform float uRs,uTime,uIn,uOut;
vec3 bb(float t){t=clamp(t,0.,2.2);
 vec3 a=vec3(1.,.16,.02),b=vec3(1.,.48,.13),c=vec3(1.,.80,.56),d=vec3(.92,.94,1.);
 return t<.5?mix(a,b,t*2.):t<1.?mix(b,c,(t-.5)*2.):mix(c,d,clamp((t-1.)*.8,0.,1.));}
vec3 bg(vec3 d){vec3 c=vec3(dot(d,uRight),dot(d,uUp),dot(d,uFwd));
 if(c.z<=.01)return vec3(0.);
 vec2 uv=(vec2(c.x/(c.z*uTanHalf*uAspect),c.y/(c.z*uTanHalf))+uShift)*.5+.5;
 vec2 e=min(uv,1.-uv);float m=smoothstep(-.02,.03,min(e.x,e.y));
 return texture(uScene,clamp(uv,0.,1.)).rgb*m;}
vec4 disk(vec3 q,float r,vec3 v){
 float a=atan(q.z,q.x);
 float om=2.2/pow(r,1.5);
 float ar=a+uTime*om;
 vec2 cs=vec2(cos(ar),sin(ar));
 float n=fbm(vec3(cs*1.6,r*1.9));
 float n2=fbm3(vec3(cs*5.,r*7.3));
 float tex=clamp(.25+1.5*n*n2*1.6,0.,2.);
 float t=pow(uIn/r,.85);
 vec3 vd=normalize(vec3(q.z,0.,-q.x));
 float beta=clamp(sqrt(.5/max(r-1.,.3)),0.,.62);
 float g=sqrt(1.-beta*beta)/(1.-beta*dot(vd,-v));
 float shift=g*sqrt(max(1.-1./r,0.));
 vec3 col=bb(t*shift*1.1)*pow(shift,3.)*t*t*5.5*tex;
 float edge=smoothstep(uIn,uIn+.7,r)*(1.-smoothstep(uOut*.5,uOut,r));
 return vec4(col,clamp(edge*(.3+.7*min(tex,1.)),0.,.96));
}
void main(){
 vec3 base=texture(uScene,vUv).rgb;
 vec3 rd=rayDir(vUv);
 vec3 ro=uCam/uRs;
 float tc=-dot(ro,rd);
 vec3 pc=ro+rd*tc;float b=length(pc);
 const float RI=22.;
 if(tc<0.&&length(ro)>RI){o=vec4(base,1.);return;}
 if(b>RI){
  float defl=2./b*.34*smoothstep(70.,RI,b);
  if(defl<.001){o=vec4(base,1.);return;}
  o=vec4(bg(normalize(rd-pc/b*defl)),1.);return;
 }
 vec3 p=ro;if(tc>RI*1.3)p=ro+rd*(tc-RI*1.3);
 float rEnd=sqrt(RI*RI*1.69+b*b);
 vec3 v=rd;vec3 hc=cross(p,v);float h2=dot(hc,hc);
 vec3 col=vec3(0.);float tr=1.;bool hit=false;
 for(int i=0;i<220;i++){
  float r=length(p);
  if(r<1.){hit=true;break;}
  float dt=clamp(.055*r*r,.03,1.1);
  v+=-1.5*h2*p/pow(r,5.)*dt;
  vec3 pn=p+v*dt;
  if(p.y*pn.y<0.){float f=p.y/(p.y-pn.y);vec3 q=mix(p,pn,f);float rq=length(q.xz);
   if(rq>uIn*.9&&rq<uOut){vec4 d=disk(q,rq,normalize(v));col+=tr*d.rgb*d.a;tr*=1.-d.a;}}
  p=pn;
  if(tr<.02)break;
  if(r>rEnd&&dot(p,v)>0.)break;
 }
 float ls=mix(.34,1.,smoothstep(7.,2.6,b));
 float U=RI*1.3/max(b,.05);float Fu=U*(2.*U*U+3.)/(3.*pow(1.+U*U,1.5));
 float miss=(1.-Fu*1.5)*(tc>RI*1.3?1.:.5);
 vec3 vf=normalize(v)-(b>.05?pc/b:vec3(0.))*(2./max(b,.05))*miss;
 vec3 bgc=(!hit&&tr>.02)?bg(normalize(rd+(vf-rd)*ls)):vec3(0.);
 o=vec4(col+tr*bgc,1.);
}`;

const DOWN_FS = HEAD + `in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uTexel;uniform float uFirst;
vec3 k(vec3 c){return uFirst>.5?c/(1.+dot(c,vec3(.2126,.7152,.0722))*.6):c;}
void main(){vec2 t=uTexel;
 vec3 a=k(texture(uTex,vUv+t*vec2(-1.,-1.)).rgb),b=k(texture(uTex,vUv+t*vec2(1.,-1.)).rgb),
      c=k(texture(uTex,vUv+t*vec2(-1.,1.)).rgb),d=k(texture(uTex,vUv+t*vec2(1.,1.)).rgb),e=k(texture(uTex,vUv).rgb);
 vec3 s=(a+b+c+d)*.125+e*.5;
 o=vec4(s,1.);}`;
const UP_FS = HEAD + `in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uTexel;
void main(){vec2 t=uTexel;
 vec3 s=texture(uTex,vUv+vec2(-t.x,-t.y)).rgb+texture(uTex,vUv+vec2(0.,-t.y)).rgb*2.+texture(uTex,vUv+vec2(t.x,-t.y)).rgb
 +texture(uTex,vUv+vec2(-t.x,0.)).rgb*2.+texture(uTex,vUv).rgb*4.+texture(uTex,vUv+vec2(t.x,0.)).rgb*2.
 +texture(uTex,vUv+vec2(-t.x,t.y)).rgb+texture(uTex,vUv+vec2(0.,t.y)).rgb*2.+texture(uTex,vUv+vec2(t.x,t.y)).rgb;
 o=vec4(s/16.,1.);}`;
const COMP_FS = HEAD + `in vec2 vUv;out vec4 o;uniform sampler2D uScene,uBloom;uniform float uBloomAmt,uExposure,uTime,uFade;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec3 c=texture(uScene,vUv).rgb+texture(uBloom,vUv).rgb*uBloomAmt;
 c*=uExposure;
 vec2 q=vUv-.5;c*=1.-dot(q,q)*.6;
 c=aces(c);c=pow(c,vec3(1./2.2))*uFade;
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime*7.)*97.,vec2(12.9898,78.233)))*43758.5453);
 o=vec4(c+(g-.5)*(1.6/255.),1.);
}`;

function prog(gl, vs, fs) {
  const mk = (t, s) => {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(sh));
    return sh;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}

const PTL = [[0, 3, 0], [1, 1, 3], [2, 4, 4], [3, 1, 8], [5, 1, 9]]; // stride 10
const LNL = [[0, 3, 0], [2, 4, 3]];                                   // stride 7
const CL_TINT = [[1, .86, .7], [.78, .86, 1], [1, .78, .86], [.82, 1, .9], [1, .95, .75], [.9, .82, 1], [.75, .95, 1], [1, .84, .78]];

/* ------------------------------------------------------------------ Galaxy */
class Galaxy {
  constructor(host, opts) {
    injectStyle();
    this.o = Object.assign({ title: 'Second Brain', subtitle: '', hint: '', autoRotate: true, quality: 'auto', bloom: 1,
      font: '', barButtons: [], homeId: null, onOpen: null, openLabel: 'Open note', getPreview: null }, opts || {});
    this.host = host;
    const root = this.root = document.createElement('div');
    root.className = 'sb-root'; root.tabIndex = 0; root.innerHTML = TEMPLATE;
    if (this.o.font) root.style.setProperty('--sb-font', this.o.font);
    host.appendChild(root);
    const q = s => root.querySelector(s);
    this.el = { gl: q('.sb-gl'), lab: q('.sb-labels'), title: q('.sb-title'), sub: q('.sb-sub'), fps: q('.sb-fps'), hint: q('.sb-hint'),
      panel: q('.sb-panel'), pt: q('.sb-pt'), pm: q('.sb-pm'), body: q('.sb-body'), acts: q('.sb-acts'), open: q('.sb-open'), q: q('.sb-q'),
      list: q('.sb-list'), bar: q('.sb-bar'), tip: q('.sb-tip'), fb: q('.sb-fallback') };
    this.lctx = this.el.lab.getContext('2d');
    this.nodes = []; this.edges = []; this.clusters = []; this.adj = []; this.byId = new Map(); this.anchors = new Map();
    this.cam = { yaw: .75, pitch: .38, dist: 5600, t: [0, 0, 0] };
    this.goal = { yaw: .75, pitch: .3, dist: 1500, t: [0, 0, 0] };
    this.sel = null; this.selCluster = null; this.hits = []; this.mode = 'pages';
    this.time = 0; this.last = performance.now(); this.lastInteract = -1e9; this.inertia = 0; this.dragging = false;
    this.fa = 0; this.fn = 0; this.autoK = 1; this.upgrades = 0; this.fade = 0;
    this.W = 1; this.H = 1; this.dpr = 1; this.rw = 0; this.rh = 0;
    this.comets = [{ ring: 0, t: 0, v: .2 }, { ring: 1, t: 2.2, v: -.15 }, { ring: 2, t: 4, v: .11 }, { ring: 1, t: 5.3, v: -.15 }, { ring: 2, t: 1.1, v: .11 }, { ring: 0, t: 3.4, v: .2 }];
    this.rings = [{ R: 880, tx: .2, tz: .06 }, { R: 1120, tx: -.14, tz: .22 }, { R: 1420, tx: .33, tz: -.12 }];
    this._initUI();
    this.ok = this._initGL();
    if (!this.ok) this.el.fb.hidden = false;
    this.el.gl.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; });
    this.el.gl.addEventListener('webglcontextrestored', () => { this.ok = this._initGL(); this.rw = 0; if (this.ok) { this._uploadGraph(); this.resize(); } });
    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(root);
    this.resize();
    this._raf = requestAnimationFrame(t => this._frame(t));
  }

  /* ---------------- UI */
  _initUI() {
    const e = this.el;
    e.title.textContent = this.o.title; e.sub.textContent = this.o.subtitle || '';
    e.hint.textContent = this.o.hint || ''; this._hintT = setTimeout(() => { e.hint.style.opacity = 0; }, 8000);
    e.open.textContent = this.o.openLabel;
    for (const b of this.o.barButtons || []) e.bar.appendChild(b);
    this.root.querySelector('.sb-pages').onclick = () => this.showPages();
    this.root.querySelector('.sb-close').onclick = () => this._closePanel();
    this.root.querySelector('.sb-home').onclick = () => this.home();
    this.root.querySelector('.sb-dive').onclick = () => this.dive();
    e.open.onclick = () => { if (this.sel && this.o.onOpen) this.o.onOpen(this.sel); };
    e.q.oninput = () => { if (this.mode === 'cluster') this._renderCluster(); else { this.mode = 'pages'; this._renderPages(); } };
    this.root.addEventListener('keydown', ev => { if (ev.key === 'Escape') this.home(); });
    const c = e.gl, ptrs = new Map(); let down = null, pinch0 = 0, dist0 = 0, lastX = 0;
    c.addEventListener('pointerdown', ev => {
      c.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      down = { x: ev.clientX, y: ev.clientY, moved: 0 }; this.dragging = true; this.inertia = 0; c.classList.add('sb-drag');
      this.lastInteract = performance.now(); e.tip.hidden = true;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = this.goal.dist; }
    });
    c.addEventListener('pointermove', ev => {
      const p = ptrs.get(ev.pointerId);
      if (!p) { this._hoverAt(ev); return; }
      const dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY; this.lastInteract = performance.now();
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); this.atHome = false; this.goal.dist = this._clampD(dist0 * pinch0 / Math.max(d, 1)); if (down) down.moved += 99; return; }
      if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      this.goal.yaw -= dx * .0052; lastX = dx;
      this.goal.pitch = Math.max(-1.25, Math.min(1.38, this.goal.pitch + dy * .0042));
    });
    const up = ev => {
      if (!ptrs.has(ev.pointerId)) return;
      ptrs.delete(ev.pointerId);
      if (!ptrs.size) {
        this.dragging = false; c.classList.remove('sb-drag');
        if (down && down.moved < 7) this._tap(ev.clientX, ev.clientY); else this.inertia = -lastX * .0052 * .6;
        down = null; lastX = 0;
      }
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => { if (!ptrs.size) { e.tip.hidden = true; c.classList.remove('sb-point'); } });
    c.addEventListener('wheel', ev => { ev.preventDefault(); this.atHome = false; this.goal.dist = this._clampD(this.goal.dist * Math.exp(ev.deltaY * .0012)); this.lastInteract = performance.now(); }, { passive: false });
  }
  _clampD(d) { return Math.max(48, Math.min(6500, d)); }
  _localXY(ev) { const r = this.root.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
  _hoverAt(ev) {
    if (COARSE) return;
    const [x, y] = this._localXY(ev); const n = this._pick(x, y, 14), e = this.el;
    this.el.gl.classList.toggle('sb-point', !!n || this.hits.some(h => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1));
    if (n && n !== this.sel) { e.tip.textContent = n.title; e.tip.hidden = false; e.tip.style.transform = `translate(${Math.min(x + 14, this.W - 200)}px,${y - 14}px)`; }
    else e.tip.hidden = true;
  }
  _tap(cx, cy) {
    const r = this.root.getBoundingClientRect(); const x = cx - r.left, y = cy - r.top;
    for (const h of this.hits) if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { h.fn(); return; }
    const n = this._pick(x, y, COARSE ? 26 : 18);
    if (n) {
      const now = performance.now();
      if (this._lastTap && this._lastTap.n === n && now - this._lastTap.t < 380 && this.o.onOpen) this.o.onOpen(n);
      else this.select(n);
      this._lastTap = { n, t: now }; return;
    }
    const h = this._proj([0, 0, 0]);
    if (h && Math.hypot(h[0] - x, h[1] - y) < Math.max(28, this._holePx(h[2]) * 4)) this.dive();
  }
  _pick(x, y, rad) {
    let best = null, bd = rad * rad;
    for (const n of this.nodes) { if (n.home) continue; const p = this._proj(n.p); if (!p) continue; const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = n; } }
    return best;
  }

  _openPanel() { this.el.panel.classList.remove('sb-off'); this.el.hint.style.opacity = 0; }
  _closePanel() { this.el.panel.classList.add('sb-off'); }
  _li(text, meta, fn, cls) {
    const li = document.createElement('li'); if (cls) li.className = cls;
    const s = document.createElement('span'); s.textContent = text; li.appendChild(s);
    if (meta != null) { const m = document.createElement('small'); m.textContent = meta; li.appendChild(m); }
    if (fn) li.onclick = fn; return li;
  }
  _setHead(t, m, body, canOpen) {
    const e = this.el; e.pt.textContent = t; e.pm.textContent = m; e.body.textContent = body || '';
    e.acts.classList.toggle('sb-none', !canOpen); e.q.value = '';
  }
  showPages() { this.mode = 'pages'; this._setHead('Pages', this.nodes.filter(n => !n.home).length + ' ideas in ' + this.clusters.length + ' clusters'); this._renderPages(); this._openPanel(); }
  _renderPages() {
    const L = this.el.list; L.replaceChildren(); const term = this.el.q.value.trim().toLowerCase();
    if (!term) { this.clusters.slice().sort((a, b) => b.nodes.length - a.nodes.length).forEach(c => L.appendChild(this._li(c.name, c.nodes.length + ' ideas', () => this.selectCluster(c)))); return; }
    const hits = this.nodes.filter(n => !n.home && (n.title.toLowerCase().includes(term) || (n.text || '').toLowerCase().includes(term))).slice(0, 100);
    if (!hits.length) { L.appendChild(this._li('No notes match “' + this.el.q.value.trim() + '”', null, null, 'sb-sec')); return; }
    hits.forEach(n => L.appendChild(this._li(n.title, n.cluster.name, () => this.select(n))));
  }
  _showCluster(c) { this.mode = 'cluster'; this._setHead(c.name, c.nodes.length + ' ideas'); this._renderCluster(); this._openPanel(); }
  _renderCluster() {
    const L = this.el.list; L.replaceChildren(); const term = this.el.q.value.trim().toLowerCase();
    this.selCluster.nodes.filter(n => !term || n.title.toLowerCase().includes(term)).sort((a, b) => b.deg - a.deg)
      .forEach(n => L.appendChild(this._li(n.title, n.deg + (n.deg === 1 ? ' link' : ' links'), () => this.select(n))));
  }
  _showNode(n) {
    this.mode = 'node';
    this._setHead(n.title, n.cluster.name + ' · ' + this.adj[n.i].length + (this.adj[n.i].length === 1 ? ' link' : ' links'), n.text ? n.text.slice(0, 360) : '', !!this.o.onOpen);
    if (this.o.getPreview) {
      const want = n; this.el.body.textContent = '';
      Promise.resolve(this.o.getPreview(n)).then(t => { if (this.sel === want) this.el.body.textContent = t || ''; }).catch(() => {});
    }
    const L = this.el.list; L.replaceChildren();
    L.appendChild(this._li('← ' + n.cluster.name, null, () => this.selectCluster(n.cluster), 'sb-sec sb-back'));
    this.adj[n.i].map(i => this.nodes[i]).filter(m => !m.home).sort((a, b) => b.deg - a.deg)
      .forEach(m => L.appendChild(this._li(m.title, m.cluster.name, () => this.select(m))));
    this._openPanel();
  }

  /* ---------------- navigation */
  select(n) {
    if (!n || n.home) { this.home(); return; }
    this.atHome = false; this.sel = n; this.selCluster = null;
    this.goal.t = n.p.slice(); this.goal.dist = 430; this._updateSel(); this._showNode(n);
  }
  selectCluster(c) {
    this.atHome = false; this.sel = null; this.selCluster = c;
    const m = [0, 0, 0]; for (const n of c.nodes) { m[0] += n.p[0]; m[1] += n.p[1]; m[2] += n.p[2]; }
    this.goal.t = m.map(v => v / c.nodes.length); this.goal.dist = 950; this._updateSel(); this._showCluster(c);
  }
  _homeDist() { return 1500 * Math.max(1, .95 / Math.max(this.W / this.H, .2)); }
  home() { this.atHome = true; this.sel = null; this.selCluster = null; this.goal.t = [0, 0, 0]; this.goal.dist = this._homeDist(); this.goal.pitch = .3; this._updateSel(); this._closePanel(); }
  dive() { this.atHome = false; this.sel = null; this.selCluster = null; this.goal.t = [0, 0, 0]; this.goal.dist = 105; this.goal.pitch = .075; this._updateSel(); this._closePanel(); }
  focusId(id) { const n = this.byId.get(id); if (n) this.select(n); }
  setOptions(o) {
    const q = this.o.quality; Object.assign(this.o, o || {});
    this.el.title.textContent = this.o.title; this.el.sub.textContent = this.o.subtitle || '';
    if (q !== this.o.quality) { this.autoK = 1; this.upgrades = 0; this.resize(); }
  }

  /* ---------------- graph */
  setGraph(docs) {
    const old = new Map(this.nodes.map(n => [n.id, n]));
    const fresh = this.nodes.length === 0;
    const now = this.time;
    const prevSel = this.sel && this.sel.id, prevCl = this.selCluster && this.selCluster.name;
    const names = [...new Set(docs.map(d => d.cluster || 'Notes'))].sort((a, b) => a.localeCompare(b));
    const homeId = this.o.homeId;
    const counts = {}; docs.forEach(d => { if (d.id !== homeId) counts[d.cluster || 'Notes'] = (counts[d.cluster || 'Notes'] || 0) + 1; });
    const realNames = names.filter(nm => counts[nm]);
    const single = realNames.length === 1;
    for (const nm of realNames) if (!this.anchors.has(nm)) {
      const i = this.anchors.size, r1 = rng(hash(nm));
      const a = i * 2.39996 + .6, r = single ? 0 : 330 + ((i * .618034) % 1) * 250;
      this.anchors.set(nm, [Math.cos(a) * r, (r1() - .5) * 260, Math.sin(a) * r]);
    }
    this.clusters = realNames.map((name, ci) => ({ name, nodes: [], hub: null, tint: CL_TINT[ci % CL_TINT.length], a: this.anchors.get(name) }));
    const cmap = new Map(this.clusters.map(c => [c.name, c]));
    const homeCl = { name: 'Home', nodes: [], tint: [1, 1, 1], a: [0, 0, 0] };
    this.byId = new Map();
    this.nodes = docs.map((d, i) => {
      const home = d.id === homeId;
      const c = home ? homeCl : cmap.get(d.cluster || 'Notes');
      const o = old.get(d.id);
      const n = { i, id: d.id, title: d.title || d.id, text: d.text || '', cluster: c, deg: 0, home,
        p: home ? [0, 0, 0] : o ? o.p.slice() : null, born: o || fresh ? -1 : now, isNew: !o };
      if (!home) c.nodes.push(n);
      this.byId.set(d.id, n); return n;
    });
    const seen = new Set(); this.edges = [];
    docs.forEach((d, i) => (d.links || []).forEach(l => {
      const t = this.byId.get(l); if (!t || t.i === i) return;
      const k = i < t.i ? i + '|' + t.i : t.i + '|' + i; if (seen.has(k)) return; seen.add(k);
      this.edges.push([i, t.i]); this.nodes[i].deg++; t.deg++;
    }));
    this.adj = this.nodes.map(() => []); this.edges.forEach(([a, b]) => { this.adj[a].push(b); this.adj[b].push(a); });
    this._layout(fresh, single);
    for (const c of this.clusters) c.hub = c.nodes.reduce((a, b) => b.deg > a.deg ? b : a, c.nodes[0]);
    this.sel = prevSel ? this.byId.get(prevSel) || null : null;
    this.selCluster = prevCl ? this.clusters.find(c => c.name === prevCl) || null : null;
    if (this.ok) this._uploadGraph();
    if (this.mode === 'pages' && !this.el.panel.classList.contains('sb-off')) this.showPages();
  }
  _layout(fresh, single) {
    const r = rng(hash('layout' + this.nodes.length)), gs = gaussOf(r);
    for (const n of this.nodes) {
      if (n.p) continue;
      const nb = this.adj[n.i].map(j => this.nodes[j]).filter(m => m.p && !m.home);
      const c = n.cluster; const rr = rng(hash(n.id)), g = gaussOf(rr);
      if (!fresh && nb.length) {
        const m = [0, 0, 0]; nb.forEach(q => { m[0] += q.p[0]; m[1] += q.p[1]; m[2] += q.p[2]; });
        n.p = [m[0] / nb.length + g() * 22, m[1] / nb.length + g() * 14, m[2] / nb.length + g() * 22];
      } else {
        const sp = single ? 150 + Math.sqrt(c.nodes.length) * 11 : 42 + Math.sqrt(c.nodes.length) * 8.5;
        n.p = [c.a[0] + g() * sp, c.a[1] + g() * sp * .7, c.a[2] + g() * sp];
      }
    }
    const movable = this.nodes.filter(n => !n.home && (fresh || n.isNew));
    if (!movable.length) return;
    const mov = new Set(movable.map(n => n.i));
    const springs = this.edges.filter(([a, b]) => !this.nodes[a].home && !this.nodes[b].home && (mov.has(a) || mov.has(b)));
    const iters = fresh ? 90 : 30;
    for (let it = 0; it < iters; it++) {
      const cool = 1 - it / iters * .6;
      for (const [a, b] of springs) {
        const A = this.nodes[a], B = this.nodes[b]; const same = A.cluster === B.cluster;
        const dx = B.p[0] - A.p[0], dy = B.p[1] - A.p[1], dz = B.p[2] - A.p[2];
        const len = Math.hypot(dx, dy, dz) || 1e-3, rest = same ? 46 : 150;
        const k = (len - rest) / len * (same ? .045 : .0007) * cool;
        if (mov.has(a)) { A.p[0] += dx * k; A.p[1] += dy * k; A.p[2] += dz * k; }
        if (mov.has(b)) { B.p[0] -= dx * k; B.p[1] -= dy * k; B.p[2] -= dz * k; }
      }
      for (const n of movable) {
        const L = n.cluster.nodes;
        for (let s = 0; s < 6; s++) {
          const m = L[(r() * L.length) | 0]; if (m === n) continue;
          const dx = n.p[0] - m.p[0], dy = n.p[1] - m.p[1], dz = n.p[2] - m.p[2]; const d = Math.hypot(dx, dy, dz) || 1e-3;
          if (d < 46) { const f = (46 - d) / d * .25; n.p[0] += dx * f; n.p[1] += dy * f; n.p[2] += dz * f; }
        }
        const a = n.cluster.a; const ka = single ? .004 : .02; n.p[0] += (a[0] - n.p[0]) * ka; n.p[1] += (a[1] - n.p[1]) * ka; n.p[2] += (a[2] - n.p[2]) * ka;
        const rh = Math.hypot(n.p[0], n.p[1] * 1.6, n.p[2]);
        if (rh < 170) { const f = (170 - rh) / Math.max(rh, 1) * .5; n.p[0] += n.p[0] * f + (rh < 1 ? 1 : 0); n.p[1] += n.p[1] * f; n.p[2] += n.p[2] * f; }
      }
    }
    void gs;
  }

  /* ---------------- GL */
  _initGL() {
    const c = this.el.gl;
    const gl = c.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    this.gl = gl;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    try {
      this.P = { sky: prog(gl, FS_VS, SKY_FS), lens: prog(gl, FS_VS, LENS_FS), down: prog(gl, FS_VS, DOWN_FS), up: prog(gl, FS_VS, UP_FS),
        comp: prog(gl, FS_VS, COMP_FS), pt: prog(gl, PT_VS, PT_FS), ln: prog(gl, LN_VS, LN_FS) };
    } catch (err) { console.error('[Second Brain]', err); return false; }
    this.empty = gl.createVertexArray();
    this._buildStatic();
    this.mips = null; this.A = null; this.B = null;
    return true;
  }
  _vao(data, stride, layout, usage, extra) {
    const gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
    for (const [loc, size, off] of layout) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, off * 4); }
    let eb = null;
    if (extra) { eb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, eb); gl.bufferData(gl.ARRAY_BUFFER, extra, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 4, 0); }
    gl.bindVertexArray(null);
    return { vao: v, buf: b, eb, count: data.length / stride, cap: data.length };
  }
  _free(o) { if (!o) return; const gl = this.gl; gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.buf); if (o.eb) gl.deleteBuffer(o.eb); }
  _buildStatic() {
    const r = rng(1234), g = gaussOf(r);
    // background stars
    const NS = COARSE ? 4500 : 7000, sky = new Float32Array(NS * 10);
    const bn = norm([.28, 1, .36]), t1 = norm(cross(bn, [1, 0, 0])), t2 = cross(bn, t1);
    for (let i = 0; i < NS; i++) {
      let d;
      if (r() < .45) { const a = r() * 6.2832, h = g() * .16; d = norm([t1[0] * Math.cos(a) + t2[0] * Math.sin(a) + bn[0] * h, t1[1] * Math.cos(a) + t2[1] * Math.sin(a) + bn[1] * h, t1[2] * Math.cos(a) + t2[2] * Math.sin(a) + bn[2] * h]); }
      else { const z = r() * 2 - 1, a = r() * 6.2832, s = Math.sqrt(1 - z * z); d = [s * Math.cos(a), z, s * Math.sin(a)]; }
      const m = r(), big = Math.pow(r(), 9);
      const col = m < .25 ? [.68, .78, 1] : m < .75 ? [1, .97, .93] : m < .93 ? [1, .84, .62] : [1, .66, .45];
      const o = i * 10; sky.set([d[0], d[1], d[2], 1.1 + big * 2.8, col[0], col[1], col[2], .12 + Math.pow(r(), 5) * 1.4 + big * 5, 0, -1], o);
    }
    // galactic dust disk with spiral arms
    const ND = COARSE ? 22000 : 42000, dust = new Float32Array(ND * 10);
    for (let i = 0; i < ND; i++) {
      const inner = i < ND * .16;
      const rad = inner ? 150 + Math.pow(r(), 1.6) * 120 : 160 + Math.pow(r(), 1.3) * 980;
      const arm = (r() * 2 | 0) * Math.PI;
      const scatter = r() < .32;
      const th = scatter || inner ? r() * 6.2832 : arm + Math.log(rad / 125) * 2.3 + g() * (.2 + rad / 3000);
      const y = g() * (2.5 + rad * .032);
      const t = Math.min(1, (rad - 120) / 950);
      let col = t < .35 ? [1, .76 + t * .4, .5 + t * .6] : [1 - (t - .35) * .55, .9 - (t - .35) * .25, .72 + (t - .35) * .45];
      let inten = (.08 + r() * .22) * (1.35 - t) * (scatter ? .5 : 1.1);
      let size = 1.2 + r() * 1.6;
      if (inner) { col = [1, .74, .46]; inten *= 1.2; }
      if (!scatter && !inner && r() < .008) { col = [1, .45, .6]; inten *= 2.4; size *= 2; }
      if (!scatter && !inner && r() < .01) { col = [.62, .74, 1]; inten *= 2.6; size *= 1.5; }
      const spin = .16 * Math.pow(120 / rad, 1.15);
      dust.set([Math.cos(th) * rad, y, Math.sin(th) * rad, size, col[0], col[1], col[2], inten, RM ? 0 : spin, -1], i * 10);
    }
    // orbit rings
    const SEG = 180, ring = new Float32Array(this.rings.length * SEG * 2 * 7); let k = 0;
    for (const rg of this.rings) for (let s = 0; s < SEG; s++) for (const tt of [s, s + 1]) {
      const p = this._ringPt(rg, tt / SEG * 6.2832); ring.set([p[0], p[1], p[2], 1, 1, 1, .055], k); k += 7;
    }
    this.skyV = this._vao(sky, 10, PTL); this.dustV = this._vao(dust, 10, PTL); this.ringV = this._vao(ring, 7, LNL);
    this.cometL = this._vao(new Float32Array(this.comets.length * 40 * 2 * 7), 7, LNL, this.gl.DYNAMIC_DRAW);
    this.cometP = this._vao(new Float32Array(this.comets.length * 10), 10, PTL, this.gl.DYNAMIC_DRAW);
    this.hlV = this._vao(new Float32Array(7 * 2 * 64), 7, LNL, this.gl.DYNAMIC_DRAW); this.hlV.count = 0;
    this.nodeV = null; this.edgeV = null;
  }
  _ringPt(rg, t) {
    const x = rg.R * Math.cos(t), z = rg.R * Math.sin(t); const y1 = -z * Math.sin(rg.tx), z1 = z * Math.cos(rg.tx);
    return [x * Math.cos(rg.tz) - y1 * Math.sin(rg.tz), x * Math.sin(rg.tz) + y1 * Math.cos(rg.tz), z1];
  }
  _uploadGraph() {
    if (!this.gl) return;
    const N = this.nodes.length, d = new Float32Array(N * 10);
    this.nodes.forEach((n, i) => {
      const tint = n.cluster.tint, hub = n.cluster.hub === n;
      const inten = n.home ? 0 : (.7 + Math.log(1 + n.deg) * .45) * (hub ? 1.7 : 1);
      const c = [.82 + tint[0] * .18, .78 + tint[1] * .17, .7 + tint[2] * .2];
      d.set([n.p[0], n.p[1], n.p[2], (3.6 + Math.sqrt(n.deg) * 1.9) * (hub ? 1.45 : 1), c[0], c[1], c[2], inten, 0, n.born], i * 10);
    });
    this._free(this.nodeV); this.nodeV = this._vao(d, 10, PTL, this.gl.STATIC_DRAW, new Float32Array(Math.max(N, 1)));
    const E = this.edges.length, sp = this.clusters.length, ed = new Float32Array((E + sp) * 14); let k = 0;
    for (const [a, b] of this.edges) {
      const A = this.nodes[a], B = this.nodes[b]; const same = A.cluster === B.cluster, home = A.home || B.home;
      const col = home ? [1, .8, .55, .05] : same ? [1, .93, .84, .062] : [.78, .85, 1, .02];
      ed.set([A.p[0], A.p[1], A.p[2], ...col, B.p[0], B.p[1], B.p[2], ...col], k); k += 14;
    }
    for (const c of this.clusters) { const h = c.hub.p; ed.set([0, 0, 0, 1, .8, .55, .045, h[0], h[1], h[2], 1, .8, .55, .045], k); k += 14; }
    this._free(this.edgeV); this.edgeV = this._vao(ed, 7, LNL);
    this._updateSel();
  }
  _updateSel() {
    if (!this.gl || !this.nodeV) return;
    const gl = this.gl, N = this.nodes.length, s = new Float32Array(Math.max(N, 1));
    const lines = [];
    const push = (A, B, a) => lines.push(A.p[0], A.p[1], A.p[2], 1, .72, .4, a, B.p[0], B.p[1], B.p[2], 1, .72, .4, a);
    if (this.sel) {
      s.fill(-1); s[this.sel.i] = 1; for (const j of this.adj[this.sel.i]) { s[j] = 1; push(this.sel, this.nodes[j], .75); }
    } else if (this.selCluster) {
      s.fill(-1); for (const n of this.selCluster.nodes) s[n.i] = 1;
      for (const [a, b] of this.edges) if (this.nodes[a].cluster === this.selCluster && this.nodes[b].cluster === this.selCluster) push(this.nodes[a], this.nodes[b], .3);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.nodeV.eb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s);
    const arr = new Float32Array(lines);
    if (arr.length > this.hlV.cap) { this._free(this.hlV); this.hlV = this._vao(arr, 7, LNL, gl.DYNAMIC_DRAW); }
    else if (arr.length) { gl.bindBuffer(gl.ARRAY_BUFFER, this.hlV.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, arr); }
    this.hlV.count = arr.length / 7;
  }
  _rt(w, h) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, this.hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, this.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const okFb = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h, okFb };
  }
  _targets(w, h) {
    const gl = this.gl;
    const freeRT = x => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } };
    freeRT(this.A); freeRT(this.B); (this.mips || []).forEach(freeRT);
    this.A = this._rt(w, h);
    if (!this.A.okFb && this.hdr) { freeRT(this.A); this.hdr = false; this.A = this._rt(w, h); }
    this.B = this._rt(w, h); this.mips = [];
    let mw = w >> 1, mh = h >> 1;
    for (let i = 0; i < 6 && mw > 3 && mh > 3; i++) { this.mips.push(this._rt(mw, mh)); mw >>= 1; mh >>= 1; }
  }
  _scale() {
    const q = this.o.quality, d = this.dpr;
    const base = q === 'high' ? Math.min(d, 2.5) : q === 'low' ? Math.min(d, 1) * .75 : q === 'balanced' ? Math.min(d, 1.5) : Math.min(d, 2);
    return base * (q === 'auto' ? this.autoK : 1);
  }
  resize() {
    const r = this.root.getBoundingClientRect();
    this.W = Math.max(1, r.width); this.H = Math.max(1, r.height);
    this.root.classList.toggle('sb-narrow', this.W < 600);
    if (this.atHome !== false) { this.atHome = true; this.goal.dist = this._homeDist(); }
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.el.lab.width = Math.round(this.W * this.dpr); this.el.lab.height = Math.round(this.H * this.dpr);
    if (!this.ok) return;
    const s = this._scale(), rw = Math.max(2, Math.round(this.W * s)), rh = Math.max(2, Math.round(this.H * s));
    if (rw !== this.rw || rh !== this.rh) { this.el.gl.width = rw; this.el.gl.height = rh; this.rw = rw; this.rh = rh; this._targets(rw, rh); }
  }

  /* ---------------- frame */
  _frame(now) {
    if (this.dead) return;
    this._raf = requestAnimationFrame(t => this._frame(t));
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this._lastDt = dt;
    if (this.W < 4 || this.H < 4 || (typeof document !== 'undefined' && document.hidden)) return;
    this.time += dt;
    this.fa += dt; this.fn++;
    if (this.fa >= 1) {
      const fps = this.fn / this.fa; this.el.fps.textContent = Math.round(fps); this.fa = 0; this.fn = 0;
      if (this.o.quality === 'auto' && this.time > 2.5) {
        if (fps < 40 && this.autoK > .45) { this.autoK *= .8; this.resize(); }
        else if (fps > 58 && this.autoK < 1 && this.upgrades < 3) { this.autoK = Math.min(1, this.autoK * 1.12); this.upgrades++; this.resize(); }
      }
    }
    const c = this.cam, g = this.goal;
    if (!this.dragging) {
      if (Math.abs(this.inertia) > 1e-5) { g.yaw += this.inertia; this.inertia *= Math.pow(.9, dt * 60); }
      if (now - this.lastInteract > 3500 && this.o.autoRotate && !RM) g.yaw += dt * .032;
    }
    const k = 1 - Math.exp(-dt * 3.4), kz = 1 - Math.exp(-dt * (this.time < 4 ? 1.15 : 2.6));
    c.yaw += (g.yaw - c.yaw) * k; c.pitch += (g.pitch - c.pitch) * k;
    c.dist = Math.exp(Math.log(c.dist) + (Math.log(g.dist) - Math.log(c.dist)) * kz);
    for (let i = 0; i < 3; i++) c.t[i] += (g.t[i] - c.t[i]) * k;
    this.fade = Math.min(1, this.fade + dt * .8);
    const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    this.E = [c.t[0] + c.dist * cp * Math.sin(c.yaw), c.t[1] + c.dist * sp, c.t[2] + c.dist * cp * Math.cos(c.yaw)];
    this.F = norm(sub(c.t, this.E)); this.R = norm(cross(this.F, [0, 1, 0])); this.U = cross(this.R, this.F);
    this.th = Math.tan(FOV / 2); this.asp = this.W / this.H;
    const open = !this.el.panel.classList.contains('sb-off'), narrow = this.W < 600;
    const tsx = open && !narrow ? -Math.min(.45, 352 / this.W) : 0, tsy = open && narrow ? .5 : 0;
    this.sx = (this.sx || 0) + (tsx - (this.sx || 0)) * k; this.sy = (this.sy || 0) + (tsy - (this.sy || 0)) * k;
    this.view = lookAt(this.E, this.F, this.R, this.U); this.proj = persp(FOV, this.asp, 1, 40000, this.sx, this.sy);
    this.holeDepth = dot(sub([0, 0, 0], this.E), this.F);
    if (this.ok && this.A) { try { this._render(); } catch (err) { console.error('[Second Brain]', err); this.ok = false; } }
    this._labels();
  }
  _comets(dt) {
    const L = [], P = [];
    for (const cm of this.comets) {
      if (!RM) cm.t += cm.v * dt;
      const rg = this.rings[cm.ring], dir = Math.sign(cm.v); let prev = null;
      for (let j = 0; j <= 40; j++) {
        const p = this._ringPt(rg, cm.t - dir * (40 - j) * .013);
        if (prev) { const a = Math.pow(j / 40, 2.2) * 1.6; L.push(prev[0], prev[1], prev[2], 1, .96, .9, a * .9, p[0], p[1], p[2], 1, .96, .9, a); }
        prev = p;
      }
      P.push(prev[0], prev[1], prev[2], 14, 1, .97, .92, 3.2, 0, -1);
    }
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cometL.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(L)); this.cometL.count = L.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cometP.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(P)); this.cometP.count = P.length / 10;
  }
  _render() {
    const gl = this.gl, P = this.P, rw = this.rw, rh = this.rh;
    this._comets(Math.min(.05, this._lastDt || .016));
    const fs = () => { gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const ray = pr => { gl.uniform3fv(pr.u.uRight, this.R); gl.uniform3fv(pr.u.uUp, this.U); gl.uniform3fv(pr.u.uFwd, this.F); gl.uniform1f(pr.u.uTanHalf, this.th); gl.uniform1f(pr.u.uAspect, this.asp); gl.uniform2f(pr.u.uShift, this.sx, this.sy); };
    // 1. everything behind the hole
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.A.f); gl.viewport(0, 0, rw, rh);
    gl.disable(gl.BLEND); gl.useProgram(P.sky.p); ray(P.sky); gl.uniform1f(P.sky.u.uTime, this.time); fs();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    this._drawScene(1, true);
    // 2. ray-traced black hole, lensing layer 1
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.B.f); gl.disable(gl.BLEND);
    const L = P.lens; gl.useProgram(L.p); ray(L);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.A.t); gl.uniform1i(L.u.uScene, 0);
    gl.uniform3fv(L.u.uCam, this.E); gl.uniform1f(L.u.uRs, RS); gl.uniform1f(L.u.uTime, this.time); gl.uniform1f(L.u.uIn, DISK_IN); gl.uniform1f(L.u.uOut, DISK_OUT);
    fs();
    // 3. everything in front of the hole, unlensed
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    this._drawScene(-1, false);
    // 4. bloom
    const m = this.mips; gl.disable(gl.BLEND); gl.useProgram(P.down.p); gl.uniform1i(P.down.u.uTex, 0);
    let src = this.B;
    for (let i = 0; i < m.length; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, m[i].f); gl.viewport(0, 0, m[i].w, m[i].h);
      gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(P.down.u.uTexel, 1 / src.w, 1 / src.h); gl.uniform1f(P.down.u.uFirst, i === 0 ? 1 : 0); fs(); src = m[i];
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.up.p); gl.uniform1i(P.up.u.uTex, 0);
    for (let i = m.length - 2; i >= 0; i--) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, m[i].f); gl.viewport(0, 0, m[i].w, m[i].h);
      gl.bindTexture(gl.TEXTURE_2D, m[i + 1].t); gl.uniform2f(P.up.u.uTexel, 1 / m[i + 1].w, 1 / m[i + 1].h); fs();
    }
    // 5. composite
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, rw, rh);
    const C = P.comp; gl.useProgram(C.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.B.t); gl.uniform1i(C.u.uScene, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m[0].t); gl.uniform1i(C.u.uBloom, 1);
    gl.uniform1f(C.u.uBloomAmt, .11 * this.o.bloom * (this.hdr ? 1 : .6)); gl.uniform1f(C.u.uExposure, 1.15);
    gl.uniform1f(C.u.uTime, this.time); gl.uniform1f(C.u.uFade, this.fade);
    fs(); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
  }
  _drawScene(side, sky) {
    const gl = this.gl, pt = this.P.pt, ln = this.P.ln;
    gl.useProgram(pt.p);
    gl.uniformMatrix4fv(pt.u.uView, false, this.view); gl.uniformMatrix4fv(pt.u.uProj, false, this.proj);
    gl.uniform1f(pt.u.uTime, this.time); gl.uniform1f(pt.u.uFocal, (this.rh / 2) / this.th); gl.uniform1f(pt.u.uDpr, this.rw / this.W);
    gl.uniform1f(pt.u.uHoleDepth, this.holeDepth);
    gl.vertexAttrib1f(4, 0);
    if (sky) { gl.uniform1f(pt.u.uSky, 1); gl.uniform1f(pt.u.uSide, 0); gl.bindVertexArray(this.skyV.vao); gl.drawArrays(gl.POINTS, 0, this.skyV.count); }
    gl.uniform1f(pt.u.uSky, 0); gl.uniform1f(pt.u.uSide, side);
    gl.bindVertexArray(this.dustV.vao); gl.drawArrays(gl.POINTS, 0, this.dustV.count);
    gl.bindVertexArray(this.cometP.vao); gl.drawArrays(gl.POINTS, 0, this.cometP.count);
    if (this.nodeV) { gl.bindVertexArray(this.nodeV.vao); gl.drawArrays(gl.POINTS, 0, this.nodeV.count); }
    gl.useProgram(ln.p);
    gl.uniformMatrix4fv(ln.u.uView, false, this.view); gl.uniformMatrix4fv(ln.u.uProj, false, this.proj);
    gl.uniform1f(ln.u.uSide, side); gl.uniform1f(ln.u.uHoleDepth, this.holeDepth);
    gl.bindVertexArray(this.ringV.vao); gl.drawArrays(gl.LINES, 0, this.ringV.count);
    if (this.edgeV) { gl.bindVertexArray(this.edgeV.vao); gl.drawArrays(gl.LINES, 0, this.edgeV.count); }
    if (this.hlV.count) { gl.bindVertexArray(this.hlV.vao); gl.drawArrays(gl.LINES, 0, this.hlV.count); }
    gl.bindVertexArray(this.cometL.vao); gl.drawArrays(gl.LINES, 0, this.cometL.count);
  }

  /* ---------------- labels (crisp 2D overlay) */
  _proj(p) {
    if (!this.E) return null;
    const d = sub(p, this.E), z = dot(d, this.F); if (z < 2) return null;
    const x = dot(d, this.R) / (z * this.th * this.asp) + (this.sx || 0), y = dot(d, this.U) / (z * this.th) + (this.sy || 0);
    return [(x * .5 + .5) * this.W, (.5 - y * .5) * this.H, z];
  }
  _holePx(z) { return RS * 2.6 * (this.H / 2) / (this.th * z); }
  _labels() {
    const ctx = this.lctx, W = this.W, H = this.H;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    this.hits = [];
    if (!this.E) return;
    const font = getComputedStyle(this.root).fontFamily || 'system-ui';
    ctx.globalAlpha = this.fade;
    ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 8;
    const boxes = [];
    const cl = this.clusters.filter(c => c.hub).map(c => ({ c, p: this._proj(c.hub.p) })).filter(o => o.p).sort((a, b) => a.p[2] - b.p[2]);
    for (const { c, p } of cl) {
      const on = this.selCluster === c || (this.sel && this.sel.cluster === c);
      const a = Math.max(.4, Math.min(1, 1.5 - p[2] / 3200)) * this.fade;
      const x = p[0] + 10; let y = p[1] - 8;
      ctx.font = '600 12px ' + font; const w = Math.max(ctx.measureText(c.name).width, 52);
      for (let t = 0; t < 4 && boxes.some(b => x < b[0] + b[2] && x + w > b[0] && y - 14 < b[1] + 22 && y + 22 > b[1] - 14); t++) y += 30;
      boxes.push([x, y, w]);
      ctx.globalAlpha = a; ctx.fillStyle = on ? '#ffd9a6' : '#f2f0ea'; ctx.fillText(c.name, x, y);
      ctx.font = '400 10.5px ' + font; ctx.fillStyle = '#8f8b82'; ctx.fillText(c.nodes.length + (c.nodes.length === 1 ? ' idea' : ' ideas'), x, y + 14);
      this.hits.push({ x0: x - 16, x1: x + w + 10, y0: y - 18, y1: y + 20, fn: () => this.selectCluster(c) });
    }
    if (this.sel) {
      const p = this._proj(this.sel.p);
      if (p) { ctx.globalAlpha = this.fade; ctx.font = '500 13px ' + font; ctx.fillStyle = '#fff'; ctx.fillText(this.sel.title, p[0] + 14, p[1] + 4); }
    }
    const h = this._proj([0, 0, 0]);
    if (h && this.cam.dist > 260) {
      const homeN = this.nodes.find(n => n.home);
      const t = homeN ? homeN.title : 'Home';
      ctx.shadowBlur = 0; ctx.font = '500 11px ' + font;
      const w = ctx.measureText(t).width + 22, x = h[0] - w / 2, y = h[1] + Math.max(24, this._holePx(h[2]) * 1.25);
      ctx.globalAlpha = .92 * this.fade; ctx.fillStyle = 'rgba(26,26,30,.82)'; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, 22, 11); else ctx.rect(x, y, w, 22);
      ctx.fill(); ctx.fillStyle = '#e8e6e0'; ctx.fillText(t, x + 11, y + 15);
      this.hits.push({ x0: x, x1: x + w, y0: y, y1: y + 22, fn: () => homeN && this.o.onOpen ? this.o.onOpen(homeN) : this.home() });
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }

  destroy() {
    this.dead = true; cancelAnimationFrame(this._raf); clearTimeout(this._hintT);
    if (this._ro) this._ro.disconnect();
    try { const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { /* ignore */ }
    this.root.remove();
  }
}

return { Galaxy, injectStyle, removeStyle, hash };
})();

/* ---------------- Obsidian plugin: Second Brain Galaxy ---------------- */
const obsidian = require('obsidian');
const { Plugin, ItemView, PluginSettingTab, Setting, TFile, Notice } = obsidian;

const VIEW_TYPE = 'second-brain-galaxy';
const ICON = 'sb-galaxy';
const ICON_SVG = '<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><circle cx="50" cy="50" r="13" fill="currentColor"/><ellipse cx="50" cy="50" rx="44" ry="15" transform="rotate(-18 50 50)"/><circle cx="82" cy="22" r="4" fill="currentColor" stroke="none"/><circle cx="16" cy="76" r="3" fill="currentColor" stroke="none"/></g>';
const DEFAULTS = { groupBy: 'folder', homeNote: '', showOrphans: true, autoRotate: true, quality: 'auto', bloom: 1, followActive: true, openIn: 'tab' };

class GalaxyView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.galaxy = null; }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'Second Brain'; }
  getIcon() { return ICON; }
  async onOpen() {
    const el = this.contentEl; el.empty(); el.addClass('sb-host');
    const s = this.plugin.settings;
    this.galaxy = new SecondBrain.Galaxy(el, {
      title: this.app.vault.getName(),
      subtitle: '',
      hint: obsidian.Platform.isMobile ? 'Tap a star to focus · double-tap to open the note' : 'Click a star to focus · double-click to open the note',
      font: 'var(--font-interface)',
      autoRotate: s.autoRotate, quality: s.quality, bloom: s.bloom,
      homeId: this.plugin.homePath(),
      onOpen: n => this.plugin.openNote(n.id),
      getPreview: n => this.plugin.preview(n.id),
    });
    this.refresh();
    const f = this.app.workspace.getActiveFile();
    if (f && s.followActive) setTimeout(() => this.galaxy && this.galaxy.focusId(f.path), 1800);
  }
  refresh() {
    if (!this.galaxy) return;
    this.galaxy.setOptions({ homeId: this.plugin.homePath() });
    const docs = this.plugin.collect();
    this.galaxy.setGraph(docs);
    this.galaxy.setOptions({ subtitle: docs.length + (docs.length === 1 ? ' note' : ' notes') });
  }
  applySettings() {
    if (!this.galaxy) return;
    const s = this.plugin.settings;
    this.galaxy.setOptions({ autoRotate: s.autoRotate, quality: s.quality, bloom: s.bloom });
  }
  onResize() { if (this.galaxy) this.galaxy.resize(); }
  async onClose() { if (this.galaxy) this.galaxy.destroy(); this.galaxy = null; }
}

class SecondBrainPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    SecondBrain.injectStyle();
    obsidian.addIcon(ICON, ICON_SVG);
    this.registerView(VIEW_TYPE, leaf => new GalaxyView(leaf, this));
    this.addRibbonIcon(ICON, 'Open Second Brain galaxy', () => this.activate());
    this.addCommand({ id: 'open', name: 'Open galaxy', callback: () => this.activate() });
    this.addCommand({
      id: 'reveal-active', name: 'Show current note in galaxy',
      checkCallback: checking => {
        const f = this.app.workspace.getActiveFile(); if (!f) return false;
        if (!checking) this.activate().then(v => v && v.galaxy && v.galaxy.focusId(f.path));
        return true;
      }
    });
    this.addSettingTab(new SecondBrainSettings(this.app, this));

    let timer = null;
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => this.views().forEach(v => v.refresh()), 700); };
    this.register(() => clearTimeout(timer));
    this.registerEvent(this.app.metadataCache.on('resolved', schedule));
    this.registerEvent(this.app.vault.on('rename', schedule));
    this.registerEvent(this.app.vault.on('delete', schedule));
    this.registerEvent(this.app.workspace.on('file-open', f => {
      if (!f || !this.settings.followActive) return;
      this.views().forEach(v => { if (v.galaxy && (!v.galaxy.sel || v.galaxy.sel.id !== f.path)) v.galaxy.focusId(f.path); });
    }));
  }
  onunload() { SecondBrain.removeStyle(); }

  views() { return this.app.workspace.getLeavesOfType(VIEW_TYPE).map(l => l.view).filter(v => v instanceof GalaxyView); }
  async activate() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) { leaf = ws.getLeaf('tab'); await leaf.setViewState({ type: VIEW_TYPE, active: true }); }
    ws.revealLeaf(leaf);
    return leaf.view instanceof GalaxyView ? leaf.view : null;
  }
  homePath() {
    const h = (this.settings.homeNote || '').trim(); if (!h) return null;
    const f = this.app.metadataCache.getFirstLinkpathDest(h.replace(/\.md$/i, ''), '') || this.app.vault.getAbstractFileByPath(h);
    return f instanceof TFile ? f.path : null;
  }
  collect() {
    const files = this.app.vault.getMarkdownFiles();
    const known = new Set(files.map(f => f.path));
    const rl = this.app.metadataCache.resolvedLinks || {};
    const linked = new Set();
    for (const src of Object.keys(rl)) for (const dst of Object.keys(rl[src])) if (known.has(src) && known.has(dst) && src !== dst) { linked.add(src); linked.add(dst); }
    const home = this.homePath();
    const s = this.settings;
    return files.filter(f => s.showOrphans || linked.has(f.path) || f.path === home).map(f => {
      let cluster;
      if (s.groupBy === 'tag') {
        const c = this.app.metadataCache.getFileCache(f);
        const tags = c ? obsidian.getAllTags(c) : null;
        cluster = tags && tags.length ? tags[0].replace(/^#/, '').split('/')[0] : 'Untagged';
      } else {
        const parts = f.path.split('/'); cluster = parts.length > 1 ? parts[0] : 'Notes';
      }
      return { id: f.path, title: f.basename, cluster, links: Object.keys(rl[f.path] || {}).filter(p => known.has(p)) };
    });
  }
  async openNote(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) { new Notice('That note no longer exists.'); return; }
    await this.app.workspace.getLeaf(this.settings.openIn === 'tab' ? 'tab' : false).openFile(f);
  }
  async preview(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) return '';
    const raw = await this.app.vault.cachedRead(f);
    return raw.replace(/^---[\s\S]*?---/, '').replace(/!\[\[[^\]]*\]\]/g, '').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, a, b) => b || a)
      .replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 360);
  }
  async save() { await this.saveData(this.settings); }
}

class SecondBrainSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this; containerEl.empty();
    const p = this.plugin, s = p.settings;
    const rebuild = async () => { await p.save(); p.views().forEach(v => { if (v.galaxy) { v.galaxy.anchors = new Map(); v.galaxy.nodes = []; } v.refresh(); }); };
    const apply = async () => { await p.save(); p.views().forEach(v => v.applySettings()); };
    new Setting(containerEl).setName('Group notes by').setDesc('Each group becomes a cluster in the galaxy.')
      .addDropdown(d => d.addOption('folder', 'Top-level folder').addOption('tag', 'First tag').setValue(s.groupBy).onChange(async v => { s.groupBy = v; await rebuild(); }));
    new Setting(containerEl).setName('Home note').setDesc('This note sits at the black hole. Leave empty for none.')
      .addText(t => t.setPlaceholder('Home').setValue(s.homeNote).onChange(async v => { s.homeNote = v; await rebuild(); }));
    new Setting(containerEl).setName('Show unlinked notes')
      .addToggle(t => t.setValue(s.showOrphans).onChange(async v => { s.showOrphans = v; await rebuild(); }));
    new Setting(containerEl).setName('Fly to the note you open')
      .addToggle(t => t.setValue(s.followActive).onChange(async v => { s.followActive = v; await p.save(); }));
    new Setting(containerEl).setName('Open notes in')
      .addDropdown(d => d.addOption('tab', 'New tab').addOption('current', 'Current tab').setValue(s.openIn).onChange(async v => { s.openIn = v; await p.save(); }));
    new Setting(containerEl).setName('Slow orbit when idle')
      .addToggle(t => t.setValue(s.autoRotate).onChange(async v => { s.autoRotate = v; await apply(); }));
    new Setting(containerEl).setName('Render quality').setDesc('Auto lowers resolution only if the frame rate drops.')
      .addDropdown(d => d.addOption('auto', 'Auto').addOption('high', 'High').addOption('balanced', 'Balanced').addOption('low', 'Battery saver').setValue(s.quality).onChange(async v => { s.quality = v; await apply(); }));
    new Setting(containerEl).setName('Glow')
      .addSlider(sl => sl.setLimits(0, 2, .1).setValue(s.bloom).setDynamicTooltip().onChange(async v => { s.bloom = v; await apply(); }));
  }
}

module.exports = SecondBrainPlugin;

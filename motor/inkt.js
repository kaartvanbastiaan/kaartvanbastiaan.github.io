// het decor: inkt onder water, met kleuren die stromen en mengen. Overgenomen uit de bellen van Uma en Manuel.
'use strict';
const druppels = Array.from({ length: 7 }, () => ({ x: 0, y: 0, t: 9, k: 0, r: .1, kl: [1, 1, 1] })); let drupN = 0;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const inkt = (x, y, kl, k = 1, r = .12) => { Object.assign(druppels[drupN++ % 7], { x, y, t: 0, k, r, kl: rgb(kl) }); };
// mate = hoeveel de inkt uit zichzelf al gemengd is, leven = hoe hard hij stroomt (allebei 0 tot 1)
const VLOEI = { mate: 1, leven: 1 };
const ruimte = (() => { const c = document.createElement('canvas'), gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const KOP = `precision highp float; varying vec2 v; uniform vec2 maat; uniform float t; float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
  // stap 1: verplaats de inkt met een draaiend stromingsveld en laat druppels opzij duwen
  const STROOM = KOP + `uniform sampler2D s; uniform float dt, begin, klei, mate, leven; uniform vec3 k0,k1,k2,k3; uniform vec4 d[7]; uniform vec4 e[7];
float psi(vec2 p){return vn(p*1.5+vec2(t*.05,-t*.035))*1.1+vn(p*3.4+vec2(-t*.07,t*.06)+4.)*.42;}
vec3 grond(vec2 p){vec2 q=p+vec2(fb(p*1.3+t*.021),fb(p*1.3+5.-t*.018))*1.5; float a=fb(q*1.25+t*.012),b=fb(q*1.6+9.-t*.016),c=fb(q*2.1+17.); vec3 k=mix(k0,k1,smoothstep(.34,.56,a)); k=mix(k,k2,smoothstep(.5,.62,b)); return mix(k,k3,smoothstep(.58,.7,c));}
void main(){vec2 p=v*maat; float h=.012; vec2 w=vec2(psi(p+vec2(0,h))-psi(p-vec2(0,h)),-psi(p+vec2(h,0))+psi(p-vec2(h,0)))/(2.*h)*.075*(1.-klei*.5)*leven;
for(int i=0;i<7;i++){vec2 q=p-d[i].xy;float R=length(q)+.001,o=d[i].z,f=o*.32+.03; w+=q/R*d[i].w*exp(-o*1.6)*exp(-pow((R-f)*9.,2.))*.42+vec2(-q.y,q.x)/R*d[i].w*exp(-o*1.3)*exp(-R*7.)*.22;}
vec3 c=texture2D(s,(p-w*dt)/maat).rgb;
for(int i=0;i<7;i++){vec2 q=p-d[i].xy;float R=length(q),a=atan(q.y,q.x),n=1.+.3*sin(a*3.+d[i].x*40.)+.2*sin(a*5.-d[i].y*60.)+.5*(vn(p*14.)-.5); c=mix(c,e[i].rgb,clamp(smoothstep(e[i].a*n,e[i].a*n*.55,R)*d[i].w*exp(-d[i].z*5.)*dt*16.,0.,1.));}
vec3 dl=mix(mix(k0,k1,.05+.16*smoothstep(1.2,.0,distance(v,vec2(.5,.62))*1.6)),grond(p),mate); c=mix(c,dl,max(begin,dt*mix(.045,.16,mate))); c+=(hs(v*maat*331.+fract(t)*7.)-.5)/150.*mix(.3,1.,mate); gl_FragColor=vec4(c,1.);}`;
  // stap 2: laat het zien, met pigmentranden, parelmoer en papierkorrel, of als belichte klei
  const TOON = KOP + `uniform sampler2D s; uniform vec2 px, rp; uniform float zuig, gt, gk, klei, puls, rust, mate; uniform vec3 k3;
float lum(vec3 c){return dot(c,vec3(.35,.45,.2));}
void main(){vec2 p=v*maat,d=p-rp;float R=length(d)+.001,a=zuig*2.6*exp(-R*3.2);d=mat2(cos(a),sin(a),-sin(a),cos(a))*d*(1.+zuig*.7*exp(-R*3.));float rn=1.+.18*(vn(vec2(atan(d.y,d.x)*1.2,gt))-.5),G=R*rn-gt*.6,gf=gk*exp(-abs(G)*9.);d+=d/R*sin(G*24.)*gf*.09;
vec2 q=rp+d; q+=vec2(vn(q*3.2+t*.12)-.5,vn(q*3.2+9.-t*.1)-.5)*.035*(1.-klei); vec2 u=q/maat; vec3 c=texture2D(s,u).rgb; vec2 e=px*mix(2.6,1.8,klei);
float l0=lum(texture2D(s,u-vec2(e.x,0)).rgb),l1=lum(texture2D(s,u+vec2(e.x,0)).rgb),l2=lum(texture2D(s,u-vec2(0,e.y)).rgb),l3=lum(texture2D(s,u+vec2(0,e.y)).rgb),l=lum(c); vec2 gr=vec2(l1-l0,l3-l2); float ra=length(gr);
vec3 ink=c*(1.-.5*smoothstep(.02,.16,ra)*smoothstep(.75,.3,l)); float w=l*9.+ra*14.+q.x*2.-t*.12; ink+=(.5+.5*cos(w+vec3(0.,2.1,4.2)))*smoothstep(mix(.05,.015,mate),.1,ra)*.2; ink*=.93+.14*vn(q*46.)*vn(q*19.+3.); ink+=k3*.05*rust; ink+=(k3*.6+.2)*gf*(.5+.5*sin(G*24.))*.4;
float kr=sin((fb(q*2.6)*7.+q.x*5.+q.y*2.)*6.)*.022*smoothstep(.5,.72,vn(q*2.3+4.)); vec2 n=gr*3.4+vec2(dFx1(q),dFy1(q))+kr; vec3 N=normalize(vec3(-n*1.7,.62)); float li=dot(N,normalize(vec3(-.42,.62,.75))),gl=pow(max(0.,dot(N,normalize(vec3(-.25,.42,1.)))),26.); vec3 kl=pow(c,vec3(1.12))*(.7+.42*li)+vec3(1.,.93,.97)*gl*.13; kl+=k3*.1*puls; kl*=1.+gf*.25*sin(G*24.);
gl_FragColor=vec4(mix(ink,kl,klei),1.);}`.replace('vec2(dFx1(q),dFy1(q))', '(vec2(vn(q*3.4+vec2(.06,0))-vn(q*3.4-vec2(.06,0)),vn(q*3.4+vec2(0,.06))-vn(q*3.4-vec2(0,.06)))*1.5)');
  const maak = FS => { const pr = gl.createProgram(); for (const [y, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const z = gl.createShader(y); gl.shaderSource(z, src); gl.compileShader(z); if (!gl.getShaderParameter(z, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(z)); return null; } gl.attachShader(pr, z); } gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; const plek = {}; return { pr, u: n => plek[n] || (plek[n] = gl.getUniformLocation(pr, n)) }; };
  const A = maak(STROOM), B2 = maak(TOON); if (!A || !B2) return null; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let vel = [], sw = 0, sh = 0, om = 0, vers = 1, nu = null, weg = 0; c.addEventListener('webglcontextlost', e => { e.preventDefault(); weg = 1; });
  const nieuw = (w, h) => { vel.forEach(f => { gl.deleteTexture(f.x); gl.deleteFramebuffer(f.f); }); vel = [0, 1].map(() => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, z] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, z); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f }; }); sw = w; sh = h; vers = 1; };
  const beeld = (pal, dt, puls, klei) => { if (weg) return null; const m = Math.min(W, H), mx = W / m, my = H / m, k = 1 / Math.max(2.6, Math.sqrt(W * H / 30000)), w = Math.max(8, W * k | 0), h = Math.max(8, H * k | 0); if (w !== sw || h !== sh) nieuw(w, h); const gw = Math.round(W * k * 1.9), gh = Math.round(H * k * 1.9); if (c.width !== gw || c.height !== gh) { c.width = gw; c.height = gh; }
    const doel = pal.map(rgb); if (beeld.nieuw) { vers = 1; beeld.nieuw = 0; nu = null; } nu = nu ? nu.map((q, i) => q.map((v, j) => lerp(doel[i][j], v, Math.exp(-dt * 1.6)))) : doel;
    for (const [P, naar] of [[A, vel[1 - om]], [B2, null]]) { gl.useProgram(P.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, naar ? naar.f : null); gl.bindTexture(gl.TEXTURE_2D, vel[om].x); gl.viewport(0, 0, naar ? w : gw, naar ? h : gh); gl.uniform2f(P.u('maat'), mx, my); gl.uniform1f(P.u('t'), tijd + 30); gl.uniform1f(P.u('klei'), klei);
      if (naar) { gl.uniform1f(P.u('dt'), Math.min(dt, .09)); gl.uniform1f(P.u('begin'), vers); gl.uniform1f(P.u('mate'), VLOEI.mate); gl.uniform1f(P.u('leven'), VLOEI.leven); vers = 0; nu.forEach((q, i) => gl.uniform3f(P.u('k' + i), ...q)); druppels.forEach((q, i) => { q.t += dt; gl.uniform4f(P.u(`d[${i}]`), q.x / m, my - q.y / m, q.t, q.t > 4 ? 0 : q.k); gl.uniform4f(P.u(`e[${i}]`), ...q.kl, q.r); }); om = 1 - om; }
      else { gl.uniform1f(P.u('mate'), VLOEI.mate); gl.uniform2f(P.u('px'), 1 / w, 1 / h); gl.uniform2f(P.u('rp'), golf.x / m, my - golf.y / m); gl.uniform1f(P.u('zuig'), golf.zuig); gl.uniform1f(P.u('gt'), golf.t); gl.uniform1f(P.u('gk'), golf.k); gl.uniform1f(P.u('puls'), puls); gl.uniform1f(P.u('rust'), .5 + .5 * Math.sin(tijd * TAU / 10)); gl.uniform3f(P.u('k3'), ...nu[3]); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
    return c; };
  return beeld;
})();

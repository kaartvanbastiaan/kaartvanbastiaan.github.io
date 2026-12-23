// de laatste laag: alsof het door een echte lens op film is gezet. Korrel, warme gloed rond fel licht, zachte randen met een zweem kleurverschil, filmkleuren en een beetje bewegingsonscherpte.
// Leest de getekende kaart in en tekent hem op een tweede doek (#doek), dat ook in het filmpje komt. Kan een toestel dit niet, dan blijft de kaart gewoon zoals hij is
'use strict';
const FILM = (() => {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) return { aan: 0 }; c.id = 'doek';
  const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 uit; uniform sampler2D a, b; uniform vec2 maat; uniform float zaad, vorig, licht, trek; uniform vec2 weef;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.56,.14));}
vec3 lin(vec3 c){return c*c;}
vec3 zacht(vec2 u,float l){vec2 d=exp2(l)*.8/maat;return (lin(textureLod(a,u+d,l).rgb)+lin(textureLod(a,u-d,l).rgb)+lin(textureLod(a,u+vec2(d.x,-d.y),l).rgb)+lin(textureLod(a,u+vec2(-d.x,d.y),l).rgb))*.25;}
void main(){vec2 p=v-.5; vec2 q=p*vec2(maat.x/maat.y,1.); float r=dot(q,q)/(.25*(1.+maat.x*maat.x/maat.y/maat.y));
vec2 u=.5+p*(.982+.016*r)+weef; vec2 k=p*r*.0052; float s=smoothstep(.45,1.05,r)*1.7;
vec3 c=vec3(textureLod(a,u+k,s).r,textureLod(a,u,s).g,textureLod(a,u-k,s).b); c=mix(c,textureLod(b,u,s).rgb,vorig); c=lin(c);
vec3 g1=zacht(u,2.6),g2=zacht(u,4.2),g3=zacht(u,5.8); float f1=max(0.,lum(g1)-.2),f2=max(0.,lum(g2)-.09);
c+=vec3(1.,.3,.1)*(f1*.5+f2*.62)*(1.-.6*lum(c)); c+=max(vec3(0.),g2-.12)*.16+g3*.13; c=mix(c,g3,.035); c*=licht;
c=sqrt(max(c,0.)); float l=lum(c); c=mix(c,c*c*(3.-2.*c),.26); c=c-max(c-.82,0.)*.36; float ch=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=mix(vec3(lum(c)),c,1.04-.08*ch); c*=1.-.03*ch;
c+=mix(vec3(-.014,.004,.022),vec3(.026,.009,-.024),smoothstep(.1,.72,l)); c=c*.965+vec3(.016,.017,.026); c*=1.-.34*smoothstep(.3,1.15,r);
vec2 x=gl_FragCoord.xy; float n=(vn(x*.72+zaad*vec2(191.,97.))+hs(x+zaad*vec2(37.,113.))*.55)/1.55-.5; float n2=hs(floor(x*.6)+zaad*71.)-.5; l=lum(c); c+=(n*vec3(1.,.96,1.05)+n2*vec3(.18,-.06,.2))*trek*(.35+.65*smoothstep(0.,.35,l))*(1.-.6*smoothstep(.55,1.,l));
uit=vec4(c,1.);}`;
  const pr = gl.createProgram(); for (const [y, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const z = gl.createShader(y); gl.shaderSource(z, s); gl.compileShader(z); if (!gl.getShaderParameter(z, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(z)); return { aan: 0 }; } gl.attachShader(pr, z); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return { aan: 0 };
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['a', 'b', 'maat', 'zaad', 'vorig', 'licht', 'trek', 'weef'].map(n => [n, U(n)]));
  const tex = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return t; });
  const F = { aan: 1, c, om: 0, vol: 0, korrelT: 0, zaad: 0 }; const uit = () => { F.aan = 0; c.remove(); cv.style.opacity = ''; }; F.uit = uit; c.addEventListener('webglcontextlost', uit); cv.after(c); cv.style.opacity = 0;
  F.teken = dt => {
    if (!F.aan) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; F.vol = 0; } F.om = 1 - F.om; gl.viewport(0, 0, W, H);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[F.vol ? 1 - F.om : F.om]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[F.om]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    F.korrelT += dt; if (F.korrelT > 1 / 24) { F.korrelT %= 1 / 24; F.zaad = Math.random() * 9; }      // de korrel verspringt 24 keer per seconde, zoals bij film
    gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform2f(u.maat, W, H); gl.uniform1f(u.zaad, F.zaad); gl.uniform1f(u.vorig, F.vol && dt < .06 ? .24 : 0); gl.uniform1f(u.licht, (P.vorm ? lerp(.98, 1.22, C.nacht) : 1.22) + .014 * Math.sin(tijd * 7.3) * Math.sin(tijd * 2.1)); gl.uniform1f(u.trek, .072); gl.uniform2f(u.weef, Math.sin(tijd * 3.1) * .00035, Math.sin(tijd * 4.7 + 1) * .0003); gl.drawArrays(gl.TRIANGLES, 0, 3); F.vol = 1;
  };
  // is een telefoon te traag, dan gaat de laag eraf voordat het filmpje begint
  let traag = 0; F.meet = dt => { if (!F.aan || window.FILMVAST || V0.rec) return; traag = lerp(traag, dt > .042 ? 1 : 0, .04); if (traag > .8) uit(); };
  return F;
})();
// wat de kijker ziet: het filmdoek, of het gewone doek
const zicht = () => FILM.aan ? FILM.c : cv;

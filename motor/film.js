// de laatste laag: alsof het door een echte lens op film is gezet. Korrel, warme gloed rond fel licht, zachte randen met een zweem kleurverschil, filmkleuren en een beetje bewegingsonscherpte.
// Leest de getekende kaart in en tekent hem op een tweede doek (#doek), dat ook in het filmpje komt. Kan een toestel dit niet, dan blijft de kaart gewoon zoals hij is
'use strict';
const FILM = (() => {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return { aan: 0 }; c.id = 'doek';
  const KOP = '#version 300 es\nprecision highp float; in vec2 v; out vec4 uit; uniform sampler2D a, b, gl0, kor; uniform vec2 maat, plek, weef; uniform float vorig, licht, trek; float lum(vec3 c){return dot(c,vec3(.3,.56,.14));}\n';
  // stap 1, op een kwart van de maat: de gloed rond het licht. rgb = zachte gloed, a = de warme rand om fel licht
  const GLOED = KOP + `vec3 zacht(float l){vec2 d=exp2(l)*.8/maat; vec3 p=textureLod(a,v+d,l).rgb,q=textureLod(a,v-d,l).rgb,r=textureLod(a,v+vec2(d.x,-d.y),l).rgb,s=textureLod(a,v+vec2(-d.x,d.y),l).rgb; return (p*p+q*q+r*r+s*s)*.25;}
void main(){vec3 g1=zacht(2.6),g2=zacht(4.2),g3=zacht(5.8); uit=sqrt(vec4((max(vec3(0.),g2-.12)*.154+g3*.16)*2.,max(0.,lum(g1)-.2)*.5+max(0.,lum(g2)-.09)*.62));}`;
  // stap 2: lens, bewegingsonscherpte, gloed, filmkleuren en korrel
  const FS = KOP + `void main(){vec2 p=v-.5; vec2 q=p*vec2(maat.x/maat.y,1.); float r=dot(q,q)/(.25*(1.+maat.x*maat.x/maat.y/maat.y));
vec2 u=.5+p*(.982+.016*r)+weef; vec2 k=p*r*.0052; float s=smoothstep(.45,1.05,r)*1.7;
vec3 c=vec3(textureLod(a,u+k,s).r,textureLod(a,u,s).g,textureLod(a,u-k,s).b); if(vorig>0.)c=mix(c,textureLod(b,u,s).rgb,vorig); c*=c;
vec4 g=texture(gl0,u); g*=g; c=(c+vec3(1.,.3,.1)*g.a*(1.-.6*lum(c)))*.965+g.rgb*.5; c*=licht;
c=sqrt(max(c,0.)); float l=lum(c); c=mix(c,c*c*(3.-2.*c),.26); c=c-max(c-.82,0.)*.36; float ch=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=mix(vec3(lum(c)),c,1.04-.08*ch); c*=1.-.03*ch;
c+=mix(vec3(-.014,.004,.022),vec3(.026,.009,-.024),smoothstep(.1,.72,l)); c=c*.965+vec3(.016,.017,.026); c*=1.-.34*smoothstep(.3,1.15,r);
vec2 n=texture(kor,v*maat/256.+plek).rg-.5; l=lum(c); c+=(n.x*vec3(1.,.96,1.05)+n.y*vec3(.18,-.06,.2))*trek*(.35+.65*smoothstep(0.,.35,l))*(1.-.6*smoothstep(.55,1.,l));
uit=vec4(c,1.);}`;
  const maak = fs => { const pr = gl.createProgram(); for (const [y, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;uniform float om;out vec2 v;void main(){v=vec2(p.x,p.y*om)*.5+.5;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, fs]]) { const z = gl.createShader(y); gl.shaderSource(z, s); gl.compileShader(z); if (!gl.getShaderParameter(z, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(z)); return null; } gl.attachShader(pr, z); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr); const u = Object.fromEntries(['a', 'b', 'gl0', 'kor', 'maat', 'plek', 'vorig', 'licht', 'trek', 'weef', 'om'].map(n => [n, gl.getUniformLocation(pr, n)])); ['a', 'b', 'gl0', 'kor'].forEach((n, i) => gl.uniform1i(u[n], i)); return { pr, u }; };
  const P1 = maak(GLOED), P2 = maak(FS); if (!P1 || !P2) return { aan: 0 };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const doek = (min, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return t; }, bij = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  const tex = [0, 1].map(() => doek(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE)), gt = doek(gl.LINEAR, gl.CLAMP_TO_EDGE), gf = gl.createFramebuffer();
  // de korrel wordt een keer gemaakt en verspringt daarna alleen nog. Hij sluit aan de randen op zichzelf aan
  const kt = doek(gl.LINEAR, gl.REPEAT); { const N = 256, R = 184, los = Float32Array.from({ length: R * R }, Math.random), d = new Uint8Array(N * N * 4), z = k => k * k * (3 - 2 * k); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * R / N, Y = y * R / N, i = X | 0, j = Y | 0, fx = z(X - i), fy = z(Y - j), q = (a, b) => los[(b % R) * R + a % R], n = (q(i, j) * (1 - fx) + q(i + 1, j) * fx) * (1 - fy) + (q(i, j + 1) * (1 - fx) + q(i + 1, j + 1) * fx) * fy; const o = (y * N + x) * 4; d[o] = (n + Math.random() * .55) / 1.55 * 255; d[o + 1] = los[((y * .6 | 0) * 7 + 3) % R * R + ((x * .6 | 0) * 5 + 1) % R] * 255; d[o + 3] = 255; } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); }
  const F = { aan: 1, c, om: 0, vol: 0, korrelT: 0, plek: [0, 0], trap: 0 }; const uit = () => { F.aan = 0; c.remove(); cv.style.opacity = ''; }; F.uit = uit; c.addEventListener('webglcontextlost', uit); cv.after(c); cv.style.opacity = 0; let gw = 0, gh = 0;
  F.teken = dt => {
    if (!F.aan) return; const s = F.trap ? .75 : 1, w = Math.round(W * s / 2) * 2, h = Math.round(H * s / 2) * 2; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; F.vol = 0; } F.om = 1 - F.om;
    bij(0, tex[F.om]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    bij(2, null); if (gw !== W >> 2 || gh !== H >> 2) { gw = W >> 2; gh = H >> 2; bij(1, gt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, gf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gt, 0); } bij(1, tex[F.vol ? 1 - F.om : F.om]);
    gl.useProgram(P1.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, gf); gl.viewport(0, 0, gw, gh); gl.uniform1f(P1.u.om, 1); gl.uniform2f(P1.u.maat, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    F.korrelT += dt; if (F.korrelT > 1 / 24) { F.korrelT %= 1 / 24; F.plek = [Math.random(), Math.random()].map(q => Math.round(q * 256) / 256); }      // de korrel verspringt 24 keer per seconde, zoals bij film
    const u = P2.u; gl.useProgram(P2.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); bij(2, gt); bij(3, kt); gl.uniform1f(u.om, -1); gl.uniform2f(u.maat, w, h); gl.uniform2f(u.plek, ...F.plek); gl.uniform1f(u.vorig, !F.trap && F.vol && dt < .06 ? .24 : 0); gl.uniform1f(u.licht, (P.vorm ? lerp(.98, 1.22, C.nacht) : 1.22) + .014 * Math.sin(tijd * 7.3) * Math.sin(tijd * 2.1)); gl.uniform1f(u.trek, .072); gl.uniform2f(u.weef, Math.sin(tijd * 3.1) * .00035, Math.sin(tijd * 4.7 + 1) * .0003); gl.drawArrays(gl.TRIANGLES, 0, 3); F.vol = 1;
  };
  // loopt het beeld onregelmatig, dan gaat de laag eerst een trap lichter en daarna helemaal weg. Rustig 30 beelden per seconde is geen haperen: dat doet een telefoon ook in de spaarstand
  let gem = 1 / 60, hort = 0, rust = 1.2; F.meet = dt => { if (!F.aan || window.FILMVAST || V0.rec) return; if ((rust -= dt) > 0) { gem = dt; return; } hort = lerp(hort, dt > .038 || Math.abs(dt - gem) > .006 ? 1 : 0, .03); gem = lerp(gem, dt, .06); if (hort > .3) { hort = 0; rust = .8; if (F.trap) uit(); else F.trap = 1; } };
  return F;
})();
// wat de kijker ziet: het filmdoek, of het gewone doek
const zicht = () => FILM.aan ? FILM.c : cv;

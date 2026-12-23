// het jaartal van klei komt uit de verte naar voren, houdt zich even in en knalt dan op de tel uit elkaar. Het maakt de geschreven zin af: "een knallend..." en dan 2027
'use strict';
const KNAL = { aan: 0, t0: 0, slag: 0, na: 2.5 }; let scherven = [];
const knalNieuw = () => { KNAL.aan = 0; scherven = []; };
const knalDuur = () => { const beat = 60 / (M ? M.S.bpm : 100); return (P.rustig ? 2.2 : 1.7) + beat * 4 + KNAL.na; };
// hoe groot de cijfers mogen worden zodat de rij net binnen beeld past
const knalMaat = () => Math.min(1.9, W * .485 / Math.max(...cijfers.map(l => Math.abs(l.x - W / 2) + l.e * .8)));
function knalBegin() {
  if (KNAL.aan || !cijfers.length) return; const beat = 60 / (M ? M.S.bpm : 100), kort = P.rustig ? 2.2 : 1.7, wacht = M && M.loopt ? (Math.ceil((tel + kort / beat) / 4) * 4 - tel) * beat : kort, D0 = D; KNAL.aan = 1; KNAL.t0 = tijd; KNAL.slag = tijd + wacht; cijfers.forEach(l => { l.zicht = 1; l.in = 0; l.muts = K.mutsen ? 1 : 0; }); later(wacht, () => D0 === D && knalBoem());
  if (!M) return; const V = M.V, t = nu(); V.zoef(t, .8); if (P.rustig || P.vorm) for (let i = 0; i < 6; i++) V.doos(t + wacht * (.3 + i * .11), M.toon([0, 2, 4, 7, 9, 11][i]), .5, 1); else for (let i = 0, x = .5; i < 14; i++, x *= .84) V.klap(t + wacht - beat * 2 * x * 2 * .98, .12 + i * .035); V.zoef(t + wacht - .35, 1);
}
function knalTeken(dt) {
  if (KNAL.aan === 1) {
    const k = stuk(tijd, KNAL.t0, KNAL.slag), F = knalMaat(), s = F * (.05 + .95 * veerop(stuk(k, 0, .55))) * (1 - .13 * zacht(stuk(k, .6, .86))) * (1 + .5 * stuk(k, .9, 1) ** 2), ril = (P.rustig ? 2 : 9) * stuk(k, .45, 1) ** 2, y0 = cijfers.reduce((a, l) => a + l.y, 0) / cijfers.length, cy = H * lerp(.5, MIDDEN, zacht(stuk(k, 0, .4)));
    gloed(W / 2, cy, W * .62 * s / F, P.vuur[1], .1 + .32 * stuk(k, .4, 1) ** 2);
    cijfers.forEach(l => { const { x, y } = l; l.x = W / 2 + (x - W / 2) * s + rnd(-ril, ril); l.y = cy + (y - y0) * s + rnd(-ril, ril); l.schaal = s; letter(l, dt); l.x = x; l.y = y; l.schaal = 1; });
  } else for (const l of cijfers) letter(l, dt);
}
// breekt een beeldje in stukken: een scheef raster, elk stuk met een randje ongeglazuurde klei
function breek(id, n = 4) {
  const nr = beeldnr(id, .5), b = sprite(id, nr), m = b.width, kl = document.createElement('canvas'), uit = []; kl.width = kl.height = n * 4; const kq = kl.getContext('2d', { willReadFrequently: true }); kq.drawImage(b, 0, 0, n * 4, n * 4); const al = kq.getImageData(0, 0, n * 4, n * 4).data;
  const P0 = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => [(i + (i % n ? rnd(-.33, .33) : 0)) / n * m, (j + (j % n ? rnd(-.33, .33) : 0)) / n * m]));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let vol = 0; for (let y = j * 4; y < j * 4 + 4; y++) for (let x = i * 4; x < i * 4 + 4; x++) vol += al[(y * n * 4 + x) * 4 + 3] > 90; if (vol < 2) continue;
    const p = [P0[j][i], P0[j][i + 1], P0[j + 1][i + 1], P0[j + 1][i]], x0 = Math.min(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), br = Math.max(...p.map(q => q[0])) - x0, ho = Math.max(...p.map(q => q[1])) - y0, c = document.createElement('canvas'), d = m * .022; c.width = Math.ceil(br + d * 2); c.height = Math.ceil(ho + d * 2); const q = c.getContext('2d');
    for (const [o, beeld] of [[d, tint(id, nr, '#d9b48c', .92)], [0, b]]) { q.save(); q.translate(-x0 + d * .4 + o, -y0 + d * .4 + o); q.beginPath(); p.forEach(([x, y], k) => k ? q.lineTo(x, y) : q.moveTo(x, y)); q.clip(); q.drawImage(beeld, 0, 0, m, m); q.restore(); }
    uit.push({ c, x: (x0 + br / 2) / m - .5, y: (y0 + ho / 2) / m - .5, m });
  }
  return uit;
}
function knalBoem() {
  KNAL.aan = 2; const zachtjes = P.rustig ? .32 : 1, F = knalMaat() * 1.3, cy = H * MIDDEN;
  cijfers.forEach((l, i) => {
    const b = l.b * F, X = W / 2 + (l.x - W / 2) * F, vuur = (x, y, b, c, s, extra = 0, huis = null) => scherven.push({ c, s, x, y, huis, vx: ((x - W / 2) * 2.1 + rnd(-380, 380)) * zachtjes, vy: ((y - cy) * 2.6 + rnd(-900, 60) - extra) * zachtjes, z: 0, vz: rnd(-.25, 1.15) * zachtjes, h: 0, vh: rnd(-7, 7) * zachtjes, t: 0, d: rnd(1.7, 2.6) / (zachtjes * .5 + .5) });
    for (const q of breek(l.id)) vuur(X + q.x * b, cy + q.y * b, b, q.c, b / q.m, 0, { l, x: q.x * l.b, y: q.y * l.b, s: l.b / q.m, t: (P.rustig ? 1.5 : 1.25) + i * .13 }); if (K.mutsen) { const c = sprite('muts'); vuur(X, cy - l.e * F, b, c, l.e * F * 1.1 / c.width, 700); } l.zicht = 0; l.muts = 0;
    if (!P.vorm) later(i * .13, () => vuurwerk(W * [.2, .74, .42, .86][i % 4], H * [.2, .14, .42, .4][i % 4], rnd(130, 190), l.id));
  });
  scherven.sort((a, b) => a.vz - b.vz); schok = P.rustig ? 3 : 34; gloedflits = P.rustig ? .15 : .55; rimpel(W / 2, cy, 2.4); golf.x = W / 2; golf.y = cy; golf.t = 0; golf.k = 1.4; if (!P.vorm) { confetti(W / 2, cy, 70, P.rustig ? 500 : 1500); inkt(W / 2, cy, P.vuur[0], 1, .14); if (!P.rustig) for (const l of cijfers) pluim(W / 2 + (l.x - W / 2) * F, cy, '#fff2e0', 4, 14); }
  if (!M) return; M.rond(KNAL.na + LICHT.delen.slice(LICHT.delen.findIndex(d => d.knal) + 1).reduce((s, d) => s + (d.blijft ? d.schrijft : d.duur), 0)); const V = M.V, t = nu(); if (P.rustig || P.vorm) { [0, 4, 7, 11].forEach((d, i) => V.doos(t + i * .05, M.toon(d), .9, 2.2)); V.boing(t, .4, .5); } else { V.knal(t, .5); V.knal(t + .06, .3); V.knetter(t + .12, .8, .7); V.boing(t, .8, .45); if (P.trein) V.hoorn(t + .05, .6); }
}
// de stukken vliegen langs de lens, dus deze komen over alles heen. Daarna keren ze terug en vormen weer het jaartal, voor het eindbeeld
function knalHeel(l) { if (l.zicht) return; l.zicht = 1; l.vs = -8; l.hit = 1; l.muts = K.mutsen ? .01 : 0; const i = l.i % 4; if (!P.vorm) confetti(l.x, l.y, 6, 420); if (M) { M.V.doos(nu(), M.toon([0, 4, 7, 12][i]), .8, 1.4); M.V.plop(nu(), .5, 60 + i * 4); } }
function scherfTeken(dt, zw) {
  if (!scherven.length) return; const zwaar = P.rustig ? 90 : 1500; for (const s of scherven) { s.t += dt; s.vy += zwaar * zw * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.h += s.vh * dt; const q = s.huis, t = q ? zacht(stuk(s.t, q.t, q.t + .8)) : 0, m = lerp(s.s * Math.max(.25, 1 + s.z), q ? q.s : 0, t), k = lerp(Math.cos(s.t * s.vh * .8), 1, t); if (q) { s.d = q.t + .8; if (s.t >= s.d) knalHeel(q.l); } g.save(); g.globalAlpha = q ? 1 : 1 - stuk(s.t, s.d - .5, s.d); g.translate(lerp(s.x + (s.x - W / 2) * s.z * .3, q ? q.l.x + q.x : 0, t), lerp(s.y, q ? q.l.y + q.y : 0, t)); g.rotate(s.h * (1 - t)); g.scale(m * (.35 + .65 * Math.abs(k)), m); g.drawImage(s.c, -s.c.width / 2, -s.c.height / 2); g.restore(); } scherven = scherven.filter(s => s.t < s.d);
}

// hoe ver nog? Een rij ballen van klei met aan het eind een klein cadeau. Elke tik zet er een in het licht, het cadeau groeit en rammelt steeds harder, en na de laatste springt het open. Zonder tekst
'use strict';
const TEL = { k: 0, op: [], x: 0, y: 0, weg: 0 }; const tellerNieuw = () => { TEL.k = TEL.weg = 0; TEL.op.length = 0; };
function teller(dt) {
  const bezig = fase === 'spel' || fase === 'wacht'; TEL.k = lerp(TEL.k, bezig ? 1 : 0, 1 - Math.exp(-dt * (bezig ? 5 : 7))); if (TEL.k < .01) return;
  const n = D.taps, y = H * .945 + (1 - TEL.k) * 130, x0 = W * .05, stap = W * .76 / n, r = Math.min(72, stap * .92), wacht = tijd - laatst, nu1 = fase === 'spel' && tijd >= mag; g.save(); { const q = g.createLinearGradient(0, y - 120, 0, H); q.addColorStop(0, P.diep + '00'); q.addColorStop(1, P.diep + 'b0'); g.globalAlpha = P.vorm && C.nacht < .5 ? .25 : 1; g.fillStyle = q; g.fillRect(0, y - 120, W, H); g.globalAlpha = 1; }
  for (let i = 0; i < n; i++) {
    const aan = i < tikken, o = TEL.op[i] = lerp(TEL.op[i] || 0, aan ? 1 : 0, 1 - Math.exp(-dt * 7)), volgt = i === tikken && nu1, hop = volgt ? Math.abs(Math.sin(tijd * 4.2)) * Math.min(1, .35 + wacht * .22) : aan ? (1 - o) * 1.6 : 0, x = x0 + stap * (i + .5), Y = y + Math.sin(i * 2.1) * 7 - hop * 24, id = ['bal0', K.bal[0], 'bal1'][i % 3], b = r * (.66 + .36 * veerop(o) + (volgt ? .2 : 0)) * 1.25;
    if (volgt) { TEL.x = x; TEL.y = Y; gloed(x, Y, b * 1.1, '#ffe2a0', .3 + .3 * hop); } if (o > .05) gloed(x, Y, b * 1.15, P.vuur[i % P.vuur.length], .45 * o); zetSchim(id, x + 4, Y + 9 + hop * 14, b, undefined, .6); g.save(); g.translate(x, Y); g.rotate(Math.sin(i * 1.7) * .5 + (1 - o) * -1.2 + (volgt ? Math.sin(tijd * 4.2) * .12 : 0)); if (o < .98) g.drawImage(tint(id, 0, P.diep, volgt ? .25 : .66), -b / 2, -b / 2, b, b); if (o > .02) { g.globalAlpha = o; g.drawImage(sprite(id), -b / 2, -b / 2, b, b); } g.restore();
  }
  const v = tikken / n, x = W * .885, b = (112 + 46 * v), tril = Math.sin(tijd * 34) * .05 * v * v * (Math.sin(tijd * 2.6) > .1 ? 1 : .15), spring = Math.abs(Math.sin(tijd * 3)) * v * 7, Y = y - 12 - spring; if (fase === 'wacht' || !bezig) TEL.weg += dt; const u = TEL.weg; gloed(x, Y, b * (.75 + v * .5 + u), P.vuur[1], .16 + .5 * v + Math.min(.3, u)); if (u < .05) zetSchim(P.vorm ? 'v_kei' : 'doos_' + D.stijl, x + 5, Y + 12, b, undefined, .6);
  if (P.vorm) { ding('v_kei', x, Y + b * .12, b * .8, { rot: tril, sch: 0 }); ding('v_boog', x, Y - b * .16 - u * 420, b * .72, { rot: tril * 2 + u * 6, sch: 0 }); } else { const [dy] = CADEAU[D.stijl]; ding('doos_' + D.stijl, x, Y, b, { rot: tril, sch: 0 }); ding('deksel_' + D.stijl, x - u * 160, Y - b * dy - spring * .7 - Math.min(u, .8) * 620, b, { rot: tril * 1.8 - u * 6, sch: 0 }); }
  g.restore();
}

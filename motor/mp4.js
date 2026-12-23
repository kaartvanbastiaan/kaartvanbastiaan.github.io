// telefoons nemen op in losse brokjes (fragmented mp4). WhatsApp en sommige galerijen lezen daarvan alleen het eerste brokje, dus na een paar seconden is het filmpje op.
// Dit zet dezelfde beelden en hetzelfde geluid om naar een gewone mp4 met een inhoudsopgave voorin, zonder iets opnieuw te coderen
'use strict';
async function heelMp4(blob) {
  if (!blob || !/mp4/.test(blob.type)) return blob;
  try {
    const u = new Uint8Array(await blob.arrayBuffer()), dv = new DataView(u.buffer), u32 = o => dv.getUint32(o), u64 = o => u32(o) * 4294967296 + u32(o + 4), naam = o => String.fromCharCode(...u.subarray(o, o + 4));
    const dozen = (o, eind) => { const uit = []; while (o + 8 <= eind) { let n = u32(o), h = 8; if (n === 1) { n = u64(o + 8); h = 16; } if (!n) n = eind - o; if (n < h || o + n > eind) break; uit.push({ t: naam(o + 4), o, b: o + h, e: o + n }); o += n; } return uit; };
    const kind = (d, ...pad) => pad.reduce((d, t) => d && dozen(d.b, d.e).find(q => q.t === t), d), top = dozen(0, u.length), moov = top.find(d => d.t === 'moov'), mvex = moov && kind(moov, 'mvex'); if (!mvex) return blob;
    const S = {}; for (const tr of dozen(moov.b, moov.e).filter(d => d.t === 'trak')) {
      const tk = kind(tr, 'tkhd'), md = kind(tr, 'mdia', 'mdhd'), v = u[md.b], el = kind(tr, 'edts', 'elst'), id = u32(tk.b + (u[tk.b] ? 20 : 12)); let begin = 0;
      if (el) { const v1 = u[el.b], n = u32(el.b + 4); for (let i = 0; i < n; i++) { const p = el.b + 8 + i * (v1 ? 20 : 12), hoog = v1 ? u32(p + 8) : 0, laag = v1 ? u32(p + 12) : u32(p + 4); if (laag !== 0xffffffff && !(hoog >>> 31)) begin = laag; } }
      S[id] = { id, staart: u.slice(tk.e - 52, tk.e), schaal: u32(md.b + (v ? 20 : 12)), taal: u.slice(md.e - 4, md.e), hdlr: kind(tr, 'mdia', 'hdlr'), minf: kind(tr, 'mdia', 'minf'), begin, s: [], brok: [] };
    }
    const vast = {}; for (const x of dozen(mvex.b, mvex.e)) if (x.t === 'trex') vast[u32(x.b + 4)] = { duur: u32(x.b + 12), maat: u32(x.b + 16), vlag: u32(x.b + 20) };
    for (const mf of top.filter(d => d.t === 'moof')) {
      let vorig = mf.o; for (const tf of dozen(mf.b, mf.e).filter(d => d.t === 'traf')) {
        const h = kind(tf, 'tfhd'), hv = u32(h.b) & 0xffffff, T = S[u32(h.b + 4)], X = { ...vast[u32(h.b + 4)] }; let p = h.b + 8, basis = hv & 0x20000 ? mf.o : vorig; if (hv & 1) { basis = u64(p); p += 8; } if (hv & 2) p += 4; if (hv & 8) { X.duur = u32(p); p += 4; } if (hv & 16) { X.maat = u32(p); p += 4; } if (hv & 32) X.vlag = u32(p);
        const td = kind(tf, 'tfdt'), L = T.s.at(-1); let tijd = td ? u[td.b] ? u64(td.b + 4) : u32(td.b + 4) : L ? L.t + L.d : 0, plek = basis;
        for (const r of dozen(tf.b, tf.e).filter(d => d.t === 'trun')) { const v = u32(r.b) & 0xffffff, n = u32(r.b + 4); let q = r.b + 8, eerste = -1; if (v & 1) { plek = basis + dv.getInt32(q); q += 4; } if (v & 4) { eerste = u32(q); q += 4; } const van = plek; for (let i = 0; i < n; i++) { let d = X.duur, m = X.maat, f = i || eerste < 0 ? X.vlag : eerste, c = 0; if (v & 256) { d = u32(q); q += 4; } if (v & 512) { m = u32(q); q += 4; } if (v & 1024) { f = u32(q); q += 4; } if (v & 2048) { c = dv.getInt32(q); q += 4; } T.s.push({ t: tijd, d, m, c, sleutel: !(f & 0x10000) }); tijd += d; plek += m; } if (n) T.brok.push({ van, tot: plek, n }); vorig = plek; }
      }
    }
    const sporen = Object.values(S).filter(T => T.s.length); if (!sporen.length || sporen.some(T => T.brok.some(b => b.tot > u.length))) return blob;
    // tellen de brokken niet precies op, dan krijgt het laatste beeld van een brok de rest
    for (const T of sporen) { T.s.forEach((s, i) => { const n = T.s[i + 1]; if (n) s.d = Math.max(0, n.t - s.t); }); T.start = T.s[0].t / T.schaal; T.duur = T.s.reduce((a, s) => a + s.d, 0); } const nul = Math.min(...sporen.map(T => T.start)), MS = 1000;
    const g4 = (...n) => { const b = new Uint8Array(n.length * 4), w = new DataView(b.buffer); n.forEach((x, i) => w.setUint32(i * 4, x >>> 0)); return b; }, plak = d => { const n = d.reduce((a, b) => a + b.length, 0), b = new Uint8Array(n); let o = 0; for (const x of d) { b.set(x, o); o += x.length; } return b; }, doos = (t, ...d) => { const b = plak(d); return plak([g4(b.length + 8), new TextEncoder().encode(t), b]); }, stuk = d => u.subarray(d.o, d.e), lijst = (rij, f) => { const uit = []; for (const s of rij) { const v = f(s); if (uit.length && uit.at(-1)[1] === v) uit.at(-1)[0]++; else uit.push([1, v]); } return uit; };
    const brokken = sporen.flatMap(T => T.brok.map((b, i) => ({ T, i, ...b }))).sort((a, b) => a.van - b.van), lang = T => Math.round((T.duur - (T.s.some(s => s.c) ? 0 : T.begin)) / T.schaal * MS), later = T => Math.round((T.start - nul) * MS), totaal = Math.max(...sporen.map(T => lang(T) + later(T)));
    const kop = plekken => doos('moov', doos('mvhd', g4(0, 0, 0, MS, totaal, 0x10000, 0x1000000, 0, 0, 0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000, 0, 0, 0, 0, 0, 0, Math.max(...sporen.map(T => T.id)) + 1)), ...sporen.map(T => {
      const tt = lijst(T.s, s => s.d), ct = lijst(T.s, s => s.c), sl = T.s.flatMap((s, i) => s.sleutel ? [i + 1] : []), sc = []; T.brok.forEach((b, i) => { if (!sc.length || sc.at(-1)[1] !== b.n) sc.push([i + 1, b.n, 1]); }); const rust = later(T) > 0 ? [later(T), -1, 0x10000] : [], el = [...rust, lang(T), T.begin, 0x10000], stbl = doos('stbl', stuk(kind(T.minf, 'stbl', 'stsd')), doos('stts', g4(0, tt.length, ...tt.flat())), ...(ct.length > 1 || ct[0][1] ? [doos('ctts', g4(ct.some(c => c[1] < 0) ? 0x1000000 : 0, ct.length, ...ct.flat()))] : []), ...(sl.length < T.s.length ? [doos('stss', g4(0, sl.length, ...sl))] : []), doos('stsc', g4(0, sc.length, ...sc.flat())), doos('stsz', g4(0, 0, T.s.length, ...T.s.map(s => s.m))), doos('stco', g4(0, T.brok.length, ...T.brok.map((b, i) => plekken.get(T.id + '.' + i) || 0))));
      return doos('trak', doos('tkhd', g4(3, 0, 0, T.id, 0, lang(T) + later(T), 0, 0), T.staart), doos('edts', doos('elst', g4(0, el.length / 3, ...el))), doos('mdia', doos('mdhd', g4(0, 0, 0, T.schaal, T.duur), T.taal), stuk(T.hdlr), doos('minf', ...dozen(T.minf.b, T.minf.e).filter(d => d.t !== 'stbl').map(stuk), stbl)));
    }));
    const ftyp = doos('ftyp', new TextEncoder().encode('isom'), g4(512), new TextEncoder().encode('isomiso2avc1mp41')), plekken = new Map(); let o = ftyp.length + kop(plekken).length + 8; const voor = o; for (const b of brokken) { plekken.set(b.T.id + '.' + b.i, o); o += b.tot - b.van; }
    return new Blob([ftyp, kop(plekken), g4(o - voor + 8), new TextEncoder().encode('mdat'), ...brokken.map(b => u.subarray(b.van, b.tot))], { type: 'video/mp4' });
  } catch (e) { console.warn('mp4 niet omgezet', e); return blob; }
}

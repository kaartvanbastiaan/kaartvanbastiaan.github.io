// de kaart zit helemaal in de link, achter het #. Dat deel gaat nooit naar een server en staat dus ook niet op GitHub.
'use strict';
const LIJST = { soort: ['kerst', 'nieuwjaar', 'verjaardag', 'geboorte', 'bedankt'], stijl: ['nacht', 'rood', 'ijs', 'bont', 'schranz', 'zweef', 'vorm', 'gabber'], schrift: ['goud', 'glazuur', 'licht', 'water'] };
const nieuwId = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
// de link leest als #voor-Femke/kort. Het eerste deel is alleen voor het oog, alles staat in het stuk na de streep. De 0 aan het eind houdt WhatsApp ervan af het laatste teken weg te laten
const kaal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
const naar64 = u => { let b = ''; for (const c of u) b += String.fromCharCode(c); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const inBytes = s => new TextEncoder().encode(s), uitBytes = u => new TextDecoder().decode(u);
const kopstuk = (v, k) => v + k.id.slice(0, 6) + [LIJST.soort.indexOf(k.soort), LIJST.stijl.indexOf(k.stijl), k.taps, (k.slot ? 1 : 0) + 2 * Math.max(0, LIJST.schrift.indexOf(k.schrift))].map(n => n.toString(36)).join('') + k.naam + '\u0001';
// een kaart met cijfers begint met 3 in plaats van 2. Naam en stijl blijven leesbaar voor het openingsscherm, de wens en de afzender zijn versleuteld.
// Vier cijfers houden nieuwsgierige mensen tegen, geen inbreker: wie de link heeft, kan met geduld en een programmaatje alle 10.000 codes proberen
async function sleutel(cijfers, id) { const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: inBytes('kaart' + id), iterations: 600000 }, await crypto.subtle.importKey('raw', inBytes(cijfers), 'PBKDF2', false, ['deriveBits']), 352); return { key: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), iv: b.slice(32) }; }
async function pakIn(k) {
  const rest = [k.van || '', k.tekst || ''].join('\u0001'); let u;
  if (k.cijfers) { const kop = inBytes(kopstuk('3', k)), { key, iv } = await sleutel(k.cijfers, k.id), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: kop }, key, inBytes(rest))); u = new Uint8Array([...kop, ...c]); }
  else u = inBytes(kopstuk('2', k) + rest);
  return 'voor-' + (kaal(k.naam) || 'jou') + '/' + naar64(u) + '0';
}
const metTekst = (k, rest) => { const [van = '', tekst = ''] = rest.split('\u0001'); return { ...k, van: van.slice(0, 60), tekst: tekst.slice(0, 240) }; };
function pakUit(h) {
  try {
    const c = h.replace(/^.*\//, '').replace(/[^A-Za-z0-9_-].*$/, '').slice(0, -1), u = Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0)), n = u.indexOf(1) + 1, d = uitBytes(u.slice(0, n - 1)); if (!n || !/^[23]/.test(d)) return null;
    const [o, y, t, f] = [...d.slice(7, 11)].map(q => parseInt(q, 36)), k = { id: d.slice(1, 7), soort: LIJST.soort[o], stijl: LIJST.stijl[y], taps: clamp(t || 12, 3, 20), slot: (f & 1) === 1, schrift: LIJST.schrift[f >> 1] || 'goud', naam: d.slice(11).slice(0, 40) };
    return d[0] === '3' ? { ...k, van: '', tekst: '', dicht: { kop: u.slice(0, n), rest: u.slice(n) } } : metTekst(k, uitBytes(u.slice(n)));
  } catch (e) { return null; }
}
// geeft de hele kaart terug, of null als de cijfers niet kloppen
async function ontsluit(k, cijfers) { const { key, iv } = await sleutel(cijfers, k.id); try { const { dicht, ...open } = k; return metTekst(open, uitBytes(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: dicht.kop }, key, dicht.rest))); } catch (e) { return null; } }

// opent de kaart uit de link, en vraagt eerst de vier cijfers als de maker dat zo heeft ingesteld
'use strict';
const onthoud = (id, c) => { try { if (c) localStorage.setItem('kaart-' + id, c); return localStorage.getItem('kaart-' + id); } catch (e) { return null; } };
async function openKaart(soort) {
  const oud = $('cijfers'); if (oud) oud.remove(); const k = pakUit(location.hash); if (!k) return speel({ id: soort, soort, stijl: '', taps: 12, slot: false, naam: '', van: '', tekst: '' }); if (!k.dicht) return speel(k);
  const weet = onthoud(k.id), klaar = weet && await ontsluit(k, weet); if (klaar) return speel(klaar);
  await speel({ ...k, slot: false }); vraagCijfers(k);
}
function vraagCijfers(k) {
  const f = document.createElement('form'); f.id = 'cijfers'; f.noValidate = true;
  f.innerHTML = '<label for="cijferveld"></label><div class="vakjes"><i></i><i></i><i></i><i></i><input id="cijferveld" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="cijferuitleg"></div><small id="cijferuitleg" role="status">Ze blijven op je eigen telefoon.</small>';
  f.querySelector('label').textContent = k.naam + ', deze kaart gaat open met de laatste vier cijfers van je telefoonnummer.'; $('vak').append(f); const v = $('cijferveld'), vak = [...f.querySelectorAll('i')], zeg = t => { $('cijferuitleg').textContent = t; }; let bezig = false;
  const teken = () => vak.forEach((e, i) => { e.textContent = v.value[i] || ''; e.className = i === v.value.length ? 'nu' : ''; }); teken();
  const kijk = async () => { if (bezig || v.value.length < 4) return; bezig = true; zeg('Even kijken'); if (!(window.crypto && crypto.subtle)) { zeg('Open deze kaart in Safari of Chrome.'); bezig = false; return; } const c = v.value, open = await ontsluit(k, c); bezig = false; if (!f.isConnected) return; if (open) { onthoud(k.id, c); v.blur(); f.remove(); speel(open); return; } v.value = ''; teken(); zeg('Dat klopt niet. Probeer het nog een keer.'); f.classList.remove('mis'); void f.offsetWidth; f.classList.add('mis'); };
  v.addEventListener('input', () => { v.value = v.value.replace(/\D/g, '').slice(0, 4); teken(); kijk(); }); f.addEventListener('submit', e => { e.preventDefault(); kijk(); });
}

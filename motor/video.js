// het einde wordt vanzelf opgenomen, vanaf de laatste tik. Zo blijft het filmpje kort en licht om door te sturen. Daarna: bewaren, en desgewenst op slot (per telefoon en browser)
'use strict';
const V0 = { rec: null, kopie: null, delen: [], url: '', bestand: null };
const soortVideo = () => ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1.4D0028,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
function startVideo() {
  V0.rec = null; V0.delen = []; const soort = soortVideo(); if (!soort || !cv.captureStream) return;
  // de opname loopt via een kleiner doek, 30 keer per seconde. Het beeld op het scherm blijft scherp, en een telefoon heeft bijna de helft minder te verwerken. Voor WhatsApp is dit formaat ruim genoeg
  const band = document.createElement('canvas'), q = band.getContext('2d', { alpha: false }); band.width = 540; band.height = Math.round(H * .375) * 2; let sinds = 1; V0.kopie = dt => { if ((sinds += dt) < .03) return; sinds = 0; q.drawImage(zicht(), 0, 0, band.width, band.height); }; V0.kopie(0);
  try { const st = band.captureStream(30), uit = M.ac.createMediaStreamDestination(); M.eind.connect(uit); uit.stream.getAudioTracks().forEach(t => st.addTrack(t)); const delen = [], rec = new MediaRecorder(st, { mimeType: soort, videoBitsPerSecond: 2400000, audioBitsPerSecond: 128000 }); rec.ondataavailable = e => { if (e.data.size) delen.push(e.data); }; rec.klaar = new Promise(ok => { rec.onstop = () => { st.getTracks().forEach(t => t.stop()); ok(delen.length ? new Blob(delen, { type: soort.split(';')[0] }) : null); }; }); rec.onerror = () => { V0.stuk = 1; }; rec.start(1000); V0.rec = rec; } catch (e) { V0.rec = null; console.warn('geen video', e); }
}
const wacht = () => { if (V0.rec && V0.rec.state === 'recording') try { V0.rec.pause(); } catch (e) {} };      // ligt de telefoon even weg, dan staat de opname stil
const hervat = () => { if (V0.rec && V0.rec.state === 'paused') try { V0.rec.resume(); } catch (e) {} };
function stopVideo() { if (V0.rec && V0.rec.state !== 'inactive') try { V0.rec.stop(); } catch (e) {} V0.rec = V0.kopie = null; }
async function eindVideo() { const r = V0.rec; V0.kopie = null; if (!r) return null; if (r.state !== 'inactive') r.stop(); const b = await Promise.race([r.klaar, new Promise(ok => setTimeout(ok, 6000, null))]); V0.rec = null; return b && b.size > 20000 ? heelMp4(b) : null; }
// ---- bewaren op dit toestel
const db = () => new Promise((ok, nee) => { const r = indexedDB.open('kaarten', 1); r.onupgradeneeded = () => r.result.createObjectStore('video'); r.onsuccess = () => ok(r.result); r.onerror = () => nee(r.error); });
const doe = async (mode, f) => { const d = await db(); try { return await new Promise((ok, nee) => { const t = d.transaction('video', mode), r = f(t.objectStore('video')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nee(t.error); }); } finally { d.close(); } };
async function bewaarVideo(id, b) { try { const buf = await b.arrayBuffer(); await doe('readwrite', s => s.put({ buf, type: b.type }, id)); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} } catch (e) { console.warn('video niet bewaard, dus ook geen slot', e); } }
async function opSlot(id) { try { const r = await doe('readonly', s => s.get(id)); return r ? new Blob([r.buf], { type: r.type }) : null; } catch (e) { return null; } }
// ---- het eindscherm
function eindscherm(b, terug) {
  if (V0.url) URL.revokeObjectURL(V0.url); V0.url = b ? URL.createObjectURL(b) : ''; V0.bestand = b ? new File([b], 'kaart-voor-' + (D.naam.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'jou') + (b.type.includes('mp4') ? '.mp4' : '.webm'), { type: b.type }) : null;
  $('bewaar').hidden = !b; $('opnieuw').hidden = !!(b && D.slot && !D.proef); $('kijk').hidden = !b || !$('opnieuw').hidden; $('einde').hidden = false; if (terug && b) toonVideo();
}
function toonVideo() { const v = $('film'); v.src = V0.url; $('terug').hidden = false; $('kijk').hidden = true; M && M.ac.suspend(); v.play().catch(() => { $('kijk').hidden = false; }); }
$('kijk').onclick = toonVideo; $('film').onclick = e => { const v = $('film'); v.paused ? v.play() : v.pause(); };
$('opnieuw').onclick = () => { $('film').pause(); speel(D, { proef: D.proef, klaar: D.klaar }); };
$('bewaar').onclick = () => geef(V0.bestand);
// geeft een bestand af: op een telefoon via het deelmenu, anders als download. text gaat mee als onderschrift waar dat kan
async function geef(f, text) {
  if (!f) return; if (window.claude && claude.use) { try { const d = await claude.use('downloads'); if (d) { await d.save({ filename: f.name, data: f }); return; } } catch (e) {} }      // alleen op de testlink
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share(text ? { files: [f], text } : { files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }      // telefoon: het deelmenu, met 'bewaar video' en WhatsApp
  const a = document.createElement('a'); a.href = f === V0.bestand ? V0.url : URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove();
}

// laat de maker weten dat een kaart is geopend en uitgespeeld. Er gaat alleen een kaartcode en een tijd naar het lijstje van de maker: geen naam, geen wens, geen nummer
// form = de code uit het adres van het Google-formulier, veld = het nummer na entry. Leeg = er gaat niets weg
'use strict';
const SEIN = { form: '1FAIpQLSfVXzJ4AqaXZlKr4bxJVLo3srR7NjrnuncSAAxxNYaL1m_VUw', veld: '1412486607' };
function seintje(k, wat) {
  if (!SEIN.form || !k || !/^[a-z2-9]{6}$/.test(k.id)) return; const s = 'sein-' + k.id + wat; try { if (localStorage.getItem(s)) return; } catch (e) {}
  const stuur = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', stuur); fetch('https://docs.google.com/forms/d/e/' + SEIN.form + '/formResponse', { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: new URLSearchParams({ ['entry.' + SEIN.veld]: [k.id, wat, Date.now()].join(' ') }) }).then(() => { try { localStorage.setItem(s, 1); } catch (e) {} }, () => {}); };
  if (document.hidden) document.addEventListener('visibilitychange', stuur); else stuur();
}

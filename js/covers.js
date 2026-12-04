/* Cuerda · portadas de las canciones.
   Se buscan una sola vez en el catálogo público de iTunes (no necesita cuenta) y se guardan en el dispositivo. */
'use strict';
(function () {
  const KEY = 'cuerda.covers2', MAX = 600, RETRY = 6 * 3600e3;
  try { localStorage.removeItem('cuerda.covers'); } catch (e) { }
  let map = {}; try { map = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { map = {}; }
  const save = () => { try { const ks = Object.keys(map); if (ks.length > MAX) ks.slice(0, ks.length - MAX).forEach(k => delete map[k]); localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) { } };
  const k = (t, a) => (String(t) + '|' + String(a || '')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  const clean = s => String(s || '').replace(/\(.*?\)|\[.*?\]|-\s*(remaster|live|en vivo).*$/ig, '').replace(/\b(feat|ft)\..*$/i, '').trim();
  let n = 0, active = 0; const queue = [];
  function jsonp(url) {
    return new Promise(res => {
      const cb = '__cv' + (++n), sc = document.createElement('script'); let done = false;
      const end = v => { if (done) return; done = true; delete window[cb]; sc.remove(); res(v); };
      window[cb] = d => end(d); sc.onerror = () => end(null); setTimeout(() => end(null), 12000);
      sc.src = url + '&callback=' + cb; document.head.appendChild(sc);
    });
  }
  async function fetchOne(t, a) {
    const term = encodeURIComponent((clean(t) + ' ' + clean(a).split(',')[0]).trim());
    const d = await jsonp(`https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=3`);
    const r = d && d.results && (d.results.find(x => a && x.artistName && x.artistName.toLowerCase().includes(clean(a).split(',')[0].toLowerCase().slice(0, 8))) || d.results[0]);
    if (r && r.artworkUrl100) return r.artworkUrl100.replace('100x100bb', '300x300bb');
    // Respaldo: catálogo público de Deezer
    const z = await jsonp(`https://api.deezer.com/search?q=${term}&limit=3&output=jsonp`);
    const zr = z && z.data && (z.data.find(x => a && x.artist && x.artist.name.toLowerCase().includes(clean(a).split(',')[0].toLowerCase().slice(0, 8))) || z.data[0]);
    return zr && zr.album ? (zr.album.cover_medium || zr.album.cover || '') : (d || z ? '' : null);
  }
  function pump() {
    while (active < 3 && queue.length) {
      const job = queue.shift(); active++;
      fetchOne(job.t, job.a).then(url => { map[job.key] = url ? url : { x: Date.now() }; save(); delete pending[job.key]; job.done.forEach(f => f(url || '')); }).finally(() => { active--; pump(); });
    }
  }
  const pending = {};
  function get(t, a) {
    const key = k(t, a), v = map[key]; if (typeof v === 'string') return Promise.resolve(v); if (v && Date.now() - v.x < RETRY) return Promise.resolve('');
    if (pending[key]) return pending[key];
    return pending[key] = new Promise(res => { queue.push({ t, a, key, done: [res] }); pump(); });
  }
  const cached = (t, a) => { const v = map[k(t, a)]; return typeof v === 'string' ? v : undefined; };
  // Pinta las portadas de todos los elementos con data-cover-t que estén en pantalla
  function paint(root = document) {
    root.querySelectorAll('[data-cover-t]:not([data-cv])').forEach(el => {
      el.dataset.cv = '1';
      const set = url => { if (!url) return; const im = new Image(); im.onload = () => { el.style.backgroundImage = `url("${url}")`; el.classList.add('cover'); }; im.src = url; };
      const c = cached(el.dataset.coverT, el.dataset.coverA); if (c) return set(c);
      get(el.dataset.coverT, el.dataset.coverA).then(set);
    });
  }
  let raf = 0; const obs = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => paint()); });
  window.addEventListener('DOMContentLoaded', () => { obs.observe(document.body, { childList: true, subtree: true }); paint(); });
  window.Covers = { get, cached, paint };
})();

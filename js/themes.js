/* Cuerda · paletas: siempre claras, cada una con varios colores que conviven */
'use strict';
(function () {
  // [nombre, familia, fondo, tinta, principal, secundario, acento, suave, degradado del encabezado]
  const T = {};
  const add = (id, name, fam, bg, ink, pri, sec, acc, soft, hero, bar) => T[id] = { id, name, fam, bg, ink, pri, sec, acc, soft, hero, bar: bar || `linear-gradient(90deg,${pri},${sec})` };
  // Paleta de marca: la que ves al abrir Cuerda por primera vez (coral, turquesa y sol: alegre y para todos)
  add('cuerda', 'Cuerda original', 'Original', '#fffaf6', '#1f2233', '#ff5a5f', '#12b5c9', '#ffb627', '#ffe6e2', 'linear-gradient(120deg,#ffe1dc,#fff3d6 45%,#d7f5f7)', 'linear-gradient(90deg,#ff5a5f,#ffb627,#12b5c9)');
  add('algodon', 'Algodón de azúcar', 'Pastel', '#fff6fb', '#2b1a2a', '#d94c94', '#8a78ef', '#29b7cc', '#fde3f1', 'linear-gradient(120deg,#ffd6ec,#e9ddff 55%,#d4f3fb)');
  add('lavanda', 'Lavanda y miel', 'Pastel', '#f8f4ff', '#231a36', '#7450e6', '#e0a21a', '#e2629a', '#ece4ff', 'linear-gradient(120deg,#e3d6ff,#fff0cc 70%,#ffe1ee)');
  add('sakura', 'Sakura', 'Pastel', '#fff7f9', '#2a1a20', '#d1517a', '#4f8d68', '#c0951d', '#ffe3eb', 'linear-gradient(120deg,#ffd9e4,#fff3f6 50%,#ddf1e4)');
  add('rosaoro', 'Rosa y oro', 'Elegante', '#fff8f5', '#2b1b1c', '#bf4f76', '#b8902f', '#7466d4', '#fbe5e9', 'linear-gradient(120deg,#fbd6df,#fff2dc 60%,#f6e7ff)');
  add('frutos', 'Frutos rojos', 'Dulce', '#fff5f7', '#2a161c', '#c42f5a', '#7c4fd6', '#f08a43', '#ffe0e7', 'linear-gradient(120deg,#ffd0dc,#eadcff 55%,#ffe3cf)');
  add('oceano', 'Océano Pacífico', 'Agua', '#f0f8fc', '#10243a', '#1e72cf', '#13a596', '#f07b4e', '#dcecf8', 'linear-gradient(120deg,#cfe6ff,#d4f5ef 60%,#ffe6da)');
  add('glaciar', 'Glaciar', 'Agua', '#f3fafd', '#13283a', '#27709a', '#5bb8d8', '#8a7cf2', '#dff0f7', 'linear-gradient(120deg,#d6eef8,#eef8ff 50%,#e7e2ff)');
  add('bosque', 'Bosque de niebla', 'Naturaleza', '#f3f8f2', '#16281c', '#33845a', '#b78a2e', '#4f7fc0', '#dfeee2', 'linear-gradient(120deg,#d5ecd9,#f4efd9 60%,#dbe7f6)');
  add('plata', 'Plata y azul', 'Elegante', '#f5f7fa', '#18222f', '#31548a', '#6f8fb8', '#df6b52', '#e3e9f2', 'linear-gradient(120deg,#dde6f2,#f4f7fb 50%,#fde4dc)');
  add('tierra', 'Tierra andina', 'Naturaleza', '#fbf6ef', '#2b1d15', '#ad4530', '#cf9330', '#2a7a74', '#f5e6d6', 'linear-gradient(120deg,#f8dccd,#fbeccb 55%,#d6efe9)');
  add('aurora', 'Aurora', 'Cielo', '#f6f7ff', '#1a1b36', '#5452e6', '#1fae9e', '#e0539f', '#e5e6ff', 'linear-gradient(120deg,#dcdcff,#d3f5ec 50%,#ffdcef)');
  add('galaxia', 'Galaxia clara', 'Cielo', '#f6f5ff', '#1d1838', '#4a3ccc', '#d24f9a', '#1aa3c4', '#e7e4ff', 'linear-gradient(120deg,#ded9ff,#ffdcef 55%,#d5f2fa)');
  add('neon', 'Neón suave', 'Vibrante', '#fbf8ff', '#22163a', '#cc2f86', '#0096b4', '#7e45f0', '#f8e1f0', 'linear-gradient(120deg,#ffd3ec,#d4f4fb 50%,#e6daff)');
  add('menta', 'Menta y durazno', 'Naturaleza', '#f1fbf6', '#12302a', '#0f9673', '#f07d58', '#5c7cf0', '#d7f3e6', 'linear-gradient(120deg,#ccf1e1,#ffe2d6 60%,#e1e6ff)');
  add('atardecer', 'Atardecer caribe', 'Cálida', '#fff6ef', '#2b1a14', '#e45a35', '#e89a1e', '#d6447c', '#ffe5d6', 'linear-gradient(120deg,#ffd7c2,#ffecc2 50%,#ffd6e6)');
  add('cielo', 'Cielo de verano', 'Cielo', '#f2f7ff', '#132238', '#2a68dd', '#e8a12a', '#e65a7d', '#dceaff', 'linear-gradient(120deg,#cfe2ff,#fff0d1 60%,#ffdfe8)');
  add('cafe', 'Café con leche', 'Cálida', '#fbf6f0', '#2a1d14', '#93552f', '#c98d4c', '#3f8673', '#f1e4d6', 'linear-gradient(120deg,#efdcc8,#f9efe2 55%,#dcefe8)');
  add('girasol', 'Girasol', 'Cálida', '#fffbec', '#2a2210', '#c8670a', '#2f74e0', '#1b9a4b', '#fff0c4', 'linear-gradient(120deg,#ffeeb0,#fff8e0 55%,#d9e8ff)');
  add('coral', 'Arrecife de coral', 'Agua', '#fff6f4', '#2a1716', '#e0504d', '#20709a', '#2fa595', '#ffe1dc', 'linear-gradient(120deg,#ffd6d0,#d7eefa 55%,#d3f3ec)');
  add('brisa', 'Brisa marina', 'Agua', '#f2fbfb', '#112c30', '#128594', '#e2913a', '#e4568a', '#d8f2f3', 'linear-gradient(120deg,#cdf0f2,#ffe9cf 55%,#ffdcea)');
  add('uva', 'Uva y mandarina', 'Vibrante', '#faf5ff', '#24163a', '#8a3ad0', '#ef7f22', '#139f91', '#efe1ff', 'linear-gradient(120deg,#e7d4ff,#ffe2c8 55%,#d2f2ee)');
  add('caramelo', 'Caramelo', 'Dulce', '#fff8f0', '#2b1c12', '#d9652f', '#ae4e77', '#348f80', '#ffe7d3', 'linear-gradient(120deg,#ffdcc4,#f7dbe8 55%,#d6efe9)');
  add('limonada', 'Limonada', 'Vibrante', '#fbfdf0', '#1f2a10', '#4f8f16', '#d9a90f', '#df5a46', '#eef6d2', 'linear-gradient(120deg,#e6f5c4,#fff3c2 55%,#ffdcd6)');
  add('arcoiris', 'Arcoíris pastel', 'Orgullo', '#fffafc', '#251a2f', '#d9427a', '#3a8ee8', '#18a36a', '#fdeaf2', 'linear-gradient(120deg,#ffd6d6,#ffe9c9 22%,#fff6c4 40%,#d6f7e4 58%,#d6eaff 76%,#ead9ff)', 'linear-gradient(90deg,#ff5f6d,#ffa64d,#ffd84d,#4fd18b,#4da6ff,#a77bff)');
  add('orgullo', 'Orgullo vibrante', 'Orgullo', '#fffbfa', '#211a26', '#e0393f', '#2d6fe0', '#7b3fd6', '#ffe6e3', 'linear-gradient(120deg,#ffc9c9,#ffe2b8 20%,#fff2a8 40%,#c4f0d2 60%,#c6dcff 80%,#e0ccff)', 'linear-gradient(90deg,#e40303,#ff8c00,#ffed00,#008026,#24408e,#732982)');
  add('crepusculo', 'Crepúsculo', 'Orgullo', '#fbf6ff', '#21183a', '#cf2f7c', '#8a46d2', '#2c5fcf', '#f6e0ef', 'linear-gradient(120deg,#ffd1e6,#e6d6ff 50%,#d3e0ff)', 'linear-gradient(90deg,#d60270,#9b4f96,#0038a8)');
  add('celeste', 'Algodón celeste', 'Orgullo', '#f6fbff', '#18263a', '#d55b80', '#2b9bd2', '#8a78ef', '#fde6ee', 'linear-gradient(120deg,#cdeffd,#fde0e8 50%,#ffffff 70%,#cdeffd)', 'linear-gradient(90deg,#5bcefa,#f5a9b8,#ffffff,#f5a9b8,#5bcefa)');
  add('ocaso', 'Ocaso naranja', 'Orgullo', '#fff7f3', '#2b1a17', '#cf5326', '#c93e8e', '#e48c3c', '#ffe4d8', 'linear-gradient(120deg,#ffd5c0,#fff0ea 50%,#f8d3ea)', 'linear-gradient(90deg,#d52d00,#ff9a56,#ffffff,#d362a4,#a30262)');
  add('limonlila', 'Limón y lila', 'Orgullo', '#fcfbf2', '#221a30', '#7d44cf', '#c89a00', '#3a3a3a', '#efe5ff', 'linear-gradient(120deg,#fff3a6,#ffffff 45%,#e5d3ff)', 'linear-gradient(90deg,#fcf434,#ffffff,#9c59d1,#2c2c2c)');
  add('citrico', 'Cítrico', 'Orgullo', '#fffdf2', '#22202a', '#d92b82', '#d6a500', '#1593d6', '#ffe2f0', 'linear-gradient(120deg,#ffd3e9,#fff3b5 50%,#cdeeff)', 'linear-gradient(90deg,#ff218c,#ffd800,#21b1ff)');
  add('violeta', 'Violeta gris', 'Elegante', '#f8f6fb', '#1e1a26', '#6e3b8f', '#7a7a86', '#c46a9e', '#ece5f3', 'linear-gradient(120deg,#e4d8ef,#f4f4f6 55%,#f6dfeb)', 'linear-gradient(90deg,#3a3a3a,#a3a3a3,#ffffff,#800080)');

  // Sugerencias: cinco por cada respuesta. Nunca son obligatorias; todas las paletas están disponibles.
  const BY_GENDER = {
    'Mujer': ['algodon', 'sakura', 'lavanda', 'rosaoro', 'frutos'],
    'Hombre': ['oceano', 'bosque', 'plata', 'tierra', 'glaciar'],
    'Mujer trans': ['celeste', 'algodon', 'sakura', 'rosaoro', 'aurora'],
    'Hombre trans': ['celeste', 'oceano', 'glaciar', 'cielo', 'bosque'],
    'No binario': ['limonlila', 'aurora', 'galaxia', 'menta', 'neon'],
    'Género fluido': ['neon', 'aurora', 'uva', 'galaxia', 'citrico'],
    '_': ['atardecer', 'cielo', 'menta', 'cafe', 'coral']
  };
  const BY_ORIENT = {
    'Heterosexual': ['cielo', 'atardecer', 'menta', 'oceano', 'cafe'],
    'Gay': ['orgullo', 'arcoiris', 'aurora', 'brisa', 'uva'],
    'Lesbiana': ['ocaso', 'caramelo', 'coral', 'frutos', 'sakura'],
    'Bisexual': ['crepusculo', 'galaxia', 'uva', 'neon', 'aurora'],
    'Pansexual': ['citrico', 'limonada', 'coral', 'girasol', 'arcoiris'],
    'Asexual': ['violeta', 'lavanda', 'glaciar', 'plata', 'galaxia'],
    'Queer': ['orgullo', 'neon', 'limonlila', 'uva', 'arcoiris'],
    '_': []
  };
  function suggest(gender, orient) {
    const a = BY_GENDER[gender] || BY_GENDER._, b = BY_ORIENT[orient] || [];
    const out = []; for (let i = 0; i < 5; i++) { [b[i], a[i]].forEach(x => { if (x && !out.includes(x)) out.push(x); }); }
    BY_GENDER._.forEach(x => { if (out.length < 10 && !out.includes(x)) out.push(x); });
    return out.slice(0, 10);
  }
  // Mezcla de color para derivar tonos suaves sin depender de color-mix
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  function apply(id) {
    const t = T[id] || T.cuerda, r = document.documentElement.style;
    r.setProperty('--bg', t.bg); r.setProperty('--ink', t.ink); r.setProperty('--pri', t.pri); r.setProperty('--sec', t.sec); r.setProperty('--acc', t.acc);
    r.setProperty('--soft', t.soft); r.setProperty('--soft2', mix(t.bg, t.sec, 0.14)); r.setProperty('--soft3', mix(t.bg, t.acc, 0.14));
    r.setProperty('--line', mix(t.bg, t.ink, 0.1)); r.setProperty('--mut', mix(t.ink, t.bg, 0.38)); r.setProperty('--pri2', mix(t.pri, '#ffffff', 0.55));
    r.setProperty('--hero', t.hero); r.setProperty('--bar', t.bar);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.pri;
    document.documentElement.dataset.skin = id;
    if (window.UI && UI.setFavicon) UI.setFavicon();
  }
  const swatch = t => `<span class="sw" style="background:${t.hero}"><i style="background:${t.pri}"></i><i style="background:${t.sec}"></i><i style="background:${t.acc}"></i></span>`;
  const hue = h => { const [r, g, b] = hex(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360; };
  const hd = (a, b) => { const d = Math.abs(hue(a) - hue(b)); return Math.min(d, 360 - d); };
  // Paletas parecidas a la que elegiste (misma familia y colores cercanos)
  function similar(id, n = 6) {
    const t = T[id]; if (!t) return [];
    return Object.values(T).filter(x => x.id !== id).map(x => [x.id, hd(x.pri, t.pri) + hd(x.sec, t.sec) * 0.7 + hd(x.acc, t.acc) * 0.3 - (x.fam === t.fam ? 60 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
  }
  window.Themes = { T, suggest, similar, apply, swatch, families: [...new Set(Object.values(T).map(t => t.fam))] };
})();

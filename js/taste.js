/* Cuerda · tu música: géneros, artistas, importación desde apps y conector de Spotify */
'use strict';
(function () {
  // Géneros con sus artistas más conocidos (para elegir con un toque, sin escribir)
  const G = {
    'Pop': ['Taylor Swift', 'Ed Sheeran', 'Dua Lipa', 'Billie Eilish', 'Harry Styles', 'Olivia Rodrigo', 'Bruno Mars', 'Adele', 'Sabrina Carpenter', 'The Weeknd'],
    'Pop latino': ['Shakira', 'Morat', 'Sebastián Yatra', 'Camilo', 'Carlos Vives', 'Juanes', 'Ricky Martin', 'Reik', 'Aitana', 'TINI'],
    'Reguetón': ['Bad Bunny', 'Karol G', 'J Balvin', 'Feid', 'Daddy Yankee', 'Maluma', 'Ozuna', 'Rauw Alejandro', 'Ryan Castro', 'Blessd'],
    'Trap latino': ['Anuel AA', 'Eladio Carrión', 'Myke Towers', 'Bizarrap', 'Duki', 'Young Miko', 'Quevedo', 'Arcángel'],
    'Hip hop y rap': ['Kendrick Lamar', 'Drake', 'Eminem', 'Travis Scott', 'Canserbero', 'Residente', 'Nicki Minaj', 'Tyler, The Creator'],
    'R&B': ['SZA', 'Frank Ocean', 'Daniel Caesar', 'H.E.R.', 'Rihanna', 'Beyoncé', 'Usher', 'Brent Faiyaz'],
    'K-pop': ['BTS', 'BLACKPINK', 'Stray Kids', 'TWICE', 'NewJeans', 'SEVENTEEN', 'aespa', 'IVE', 'LE SSERAFIM', 'Jungkook', 'ATEEZ', 'ENHYPEN'],
    'J-pop': ['YOASOBI', 'Kenshi Yonezu', 'Aimer', 'Fujii Kaze', 'Official HIGE DANdism', 'Ado', 'Vaundy', 'LiSA'],
    'Anime y videojuegos': ['LiSA', 'Linked Horizon', 'RADWIMPS', 'Joe Hisaishi', 'Koji Kondo', 'Yoko Kanno'],
    'Rock': ['Queen', "Guns N' Roses", 'AC/DC', 'The Beatles', 'Led Zeppelin', 'Foo Fighters', 'Arctic Monkeys', 'Red Hot Chili Peppers', 'Nirvana', 'Coldplay'],
    'Rock en español': ['Soda Stereo', 'Maná', 'Caifanes', 'Héroes del Silencio', 'Zoé', 'Café Tacvba', 'Enanitos Verdes', 'Aterciopelados', 'Los Prisioneros', 'Fito Páez'],
    'Indie y alternativo': ['Radiohead', 'Tame Impala', 'The Strokes', 'Florence + The Machine', 'Vance Joy', 'Hozier', 'Phoebe Bridgers', 'Cuco', 'Bomba Estéreo', 'Mac DeMarco'],
    'Metal': ['Metallica', 'Iron Maiden', 'System of a Down', 'Slipknot', 'Avenged Sevenfold', 'Black Sabbath', 'Rata Blanca'],
    'Punk y pop punk': ['Green Day', 'Blink-182', 'Ramones', 'Paramore', 'My Chemical Romance', 'Sum 41'],
    'Electrónica': ['Avicii', 'Calvin Harris', 'David Guetta', 'Daft Punk', 'Martin Garrix', 'Kygo', 'Fred again..'],
    'Lo-fi y bedroom pop': ['Joji', 'Clairo', 'Rex Orange County', 'beabadoobee', 'Nujabes', 'Cigarettes After Sex'],
    'Balada': ['Alejandro Sanz', 'Luis Miguel', 'Laura Pausini', 'Ricardo Arjona', 'Franco de Vita', 'Jesse & Joy', 'Pablo Alborán', 'Camilo Sesto'],
    'Bolero': ['Los Panchos', 'Armando Manzanero', 'Lucho Gatica', 'Luis Miguel', 'Eydie Gormé'],
    'Salsa': ['Marc Anthony', 'Héctor Lavoe', 'Grupo Niche', 'Celia Cruz', 'Rubén Blades', 'Joe Arroyo', 'Willie Colón', 'Guayacán Orquesta'],
    'Bachata': ['Romeo Santos', 'Aventura', 'Prince Royce', 'Juan Luis Guerra', 'Xtreme', 'Anthony Santos'],
    'Merengue': ['Juan Luis Guerra', 'Elvis Crespo', 'Wilfrido Vargas', 'Olga Tañón', 'Los Hermanos Rosario'],
    'Cumbia': ['Los Ángeles Azules', 'Lucho Bermúdez', 'Celso Piña', 'La Sonora Dinamita', 'Totó la Momposina'],
    'Vallenato': ['Diomedes Díaz', 'Carlos Vives', 'Silvestre Dangond', 'Jorge Celedón', 'Binomio de Oro', 'Peter Manjarrés'],
    'Champeta': ['Mr. Black', 'Kevin Flórez', 'Louis Towers'],
    'Regional mexicano': ['Grupo Frontera', 'Christian Nodal', 'Ángela Aguilar', 'Carin León', 'Grupo Firme', 'Banda MS'],
    'Corridos tumbados': ['Peso Pluma', 'Natanael Cano', 'Junior H', 'Fuerza Regida', 'Gabito Ballesteros', 'Xavi'],
    'Ranchera y mariachi': ['Vicente Fernández', 'Pedro Infante', 'José Alfredo Jiménez', 'Javier Solís', 'Pepe Aguilar', 'Rocío Dúrcal'],
    'Música llanera': ['Simón Díaz', 'Cholo Valderrama', 'Reynaldo Armas'],
    'Tango': ['Carlos Gardel', 'Astor Piazzolla', 'Bajofondo', 'Gotan Project'],
    'Flamenco y rumba': ['Paco de Lucía', 'Camarón de la Isla', 'Rosalía', 'Gipsy Kings', 'Vicente Amigo', 'Estopa'],
    'Bossa nova y MPB': ['João Gilberto', 'Antônio Carlos Jobim', 'Caetano Veloso', 'Gilberto Gil', 'Jorge Ben Jor', 'Marisa Monte', 'Seu Jorge'],
    'Afrobeats': ['Burna Boy', 'Wizkid', 'Rema', 'Tems', 'Davido', 'Ayra Starr'],
    'Reggae': ['Bob Marley', 'Damian Marley', 'UB40', 'Gondwana', 'Alborosie', 'Chronixx'],
    'Soul y funk': ['Stevie Wonder', 'Aretha Franklin', 'Marvin Gaye', 'Earth, Wind & Fire', 'Amy Winehouse', 'Leon Bridges'],
    'Jazz': ['Louis Armstrong', 'Ella Fitzgerald', 'Norah Jones', 'Frank Sinatra', 'Michael Bublé', 'Diana Krall'],
    'Blues': ['B.B. King', 'Eric Clapton', 'Stevie Ray Vaughan', 'John Mayer', 'Muddy Waters'],
    'Country': ['Johnny Cash', 'Dolly Parton', 'Morgan Wallen', 'Zach Bryan', 'Kacey Musgraves'],
    'Folk': ['Simon & Garfunkel', 'Bob Dylan', 'Mumford & Sons', 'The Lumineers', 'Bon Iver', 'Passenger'],
    'Trova y cantautor': ['Silvio Rodríguez', 'Pablo Milanés', 'Joaquín Sabina', 'Joan Manuel Serrat', 'Mercedes Sosa', 'Jorge Drexler', 'Natalia Lafourcade', 'Kevin Johansen'],
    'Cristiana': ['Hillsong United', 'Marcos Witt', 'Jesús Adrián Romero', "Christine D'Clario", 'Elevation Worship', 'Barak'],
    'Clásica y guitarra clásica': ['Johann Sebastian Bach', 'Francisco Tárrega', 'Andrés Segovia', 'Agustín Barrios', 'Antonio Vivaldi', 'Ludwig van Beethoven'],
    'Bandas sonoras': ['Hans Zimmer', 'John Williams', 'Ennio Morricone', 'Ludwig Göransson', 'Disney']
  };
  const GENRES = Object.keys(G);
  const ARTIST_GENRE = {}; GENRES.forEach(g => G[g].forEach(a => { (ARTIST_GENRE[a.toLowerCase()] = ARTIST_GENRE[a.toLowerCase()] || []).push(g); }));

  // Apps de música y cómo traer tus datos de cada una
  const APPS = [
    { id: 'spotify', name: 'Spotify', color: '#1db954', live: true, how: 'Conéctalo con un toque (puede ser una cuenta de Spotify con otro correo). También puedes copiar una playlist y pegarla.', export: 'Spotify → Cuenta → Privacidad → “Descargar tus datos” → sube los archivos StreamingHistory.' },
    { id: 'ytmusic', name: 'YouTube Music', color: '#ff0033', how: 'Abre tu biblioteca o una playlist, selecciona todo, copia y pégalo aquí.', export: 'takeout.google.com → solo “YouTube y YouTube Music” → historial → sube watch-history.json.' },
    { id: 'youtube', name: 'YouTube', color: '#e62117', how: 'Copia los títulos de tus videos musicales o de una playlist y pégalos.', export: 'takeout.google.com → “YouTube y YouTube Music” → historial → sube watch-history.json.' },
    { id: 'apple', name: 'Apple Music / iTunes', color: '#fa2d48', how: 'En la app, abre una playlist, selecciona las canciones, copia y pega.', export: 'privacy.apple.com → “Obtener una copia de tus datos” → Apple Media Services → sube el CSV de actividad de Apple Music.' },
    { id: 'shazam', name: 'Shazam', color: '#0088ff', how: 'Abre tus Shazams, comparte o copia la lista y pégala aquí.', export: 'Si exportaste tu biblioteca de Shazam a un archivo CSV, súbelo aquí.' },
    { id: 'deezer', name: 'Deezer', color: '#a238ff', how: 'Copia una playlist o tus favoritos y pégalos.', export: 'Deezer → Mi cuenta → Privacidad → solicita tus datos personales y sube el archivo.' },
    { id: 'amazon', name: 'Amazon Music', color: '#25d1da', how: 'Copia una playlist y pégala aquí.', export: '' },
    { id: 'soundcloud', name: 'SoundCloud', color: '#ff5500', how: 'Copia tus likes o una playlist y pégalos.', export: '' },
    { id: 'tidal', name: 'TIDAL', color: '#111111', how: 'Copia una playlist y pégala.', export: '' },
    { id: 'otra', name: 'Otra app o radio', color: '#7a7a86', how: 'Pega cualquier lista de canciones: “Artista - Canción”, una por línea.', export: '' }
  ];

  /* ---------- Lectura de archivos y textos exportados ---------- */
  const clean = s => String(s || '').replace(/\s*-\s*Topic$/i, '').replace(/\((official|lyric|audio|video)[^)]*\)|\[(official|lyric|audio|video)[^\]]*\]/ig, '').replace(/\s+/g, ' ').trim();
  function csvRows(txt) {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (q) { if (c === '"' && txt[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true; else if (c === ',' || c === ';' || c === '\t') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim()));
  }
  function fromRecords(recs) {
    const out = [];
    recs.forEach(r => {
      if (!r || typeof r !== 'object') return;
      let t = r.master_metadata_track_name || r.trackName || r.track || r.song || r.Song || r['Song Name'] || r.Title || r.title || r.name || r.TrackName;
      let a = r.master_metadata_album_artist_name || r.artistName || r.artist || r.Artist || r['Artist Name'] || r['Album Artist'] || (Array.isArray(r.subtitles) && r.subtitles[0] && r.subtitles[0].name) || (Array.isArray(r.artists) && r.artists.map(x => x.name || x).join(', '));
      if (r.header && !/music|música/i.test(r.header) && !a) return;
      if (typeof t === 'string') t = t.replace(/^(Watched|Has visto|Viste|Escuchaste|Listened to)\s+/i, '');
      if (!a && typeof t === 'string' && / - /.test(t)) { const p = t.split(' - '); a = p[0]; t = p.slice(1).join(' - '); }
      if (r['Track Description'] && !t) { const p = String(r['Track Description']).split(' - '); a = p[0]; t = p.slice(1).join(' - '); }
      const when = r.ts || r.endTime || r.time || r.TagTime || r['Event Start Timestamp'] || r['Play Date Time'] || '';
      const ms = +(r.ms_played || r.msPlayed || r['Play Duration Milliseconds'] || 0);
      if (t && typeof t === 'string' && t.length < 200) out.push({ t: clean(t), a: clean(a), when: String(when), ms });
    });
    return out;
  }
  function parseText(txt, name = '') {
    txt = String(txt || '').replace(/^﻿/, '');
    try { const j = JSON.parse(txt); const arr = Array.isArray(j) ? j : (j.items || j.tracks || j.playlists || Object.values(j).find(Array.isArray) || []); const r = fromRecords(arr.flatMap(x => x && x.items ? x.items.map(i => i.track || i) : (x && x.track ? [x.track] : [x]))); if (r.length) return r; } catch (e) { }
    if (/\.csv$/i.test(name) || (txt.split('\n')[0] || '').split(/[,;\t]/).length > 2) {
      const rows = csvRows(txt); if (rows.length > 1) { const h = rows[0].map(x => x.trim()); const recs = rows.slice(1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); const r = fromRecords(recs); if (r.length) return r; }
    }
    return txt.split('\n').map(l => l.trim()).filter(l => l && l.length < 160 && !/^(https?:|#|\d+:\d+$)/.test(l)).map(l => {
      const p = l.split(/\s+[-–—·•|]\s+/); return p.length > 1 ? { t: clean(p.slice(1).join(' - ')), a: clean(p[0]), when: '', ms: 0 } : { t: clean(l), a: '', when: '', ms: 0 };
    }).filter(x => x.t.length > 1);
  }
  // Suma reproducciones: más escuchadas, recientes y artistas favoritos
  function summarize(plays) {
    const songs = new Map(), arts = new Map();
    plays.forEach(p => {
      const k = (p.t + '|' + p.a).toLowerCase(); const s = songs.get(k) || { t: p.t, a: p.a, n: 0, last: '' };
      s.n++; if (p.when > s.last) s.last = p.when; songs.set(k, s);
      if (p.a) p.a.split(/,\s*|\s+(?:feat\.?|ft\.?|x|&)\s+/i).slice(0, 2).forEach(a => { a = a.trim(); if (a) arts.set(a, (arts.get(a) || 0) + 1); });
    });
    const list = [...songs.values()];
    return {
      top: list.slice().sort((a, b) => b.n - a.n).slice(0, 60),
      recent: list.filter(x => x.last).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 30),
      artists: [...arts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(x => x[0])
    };
  }
  function guessGenres(artists) {
    const c = {}; artists.forEach(a => (ARTIST_GENRE[a.toLowerCase()] || []).forEach(g => c[g] = (c[g] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }

  /* ---------- Spotify desde Claude (conector) ---------- */
  function deepTracks(obj, out = [], depth = 0) {
    if (!obj || depth > 7) return out;
    if (Array.isArray(obj)) { obj.forEach(x => deepTracks(x, out, depth + 1)); return out; }
    if (typeof obj !== 'object') return out;
    const name = obj.name || obj.title || obj.track_name;
    const art = Array.isArray(obj.artists) ? obj.artists.map(a => a && (a.name || a)).filter(Boolean).join(', ') : (obj.artist && (obj.artist.name || obj.artist)) || obj.artist_name;
    if (typeof name === 'string' && art && typeof art === 'string' && obj.type !== 'artist') { out.push({ t: clean(name), a: clean(art), when: obj.played_at || obj.added_at || '', ms: 0, img: (obj.album && obj.album.images && obj.album.images[0] && obj.album.images[0].url) || '' }); return out; }
    Object.values(obj).forEach(v => { if (v && typeof v === 'object') deepTracks(v, out, depth + 1); });
    return out;
  }
  function inputFor(schema, prefs) {
    const props = (schema && schema.properties) || {}, req = (schema && schema.required) || [], inputs = [];
    const base = {};
    Object.entries(props).forEach(([k, p]) => {
      if (/limit|count|max|size/i.test(k) && (p.type === 'integer' || p.type === 'number')) base[k] = Math.min(p.maximum || 50, 50);
      else if (/time_?range/i.test(k) && p.enum) base[k] = p.enum.includes('medium_term') ? 'medium_term' : p.enum[0];
    });
    const en = Object.entries(props).find(([k, p]) => Array.isArray(p.enum) && p.enum.some(v => prefs.some(r => r.test(v))));
    if (en) prefs.forEach(r => { const v = en[1].enum.find(x => r.test(x)); if (v) inputs.push(Object.assign({}, base, { [en[0]]: v })); });
    if (!inputs.length) inputs.push(base);
    return inputs.filter(i => req.every(k => k in i));
  }
  const Spotify = {
    async mcp() { try { return window.claude && await window.claude.use('mcp'); } catch (e) { return null; } },
    async status() { const m = await Spotify.mcp(); if (!m) return 'none'; try { const l = await m.listTools('Spotify'); const s = l.servers.find(x => x.server === 'Spotify'); return !s ? 'missing' : (s.tools.length ? s.authStatus : 'missing'); } catch (e) { return 'missing'; } },
    async pull() {
      const m = await Spotify.mcp(); if (!m) throw { code: 'none' };
      let plays = [];
      const ask = async (prompt, w) => {
        try { const r = await m.callTool('Spotify', 'search', { prompt, language: 'es-LA', limit: 20 }, { cache: { staleTime: 3600000, gcTime: 86400000 } }); deepTracks(r.payload).forEach((x, i) => { for (let k = 0; k < Math.max(1, w - Math.floor(i / 5)); k++) plays.push(x); }); }
        catch (e) { if (['server_not_connected', 'needs_reauth', 'not_in_manifest', 'blocked_by_policy', 'not_granted', 'capability_disabled', 'approval_required'].includes(e.code)) throw e; }
      };
      await ask('mis canciones más escuchadas', 6);
      await ask('lo que he escuchado recientemente', 2);
      await ask('mis canciones que me gustan', 2);
      try { const r = await m.callTool('Spotify', 'get_currently_playing', {}); deepTracks(r.payload).forEach(x => plays.push(Object.assign(x, { when: new Date().toISOString() }))); } catch (e) { }
      return plays;
    },
    async search(q) {
      const m = await Spotify.mcp(); if (!m || !q) return [];
      try { const r = await m.callTool('Spotify', 'search', { prompt: 'canción ' + q, language: 'es-LA', limit: 8 }, { cache: { staleTime: 600000, gcTime: 3600000 } }); return deepTracks(r.payload).slice(0, 8); } catch (e) { return []; }
    }
  };

  window.Taste = { G, GENRES, APPS, parseText, summarize, guessGenres, Spotify, clean };
})();

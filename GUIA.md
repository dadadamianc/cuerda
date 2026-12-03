# Cuerda: cómo tenerla en tu propio enlace (gratis)

Hay dos formas de usar Cuerda:

| | Dentro de Claude | En tu propio enlace (Netlify) |
|---|---|---|
| Cuenta | Tu cuenta de Claude | Google o correo (con Firebase) |
| Spotify | Con el conector de Spotify de Claude | Con tu clave de Spotify (máx. 5 usuarios) |
| Preparar cualquier canción sola, recomendaciones y chat con IA | Sí | Sí, si activas el paso 4 |
| Micrófono (afinador, revisar acordes, juego) | No: Claude lo bloquea | Sí |
| Instalar en el celular como app | No | Sí |

## 1. Publicarla (2 minutos)
1. Descomprime `cuerda-app.zip`.
2. Entra a https://app.netlify.com/drop, crea tu cuenta gratis y arrastra la carpeta `guitarra`.
3. Abre el enlace en el celular y elige **"Agregar a pantalla de inicio"**.

## 2. Entrar con Google (opcional, gratis)
1. https://console.firebase.google.com → crea un proyecto → agrega una **app web**.
2. **Authentication → Método de acceso**: activa **Google** y **Correo/contraseña**.
3. **Authentication → Configuración → Dominios autorizados**: agrega tu dominio de Netlify.
4. Crea **Firestore** con estas reglas:
   ```
   rules_version = '2';
   service cloud.firestore { match /databases/{db}/documents {
     match /cuerda_users/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }
   } }
   ```
5. Copia `apiKey`, `authDomain`, `projectId` y `appId` en `js/config.js`.

## 3. Spotify (opcional)
1. https://developer.spotify.com/dashboard → crea una app (el dueño necesita Premium).
2. En **Redirect URIs** pon tu enlace exacto, por ejemplo `https://tu-cuerda.netlify.app/`.
3. Copia el **Client ID** en `spotifyClientId` de `js/config.js`.
4. En **User Management** agrega los correos de Spotify de quienes lo usarán.

Desde 2026 Spotify permite máximo 5 usuarios por app en modo desarrollo. Para todos los demás, Cuerda trae la música copiando y pegando una playlist, o subiendo el historial que exporta cada app (Spotify, YouTube Music, Apple Music, Shazam, Deezer…).

## 4. Asistente IA (opcional)
Sirve para preparar cualquier canción sola, recomendar canciones y responder en el chat.
1. Crea una clave en https://console.anthropic.com. Cada uso tiene un costo pequeño que paga quien publica la app; para tus usuarios sigue siendo gratis.
2. En Netlify: **Site configuration → Environment variables** → `ANTHROPIC_API_KEY` = tu clave.
3. En `js/config.js` pon `aiEndpoint: '/.netlify/functions/ai'`.
4. Para que Netlify active la función, sube el sitio conectándolo a GitHub o con Netlify CLI (`netlify deploy --prod`), no con arrastrar y soltar.

Sin este paso, la app sigue funcionando: usa las 40 canciones incluidas y puedes pegar acordes de Cifra Club, LaCuerda.net o Ultimate Guitar.

## Archivos
- `js/course.js`: el curso (85 lecciones en 10 niveles) y las canciones incluidas.
- `js/themes.js`: las 31 paletas y qué se sugiere a cada persona.
- `js/taste.js`: géneros, artistas, importación desde apps de música y Spotify.
- `js/music.js`: teoría, guitarra sintetizada, afinador y detección de acordes.
- `js/app.js`, `js/views.js`, `js/player.js`: la app.

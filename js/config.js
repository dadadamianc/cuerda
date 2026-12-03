/* Configuración opcional de Cuerda.
   Todo funciona sin llenar nada: el progreso se guarda en el dispositivo.
   - firebase: pega aquí la configuración web de tu proyecto gratis de Firebase para activar
     "Continuar con Google" y "correo y contraseña" con progreso en la nube (ver GUIA.md).
   - spotifyClientId: el Client ID de tu app de Spotify for Developers para importar artistas y canciones.
     Nota: en modo desarrollo Spotify solo permite pocos usuarios autorizados (ver GUIA.md). */
window.CUERDA_CONFIG = {
  // Proyecto Firebase "Cuerda guitarra" (estas claves web son públicas por diseño; la seguridad está en las reglas de Firestore)
  firebase: {
    apiKey: 'AIzaSyBqWvBV45GiYbUATFjyXb_9NV0Mtswf7d0',
    authDomain: 'cuerda-guitarra.firebaseapp.com',
    projectId: 'cuerda-guitarra',
    storageBucket: 'cuerda-guitarra.firebasestorage.app',
    messagingSenderId: '715070873377',
    appId: '1:715070873377:web:38b51985ca6d5b2587a860'
  },
  spotifyClientId: '',
  spotifyRedirect: '', // vacío = la misma dirección donde publicas la app
  // Asistente IA (preparar canciones solas, recomendaciones y chat). Ver GUIA.md, paso 4.
  aiEndpoint: ''
};

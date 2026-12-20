# Carrera de canicas para TikTok LIVE

Juego que se juega solo. Los espectadores lo cambian con regalos, likes y comentarios:

- Comentar: entra una canica con su nombre
- Seguir: canica turbo
- Regalo de 1 a 4 diamantes: canica normal
- Regalo de 5 a 49: canica turbo
- Regalo de 50 a 499: canica gigante
- Regalo de 500 o más: lluvia de canicas
- Cada 100 likes: viento que revuelve la carrera

Gana la primera canica que cruza la meta. Después empieza otra ronda sola.

## Probar sin estar en directo

Abre la web con `?test` al final (por ejemplo `https://tu-app.onrender.com/?test`). Salen botones que simulan regalos, likes y comentarios.

## Desplegar gratis en Render (sin PC)

1. Crea una cuenta en github.com y un repositorio nuevo. Sube estos 4 archivos: `server.js`, `index.html`, `package.json`, `README.md`.
2. Crea una cuenta en render.com. Pulsa New, Web Service y elige tu repositorio.
3. Configura:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free
4. En Environment añade la variable `TIKTOK_USERNAME` con tu usuario de TikTok, sin la @.
5. Despliega. Render te da una URL tipo `https://tu-app.onrender.com`.

El plan gratis de Render se duerme tras 15 minutos sin visitas. Para evitarlo, crea un monitor gratis en uptimerobot.com que consulte `https://tu-app.onrender.com/health` cada 5 minutos.

## En el directo

1. Pon en marcha el directo desde la app de TikTok (el servidor solo se conecta cuando ya estás en vivo y reintenta cada 15 segundos).
2. Abre la URL del juego en el navegador del móvil y compártela como pantalla del directo. La opción de emitir pantalla o juego depende de tu cuenta y del país.

## Aviso

La lectura de regalos usa la librería no oficial `tiktok-live-connector`. TikTok puede cambiar cosas o limitar peticiones desde servidores en la nube, así que a veces hay que reintentar o actualizar la librería.

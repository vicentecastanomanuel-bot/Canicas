// Servidor: sirve el juego y reenvía los eventos de TikTok LIVE al navegador (SSE).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebcastPushConnection } = require('tiktok-live-connector');

const PORT = process.env.PORT || 3000;
const USERNAME = (process.env.TIKTOK_USERNAME || '').replace('@', '').trim();

const clients = new Set();

function broadcast(ev) {
  const msg = `data: ${JSON.stringify(ev)}\n\n`;
  for (const c of clients) c.write(msg);
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/events')) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write('retry: 2000\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (req.url.startsWith('/health')) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }
  fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

setInterval(() => {
  for (const c of clients) c.write(': ping\n\n');
}, 15000);

server.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));

// ---- Conexión con TikTok LIVE ----
function name(d) {
  return d.nickname || d.uniqueId || 'alguien';
}

function connectTikTok() {
  if (!USERNAME) {
    console.log('Falta la variable TIKTOK_USERNAME. Solo funcionará el modo de prueba.');
    return;
  }
  const conn = new WebcastPushConnection(USERNAME);
  let retrying = false;
  const retry = (ms) => {
    if (retrying) return;
    retrying = true;
    setTimeout(() => {
      retrying = false;
      connectTikTok();
    }, ms);
  };

  conn
    .connect()
    .then((s) => console.log(`Conectado al directo de @${USERNAME} (sala ${s.roomId})`))
    .catch((e) => {
      console.log('No se pudo conectar (¿estás en directo?). Reintento en 15 s.', e.message || e);
      retry(15000);
    });

  conn.on('gift', (d) => {
    // Regalos con racha: solo contamos cuando termina la racha
    if (d.giftType === 1 && !d.repeatEnd) return;
    const count = d.repeatCount || 1;
    broadcast({
      type: 'gift',
      user: name(d),
      giftName: d.giftName,
      count,
      diamonds: (d.diamondCount || 1) * count,
    });
  });
  conn.on('like', (d) => broadcast({ type: 'like', user: name(d), count: d.likeCount || 1 }));
  conn.on('chat', (d) => broadcast({ type: 'chat', user: name(d), text: d.comment }));
  conn.on('follow', (d) => broadcast({ type: 'follow', user: name(d) }));
  conn.on('disconnected', () => {
    console.log('Desconectado de TikTok. Reintento en 10 s.');
    retry(10000);
  });
  conn.on('streamEnd', () => console.log('El directo ha terminado.'));
}

connectTikTok();

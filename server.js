const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Ronix сервер работает');
});

const wss = new WebSocketServer({ server });
const history = []; // пока в памяти, позже перенесём в базу

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'history', messages: history }));

  ws.on('message', (raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    if (data.type !== 'message' || typeof data.text !== 'string') return;

    const text = data.text.trim().slice(0, 1000);
    if (!text) return;

    const msg = { name: String(data.name || 'Гость').slice(0, 30), text, time: Date.now() };
    history.push(msg);
    if (history.length > 500) history.shift();

    const out = JSON.stringify({ type: 'message', message: msg });
    wss.clients.forEach((c) => { if (c.readyState === 1) c.send(out); });
  });
});

server.listen(PORT, () => console.log('Ronix на порту ' + PORT));

// world_http.js — tiny HTTP frontend for world.greenbanaanas.com (port 3333)
// No deps. Serves a simple page + health endpoint.
// Nginx proxies / -> http://localhost:3333

import http from "http";

const PORT = Number(process.env.PORT || 3333);
const HOST = process.env.HOST || "0.0.0.0";

function html() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>WORLD • greenbanaanas</title>
  <style>
    html,body{height:100%;margin:0;background:#0a0a0f;color:#e6e6e6;font-family:ui-monospace,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace}
    .wrap{max-width:920px;margin:0 auto;padding:40px}
    .card{border:1px solid #2a2a35;border-radius:14px;padding:18px 18px;background:rgba(255,255,255,0.02)}
    .row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
    .pill{padding:6px 10px;border-radius:999px;border:1px solid #333;background:#111}
    a{color:#7af; text-decoration:none}
    a:hover{text-decoration:underline}
    .muted{opacity:.7}
    button{cursor:pointer;padding:10px 14px;border-radius:10px;border:1px solid #333;background:#12121a;color:#e6e6e6}
    button:hover{background:#181824}
    pre{white-space:pre-wrap;word-break:break-word;background:#0f0f15;padding:12px;border-radius:10px;border:1px solid #2a2a35}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="row" style="justify-content:space-between;margin-bottom:16px">
      <div>
        <div class="muted" style="letter-spacing:.25em;font-size:12px">GREENBANAANAS</div>
        <h1 style="margin:6px 0 0 0">WORLD</h1>
        <div class="muted">HTTP frontend on :${PORT} • WS via <code>/ws</code> (nginx → :4000)</div>
      </div>
      <div class="row">
        <span id="http" class="pill">HTTP: …</span>
        <span id="ws" class="pill">WS: …</span>
      </div>
    </div>

    <div class="card">
      <div class="row" style="margin-bottom:12px">
        <button id="btnHealth">Check /health</button>
        <button id="btnWS">Connect WebSocket (/ws)</button>
        <span class="muted">Tip: jouw nginx heeft al <code>location /ws</code> → <code>localhost:4000</code></span>
      </div>
      <pre id="out">Ready.</pre>
    </div>

    <div class="muted" style="margin-top:14px">
      Other portals:
      <a href="https://automotoverse.greenbanaanas.com/">automotoverse</a> •
      <a href="https://burnerphone.greenbanaanas.com/">burnerphone</a> •
      <a href="https://quest.greenbanaanas.com/">quest</a>
    </div>
  </div>

<script>
(async function(){
  const out = document.getElementById('out');
  const httpP = document.getElementById('http');
  const wsP = document.getElementById('ws');

  function log(msg){
    out.textContent = (out.textContent + "\\n" + msg).trim();
  }

  // quick HTTP check
  try {
    const r = await fetch('/health', {cache:'no-store'});
    const t = await r.text();
    httpP.textContent = 'HTTP: ' + r.status;
    log('GET /health -> ' + r.status + ' ' + t);
  } catch(e){
    httpP.textContent = 'HTTP: FAIL';
    log('HTTP check failed: ' + e);
  }

  document.getElementById('btnHealth').onclick = async () => {
    try{
      const r = await fetch('/health', {cache:'no-store'});
      const t = await r.text();
      log('GET /health -> ' + r.status + ' ' + t);
      httpP.textContent = 'HTTP: ' + r.status;
    }catch(e){ log('health failed: ' + e); }
  };

  document.getElementById('btnWS').onclick = () => {
    try{
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = proto + '//' + location.host + '/ws';
      log('Connecting WS: ' + wsUrl);
      const ws = new WebSocket(wsUrl);
      ws.onopen = () => { wsP.textContent='WS: OPEN'; log('WS open'); ws.send(JSON.stringify({type:'PING', t:Date.now()})); };
      ws.onmessage = (ev) => { log('WS message: ' + ev.data.slice(0,500)); };
      ws.onerror = (e) => { wsP.textContent='WS: ERROR'; log('WS error'); };
      ws.onclose = () => { wsP.textContent='WS: CLOSED'; log('WS closed'); };
    }catch(e){
      log('WS connect failed: ' + e);
    }
  };
})();
</script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  if (url === "/health") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
    res.end("OK");
    return;
  }

  if (url === "/" || url.startsWith("/?")) {
    const body = html();
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(body);
    return;
  }

  // keep it simple: 404 for anything else
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  console.log(`✅ WORLD HTTP listening on http://${HOST}:${PORT}`);
});

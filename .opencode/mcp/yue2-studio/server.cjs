const net = require('node:net');
const fs = require('node:fs');
const readline = require('node:readline');
const path = require('node:path');
let session;
let studioVersion;
let catalog;
try { catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'yue2-tools-cache.json'), 'utf8')); } catch {}
function decode(headers, body) {
  const parse = b => {
    const text = b.toString('utf8').trim();
    if (!text) return null;
    try { return JSON.parse(text); } catch {}
    const events = text.split(/\r?\n\r?\n/).map(s => s.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n'));
    for (const event of events) { try { const j = JSON.parse(event); if ('result' in j || 'error' in j) return j; } catch {} }
    throw new Error('Incomplete response');
  };
  // Some local responses announce chunking but contain ordinary JSON.
  try { return parse(body); } catch {}
  if (!/transfer-encoding:\s*chunked/i.test(headers)) throw new Error('Incomplete response');
  let pos = 0; const chunks = [];
  for (;;) {
    const end = body.indexOf('\r\n', pos); if (end < 0) throw new Error('Incomplete chunk');
    const sizeText = body.subarray(pos, end).toString().split(';')[0];
    if (!/^[0-9a-f]+$/i.test(sizeText)) throw new Error('Invalid chunk size');
    const size = parseInt(sizeText, 16); pos = end + 2;
    if (size === 0) return parse(Buffer.concat(chunks));
    if (body.length < pos + size + 2) throw new Error('Incomplete chunk');
    chunks.push(body.subarray(pos, pos + size)); pos += size + 2;
  }
}
function request(message) {
  return new Promise((resolve, reject) => {
    const payload = Buffer.from(JSON.stringify(message), 'utf8');
    const socket = net.createConnection({host: '127.0.0.1', port: 8791});
    let buffer = Buffer.alloc(0), settled = false;
    const finish = (err, value) => { if (settled) return; settled = true; clearTimeout(timer); socket.destroy(); err ? reject(err) : resolve(value); };
    const wait = message.method === 'tools/call' ? 90000 : 15000;
    const timer = setTimeout(() => finish(new Error('YuE2 request timed out; check job status before retrying generation')), wait);
    socket.on('connect', () => {
      const sid = session ? `Mcp-Session-Id: ${session}\r\n` : '';
      const headers = `POST /mcp HTTP/1.0\r\nHost: 127.0.0.1:8791\r\nContent-Type: application/json\r\nConnection: close\r\n${sid}Content-Length: ${payload.length}\r\n\r\n`;
      socket.write(Buffer.concat([Buffer.from(headers), payload]));
    });
    const inspect = () => {
      const end = buffer.indexOf('\r\n\r\n'); if (end < 0) return;
      const headers = buffer.subarray(0, end).toString();
      const match = headers.match(/\r\nmcp-session-id:\s*([^\r\n]+)/i); if (match) session = match[1].trim();
      const body = buffer.subarray(end + 4);
      try {
        const value = decode(headers, body);
        if (value !== null || /^HTTP\/\S+\s+20[24]/.test(headers)) finish(null, value);
      } catch {} // Wait for another packet; the absolute timeout remains active.
    };
    socket.on('data', data => { buffer = Buffer.concat([buffer, data]); if (buffer.length > 16 * 1024 * 1024) return finish(new Error('YuE2 response exceeded 16 MB')); inspect(); });
    socket.on('end', () => { inspect(); if (!settled) finish(new Error('YuE2 closed an incomplete HTTP response')); });
    socket.on('error', err => finish(err));
  });
}
async function dispatch(message) {
  try {
    if (message.method === 'tools/list' && catalog?.studioVersion === studioVersion && studioVersion && !message.params?.cursor) {
      return {jsonrpc:'2.0', id:message.id, result:catalog.result};
    }
    if (message.method === 'tools/call') {
      message.params.arguments ??= {};
      if (!message.params.arguments || typeof message.params.arguments !== 'object' || Array.isArray(message.params.arguments)) throw new Error('Tool arguments must be a JSON object');
    }
    const safeReads = new Set(['studio_status','song_jobs_list','song_job_get','song_defaults','engine_logs','models_status','library_songs_list','library_song_get']);
    const safe = message.method === 'initialize' || message.method === 'tools/list' || (message.method === 'tools/call' && safeReads.has(message.params.name));
    let reply;
    for(let attempt=0;;attempt++) {
      try { reply = await request(message); break; }
      catch(err) { if(!safe || attempt >= 1) throw err; await new Promise(r=>setTimeout(r,300)); }
    }
    if(message.method === 'initialize') studioVersion = reply?.result?.serverInfo?.version;
    if (message.id !== undefined) return reply || {jsonrpc:'2.0', id:message.id, result:{}};
  } catch (err) {
    if (message.id !== undefined) return {jsonrpc:'2.0', id:message.id, error:{code:-32000, message:err.message}};
    process.stderr.write(`YuE2 notification: ${err.message}\n`);
  }
}
if (process.argv[2] === '--request-file') {
  dispatch(JSON.parse(fs.readFileSync(process.argv[3], 'utf8').replace(/^\uFEFF/, ''))).then(r => { if(r) process.stdout.write(JSON.stringify(r)+'\n'); });
} else {
  let queue = Promise.resolve();
  readline.createInterface({input:process.stdin, crlfDelay:Infinity}).on('line', line => {
    queue = queue.then(async () => { let m; try { m = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({jsonrpc:'2.0', id:null, error:{code:-32700,message:'Invalid JSON input'}})+'\n'); return; } const r = await dispatch(m); if(r) process.stdout.write(JSON.stringify(r)+'\n'); });
  });
}

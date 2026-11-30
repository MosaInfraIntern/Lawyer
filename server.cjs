const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
const publicFiles = new Set([
  'favicon.svg',
  'index.html',
  'profile.html',
  'services.html',
  path.join('css', 'styles.css'),
  path.join('css', 'profile.css'),
  path.join('css', 'services.css'),
  path.join('js', 'contact.js'),
  path.join('js', 'home.js'),
  path.join('js', 'header.js'),
  path.join('js', 'profile.js'),
  path.join('js', 'services.js'),
  path.join('media', 'homepage', 'Executive Portait.png'),
  path.join('media', 'homepage', 'about.png'),
  path.join('media', 'homepage', 'services.png'),
  path.join('media', 'profile', 'thabo-office-portrait-v2.png'),
  path.join('media', 'profile', 'thabo-courthouse.png'),
  path.join('media', 'services', 'legal-consultation-background.png'),
  path.join('media', 'services', 'legal-consultation-background.mp4'),
]);

function serveVideo(request, response, file) {
  fs.stat(file, (error, { size } = {}) => {
    if (error) { response.writeHead(404).end('Not found'); return; }

    const headers = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || '');
    const partial = request.method === 'GET' && range && Boolean(range[1] || range[2]);
    let start = 0;
    let end = size - 1;

    if (partial) {
      start = range[1] ? Number(range[1]) : Math.max(size - Number(range[2]), 0);
      if (range[1] && range[2]) end = Math.min(Number(range[2]), end);
      if (start > end) {
        response.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }

    headers['Content-Length'] = end - start + 1;
    response.writeHead(partial ? 206 : 200, headers);
    if (request.method === 'HEAD' || size === 0) { response.end(); return; }

    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', error => response.destroy(error));
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  });
}

http.createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  const relative = path.relative(root, file);
  if (!publicFiles.has(relative)) { response.writeHead(404).end('Not found'); return; }
  if (path.extname(file) === '.mp4') { serveVideo(request, response, file); return; }
  fs.readFile(file, (error, data) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(data);
  });
}).listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Local: http://localhost:${port}`));

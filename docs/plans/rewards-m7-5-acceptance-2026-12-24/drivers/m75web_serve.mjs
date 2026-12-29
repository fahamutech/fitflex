// Static server for the local web build. The CSP lets the page talk only to the local backend: production Firebase,
// analytics and the live API are unreachable from it.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const S = '/private/tmp/claude-501/s/441663584169/scratchpad';
const root = '/Users/chollo/FitFlex/.wt-mob-m75-1224/build/web';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const csp = "default-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: data:; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://www.gstatic.com; connect-src 'self' blob: data: http://localhost:4475; img-src 'self' data: blob:; font-src 'self' data:";
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://localhost:7475');
  const who = /^\/__demo\/(\w+)$/.exec(u.pathname)?.[1];
  if (who) { // local seeded test session only
    const x = JSON.parse(fs.readFileSync(S + '/m75web_demo.json', 'utf8')).sessions[who];
    if (!x) { r.writeHead(404); return r.end('no such demo person'); }
    const set = { 'flutter.token': x.token, 'flutter.user': JSON.stringify(x.user), 'flutter.role': x.user.userType, 'flutter.ff.locale': u.searchParams.get('lang') || 'en', 'flutter.ff.theme_mode': u.searchParams.get('theme') === 'dark' ? 'dark' : 'light' };
    r.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' });
    return r.end(`<script>localStorage.clear();for(const [k,v] of Object.entries(${JSON.stringify(set)}))localStorage.setItem(k,JSON.stringify(v));location.replace(${JSON.stringify(u.searchParams.get('to') || '/')})</script>`);
  }
  let f = path.normalize(path.join(root, decodeURIComponent(u.pathname)));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'content-security-policy': csp, 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(r);
}).listen(7475, '127.0.0.1', () => console.log('web on http://localhost:7475'));

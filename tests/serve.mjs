// Serves this checkout for a browser test. `python -m http.server` refuses connections when a page loads its
// ~25 files on a busy machine (ERR_CONNECTION_REFUSED, then "undefined 'game'"), which looked like a game bug.
import http from 'node:http';
import fs from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export async function serve() {
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    fs.readFile(join(ROOT, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); r.end(e ? '' : d); });
  });
  await new Promise(ok => s.listen(0, '127.0.0.1', 1024, ok));
  s.unref();
  return 'http://127.0.0.1:' + s.address().port + '/';
}

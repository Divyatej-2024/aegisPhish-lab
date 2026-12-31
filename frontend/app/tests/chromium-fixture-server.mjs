import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const host = '127.0.0.1';
const port = Number(process.env.AEGIS_FIXTURE_PORT || 4179);
const root = new URL('./fixtures/', import.meta.url);
const routes = new Map([['/', ['security-lab.html','text/html; charset=utf-8']], ['/fixture.js',['fixture.js','text/javascript; charset=utf-8']]]);
const server = createServer(async (req,res) => {
  const path = new URL(req.url || '/', 'http://localhost').pathname;
  const route = routes.get(path);
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'none'; base-uri 'none'; object-src 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  if (!route) { res.writeHead(404); res.end('Not found'); return; }
  try {
    const content = await readFile(fileURLToPath(new URL(route[0], root)));
    res.writeHead(200, {'Content-Type': route[1]});
    res.end(content);
  } catch { res.writeHead(500); res.end('Fixture unavailable'); }
});
server.listen(port, host, () => console.log(`Aegis fixture listening at http://${host}:${port}`));

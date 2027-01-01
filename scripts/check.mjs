import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { spawnSync } from 'node:child_process';
const app = fileURLToPath(new URL('../app/', import.meta.url));
const read = (name) => readFileSync(resolve(app, name), 'utf8');
for (const name of [
  'index.html', '_worker.js', '_routes.json', 'manifest.webmanifest',
  'service-worker.js', 'icons/icon-192.png', 'icons/icon-512.png'
]) assert(existsSync(resolve(app, name)), 'Missing: ' + name);
const html = read('index.html');
let scripts = 0;
for (const [, code] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
  new Script(code, { filename: 'index.html:inline-' + (++scripts) });
}
assert(scripts > 0);
for (const name of ['_worker.js', 'service-worker.js']) {
  const child = spawnSync(process.execPath, ['--check', resolve(app, name)], { encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr || 'Syntax error: ' + name);
}
const manifest = JSON.parse(read('manifest.webmanifest'));
const routes = JSON.parse(read('_routes.json'));
assert(routes.include.includes('/mail73'));
assert(manifest.icons.every(icon => existsSync(resolve(app, icon.src))));
assert(existsSync(resolve(app, manifest.start_url)));
assert(html.includes('7.4.0') && read('service-worker.js').includes('v7.4.0'));
assert(html.includes('orders:[],shifts:[],active:null'));
console.log('All release files, JS syntax, PWA paths, version and empty initial state: OK.');

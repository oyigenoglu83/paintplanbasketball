import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ORIGIN = 'https://example.test';
const abs = (u) => new URL(typeof u === 'string' ? u : u.url, ORIGIN + '/').href;

// Runs the real sw.js with an in-memory cache and a network that can be switched off
function startWorker() {
  const store = new Map();
  const handlers = {};
  const net = { online: true };
  const cache = {
    put: async (key, res) => { store.set(abs(key), res); },
    addAll: async (list) => { for (const u of list) store.set(abs(u), new Response('page ' + new URL(abs(u)).pathname)); }
  };
  const sandbox = {
    URL, Request, Response, Promise,
    caches: { open: async () => cache, match: async (key) => store.get(abs(key))?.clone(), keys: async () => [] },
    fetch: async (req) => {
      if (!net.online) throw new TypeError('offline');
      return new Response('page ' + new URL(abs(req)).pathname);
    },
    self: {
      location: new URL(ORIGIN + '/sw.js'), skipWaiting() {}, clients: { claim() {} },
      addEventListener: (type, fn) => { handlers[type] = fn; }
    }
  };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), sandbox);
  const open = async (path) => {
    let answer;
    handlers.fetch({ request: { method: 'GET', mode: 'navigate', url: ORIGIN + path }, respondWith: (p) => { answer = p; } });
    const text = await (await answer).text();
    await new Promise((r) => setTimeout(r, 5));
    return text;
  };
  return { net, open, install: () => new Promise((resolve) => handlers.install({ waitUntil: (p) => resolve(p) })) };
}

test('opening the privacy page does not replace the offline app', async () => {
  const sw = startWorker();
  await sw.install();
  assert.equal(await sw.open('/'), 'page /');
  assert.equal(await sw.open('/privacy.html'), 'page /privacy.html');
  sw.net.online = false;
  assert.equal(await sw.open('/'), 'page /');
  assert.equal(await sw.open('/?v=1'), 'page /');
  assert.equal(await sw.open('/index.html'), 'page /');
  assert.equal(await sw.open('/privacy.html'), 'page /privacy.html');
});

test('an unknown page opens the app when offline', async () => {
  const sw = startWorker();
  await sw.install();
  sw.net.online = false;
  assert.equal(await sw.open('/unknown'), 'page /index.html');
});

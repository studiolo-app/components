// A minimal WebDriver BiDi driver for Firefox, with no dependency: launch it headless, load a page, run a script in it, move the
// pointer, press keys, take a picture. It is a tool for checking the repository (tools/gallery.mjs), not part of any component.
// Firefox is found in the environment variable FIREFOX, else at the usual place of the system.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function firefoxPath() {
  const found = [process.env.FIREFOX, 'C:/Program Files/Mozilla Firefox/firefox.exe', '/Applications/Firefox.app/Contents/MacOS/firefox', '/usr/bin/firefox'].find(path => path && existsSync(path));
  return found ?? null;
}

/** Starts Firefox. `prefs` are written to the profile (`browser.display.document_color_use: 2` turns forced colours on). */
export async function launch({ prefs = {}, width = 1280, height = 900 } = {}) {
  const path = firefoxPath();
  if (!path) throw new Error('Firefox not found: set the environment variable FIREFOX to its executable');
  const profile = mkdtempSync(join(tmpdir(), 'st-firefox-'));
  writeFileSync(join(profile, 'user.js'), Object.entries(prefs).map(([name, value]) => `user_pref(${JSON.stringify(name)}, ${JSON.stringify(value)});`).join('\n') + '\n');
  const port = 9300 + Math.floor(Math.random() * 600);
  const child = spawn(path, ['--headless', '--no-remote', '--remote-debugging-port', String(port), '--profile', profile, '--width', String(width), '--height', String(height), 'about:blank'], { stdio: 'ignore' });
  let socket;
  for (let tries = 0; tries < 80 && !socket; tries++) {
    await new Promise(resolve => setTimeout(resolve, 250));
    socket = await new Promise(resolve => { const s = new WebSocket(`ws://127.0.0.1:${port}/session`); s.onopen = () => resolve(s); s.onerror = () => resolve(null); });
  }
  const stop = () => {
    try { socket?.close(); } catch {}
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); else child.kill();
    setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 2000).unref();
  };
  if (!socket) { stop(); throw new Error('Firefox did not open its remote port'); }

  let counter = 0;
  const waiting = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !waiting.has(message.id)) return;
    const [resolve, reject] = waiting.get(message.id);
    waiting.delete(message.id);
    message.type === 'error' ? reject(new Error(`${message.error}: ${message.message}`)) : resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++counter;
    waiting.set(id, [resolve, reject]);
    socket.send(JSON.stringify({ id, method, params }));
    setTimeout(() => waiting.delete(id) && reject(new Error(`timeout in ${method}`)), 60000).unref();
  });
  await send('session.new', { capabilities: {} });
  const { contexts } = await send('browsingContext.getTree', {});
  const context = contexts[0].context;
  const pointer = actions => send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }] });
  const plain = value => value.type === 'array' ? value.value.map(plain)
    : value.type === 'object' ? Object.fromEntries(value.value.map(([key, item]) => [typeof key === 'string' ? key : key.value, plain(item)])) : value.value;

  return {
    stop,
    go: url => send('browsingContext.navigate', { context, url, wait: 'complete' }),
    /** Runs an expression in the page (it may return a promise) and gives back what it returns, as plain data. */
    async run(expression) {
      const result = await send('script.evaluate', { expression, target: { context }, awaitPromise: true, resultOwnership: 'none', serializationOptions: { maxObjectDepth: 8 } });
      if (result.type === 'exception') throw new Error(result.exceptionDetails.text);
      return plain(result.result);
    },
    move: (x, y) => pointer([{ type: 'pointerMove', x, y }]),
    click: (x, y) => pointer([{ type: 'pointerMove', x, y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }]),
    /** Presses keys one after the other, as WebDriver names them (`\uE00C` is Escape). */
    press: (...keys) => send('input.performActions', { context, actions: [{ type: 'key', id: 'keys', actions: keys.flatMap(value => [{ type: 'keyDown', value }, { type: 'keyUp', value }]) }] }),
    async picture(file) { writeFileSync(file, Buffer.from((await send('browsingContext.captureScreenshot', { context, origin: 'document' })).data, 'base64')); },
  };
}

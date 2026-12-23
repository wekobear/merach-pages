// Tiny CDP helper: launches headless Chrome and exposes open/eval/shot for probe scripts.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch(port = 9333) {
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/merach-cdp-profile-${port}`, 'about:blank'], { stdio: 'ignore' });
  let wsUrl;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl; } catch { await sleep(250); }
  }
  if (!wsUrl) { proc.kill(); throw new Error('Chrome did not start'); }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}, sessionId) => new Promise((res) => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
  const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId);
  await S('Page.enable');
  await S('Runtime.enable');

  const errors = [];
  const evalJs = async (expression) => {
    const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result && r.result.exceptionDetails) errors.push(String(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text));
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  const open = async (url, { width, height, scale = 1, mobile = false } = { width: 1440, height: 900 }) => {
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
    await S('Page.navigate', { url });
    for (let i = 0; i < 40; i++) { if ((await evalJs('document.readyState')) === 'complete') break; await sleep(250); }
    await evalJs('document.fonts ? document.fonts.ready.then(() => true) : true');
    await sleep(1800);
  };
  const metrics = async () => (await S('Page.getLayoutMetrics')).result;
  // shot(name): viewport; shot(name,{full:true}): whole page; shot(name,{x,y,w,h,scale}): zoomed crop (page coordinates)
  const shot = async (outDir, name, opt = {}) => {
    let params = { format: 'png' };
    if (opt.full) {
      const m = await metrics();
      params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: m.cssLayoutViewport.clientWidth, height: Math.ceil(m.cssContentSize.height), scale: 1 } };
    } else if (opt.w) {
      params = { format: 'png', captureBeyondViewport: true, clip: { x: opt.x, y: opt.y, width: opt.w, height: opt.h, scale: opt.scale || 2 } };
    }
    const r = await S('Page.captureScreenshot', params);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const close = () => { ws.close(); proc.kill(); };
  return { open, evalJs, shot, metrics, sleep, close, errors };
}

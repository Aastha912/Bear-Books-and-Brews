import { SHOP_DIR } from './data.js';

// Draws a buyer's name onto a label sticker (in the browser, before download). Returns a canvas.
const cache = {};
const load = (src) => cache[src] || (cache[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { delete cache[src]; rej(new Error('load ' + src)); }; i.src = src; }));

// Prefer the full-size PNG; if it is missing (only the .webp preview ships), fall back to the preview.
// Returns the image plus a scale `s` = (image width / full-PNG width) so crop / text coordinates still line up.
async function loadBase(it) {
  try { const full = await load(`${SHOP_DIR}/${it.file}`); return { base: full, s: 1, cropped: false }; } catch { /* no full PNG */ }
  const prev = await load(`${SHOP_DIR}/${it.id}.webp`);
  // the preview is already cropped to it.crop, so it covers just that area
  return { base: prev, s: it.crop ? prev.naturalWidth / (it.crop[2] - it.crop[0]) : 1, cropped: true };
}

// it.crop = [x0, y0, x1, y1] area of the PNG to keep; it.text = { x, y, w, h } centre + size of the blank name area (PNG coordinates).
// width = output width in px (omit for full size, used for the download).
export async function renderLabel(it, name, width) {
  const { base, s, cropped } = await loadBase(it);
  try { await document.fonts.load('700 100px Fredoka'); } catch { /* font falls back */ }
  const [x0, y0, x1, y1] = it.crop || [0, 0, base.naturalWidth, base.naturalHeight];
  const outW = width || (cropped ? base.naturalWidth : x1 - x0);
  const k = outW / (x1 - x0);
  const c = document.createElement('canvas'); c.width = Math.round(outW); c.height = Math.round((y1 - y0) * k);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  if (cropped) g.drawImage(base, 0, 0, base.naturalWidth, base.naturalHeight, 0, 0, c.width, c.height);
  else g.drawImage(base, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
  void s;
  const t = (name || '').trim();
  if (t && it.text) {
    const { x, y, w, h } = it.text;
    let size = Math.min(h * 0.62, 150);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const font = (n) => `700 ${n * k}px Fredoka, "Arial Rounded MT Bold", sans-serif`;
    g.font = font(size);
    while (size > 24 && g.measureText(t).width > w * k) { size -= 2; g.font = font(size); }
    const cx = (x - x0) * k, cy = (y - y0) * k + size * k * 0.04;
    g.lineWidth = Math.max(2, size * k * 0.07); g.strokeStyle = 'rgba(255,250,235,.9)'; g.strokeText(t, cx, cy); // soft cream edge
    g.fillStyle = '#6a4528'; g.fillText(t, cx, cy);
  }
  return c;
}

const triggerSave = (blob, filename) => {
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000);
};

export const saveCanvas = (canvas, filename) => new Promise((res) => canvas.toBlob((b) => { if (b) triggerSave(b, filename); res(!!b); }, 'image/png'));

// Download a plain (no name) item: the full PNG if it exists, otherwise the preview converted to PNG.
export async function downloadItem(it) {
  try {
    const r = await fetch(`${SHOP_DIR}/${it.file}`);
    const type = r.headers.get('content-type') || '';
    if (r.ok && type.startsWith('image/')) { triggerSave(await r.blob(), it.file); return true; }
  } catch { /* fall through */ }
  const img = await load(`${SHOP_DIR}/${it.id}.webp`);
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return saveCanvas(c, it.file);
}

export const labelFilename = (it, name) => { const n = (name || '').trim().replace(/[^\w\-]+/g, '_'); return it.file.replace('.png', n ? `-${n}.png` : '.png'); };

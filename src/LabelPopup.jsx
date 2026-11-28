import { useState, useEffect } from 'react';
import { img } from './data.js';
import { sfx } from './sfx.js';
import { renderLabel, saveCanvas, labelFilename } from './label.js';
import { track } from './flags.js';
// Popup for a bought name-label sticker: type a name, see it on the sticker live, download the PNG.
export default function LabelPopup({ item, name, onName, onClose }) {
  const [src, setSrc] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let live = true;
    renderLabel(item, name, 900).then((c) => { if (live) { setSrc(c.toDataURL('image/png')); setErr(false); } }).catch(() => { if (live) setErr(true); });
    return () => { live = false; };
  }, [item, name]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
const download = async () => {
  sfx.click();
  setBusy(true);

  try {
    const c = await renderLabel(item, name);
    const success = await saveCanvas(c, labelFilename(item, name));

    if (success) {
      track('sticker_downloaded', {
        item: item.id,
        name: item.name,
        type: 'label'
      });
      setErr(false);
    } else {
      setErr(true);
    }
  } catch {
    setErr(true);
  }

  setBusy(false);
};
  return (
    <div className="overlay label-overlay" onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <section className="panel popup labelpopup" onClick={(e) => e.stopPropagation()}>
        <img className="panel-x" src={img('icons/close')} onClick={onClose} alt="Close" />
        <h2 className="display">{item.name}</h2>
        <div className="lp-preview">{src ? <img src={src} alt={`${item.name} preview`} /> : <span className="lp-wait display">{err ? 'Could not load image' : 'Loading…'}</span>}</div>
        <label className="lp-label display" htmlFor="lp-name">Your name</label>
        <input id="lp-name" className="sname-in display lp-in" maxLength={16} placeholder="Type your name" autoFocus value={name} onChange={(e) => onName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') download(); }} />
        <small className="lp-hint">{name.trim() ? 'This is how it will look when you download it.' : 'Type a name to see it on the sticker.'}</small>
        <button className="sbtn dl lp-dl display" disabled={busy} onClick={download}><img src={img('icons/download')} alt="" />{busy ? 'Saving…' : 'Download PNG'}</button>
      </section>
    </div>
  );
}

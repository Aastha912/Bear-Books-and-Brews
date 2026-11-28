import { useState, useEffect } from 'react';
import { img, STORE, STORE_TABS, SHOP_DIR } from './data.js';
import { sfx } from './sfx.js';
import { renderLabel, downloadItem } from './label.js';
import LabelPopup from './LabelPopup.jsx';
import { track } from './flags.js';

// Home "Shop": downloadable PNGs (wallpapers, stickers) bought with coins. Bought items can be downloaded any time.
export default function StorePanel({ coins, bought = [], onBuy, onClose }) {
  const [tab, setTab] = useState('wallpapers');
  const [confirm, setConfirm] = useState(null); // item waiting for a second tap, so a coin spend is never an accident
  useEffect(() => { if (!confirm) return; const t = setTimeout(() => setConfirm(null), 3500); return () => clearTimeout(t); }, [confirm]);
  const [names, setNames] = useState(() => { try { return localStorage.getItem('bbb-label-name') || ''; } catch { return ''; } }); // name printed on label stickers
  const [previews, setPreviews] = useState({});
  const setName = (v) => { setNames(v); try { localStorage.setItem('bbb-label-name', v); } catch { /* ignore */ } };
  useEffect(() => { let live = true; STORE.filter((i) => i.text && bought.includes(i.id)).forEach((i) => renderLabel(i, names, 560).then((c) => { if (live) setPreviews((p) => ({ ...p, [i.id]: c.toDataURL('image/png') })); }).catch(() => {})); return () => { live = false; }; }, [names, bought]);
  const [picked, setPicked] = useState(null); // label item whose popup is open
  const openLabel = (it) => { sfx.click(); setPicked(it); };
 const saveItem = async (it) => {
  sfx.click();

  try {
    const success = await downloadItem(it);

    if (success) {
      track('sticker_downloaded', {
        item: it.id,
        name: it.name,
        type: it.tab
      });
    } else {
      sfx.wrong();
    }
  } catch {
    sfx.wrong();
  }
};
  const items = STORE.filter((i) => i.tab === tab);
  const count = (t) => `${STORE.filter((i) => i.tab === t && bought.includes(i.id)).length}/${STORE.filter((i) => i.tab === t).length}`;
  const tap = (it) => {
    if (coins < it.price) { sfx.wrong(); return; }
    if (confirm !== it.id) { sfx.click(); setConfirm(it.id); return; }
    sfx.buy(); setConfirm(null); onBuy(it.id);
  };
  return (
    <div className="overlay shop-overlay" onClick={onClose}>
      <section className="panel shoppanel popup storepanel" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 className="display"><img className="hico" src={img('icons/shop')} alt="" />Shop</h2>
          <span className="pill wallet display"><img src={img('ui/coin')} alt="" /><b>{coins}</b></span>
        </header>
        <img className="panel-x" src={img('icons/close')} onClick={onClose} alt="Close" />
        <div className="tabs">
          {STORE_TABS.map(([k, label]) => <button key={k} className={'tab display' + (tab === k ? ' on' : '')} onClick={() => { sfx.click(); setTab(k); setConfirm(null); }}>{label} <small>{count(k)}</small></button>)}
        </div>
        <div className={'storegrid' + (items.length <= 3 ? ' few' : '')}>
          {items.map((it) => {
            const own = bought.includes(it.id), cant = !own && coins < it.price;
            return (
              <div key={it.id} className={'sitem' + (own ? ' bought' : '')}>
                <div className={'sthumb' + (it.tab === 'stickers' ? ' sticker' : '') + (own && it.text ? ' clickable' : '')} onClick={() => own && it.text && openLabel(it)}><img src={(own && previews[it.id]) || `${SHOP_DIR}/${it.id}.webp`} alt={it.name} onError={(e) => { if (!e.target.dataset.fb) { e.target.dataset.fb = '1'; e.target.src = `${SHOP_DIR}/${it.file}`; } }} /></div>
                <b className="sname display">{it.name}</b>
                <small className="snote">{it.note}</small>
                <div className="sbtns">
                  {it.text && own
                    ? <button className="sbtn owned display" onClick={() => openLabel(it)}><img src={img('ui/coin')} alt="" />{it.price}</button>
                    : own
                      ? <span className="sbtn owned display"><img src={img('ui/coin')} alt="" />{it.price}</span>
                      : <button className={'sbtn display' + (cant ? ' cant' : '') + (confirm === it.id ? ' ask' : '')} onClick={() => tap(it)}>
                          {confirm === it.id ? 'Confirm?' : <><img src={img('ui/coin')} alt="" />{it.price}</>}
                        </button>}
                  {!own
                    ? <button className="sbtn dl icon locked" title="Buy to download" aria-label="Download (buy first)" onClick={() => sfx.wrong()}><img src={img('icons/lock')} alt="" /></button>
                    : it.text
                      ? <button className="sbtn dl icon" title="Download" aria-label="Download" onClick={() => openLabel(it)}><img src={img('icons/download')} alt="" /></button>
                      : <button className="sbtn dl icon" title="Download" aria-label="Download" onClick={() => saveItem(it)}><img src={img('icons/download')} alt="" /></button>}
                </div>
              </div>
            );
          })}
        </div>
        <p className="snotefoot">Buy once, download any time. Files are PNG.</p>
      </section>
      {picked && <LabelPopup item={picked} name={names} onName={setName} onClose={() => setPicked(null)} />}
    </div>
  );
}

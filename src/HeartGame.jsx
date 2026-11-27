import { useEffect, useMemo, useState } from 'react';
import { img, ITEMS } from './data.js';
import { sfx } from './sfx.js';

const PAIRS = ITEMS.filter((i) => !i.unlock); // the six items every café starts with
const fmt = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const deal = () => [...PAIRS, ...PAIRS].map((it, n) => ({ id: n, k: it.k, p: it.p })).sort(() => Math.random() - 0.5);

// Mini game: flip two cards at a time and match the pairs of café items to win one heart.
export default function HeartGame({ hearts, wait, onWin, onClose }) {
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]);     // ids face up and not yet matched
  const [done, setDone] = useState([]);     // matched keys
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const full = hearts >= 3 && !won;
  const total = PAIRS.length;
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open.map((id) => cards.find((c) => c.id === id));
    setMoves((m) => m + 1);
    const t = setTimeout(() => {
      if (a.k === b.k) { sfx.star(done.length); setDone((d) => [...d, a.k]); }
      setOpen([]);
    }, a.k === b.k ? 450 : 850);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => { if (done.length === total && !won) { setWon(true); onWin(); } }, [done]);
  const flip = (c) => { if (won || full || open.length >= 2 || open.includes(c.id) || done.includes(c.k)) return; sfx.click(); setOpen((o) => [...o, c.id]); };
  const again = () => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); setWon(false); };
  return (
    <div className="overlay" onClick={onClose}>
      <section className="hg" onClick={(e) => e.stopPropagation()}>
        <img className="panel-x" src={img('icons/close')} onClick={() => { sfx.click(); onClose(); }} alt="Close" />
        <h2 className="display"><img src={img('ui/heart_full')} alt="" />Win a heart!</h2>
        {full ? <p className="hg-note display">Your hearts are full!</p> : <p className="hg-note">Match all {total} pairs of café items to win 1 heart.{!won && hearts < 3 && <> Next heart in <b>{fmt(wait)}</b>.</>}</p>}
        <div className="hg-grid">
          {cards.map((c) => {
            const up = open.includes(c.id) || done.includes(c.k);
            return (
              <button key={c.id} className={'hg-card' + (up ? ' up' : '') + (done.includes(c.k) ? ' ok' : '')} onClick={() => flip(c)} aria-label="card">
                <span className="hg-in">
                  <span className="hg-back"><img src={img('icons/paw')} alt="" /></span>
                  <span className="hg-front"><img src={img(c.p)} alt="" /></span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="hg-foot display">
          <span>Moves: {moves}</span><span>Pairs: {done.length}/{total}</span>
        </div>
        {won && (
          <div className="hg-win">
            <div className="display">You won a heart!</div>
            <img src={img('ui/heart_full')} alt="" />
            <div className="hg-btns">
              {hearts < 3 && <button className="imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); again(); }}>Play again</button>}
              <button className="imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onClose(); }}>Done</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

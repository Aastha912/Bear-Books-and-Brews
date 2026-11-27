import { useEffect, useRef, useState } from 'react';
import { img, ITEMS } from './data.js';
import { sfx } from './sfx.js';

const N = 7;              // board is N x N
export const TIME = 60;          // seconds
export const TARGET = 800;       // points needed
export const REWARD = 50;        // coins won when the target is reached in time
const KINDS = ITEMS.filter((i) => !i.unlock);   // the six starting café items
let uid = 1;
const rnd = () => KINDS[Math.floor(Math.random() * KINDS.length)];
const mk = (r, c, k = rnd()) => ({ id: uid++, k: k.k, p: k.p, r, c });
const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const at = (g, r, c) => (g[r] && g[r][c]) || null;
function matchesIn(g) {
  const hit = new Set();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const t = at(g, r, c); if (!t) continue;
    let n = 1; while (at(g, r, c + n) && at(g, r, c + n).k === t.k) n++;
    if (n >= 3) for (let i = 0; i < n; i++) hit.add(g[r][c + i].id);
    n = 1; while (at(g, r + n, c) && at(g, r + n, c).k === t.k) n++;
    if (n >= 3) for (let i = 0; i < n; i++) hit.add(g[r + i][c].id);
  }
  return hit;
}
function swapped(g, a, b) {
  const h = g.map((row) => row.slice());
  const ta = { ...h[a.r][a.c], r: b.r, c: b.c }, tb = { ...h[b.r][b.c], r: a.r, c: a.c };
  h[a.r][a.c] = tb; h[b.r][b.c] = ta; return h;
}
function hasMove(g) {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    if (r + dr < N && c + dc < N && matchesIn(swapped(g, { r, c }, { r: r + dr, c: c + dc })).size) return true;
  }
  return false;
}
function fresh() {
  for (;;) {
    const g = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => mk(r, c)));
    if (!matchesIn(g).size && hasMove(g)) return g;
  }
}

// Mini game: swap neighbouring café items to make lines of 3+. Reach TARGET points before the time is up to win coins.
export default function CoinGame({ onWin, onClose }) {
  const [grid, setGrid] = useState(fresh);
  const [dead, setDead] = useState(new Set());
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [phase, setPhase] = useState('play'); // play | over
  const [busy, setBusy] = useState(false);
  const gridRef = useRef(grid), scoreRef = useRef(0), phaseRef = useRef('play'), paid = useRef(false);
  const setG = (g) => { gridRef.current = g; setGrid(g); };
  const setPh = (p) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => {
    if (phase !== 'play') return;
    const id = setInterval(() => setLeft((t) => { if (t <= 1) { clearInterval(id); setPh('over'); return 0; } return t - 1; }), 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => { // pay out once the time is over and the board has settled
    if (phase === 'over' && !busy && scoreRef.current >= TARGET && !paid.current) { paid.current = true; sfx.day(); onWin(REWARD); }
  }, [phase, busy]);

  useEffect(() => { start(); }, []);
  const start = () => { sfx.click(); setG(fresh()); scoreRef.current = 0; paid.current = false; setScore(0); setLeft(TIME); setSel(null); setPh('play'); };

  async function settle() {
    let combo = 0;
    for (;;) {
      const hit = matchesIn(gridRef.current); if (!hit.size) break;
      combo++; sfx.star(Math.min(combo, 4));
      setDead(hit); await wait(280);
      scoreRef.current += hit.size * 10 * combo; setScore(scoreRef.current);
      const g = gridRef.current.map((row) => row.slice());
      for (let c = 0; c < N; c++) {
        const col = []; for (let r = N - 1; r >= 0; r--) if (g[r][c] && !hit.has(g[r][c].id)) col.push(g[r][c]);
        for (let r = N - 1, i = 0; r >= 0; r--, i++) g[r][c] = col[i] ? { ...col[i], r, c, fresh: false } : { ...mk(r, c), fresh: true };
      }
      const above = Array(N).fill(0);
      const g0 = g.map((row) => row.slice());
      for (let c = 0; c < N; c++) for (let r = N - 1; r >= 0; r--) if (g[r][c].fresh) g0[r][c] = { ...g[r][c], r: -1 - above[c]++ };
      setDead(new Set()); setGrid(g0); await wait(40); // new items wait above the board...
      setG(g); await wait(460);                         // ...then everything slides down together
    }
    if (!hasMove(gridRef.current)) { setG(fresh()); await wait(200); }
  }
  async function pick(r, c) {
    if (phase !== 'play' || busy) return;
    if (!sel) { sfx.click(); setSel({ r, c }); return; }
    if (sel.r === r && sel.c === c) { setSel(null); return; }
    if (Math.abs(sel.r - r) + Math.abs(sel.c - c) !== 1) { sfx.click(); setSel({ r, c }); return; }
    const a = sel, b = { r, c }; setSel(null); setBusy(true);
    const g2 = swapped(gridRef.current, a, b); setG(g2); await wait(340);
    if (matchesIn(g2).size) await settle();
    else { sfx.lost(); setG(swapped(g2, a, b)); await wait(340); }
    setBusy(false);
  }

  const won = phase === 'over' && score >= TARGET;
  const pct = Math.min(100, (score / TARGET) * 100);
  return (
    <div className="overlay" onClick={onClose}>
      <section className="cgm" onClick={(e) => e.stopPropagation()}>
        <img className="panel-x" src={img('icons/close')} onClick={() => { sfx.click(); onClose(); }} alt="Close" />
        <h2 className="display"><img src={img('ui/coin')} alt="" />Coin Rush!</h2>
        <div className={'cg' + (phase === 'over' && !busy ? ' is-over' : '')}>
          <div className="cg-head">
          <div className={'timer display cg-timer' + (phase === 'play' && left <= 10 ? ' low' : '')} style={{ backgroundImage: `url(${img('ui/timer_coin')})` }}>
            <div className="tm-text"><span className="tm-name">{score}<small> / {TARGET} points</small></span></div>
            <div className="tm-track">
              <i style={{ width: `${(left / TIME) * 100}%`, transition: 'width 1s linear' }} />
              <span className="tm-time">{left}s</span>
            </div>
          </div>
          </div>
          <div className="cg-board" style={{ '--n': N }}>
            {grid.flat().map((t) => (
              <button key={t.id} className={'cg-tile' + (dead.has(t.id) ? ' dead' : '') + (sel && sel.r === t.r && sel.c === t.c ? ' sel' : '')}
                style={{ transform: `translate(calc(${t.c} * var(--cell)), calc(${t.r} * var(--cell)))` }} onClick={() => pick(t.r, t.c)} aria-label={t.k}>
                <img src={img(t.p)} alt="" />
              </button>
            ))}
            {phase === 'over' && !busy && (
              <div className="cg-over">
                <div className="display cg-h">{won ? 'You won!' : "Time's up!"}</div>
                <div className="cg-score"><span className="display cg-big">{score}</span><small className="display">/ {TARGET} points</small></div>
                <div className="cg-meter"><i style={{ width: `${pct}%` }} /></div>
                {won ? <div className="cg-prize display"><img src={img('ui/coin')} alt="" />+{REWARD}</div>
                  : <p>Only {TARGET - score} more points to win. So close - try again!</p>}
                <div className="cg-btns">
                  <button className="imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); onClose(); }}>Done</button>
                  <button className="imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={start}>Play again</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

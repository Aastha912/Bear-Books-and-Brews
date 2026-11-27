import { useState, useEffect } from 'react';
import { img, sprite, STORE, SHOP_DIR } from './data.js';
import { renderLabel } from './label.js';
import { sfx } from './sfx.js';

const STEPS = [
  ['items/book_red', 'Customers order a book, a drink or a snack.'],
  ['ui/hand_pointer', 'Pick the item in your tray, then tap the customer.'],
  ['ui/coin', 'Earn coins and buy upgrades before the day ends!'],
];
const LEVELS = [
  ['Level 1', 'A bare room and a few regulars. Serve fast and save your first coins.'],
  ['Level 2', 'Counters, tables and lamps fill in as you buy them, one piece at a time.'],
  ['Level 3', 'A busy, ivy-covered café with a full queue out the door.'],
];
const REGULARS = [
  [1, 'Basil', 'The Artist', 'Sketches in the corner and always orders the same latte.'],
  [3, 'Poppy', 'The Bookworm', 'Always hunting for her next cozy read.'],
  [4, 'Pip', 'The Professor', 'Never leaves without a tall stack of books.'],
  [6, 'Walt', 'The Early Bird', 'First in line every morning for hot cocoa.'],
  [2, 'Marigold', 'The Sweet Tooth', 'There is a snack in every one of her orders.'],
  [7, 'Hazel', 'The Quiet One', 'Reads by the window and tips well.'],
];
// Sticker shop teaser: two sheets as-is, two name labels shown with a sample name.
const STICKER_SHOW = [['s-sheet1', 'Sticker Sheets', 'Café friends, books and treats'], ['s-sheet6', 'Sticker Sheets', 'Six sheets to collect'], ['s-label1', 'Cozy Labels', 'Add your own name'], ['s-label2', 'Cozy Labels', 'Print it, stick it, share it']];
const lp = (n) => `/assets/landing_page/${n}.webp`;

export default function Landing({ onPlay }) {
  const [lv, setLv] = useState(0);
  const play = () => { sfx.click(); onPlay(); };
  const go = (d) => { sfx.click(); setLv((lv + d + LEVELS.length) % LEVELS.length); };
  const btn = (n) => ({ backgroundImage: `url(${img('ui/' + n)})` });
  const jump = () => sfx.click();
  const [labels, setLabels] = useState({}); // label id -> preview with a sample name on it
  useEffect(() => {
    let live = true;
    STORE.filter((i) => i.text && STICKER_SHOW.some(([id]) => id === i.id)).forEach((i) => renderLabel(i, 'Your name', 520).then((c) => { if (live) setLabels((p) => ({ ...p, [i.id]: c.toDataURL('image/png') })); }).catch(() => {}));
    return () => { live = false; };
  }, []);
  return (
    <div className="page">
      <nav className="bar-nav" aria-label="Sections">
        <a href="#about" onClick={jump}>The café</a>
        <a href="#how" onClick={jump}>How to play</a>
        <a href="#grow" onClick={jump}>Levels</a>
        <a href="#regulars" onClick={jump}>The regulars</a>
        <a href="#stickers" onClick={jump}>Stickers</a>
      </nav>

      <header className="hero">
        <img className="hero-img" src={lp('hero')} alt="" />
        <div className="hero-copy">
          <h1 className="logo-h"><img className="logo" src={lp('logo')} alt="Bear Books &amp; Brews" /></h1>
          <button className="imgbtn pulse" style={btn('btn_primary')} onClick={play}>Play</button>
        </div>
      </header>

      <section className="about" id="about">
        <img className="about-img" src={lp('cafe')} alt="A little isometric bookshop-café with a bear barista" />
        <div className="about-copy">
          <h2 className="display">What is Bear Books &amp; Brews?</h2>
          <p>Run a tiny bookshop-café full of bears and bunnies. Serve books, drinks and snacks before patience runs out, then spend your coins to make the place yours.</p>
          <p className="soft">It plays in your browser and saves on this device.</p>
        </div>
      </section>

      <section className="how-in" id="how">
        <h3 className="display sec-title">How to play</h3>
        <ol className="steps">
          {STEPS.map(([ic, tx], i) => (
            <li key={i}><img src={img(ic)} alt="" /><span>{tx}</span></li>
          ))}
        </ol>
      </section>

      <section className="lvs" id="grow">
        <div className="fan" aria-label="Café levels">
          {[1, 2, 3].map((n) => (
            <button key={n} className={'fc fc' + n + (lv === n - 1 ? ' on' : '')} onClick={() => { sfx.click(); setLv(n - 1); }} aria-label={'Show level ' + n}>
              <img src={`/assets/cards/cafe_level_${n}.webp`} alt="" />
            </button>
          ))}
        </div>
        <div className="lv-side">
          <div className="lv-head">
            <button className="arrow" onClick={() => go(-1)} aria-label="Previous level"><img src={img('icons/arrow_left')} alt="" /></button>
            <div className="lv-badge display" aria-live="polite">{lv + 1}</div>
            <button className="arrow" onClick={() => go(1)} aria-label="Next level"><img src={img('icons/arrow_right')} alt="" /></button>
          </div>
          <figure className="lv-frame">
            <div className="lv-stack">
              {LEVELS.map((L, i) => <img key={i} className={i === lv ? 'on' : ''} src={lp('lv' + (i + 1))} alt={L[0]} aria-hidden={i !== lv} />)}
            </div>
            <figcaption key={lv}><b className="display">{LEVELS[lv][0]}</b><span>{LEVELS[lv][1]}</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="regulars" id="regulars">
        <h2 className="display sec-title">Meet the regulars</h2>
        <p className="reg-sub">Your cozy crew of café favourites. They know what they like, and they will let you know if you are slow.</p>
        <div className="row">
          {REGULARS.map(([id, name, role, line], i) => (
            <article key={id} className="reg">
              <img src={sprite(id, 'happy')} style={{ animationDelay: `${-i * 0.35}s` }} alt="" />
              <b className="display">{name}</b>
              <em>{role}</em>
              <span>{line}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="stickers" id="stickers">
        <h2 className="display sec-title">Collect cozy stickers</h2>
        <p className="reg-sub">Earn coins in the café, then spend them in the Shop on printable sticker sheets, wallpapers and name labels. Buy once, download any time.</p>
        <div className="row">
          {STICKER_SHOW.map(([id, title, line]) => (
            <article key={id} className="stk">
              <div className="stk-thumb"><img src={labels[id] || `${SHOP_DIR}/${id}.webp`} alt={title} loading="lazy" /></div>
              <b className="display">{title}</b>
              <span>{line}</span>
            </article>
          ))}
        </div>
        <p className="stk-note">Name labels let you type your own name and see it on the sticker before you download the PNG. The Sticker Shop opens after you complete Level 12.</p>
        <button className="imgbtn" style={btn('btn_primary')} onClick={play}>Play</button>
      </section>

      <footer className="foot">
        <img className="foot-img" src={lp('footer')} alt="" />
        <div className="sitefoot">
          <div className="sf-brand">
            <img src={img('ui/paw_bubble')} alt="" />
            <div><b className="display">Bear Books &amp; Brews</b><span>A cozy bear bookshop-café game.</span></div>
          </div>
          <nav className="sf-links" aria-label="Footer">
            <a href="#about" onClick={jump}>The café</a>
            <a href="#how" onClick={jump}>How to play</a>
            <a href="#grow" onClick={jump}>Levels</a>
            <a href="#regulars" onClick={jump}>The regulars</a>
            <a href="#stickers" onClick={jump}>Stickers</a>
          </nav>
          <div className="sf-bottom">
            <p className="sf-copy">© {new Date().getFullYear()} Bear Books &amp; Brews</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

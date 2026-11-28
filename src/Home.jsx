import HeartGame from './HeartGame.jsx';
import CoinGame from './CoinGame.jsx';
import CoinPopup from './CoinPopup.jsx';
import HeartPopup from './HeartPopup.jsx';
import { useState, useEffect } from 'react';
import { img, HOME_LEVELS, TOTAL_COPIES, ownedCount, reachOf, tierOf, shopTip, STAGES, WALL_LEVELS } from './data.js';
import { sfx, setSound, getSound, getReminders, setReminders } from './sfx.js';
import ShopGrid from './ShopGrid.jsx';
import StorePanel from './StorePanel.jsx';
import Tour, { tourDone } from './Tour.jsx';
import { stickersOpen, STICKER_LEVEL } from './save.js';
import BoostPicker, { boostTotal } from './BoostPicker.jsx';
import { track } from './flags.js';

// Level spots (paw pads painted on the 1920x1080 board map), in order: level 1 is bottom-left, level 16 is the star arch top-right.
// Tweak a spot here if you re-paint the map.
// Shop-owner card shown from the profile button (left corner). Edit the text here (change `name` to your own).
const OWNER = {
  name: 'the Shopkeeper', role: 'Owner & head barista',
  bio: 'I am the bear behind the counter at Bear Books & Brews. I always have a warm drink ready, a cozy book to recommend and a smile for every guest. Come on in!',
  facts: [['Shop', 'Bear Books & Brews'], ['Specialty', 'Hot cocoa & cozy reads'], ['Motto', 'Serve fast, keep them smiling']],
};
const HELP = [
  ['items/book_red', 'Pick a level', 'Tap a paw pad on the map to choose a level, then press Start Game. The bear shows where you are. Locked pads open when you earn a star on the level before.'],
  ['items/order_bubble', 'Read the orders', 'Each guest who walks in shows a bubble with what they want: a drink, a snack or a book. Watch their patience bar, because they leave if you take too long.'],
  ['ui/hand_pointer', 'Serve your guests', 'Tap an item in your tray, then tap the customer who ordered it. Serving the right item quickly keeps the line moving and the guests smiling.'],
  ['ui/heart_full', 'Mind your hearts', 'You have 3 hearts. A failed level costs one, and one comes back every 30 minutes. Out of hearts? Tap the heart at the top to win one back in a mini game.'],
  ['ui/star_full', 'Earn stars', 'Serve fast to earn up to 3 stars on each level. Just one star unlocks the next level, and the rest are for bragging rights.'],
  ['ui/coin', 'Spend your coins', 'Every guest you serve earns coins. Spend them in Upgrades to fill your café with furniture, or buy optional boosts before a level starts.'],
  ['icons/trophy', 'Collect café cards', 'Each time your café grows to a new stage you win a card. Open the trophy button to see them. Locked cards show what to do next, like buying every piece of the current stage.'],
  ['icons/shop', 'Sticker Shop', 'Spend coins on sticker sheets, wallpapers and name labels, then download them. The shop is locked until you complete Level 12, so keep playing!'],
];
const SPOTS = [[541, 723], [668, 818], [880, 857], [1081, 847], [1277, 745], [1499, 679], [1056, 714], [887, 646], [693, 626], [740, 399], [900, 348], [932, 445], [1131, 486], [1386, 449], [1490, 361], [1553, 262]];

export const fmtWait = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export default function Home({ onBuyStore = () => {}, onCoins = () => {}, heartWait = 0, onHeart = () => {}, save, flags, boostPick = [], setBoostPick = () => {}, onBuy, onStage, onBack, shopFirst = false, onShopOpened = () => {} }) {
  const [muted, setMuted] = useState(!getSound());
  const [shop, setShop] = useState(false);
  const [store, setStore] = useState(false);
  const [tour, setTour] = useState(false); // first-time guided tour of this screen
  useEffect(() => { if (tourDone()) return; const t = setTimeout(() => setTour(true), 900); return () => clearTimeout(t); }, []);
  const [storeLock, setStoreLock] = useState(false); // "opens after Level 12" note
  useEffect(() => { if (!storeLock) return; const t = setTimeout(() => setStoreLock(false), 4000); return () => clearTimeout(t); }, [storeLock]);
  const [heartGame, setHeartGame] = useState(false);
  const [heartPanel, setHeartPanel] = useState(false);
  const [coinPanel, setCoinPanel] = useState(false);
  const [coinGame, setCoinGame] = useState(false);
  const [notifSeen, setNotifSeen] = useState(() => { try { return localStorage.getItem('bbb-notif-seen') === '1'; } catch { return false; } });
  const seeNotif = () => { setNotifSeen(true); try { localStorage.setItem('bbb-notif-seen', '1'); } catch { /* ignore */ } };
  const [panel, setPanel] = useState(null); // 'notif' | 'settings' | 'cards' | 'gift'
  const owned = ownedCount(save.owned), total = TOTAL_COPIES;
  const star = (d) => save.stars[d] || 0;
  const current = reachOf(save.stars, save.owned);
  const unlocked = (d) => d === 1 || (star(d - 1) >= 1 && d <= current);
  const totalStars = Array.from({ length: HOME_LEVELS }, (_, i) => star(i + 1)).reduce((a, b) => a + b, 0);
  const [picked, setPicked] = useState(null); // level chosen on the map; Start Game launches it (defaults to the next level)
  const chosen = picked ?? current;
  const gotTier = tierOf(save.owned, current); // café level cards you have earned so far
  const toggle = () => { setSound(muted); setMuted(!muted); };
  // shop reminder: pops up on arrival, then again every so often
  const tip = shopTip(save.owned, save.coins, current, flags);
  const [remind, setRemind] = useState(getReminders());
  const toggleRemind = () => { sfx.click(); setReminders(!remind); setRemind(!remind); };
  const [tipOn, setTipOn] = useState(true);
  useEffect(() => { let off; const show = () => { setTipOn(true); off = setTimeout(() => setTipOn(false), 9000); }; show(); const id = setInterval(() => { clearTimeout(off); show(); }, 30000); return () => { clearInterval(id); clearTimeout(off); }; }, []);
  const buy = (u, own, can) => { if (own) return; if (!can) { sfx.wrong(); return; } sfx.buy(); onBuy(u.id); };
  const openShop = () => { sfx.click(); setShop(true); };
  const closeShop = () => { sfx.click(); setShop(false); };
  const showTip = !!(tip && remind && tipOn && !shop && !store && !panel && !tour); // the coins reminder is on screen
  const storeOpen = stickersOpen(save.stars);
 const openStore = () => {
  if (!storeOpen) {
    sfx.wrong();
    setStoreLock(true);
    return;
  }

  sfx.click();
  track('shop_opened');
  setStore(true);
};
  const closeStore = () => { sfx.click(); setStore(false); };
  // Coming from the "all levels complete" screen: open the Sticker Shop right away.
  useEffect(() => { if (!shopFirst) return; if (storeOpen) { track('shop_opened'); setStore(true); } onShopOpened(); }, []);
  const openPanel = (k) => { sfx.click(); setPanel(k); };
  const closePanel = () => { sfx.click(); setPanel(null); };

  return (
    <div className="screen home">
      <div className="homemap"><img src="/assets/home/map.webp" alt="" /></div>

      <div className="hud home-hud">
        <button className="round" onClick={() => { sfx.click(); onBack(); }} aria-label="Back"><img src={img('icons/arrow_left')} alt="" /></button>
        <div className="pill" data-tour="coins"><img src={img('ui/coin')} alt="" /><b className="display" key={save.coins}>{save.coins}</b></div>
        <div className="heartwrap">
          <button className="pill heartpill" data-tour="hearts" onClick={() => { sfx.click(); setHeartPanel((v) => !v); }} title="Your hearts"><img src={img('ui/heart_full')} alt="" /><b className="display hx">x{save.hearts}</b>{save.hearts < 3 && <span className="htimer display">{fmtWait(heartWait)}</span>}</button>
          {heartPanel && <HeartPopup hearts={save.hearts} wait={heartWait} onPlay={() => { setHeartPanel(false); setHeartGame(true); }} onClose={() => setHeartPanel(false)} />}
            </div>
        <div className="pill" data-tour="stars"><img src={img('ui/star_full')} alt="" /><b className="display">{totalStars}<em className="of"> / {HOME_LEVELS * 3}</em></b></div>
        <div className="grow" />
        <button className={'pill upbtn display' + (storeOpen ? '' : ' locked')} data-tour="shop" onClick={openStore} title={storeOpen ? 'Sticker Shop' : `Opens after Level ${STICKER_LEVEL}`}><img src={img(storeOpen ? 'icons/shop' : 'icons/lock')} alt="" />Shop</button>
        <button className="pill upbtn display" data-tour="upgrades" onClick={openShop}><img src={img('icons/cart')} alt="" />Upgrades<em className="badge">{owned}/{total}</em></button>
        <div className="dropwrap">
          <button className={'round' + (notifSeen ? '' : ' ring')} onClick={() => { sfx.click(); seeNotif(); setPanel((p) => (p === 'notif' ? null : 'notif')); }} aria-label="Notifications"><img src={img('icons/bell')} alt="" />{!notifSeen && <i className="ndot" />}</button>
          {panel === 'notif' && <><div className="pop-away" onClick={() => setPanel(null)} /><section className="drop" onClick={(e) => e.stopPropagation()}>
                <h3 className="display">Notifications</h3>
                <div className="nt">
                  <div className="nt-head"><img src={img('ui/paw_bubble')} alt="" /><span>Bear Books &amp; Brews</span><small>now</small></div>
                  <b className="nt-title display">Welcome to Bear Books &amp; Brews!</b>
                  <p>Serve every guest on time to earn coins and unlock new café upgrades.</p>
                </div>
              </section></>}
        </div>
        <div className="dropwrap">
          <button className="round" data-tour="settings" onClick={() => { sfx.click(); setPanel((p) => (p === 'settings' ? null : 'settings')); }} aria-label="Settings"><img src={img('icons/gear')} alt="" /></button>
          {panel === 'settings' && <><div className="pop-away" onClick={() => setPanel(null)} /><section className="drop" onClick={(e) => e.stopPropagation()}>
                <h3 className="display">Settings</h3>
                <div className="mp-row display"><span>Sound</span><button className="imgbtn sec display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={toggle}>{muted ? 'Off' : 'On'}</button></div>
                <div className="mp-row display"><span>Home tour</span><button className="imgbtn sec display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={() => { sfx.click(); setPanel(null); setTour(true); }}>Replay</button></div>
                <div className="mp-row display"><span>Reminders</span><button className="imgbtn sec display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={toggleRemind}>{remind ? 'On' : 'Off'}</button></div>
              </section></>}
        </div>
        <button className="round" onClick={toggle} aria-label="Toggle sound"><img src={img(muted ? 'ui/icon_sound_off' : 'ui/icon_sound_on')} alt="" /></button>
      </div>

      {storeLock && (
        <button className={'shoptip display' + (showTip ? ' second' : '')} onClick={() => setStoreLock(false)}>
          <img src={img('owner/owner_excited')} alt="" />
          <span>The Sticker Shop opens after you complete Level {STICKER_LEVEL}!</span>
        </button>
      )}

      {showTip && (
        <button className="shoptip display" onClick={openShop} key={tip.name + tip.coins}>
          <img src={img('owner/owner_excited')} alt="" />
          <span>{tip.afford ? `You have ${tip.coins} coins! Grab the ${tip.name} (${tip.price}) from Upgrades!` : `Only ${tip.need} more coins for the ${tip.name}!`}</span>
        </button>
      )}

      <button className="owner-btn" data-tour="owner" onClick={() => openPanel('owner')} aria-label="Shop owner"><img src={img('icons/profile')} alt="" /></button>

      <button className="round cards-btn" data-tour="cards" onClick={() => openPanel('cards')} aria-label="Cards"><img src={img('icons/trophy')} alt="" /></button>

      <button className="round help-btn" data-tour="help" onClick={() => openPanel('help')} aria-label="How to play"><img src={img('icons/help')} alt="" /></button>

      <button className="round gift-btn" data-tour="gift" onClick={() => { sfx.click(); setCoinPanel((v) => !v); }} aria-label="Earn coins"><img src={img('icons/gift')} alt="" />{boostPick.length > 0 && <em className="dot display">{boostPick.length}</em>}</button>
      {coinPanel && <CoinPopup coins={save.coins} onPlay={() => { setCoinPanel(false); setCoinGame(true); }} onClose={() => setCoinPanel(false)} />}
      {coinGame && <CoinGame onWin={onCoins} onClose={() => setCoinGame(false)} />}

      {SPOTS.slice(0, HOME_LEVELS).map(([x, y], i) => {
        const d = i + 1, open = unlocked(d), st = star(d), grey = st === 0 && d !== current;
        return (
          <button key={d} disabled={!open} aria-label={`Level ${d}`} {...(d === current ? { 'data-tour': 'levels' } : {})}
            className={'node pad' + (!open ? ' locked' : '') + (grey ? ' grey' : '') + (d === current ? ' now' : '') + (d === chosen ? ' sel' : '') + (st ? ' done' : '')}
            style={{ left: x, top: y, zIndex: d === current ? 60 : 4 + i, animationDelay: `${0.1 + i * 0.05}s` }}
            onClick={() => { sfx.click(); setPicked(d); }}>
            <i className="disc" />
            <span className="num display">{open ? d : <img src={img('icons/lock')} alt="" />}</span>
            <span className="mini">{[0, 1, 2].map((k) => <img key={k} src={img(k < st ? 'ui/star_full' : 'ui/star_empty')} alt="" />)}</span>
            {d === current && <img className="bear" src="/assets/home/bear.webp" alt="" />}
          </button>
        );
      })}

      <button className="startbtn imgbtn display" data-tour="start" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onStage(chosen); }}>Start Game</button>

      {panel && panel !== 'notif' && panel !== 'settings' && (
        <div className="overlay shop-overlay" onClick={closePanel}>
          <section className={'mp' + (panel === 'cards' ? ' wide' : panel === 'gift' ? ' coingame' : panel === 'owner' ? ' ownerinfo' : panel === 'help' ? ' helpinfo' : '')} onClick={(e) => e.stopPropagation()}>
            <img className="panel-x" src={img('icons/close')} onClick={closePanel} alt="Close" />
            {panel === 'owner' && (
              <>
                <h2 className="display"><img src={img('icons/profile')} alt="" />About me</h2>
                <img className="ow-pic" src="/assets/owner/owner_about.webp" alt="The shopkeeper bear" />
                <div className="ow-info">
                  <b className="display ow-hi">Hi, I&apos;m <span>{OWNER.name}</span>!</b>
                  <p>{OWNER.bio}</p>
                </div>
              </>
            )}
            {panel === 'help' && (
              <>
                <h2 className="display"><img src={img('icons/help')} alt="" />How to play</h2>
                <ul className="hp-steps">{HELP.map(([ic, ti, tx]) => <li key={ti}><img src={img(ic)} alt="" /><span><b className="display">{ti}</b>{tx}</span></li>)}</ul>
              </>
            )}
            {panel === 'cards' && (
              <>
                <h2 className="display"><img src={img('icons/trophy')} alt="" />Cards <small>{gotTier}/3</small></h2>
                <div className="cardrow">
                  {[1, 2, 3].map((n) => {
                    const has = n <= gotTier, first = n === 1 ? 1 : WALL_LEVELS[n - 2] + 1;
                    return (
                      <div key={n} className={'cardslot' + (has ? '' : ' dark')}>
                        <div className="cimgwrap">
                          <img className="cimg" src={img(`cards/cafe_level_${n}`)} alt={has ? `Café level ${n} card` : 'Locked card'} />
                          {!has && <img className="clk" src={img('icons/lock')} alt="" />}
                        </div>
                        <b className="display">{has ? `Café level ${n}` : 'Locked'}</b>
                        <small>{has ? `${STAGES[n - 1]} · levels ${first}-${WALL_LEVELS[n - 1]}` : `Buy every Level ${n - 1} piece and reach level ${first}`}</small>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {tour && <Tour onClose={() => setTour(false)} />}
      {heartGame && <HeartGame hearts={save.hearts} wait={heartWait} onWin={onHeart} onClose={() => setHeartGame(false)} />}
      {store && <StorePanel coins={save.coins} bought={save.store || []} onBuy={onBuyStore} onClose={closeStore} />}
      {shop && (
        <div className="overlay shop-overlay" onClick={closeShop}>
          <section className="panel shoppanel popup" onClick={(e) => e.stopPropagation()}>
            <header><h2 className="display"><img className="hico" src={img('icons/cart')} alt="" />Upgrades</h2><span className="display">{owned}/{total} owned</span></header>
            <img className="panel-x" src={img('icons/close')} onClick={closeShop} alt="Close" />
            <ShopGrid compact perPage={10} coins={save.coins} owned={save.owned} flags={flags} reach={current} onBuy={buy} />
          </section>
        </div>
      )}
    </div>
  );
}

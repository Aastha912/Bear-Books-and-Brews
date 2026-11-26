import { useState } from 'react';
import { img, HOME_LEVELS, TOTAL_COPIES, ownedCount, reachOf, tierOf, STAGES, WALL_LEVELS } from './data.js';
import { sfx, setSound, getSound } from './sfx.js';
import ShopGrid from './ShopGrid.jsx';
import BoostPicker, { boostTotal } from './BoostPicker.jsx';

// Level spots (paw pads painted on the 1920x1080 board map), in order: level 1 is bottom-left, level 16 is the star arch top-right.
// Tweak a spot here if you re-paint the map.
// Shop-owner card shown from the profile button (left corner). Edit the text here (change `name` to your own).
const OWNER = {
  name: 'the Shopkeeper', role: 'Owner & head barista',
  bio: 'I am the bear behind the counter at Bear Books & Brews. I always have a warm drink ready, a cozy book to recommend and a smile for every guest. Come on in!',
  facts: [['Shop', 'Bear Books & Brews'], ['Specialty', 'Hot cocoa & cozy reads'], ['Motto', 'Serve fast, keep them smiling']],
};
const HELP = [
  ['items/book_red', 'Pick a level on the map, then press Start Game.'],
  ['ui/hand_pointer', 'Tap an item in your tray, then tap the customer who ordered it.'],
  ['ui/coin', 'Earn coins and spend them on café upgrades in Upgrades.'],
  ['ui/star_full', 'Serve fast to earn up to 3 stars and unlock the next level.'],
];
const SPOTS = [[541, 723], [668, 818], [880, 857], [1081, 847], [1277, 745], [1499, 679], [1056, 714], [887, 646], [693, 626], [740, 399], [900, 348], [932, 445], [1131, 486], [1386, 449], [1490, 361], [1553, 262]];

export default function Home({ save, flags, boostPick = [], setBoostPick = () => {}, onBuy, onStage, onBack }) {
  const [muted, setMuted] = useState(!getSound());
  const [shop, setShop] = useState(false);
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
  const buy = (u, own, can) => { if (own) return; if (!can) { sfx.wrong(); return; } sfx.buy(); onBuy(u.id); };
  const openShop = () => { sfx.click(); setShop(true); };
  const closeShop = () => { sfx.click(); setShop(false); };
  const openPanel = (k) => { sfx.click(); setPanel(k); };
  const closePanel = () => { sfx.click(); setPanel(null); };

  return (
    <div className="screen home">
      <div className="homemap"><img src="/assets/home/map.webp" alt="" /></div>

      <div className="hud home-hud">
        <button className="round" onClick={() => { sfx.click(); onBack(); }} aria-label="Back"><img src={img('icons/arrow_left')} alt="" /></button>
        <div className="pill"><img src={img('ui/coin')} alt="" /><b className="display" key={save.coins}>{save.coins}</b></div>
        <div className="pill"><img src={img('ui/star_full')} alt="" /><b className="display">{totalStars}<em className="of"> / {HOME_LEVELS * 3}</em></b></div>
        <div className="grow" />
        <button className="pill upbtn display" onClick={openShop}><img src={img('icons/cart')} alt="" />Upgrades<em className="badge">{owned}/{total}</em></button>
        <button className="round" onClick={() => openPanel('notif')} aria-label="Notifications"><img src={img('icons/bell')} alt="" /></button>
        <button className="round" onClick={() => openPanel('settings')} aria-label="Settings"><img src={img('icons/gear')} alt="" /></button>
        <button className="round" onClick={toggle} aria-label="Toggle sound"><img src={img(muted ? 'ui/icon_sound_off' : 'ui/icon_sound_on')} alt="" /></button>
      </div>

      <button className="owner-btn" onClick={() => openPanel('owner')} aria-label="Shop owner"><img src={img('icons/profile')} alt="" /></button>

      <button className="round cards-btn" onClick={() => openPanel('cards')} aria-label="Cards"><img src={img('icons/order_ticket')} alt="" /></button>

      <button className="round help-btn" onClick={() => openPanel('help')} aria-label="How to play"><img src={img('icons/help')} alt="" /></button>

      <button className="round gift-btn" onClick={() => openPanel('gift')} aria-label="Boosts"><img src={img('icons/gift')} alt="" />{boostPick.length > 0 && <em className="dot display">{boostPick.length}</em>}</button>

      {SPOTS.slice(0, HOME_LEVELS).map(([x, y], i) => {
        const d = i + 1, open = unlocked(d), st = star(d), grey = st === 0 && d !== current;
        return (
          <button key={d} disabled={!open} aria-label={`Level ${d}`}
            className={'node pad' + (!open ? ' locked' : '') + (grey ? ' grey' : '') + (d === current ? ' now' : '') + (d === chosen ? ' sel' : '') + (st ? ' done' : '')}
            style={{ left: x, top: y, zIndex: 4 + i, animationDelay: `${0.1 + i * 0.05}s` }}
            onClick={() => { sfx.click(); setPicked(d); }}>
            <i className="disc" />
            <span className="num display">{open ? d : <img src={img('icons/lock')} alt="" />}</span>
            <span className="mini">{[0, 1, 2].map((k) => <img key={k} src={img(k < st ? 'ui/star_full' : 'ui/star_empty')} alt="" />)}</span>
            {d === current && <img className="bear" src="/assets/home/bear.webp" alt="" />}
          </button>
        );
      })}

      <button className="startbtn imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={() => { sfx.click(); onStage(chosen); }}>Start Game</button>

      {panel && (
        <div className="overlay shop-overlay" onClick={closePanel}>
          <section className={'mp' + (panel === 'cards' ? ' wide' : panel === 'gift' ? ' boosts' : panel === 'owner' ? ' ownerinfo' : panel === 'help' ? ' helpinfo' : '')} onClick={(e) => e.stopPropagation()}>
            <img className="panel-x" src={img('icons/close')} onClick={closePanel} alt="Close" />
            {panel === 'notif' && (
              <>
                <h2 className="display"><img src={img('icons/bell')} alt="" />Notifications</h2>
                <div className="notif">
                  <img src={img('ui/paw_bubble')} alt="" />
                  <div><b className="display">Welcome to Bear Books &amp; Brews!</b><p>Serve every guest on time to earn coins and unlock new café upgrades.</p></div>
                  <em className="display">New</em>
                </div>
              </>
            )}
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
                <ul className="hp-steps">{HELP.map(([ic, tx]) => <li key={tx}><img src={img(ic)} alt="" /><span>{tx}</span></li>)}</ul>
              </>
            )}
            {panel === 'settings' && (
              <>
                <h2 className="display"><img src={img('icons/gear')} alt="" />Settings</h2>
                <div className="mp-row display"><span>Sound</span><button className="imgbtn sec display" style={{ backgroundImage: `url(${img('ui/btn_secondary')})` }} onClick={toggle}>{muted ? 'Off' : 'On'}</button></div>
              </>
            )}
            {panel === 'gift' && (
              <>
                <h2 className="display"><img src={img('icons/gift')} alt="" />Boosts</h2>
                <div className="mp-wallet display"><img src={img('ui/coin')} alt="" />{save.coins - boostTotal(boostPick)}</div>
                <BoostPicker coins={save.coins} picked={boostPick} setPicked={setBoostPick} />
                <p>Your picks are used when you start your next level.</p>
              </>
            )}
            {panel === 'cards' && (
              <>
                <h2 className="display"><img src={img('icons/order_ticket')} alt="" />Cards <small>{gotTier}/3</small></h2>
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

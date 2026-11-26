import { img } from './data.js';

// Pause popup: sleepy mascot medallion, message, Continue, and quick actions.
export default function PauseDialog({ muted, onSound, onContinue, onRestart, onHome }) {
  return (
    <div className="overlay pause-overlay">
      <div className="pausebox">
        <div className="medal">
          <img className="spk s1" src={img('ui/sparkle')} alt="" /><img className="spk s2" src={img('ui/sparkle')} alt="" />
          <img src={img('owner/owner_sleepy')} alt="" />
        </div>
        <img className="spk big s1" src={img('ui/sparkle')} alt="" /><img className="spk big s2" src={img('ui/sparkle')} alt="" />
        <h2 className="display">Paused</h2>
        <p>Take a sip of coffee. Your guests will wait for you.</p>
        <button className="continue imgbtn display" style={{ backgroundImage: `url(${img('ui/btn_primary')})` }} onClick={onContinue}>continue</button>
        <div className="prow">
          <button className="pbtn display" onClick={onRestart}><span className="circ"><img src={img('icons/retry')} alt="" /></span>Restart</button>
          <button className="pbtn display" onClick={onHome}><span className="circ"><img src={img('icons/house')} alt="" /></span>Home</button>
          <button className="pbtn display" onClick={onSound}><span className="circ"><img src={img(muted ? 'ui/icon_sound_off' : 'ui/icon_sound_on')} alt="" /></span>{muted ? 'Sound off' : 'Sound on'}</button>
        </div>
      </div>
    </div>
  );
}

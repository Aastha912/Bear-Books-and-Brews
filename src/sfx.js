// Tiny synthesized sound effects via Web Audio - no audio files required.
let ctx;
let enabled = true;

export const setSound = (v) => { enabled = v; };
export const getSound = () => enabled;

function tone(freq, dur = 0.12, type = 'sine', vol = 0.07, delay = 0) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* audio not available - ignore */ }
}

export const sfx = {
  click: () => tone(520, 0.07, 'triangle'),
  pick: () => tone(700, 0.09, 'triangle'),
  coin: () => { tone(988, 0.09, 'square', 0.04); tone(1319, 0.18, 'square', 0.04, 0.07); },
  wrong: () => { tone(220, 0.16, 'sawtooth', 0.05); tone(165, 0.22, 'sawtooth', 0.05, 0.1); },
  lost: () => tone(260, 0.3, 'triangle', 0.06),
  buy: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.08)); },
  star: (i = 0) => tone(523 * Math.pow(1.26, i), 0.28, 'triangle', 0.09),
  day: () => { [392, 523].forEach((f, i) => tone(f, 0.18, 'triangle', 0.07, i * 0.1)); },
};

// Shop reminder messages on/off (saved on this device, shared by Home and Game)
export const getReminders = () => { try { return localStorage.getItem('bbb-reminders') !== '0'; } catch { return true; } };
export const setReminders = (v) => { try { localStorage.setItem('bbb-reminders', v ? '1' : '0'); } catch { /* ignore */ } };

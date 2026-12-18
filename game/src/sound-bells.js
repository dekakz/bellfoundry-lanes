// sound-bells.js — WebAudio bell tones: each lane rings at its own pitch,
// resonance chimes a chord, damage thuds. No audio files, all synthesised.
const BELLS_SOUND = (() => {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // A struck bell: fundamental + inharmonic partials with a long decay.
  function bell(freq, gain) {
    const ac = ensure(); if (!ac) return;
    const t = ac.currentTime;
    [[1, 1], [2.02, 0.55], [2.74, 0.32], [3.76, 0.18], [5.4, 0.08]].forEach(([mult, amp]) => {
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = 'sine'; osc.frequency.value = freq * mult;
      g.gain.setValueAtTime((gain || 0.16) * amp, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(g).connect(ac.destination); osc.start(t); osc.stop(t + 1.9);
    });
  }
  const LANE_PITCH = [392, 523.25, 659.25]; // G4 chapel-ward, C5, E5
  return {
    playCard() { bell(880, 0.05); },
    ringLane(i) { bell(LANE_PITCH[i] || 523.25, 0.18); },
    resonance() { [523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => bell(f, 0.12), i * 90)); },
    winBell() { [392, 523.25, 659.25, 783.99].forEach((f, i) => setTimeout(() => bell(f, 0.16), i * 140)); },
    thud() { bell(98, 0.22); },
    fanfare() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => bell(f, 0.15), i * 160)); },
    silence() { bell(196, 0.14); setTimeout(() => bell(185, 0.1), 300); },
  };
})();

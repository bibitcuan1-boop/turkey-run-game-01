// Gobble's Great Escape — SoundBank.
// Every sound is synthesised live with WebAudio oscillators, so the game
// ships no audio files and plays with the network off. All calls are
// guarded: until the player first interacts, the AudioContext stays
// suspended and every play is a silent no-op.

'use strict';

var SoundBank = (function () {
  var ctx = null;
  var master = null;
  var muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.4;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // Called from the first user gesture (start button / key press).
  function unlock() {
    var c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    var c = ensure();
    if (!c || c.state !== 'running') return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  function noise(dur, vol, delay) {
    if (muted) return;
    var c = ensure();
    if (!c || c.state !== 'running') return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource();
      src.buffer = buf;
      var gain = c.createGain();
      gain.gain.setValueAtTime(vol || 0.3, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(gain);
      gain.connect(master);
      src.start(t0);
    } catch (e) { /* ignore */ }
  }

  // The turkey's own voice: a quick two-note gobble.
  function gobble() {
    tone(520, 0.09, 'square', 0.28, 380);
    tone(660, 0.09, 'square', 0.24, 430, 0.09);
    tone(520, 0.12, 'square', 0.22, 350, 0.18);
  }

  function jump() { tone(280, 0.16, 'sine', 0.4, 620); }
  function dash() { noise(0.18, 0.25); tone(180, 0.18, 'sawtooth', 0.2, 420); }
  function corn() { tone(880, 0.09, 'sine', 0.45); tone(1320, 0.14, 'sine', 0.4, null, 0.07); }
  function goldCorn() {
    tone(660, 0.09, 'sine', 0.45);
    tone(880, 0.09, 'sine', 0.45, null, 0.08);
    tone(1320, 0.2, 'sine', 0.45, null, 0.16);
  }
  function hit() { noise(0.22, 0.5); tone(140, 0.3, 'sawtooth', 0.5, 60); }
  function knifeWhistle() { tone(1900, 0.4, 'sine', 0.12, 700); }
  function farmerYell() {
    tone(180, 0.25, 'sawtooth', 0.4, 90);
    tone(150, 0.3, 'sawtooth', 0.4, 70, 0.2);
  }
  function hide() { noise(0.3, 0.18); tone(300, 0.2, 'sine', 0.2, 500); }
  function stage() { tone(523, 0.12, 'triangle', 0.4); tone(659, 0.12, 'triangle', 0.4, null, 0.11); tone(784, 0.22, 'triangle', 0.4, null, 0.22); }
  function win() {
    var notes = [523, 659, 784, 1047, 784, 1047];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.22, 'triangle', 0.45, null, i * 0.13);
  }
  function lose() {
    var notes = [392, 370, 349, 311];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.35, 'sawtooth', 0.3, null, i * 0.22);
  }
  function click() { tone(700, 0.06, 'sine', 0.3); }

  return {
    unlock: unlock,
    gobble: gobble,
    jump: jump,
    dash: dash,
    corn: corn,
    goldCorn: goldCorn,
    hit: hit,
    knifeWhistle: knifeWhistle,
    farmerYell: farmerYell,
    hide: hide,
    stage: stage,
    win: win,
    lose: lose,
    click: click,
    isMuted: function () { return muted; },
    toggleMute: function () { muted = !muted; return muted; },
  };
})();

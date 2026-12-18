// audio.js — tiny WebAudio kitchen sounds, no audio files needed.
'use strict';
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function tone(freq, dur, type, gain, slideTo) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.08, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function soundPlay() { tone(520, 0.12, 'triangle', 0.09, 880); }
function soundCoin() { tone(1180, 0.09, 'square', 0.04, 1560); }
function soundClash() { tone(160, 0.22, 'sawtooth', 0.10, 70); tone(740, 0.14, 'triangle', 0.07, 420); }
function soundCombo() { [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.08), i * 70)); }
function soundWin() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.10), i * 130)); }
function soundLose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.30, 'sine', 0.10), i * 150)); }
function soundSelect() { tone(700, 0.05, 'sine', 0.04); }

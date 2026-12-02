// Version: 3.26.0 | Last Modified: 2026-12-02 22:52 HKT | File: js/soundFx.js | App: VibeBracket Arena
/**
 * File: js/soundFx.js
 * Description: Zero-dependency WebAudio tactile synth FX (pop, upset stinger, champion fanfare).
 *              Mute-safe, user-gesture unlocked, zero external audio assets ($0.000000 COGS).
 */
window.VibeSoundFx = (function () {
  'use strict';

  let enabled = false;
  let ctx = null;

  function _getCtx() {
    if (ctx) return ctx;
    const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;
    try { ctx = new AudioCtx(); } catch (e) { ctx = null; }
    return ctx;
  }

  function isEnabled() {
    return !!enabled;
  }

  function toggleSound(forceVal) {
    enabled = (typeof forceVal === 'boolean') ? forceVal : !enabled;
    if (enabled) {
      const c = _getCtx();
      if (c && c.state === 'suspended' && typeof c.resume === 'function') {
        try { c.resume(); } catch (e) {}
      }
    }
    return { ok: true, enabled };
  }

  function playFx(kind) {
    if (!enabled) return { ok: true, played: false, reason: 'muted' };
    const c = _getCtx();
    if (!c) return { ok: true, played: false, reason: 'no_webaudio' };
    try {
      const now = c.currentTime || 0;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);
      if (kind === 'upset') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (kind === 'champion') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      }
      return { ok: true, played: true, kind: String(kind || 'pop') };
    } catch (e) {
      return { ok: false, played: false };
    }
  }

  return {
    isEnabled,
    toggleSound,
    playFx
  };
})();

// Version: 3.26.0 | Last Modified: 2026-12-02 22:52 HKT | File: js/mascots.js | App: VibeBracket Arena
/**
 * File: js/mascots.js
 * Description: Shared NetHustle Cartoon Mascot Cast (Pip-Bolt, Snap-Mochi, Neon-Kitsune, Captain Atlas)
 *              per FD-P0-20261127-01 & nethustle_shared_cartoon_character_design_bible_v1.0.0.md.
 *              100% crisp inline SVG (viewBox="0 0 120 120"), zero external image URLs ($0.000000 COGS).
 */
window.VibeMascots = (function () {
  'use strict';

  const CAST = {
    pip: {
      id: 'pip',
      name: 'Pip-Bolt',
      shortName: 'Pip',
      role: 'Hype Referee & Trail Spark',
      colors: ['#06b6d4', '#facc15'],
      svg: '<svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" class="mascot-svg mascot-pip"><circle cx="60" cy="64" r="36" fill="#06b6d4" stroke="#0f172a" stroke-width="4"/><polygon points="34,36 24,14 48,28" fill="#facc15" stroke="#0f172a" stroke-width="3"/><polygon points="86,36 96,14 72,28" fill="#facc15" stroke="#0f172a" stroke-width="3"/><path d="M58 14 L64 26 L56 26 L62 34" fill="none" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><rect x="18" y="48" width="12" height="24" rx="6" fill="#facc15" stroke="#0f172a" stroke-width="3"/><rect x="90" y="48" width="12" height="24" rx="6" fill="#facc15" stroke="#0f172a" stroke-width="3"/><circle cx="48" cy="60" r="5" fill="#0f172a"/><circle cx="72" cy="60" r="5" fill="#0f172a"/><path d="M50 74 Q60 82 70 74" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/></svg>'
    },
    mochi: {
      id: 'mochi',
      name: 'Snap-Mochi',
      shortName: 'Mochi',
      role: 'Cozy Explorer & Crowd Analyst',
      colors: ['#f8fafc', '#6ee7b7'],
      svg: '<svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" class="mascot-svg mascot-mochi"><ellipse cx="60" cy="68" rx="38" ry="32" fill="#f8fafc" stroke="#0f172a" stroke-width="4"/><path d="M26 44 Q60 20 94 44 Z" fill="#6ee7b7" stroke="#0f172a" stroke-width="3"/><rect x="20" y="40" width="80" height="8" rx="4" fill="#34d399" stroke="#0f172a" stroke-width="3"/><circle cx="46" cy="64" r="4.5" fill="#0f172a"/><circle cx="74" cy="64" r="4.5" fill="#0f172a"/><circle cx="38" cy="72" r="5" fill="#fda4af"/><circle cx="82" cy="72" r="5" fill="#fda4af"/><rect x="49" y="78" width="22" height="15" rx="3" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/><circle cx="60" cy="85.5" r="4" fill="#f8fafc"/></svg>'
    },
    kitsune: {
      id: 'kitsune',
      name: 'Neon-Kitsune',
      shortName: 'Kitsune',
      role: 'Upset & Secret-Spot Trickster',
      colors: ['#8b5cf6', '#ec4899'],
      svg: '<svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" class="mascot-svg mascot-kitsune"><path d="M88 86 Q112 72 106 48 Q94 64 82 74" fill="#ec4899" stroke="#0f172a" stroke-width="3"/><circle cx="56" cy="64" r="34" fill="#8b5cf6" stroke="#0f172a" stroke-width="4"/><polygon points="32,38 24,14 48,30" fill="#ec4899" stroke="#0f172a" stroke-width="3"/><polygon points="80,38 88,14 64,30" fill="#ec4899" stroke="#0f172a" stroke-width="3"/><polygon points="42,52 46,60 54,60 48,65 50,73 42,68 34,73 36,65 30,60 38,60" fill="#facc15" stroke="#0f172a" stroke-width="2"/><polygon points="70,52 74,60 82,60 76,65 78,73 70,68 62,73 64,65 58,60 66,60" fill="#facc15" stroke="#0f172a" stroke-width="2"/><path d="M48 80 Q56 86 66 78" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/></svg>'
    },
    atlas: {
      id: 'atlas',
      name: 'Captain Atlas',
      shortName: 'Atlas',
      role: 'Chill Pacekeeper & Trophy Keeper',
      colors: ['#0d9488', '#f59e0b'],
      svg: '<svg viewBox="0 0 120 120" width="72" height="72" aria-hidden="true" class="mascot-svg mascot-atlas"><circle cx="60" cy="66" r="35" fill="#0d9488" stroke="#0f172a" stroke-width="4"/><path d="M30 74 Q60 90 90 74" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/><circle cx="48" cy="58" r="4.5" fill="#0f172a"/><circle cx="72" cy="58" r="4.5" fill="#0f172a"/><path d="M52 68 Q60 74 68 68" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/><circle cx="92" cy="84" r="12" fill="#facc15" stroke="#0f172a" stroke-width="3"/><polygon points="92,76 95,84 92,92 89,84" fill="#ef4444"/></svg>'
    }
  };

  function getMascot(id) {
    return CAST[String(id || 'pip').toLowerCase()] || CAST.pip;
  }

  function listCast() {
    return Object.keys(CAST).map(k => ({ id: CAST[k].id, name: CAST[k].name, shortName: CAST[k].shortName, role: CAST[k].role }));
  }

  function renderMascotCallout(containerEl, mascotId, message, mood) {
    const m = getMascot(mascotId);
    if (!containerEl) return { ok: false, id: m.id };
    const safeMsg = (window.PackSanitizer && window.PackSanitizer.cleanText)
      ? window.PackSanitizer.cleanText(String(message || ''), 120).replace(/[<>]/g, '')
      : String(message || '').replace(/[<>]/g, '').slice(0, 120);
    containerEl.textContent = '';
    const parser = new DOMParser();
    const doc = parser.parseFromString(m.svg, 'image/svg+xml');
    if (doc && doc.documentElement && doc.documentElement.nodeName === 'svg') {
      containerEl.appendChild(document.importNode(doc.documentElement, true));
    }
    const textWrap = document.createElement('span');
    textWrap.className = 'mascot-callout-text';
    textWrap.setAttribute('data-mood', String(mood || 'happy'));
    textWrap.textContent = `${m.shortName}: ${safeMsg}`;
    containerEl.appendChild(textWrap);
    return { ok: true, id: m.id, mood: String(mood || 'happy'), text: textWrap.textContent };
  }


  const REACTION_QUIPS = {
    upset: 'Huge upset!',
    streak: 'Hot streak!',
    champion: 'Crown the champ!',
    pick: 'Nice pick!'
  };

  function reactToDuelEvent(containerEl, mascotId, eventType) {
    const evt = REACTION_QUIPS[eventType] ? eventType : 'pick';
    const quip = REACTION_QUIPS[evt];
    const id = mascotId || (evt === 'upset' ? 'kitsune' : (evt === 'champion' ? 'atlas' : 'pip'));
    if (containerEl && containerEl.parentElement) {
      containerEl.parentElement.setAttribute('data-reaction', evt);
    }
    if (!containerEl) return { ok: true, id, eventType: evt, quip };
    return Object.assign(renderMascotCallout(containerEl, id, quip, evt), { eventType: evt, quip });
  }


  function triggerVerdictConfetti(podiumEl) {
    if (podiumEl) podiumEl.setAttribute('data-confetti', 'active');
    return { ok: true, confetti: 'active' };
  }


  const MOOD_LABELS = {
    chill: '😎 Chill',
    hyped: '⚡ Hyped',
    victorious: '👑 Victorious'
  };

  function setMoodExpression(containerEl, mascotId, mood) {
    const mKey = MOOD_LABELS[String(mood || '').toLowerCase()] ? String(mood).toLowerCase() : 'chill';
    const label = MOOD_LABELS[mKey];
    if (containerEl) {
      renderMascotCallout(containerEl, mascotId || 'pip', label, mKey);
    }
    return { ok: true, mood: mKey, label };
  }

  return {
    CAST,
    getMascot,
    listCast,
    setMoodExpression,
    triggerVerdictConfetti,
    reactToDuelEvent,
    renderMascotCallout
  };
})();

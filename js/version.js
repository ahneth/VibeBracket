// Version: 3.26.0 | Last Modified: 2026-12-02 22:52 HKT | File: js/version.js | App: VibeBracket Arena
/**
 * File: js/version.js
 * Description: Canonical version, build metadata, storage key, and Creator Pro pricing constants for VibeBracket Arena.
 * Change Log:
 *   - v1.0.0 (2026-11-13 07:26 HKT): Initial version telemetry.
 *   - v2.0.0 (2026-11-13 17:55 HKT): Bumped to Track A v2.0.0.
 *   - v2.9.0 (2026-11-17 22:58 HKT): Bumped to v2.9.0 (POD2-901..905).
 *   - v3.0.0 (2026-11-18 10:28 HKT): Bumped to v3.0.0 (POD2-1001..1005: Closed BUG-P1-20261118-01 & OBS-P3-20261118-01).
 *   - v3.26.0 (2026-12-02 22:52 HKT): Implemented APPROVED_SPRINT_20261202_058 (POD2A-3601..3605: Next-Duel Matchup Preview Pill, Mascot Mood Expressions Chill/Hyped/Victorious, 1-Tap Crypto-Safe Auto-Pick, 390x844 & Crypto-RNG Gate).
 *   - v3.25.0 (2026-12-02 10:30 HKT): Implemented APPROVED_SPRINT_20261202_056 (POD2A-3501..3505: Optional 10s Speed Duel Timer Pill, Mascot Crowd Cheer Meter, 1-Tap Undo Last Pick Guard, 390x844 & Undo State Gate).
 *   - v3.24.0 (2026-12-01 22:48 HKT): Implemented APPROVED_SPRINT_20261201_054 (POD2A-3401..3405: 1-Tap Themed Pack Pills Food/Movies/Games/Music, Compact Topbar Stats Pill, Quick-Pick Mascot Tiebreaker Coin Flip, 390x844 & Crypto-Safe Gate).
 *   - v3.23.0 (2026-12-01 10:07 HKT): Implemented APPROVED_SPRINT_20261201_052 (POD2A-3301..3305: 1-Tap Duel Reaction Stickers, Compact Round Progress Bar 3/7 or 12/31, CSS-Only Mascot Confetti Burst on Champion Verdict, 390x844 & Reduced-Motion Gate).
 *   - v3.22.0 (2026-11-30 22:06 HKT): Implemented APPROVED_SPRINT_20261130_050 (POD2A-3201..3205: 1-Tap Custom Duel Link Share via sanitized URL-hash, Quick-Swap Seed Shuffle, Verdict Mascot Card Export Polish, 390x844 & URL-Hash Sanitization Gate).
 *   - v3.21.0 (2026-11-30 10:48 HKT): Implemented APPROVED_SPRINT_20261130_048 (POD2A-3101..3105: Past Champions Strip last 5 winners, 1-Tap Rematch CTA on Verdict Screen, Mascot Streak Badge, 390x844 Zero-Scroll & Safety Gate).
 *   - v3.20.0 (2026-11-29 22:50 HKT): Implemented APPROVED_SPRINT_20261129_046 (POD2A-3001..3005: Zero-Dependency WebAudio Tactile Sound FX in js/soundFx.js, Daily 1-Tap Vibe of the Day 8-Seed Card, Topbar Mascot Co-Host Selector Pill, 390x844 & WebAudio Safety Gate).
 *   - v3.19.0 (2026-11-29 10:45 HKT): Implemented APPROVED_SPRINT_20261129_044 (POD2A-2901..2905: Live Mascot Duel Reactions & Speech Micro-Animations, 1-Tap Quick 8 / Classic 32 Mode Pill, Verdict Screen Mascot Podium & 1-Tap Share, 390x844 Gate).
 *   - v3.18.0 (2026-11-28 22:47 HKT): Implemented APPROVED_SPRINT_20261128_042 (POD2A-2801..2805: Prominent 72px Mascot Hero Stage per FD-P0-20261128-01, Minimal-Word UX & Collapsible More Drawer per FD-P0-20261128-02, Zero-Scroll 390x844 Mobile Priority, Automated Gate & BUILD_ID Parity).
 *   - v3.17.0 (2026-11-28 10:31 HKT): Implemented POD2A-2701..2705 (Oracle Prediction Lock Pre-Match Champion Pick, Interactive Mascot Co-Host Selector, Bracket Progress Milestone Toast at QF/SF/Final, 390x844 Mobile + Mascot SVG + Bookmark Gate).
 *   - v3.16.0 (2026-11-27 22:58 HKT): Implemented FD-P0-20261127-01 (Shared NetHustle Cartoon Mascots: Pip, Mochi, Kitsune, Atlas in js/mascots.js) + POD2A-2601..2605 (Quick-Reaction Matchup Emotes & Reaction Heat Badge, Trophy Cabinet Archive Search, 1-Tap Reset Picks Keep Roster, 390x844 Mobile & SVG Icon Gate).
 *   - v3.15.0 (2026-11-27 10:26 HKT): Implemented POD2A-2501..2505 (1-Tap Instant Rematch & 1v32/Shuffle Seeding Toggle, Tournament Stats & Upset Rate Verdict Dashboard, Quick-Edit Seed Name Inline on Draft Board, 390x844 Mobile & SVG Icon Gate).
 *   - v3.14.0 (2026-11-26 22:13 HKT): Implemented POD2A-2401..2405 (Clutch Tie-Breaker Sudden-Death Finals Mode, Local Saved Roster Library up to 10 brackets, 1-Tap Copy Bracket Summary Text, 390x844 Mobile & SVG Icon Gate).
 *   - v3.13.0 (2026-11-25 22:39 HKT): Implemented POD2A-2301..2305 (Safe JSON/CSV 32-Seed Roster Importer/Exporter, Blind-Seed Mystery Reveal Mode, High-Contrast WCAG AAA Daylight Mode Toggle, Mobile 390x844 & SVG Bookmark Gate).
 *   - v3.12.0 (2026-11-25 10:16 HKT): Implemented POD2A-2201..2205 (Side-by-Side Rivalry Diff Matrix & Card, Championship Confetti & Theme Live Preview, Bracket Tree Quick-Jump Round Scrubber, Mobile 390x844 & SVG Bookmark Gate).
 *   - v3.11.0 (2026-11-24 22:56 HKT): Implemented POD2A-2101..2105 (Daily Featured YYYYMMDD Bracket & Streak Card, Draft Board Instant Search & Category Filter, Custom Champion Victory Quote & Audio Pitch Slider, Mobile 390x844 & SVG Bookmark Gate).
 *   - v3.10.0 (2026-11-24 10:58 HKT): Implemented POD2A-2001..2005 (Closed OBS-P2A-20261123-01 via PackSanitizer.cleanText alignment, Cross-Session Hall of Fame Leaderboard, Shareable 1v1 Matchup Poll Card PNG, Mobile 390x844 & SVG Bookmark Gate).
 *   - v3.9.0 (2026-11-23 10:43 HKT): Implemented POD2A-1901..1905 (Quick-Vote Remix & Community Seed Swap, Tournament MVP & Closest Match Verdict Card, Custom Bracket Cover Icon & Color Picker, Mobile 390x844 & SVG Bookmark Gate).
 *   - v3.8.0 (2026-11-22 22:46 HKT): Implemented POD2A-1801..1805 (Head-to-Head #challenge= Friend Bracket Link, Championship Skin & Audio Sting Pack, 1-Tap 1080x1350 Tier List PNG Social Card, Mobile Zero-Scroll & SVG Bookmark Regression Gate).
 *   - v3.7.0 (2026-11-22 10:16 HKT): Implemented FD-P0-20261122-01 (Custom Colorful SVG App Logo & Bookmark/Favicon Icons) & POD2-1701..1705 (Crowd Pick % & Contrarian Meter, Surprise Arena Quick-Start, Matchup History & Upset Log Drawer, Mobile 390x844 Audit).
 *   - v3.6.0 (2026-11-21 22:51 HKT): Implemented FD-P0-20261121-01 (Zero-Scroll Mobile Dual-Card 1v1 Viewport) & POD2-1601..1605 (Chaos vs. Chalk 0-100 Drama Score, 32-Line Paste-List Builder, Keyboard Speedrun & Undo Stack, Reduced-Motion Toggle).
 *   - v3.5.0 (2026-11-21 10:38 HKT): Implemented POD2-1501..1505 (Run It Back Top-8 Rematch & Flipped-Seed Replay, Arcade Announcer Synth Pack, Sanitized .vibebracket.json Save/Resume, Mobile Safe-Area Polish & Creator Pro Watermark Toggle).
 *   - v3.4.0 (2026-11-20 22:12 HKT): Implemented POD2-1401..1405 (Draft Board 1v32 Preview & Seed Toggle, Roast My Bracket 3-Bullet Verdict, Full 32-Seed Bracket Tree Poster Export, CJK & Emoji Canvas Typography Polish).
 *   - v3.3.0 (2026-11-20 10:06 HKT): Implemented FD-P0-20261120-01 (Standard 1v32 recursive tournament seeding) & POD2-1301..1305 (BUILD_ID parity, Vibe Wrapped Passport, Smart 1-Tap Fix Missing Photos, Scannable Canvas QR Matrix on Championship Receipt).
 *   - v3.2.0 (2026-11-19 22:56 HKT): Shipped POD2-1201..1205 (Export-Contract Gate, Draft Board Photo Health & Lineup Share, Championship Receipt Canvas Renderer, Rivalry Roast Quote Card).
 *   - v3.1.1 (2026-11-19 07:45 HKT): Bumped to v3.1.1 (POD2-1101..1105: Closed BUG-P1-20261118-02 via getActiveTiers() helper, added 1-Click "✨ Suggest Viral Topics" chips + OpenRouter BYOK 32-seed JSON validator + 34 Rosters / 20-Topic 640/640 Simulation, 3-Skin Arena Theme Switcher, and Transparent Creator Pro 4K Upgrade Preview Modal).
 */
window.VibeVersion = Object.freeze({
  APP_NAME: 'VibeBracket_Arena',
  VERSION: '3.26.0',
  APP_VERSION: '3.26.0',
  BUILD_ID: '20261202_2252',
  LAST_MODIFIED: '2026-12-02 22:52 HKT',
  BUILD_TIMESTAMP: '2026-12-02 22:52 HKT',
  COMPANY: 'NetHustle Software Labs Ltd.',
  MOTTO: 'Make money, Legally, NEVER HARM ANY HUMAN',
  STORAGE_KEY: 'vibebracket_arena_v2_state',
  TROPHY_CABINET_KEY: 'vibebracket_arena_v3_trophies',
  SKIN_STORAGE_KEY: 'vibebracket_arena_v3_skin',
  MAX_LOG_ENTRIES: 120,
  MAX_PHOTO_DIM: 400,
  PHOTO_QUALITY: 0.82,
  PRO_ONETIME_USD: 4.99,
  PRO_MONTHLY_USD: 9.99,
  PRO_ANNUAL_USD: 79.00
});

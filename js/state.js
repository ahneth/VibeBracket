// Version: 3.26.0 | Last Modified: 2026-12-02 22:52 HKT | File: js/state.js | App: VibeBracket Arena
/**
 * File: js/state.js
 * Description: 32-Seed Starter Templates, localStorage + IndexedDB persistence, UTF-8 URL-hash sharing, custom contender photos, hot-takes, bracket progression engine, and automatic Tournament-to-Tier-List mapping.
 * Change Log:
 *   - v1.0.0 (2026-11-13 07:26 HKT): Initial bracket and tier-list state engine.
 *   - v1.1.0 (2026-11-13 07:46 HKT): Extracted to js/state.js; added support for AI-generated topics and user photo state.
 *   - v2.0.0 (2026-11-13 17:55 HKT): Added customPhotos map, hotTakes & Spice Meter storage, posterAspect setting, and 32-seed support.
 *   - v2.1.0 (2026-11-13 19:29 HKT): Synced vibetrack_custom_images storage alias per PRD Feature 1 and added match vote tally tracking for Spice Meter cards.
 *   - v2.2.0 (2026-11-14 10:17 HKT): Wired PackSanitizer.decodeShareTopic() & sanitizeTopicPayload() (closing CAR-20261114-01 & CAR-20261114-02), wired NetHustlePhotoStore IndexedDB vault (POD2-201), and added streamerMode & posterResolution state fields.
 *   - v2.3.0 (2026-11-14 22:35 HKT): Standardized all STARTER_TOPICS to 32 authentic seeds (5 rounds, 31 matches) per POD2-301 (FD-P0-20261114-01) and added autoPopulateTiersFromBracket() mapping tournament elimination rounds to S/A/B/C/D tiers (2/2/4/8/16 seeds) per POD2-305 (FD-P0-20261114-05).
 *   - v2.4.0 (2026-11-15 10:36 HKT): Added autoTiers snapshot & getTierPromotionDelta() for Robbery Fixed badges (POD2-403), posterPreset/scale/offset/rimGlow sliders (POD2-402), and #challenge= activeChallenge hydration (POD2-404).
 *   - v2.5.0 (2026-11-15 22:14 HKT): Implemented POD2-502 historical generic-suffix state scrubbing in load() and starter packs, and POD2-504 (FD-P0-20261115-04) exact 2-6-8-8-8 Tier Assignment (S:2, A:6, B:8, C:8, D:8) + 8-match Round-of-32 Loser-Bracket Placement Battles.
 *   - v2.6.0 (2026-11-16 10:09 HKT): Implemented FD-P0-20261116-03 & POD2-603: added getSeedTournamentProvenance(topic, bracket, itemId) for 39-match provenance inspection and reopenPlacementOrBracketMatch() for 1-tap counterfactual re-fights.
 *   - v2.7.0 (2026-11-16 22:36 HKT): Closed BUG-P1-20261116-02 (POD2-702): updated getContenderPhoto(itemId) to check state.customPhotos[itemId] first so user-pinned https:// URLs immediately override any cached data:image/ thumbnail.
 *   - v2.8.0 (2026-11-17 10:47 HKT): Implemented FD-P0-20261117-03 (POD2-803 & POD2-804): added computePlayerTasteArchetype(topic, bracket) for Spotify-Wrapped-style Taste Archetype Verdict Cards and updateSeedItemName(topicId, itemId, newName) for 32-Seed Draft Board customization.
 */
window.VibeState = (() => {
  const PHOTO_STORAGE_KEY = 'vibetrack_custom_images';

  const STARTER_TOPICS = [
    {
      id: 'manga-classics',
      title: 'Greatest Manga Series (32-Seed Arena)',
      subtitle: '32 iconic tankōbon masterpieces — 31 matchups across 5 rounds to crown your GOAT.',
      items: [
        { id: 'm1', name: 'Dragon Ball', tag: 'Shōnen Pioneer', emoji: '🐉' },
        { id: 'm2', name: 'One Piece', tag: 'Grand Line Epic', emoji: '🏴‍☠️' },
        { id: 'm3', name: 'Slam Dunk', tag: 'Basketball GOAT', emoji: '🏀' },
        { id: 'm4', name: 'Vagabond', tag: 'Samurai Seinen', emoji: '⚔️' },
        { id: 'm5', name: 'Frieren: Beyond Journey End', tag: 'Fantasy Drama', emoji: '🪄' },
        { id: 'm6', name: 'Sakamoto Days', tag: 'Hitman Action', emoji: '🕶️' },
        { id: 'm7', name: 'Mobile Suit Gundam: The Origin', tag: 'Universal Century', emoji: '🤖' },
        { id: 'm8', name: 'Doraemon', tag: 'Timeless Sci-Fi', emoji: '🔔' },
        { id: 'm9', name: 'Fullmetal Alchemist', tag: 'Alchemy Epic', emoji: '⚙️' },
        { id: 'm10', name: 'Berserk', tag: 'Dark Fantasy', emoji: '🗡️' },
        { id: 'm11', name: 'Monster', tag: 'Psychological Thriller', emoji: '🕵️' },
        { id: 'm12', name: 'Hunter x Hunter', tag: 'Strategic Shōnen', emoji: '⚡' },
        { id: 'm13', name: 'YuYu Hakusho', tag: 'Spirit Detective', emoji: '👉' },
        { id: 'm14', name: 'Akira', tag: 'Cyberpunk Landmark', emoji: '🏍️' },
        { id: 'm15', name: 'Vinland Saga', tag: 'Historical Epic', emoji: '🛡️' },
        { id: 'm16', name: 'Kingdom', tag: 'Warring States', emoji: '🐎' },
        { id: 'm17', name: 'Attack on Titan', tag: 'Survival Epic', emoji: '🧱' },
        { id: 'm18', name: 'Jujutsu Kaisen', tag: 'Cursed Energy', emoji: '🤞' },
        { id: 'm19', name: 'Chainsaw Man', tag: 'Devil Hunter', emoji: '🪚' },
        { id: 'm20', name: 'Demon Slayer', tag: 'Breathing Styles', emoji: '🌊' },
        { id: 'm21', name: 'Death Note', tag: 'Mind Games', emoji: '📓' },
        { id: 'm22', name: 'Haikyu!!', tag: 'Volleyball Peak', emoji: '🏐' },
        { id: 'm23', name: 'Initial D', tag: 'Touge Drifting', emoji: '🚗' },
        { id: 'm24', name: 'Ashita no Joe', tag: 'Boxing Masterpiece', emoji: '🥊' },
        { id: 'm25', name: '20th Century Boys', tag: 'Sci-Fi Mystery', emoji: '👁️' },
        { id: 'm26', name: 'Pluto', tag: 'Astro Boy Noir', emoji: '🦾' },
        { id: 'm27', name: 'Dandadan', tag: 'Occult Sci-Fi', emoji: '🛸' },
        { id: 'm28', name: 'Delicious in Dungeon', tag: 'Fantasy Gourmet', emoji: '🍲' },
        { id: 'm29', name: 'Kagurabachi', tag: 'Enchanted Blade', emoji: '🗡️' },
        { id: 'm30', name: 'Blue Lock', tag: 'Striker Ego', emoji: '⚽' },
        { id: 'm31', name: 'Mob Psycho 100', tag: 'Psychic Heart', emoji: '💯' },
        { id: 'm32', name: 'One-Punch Man', tag: 'Hero Parody', emoji: '👊' }
      ]
    },
    {
      id: 'anime-openings',
      title: 'Top Anime & J-Pop Anthems (32-Seed Arena)',
      subtitle: '32 iconic anime & J-Pop tracks — 31 head-to-head soundchecks.',
      items: [
        { id: 'a1', name: 'Idol — YOASOBI', tag: 'Oshi no Ko OP', emoji: '🌟' },
        { id: 'a2', name: 'KICK BACK — Kenshi Yonezu', tag: 'Chainsaw Man OP', emoji: '⚡' },
        { id: 'a3', name: 'Gurenge — LiSA', tag: 'Demon Slayer OP', emoji: '🔥' },
        { id: 'a4', name: 'Bling-Bang-Bang-Born — Creepy Nuts', tag: 'Mashle OP 2', emoji: '🎧' },
        { id: 'a5', name: 'Otonoke — Creepy Nuts', tag: 'Dandadan OP', emoji: '👻' },
        { id: 'a6', name: 'Yuusha (The Brave) — YOASOBI', tag: 'Frieren OP 1', emoji: '🪄' },
        { id: 'a7', name: 'A Cruel Angel Thesis — Yoko Takahashi', tag: 'Evangelion OP', emoji: '🪽' },
        { id: 'a8', name: 'Cry Baby — Official HIGE DANdism', tag: 'Tokyo Revengers OP', emoji: '🎸' },
        { id: 'a9', name: 'SPECIALZ — King Gnu', tag: 'Jujutsu Kaisen S2', emoji: '👁️' },
        { id: 'a10', name: 'Kaikai Kitan — Eve', tag: 'Jujutsu Kaisen OP 1', emoji: '🌀' },
        { id: 'a11', name: 'Unravel — TK from Ling tosite sigure', tag: 'Tokyo Ghoul OP', emoji: '🥀' },
        { id: 'a12', name: 'Guren no Yumiya — Linked Horizon', tag: 'Attack on Titan OP 1', emoji: '⚔️' },
        { id: 'a13', name: 'Shinzou wo Sasageyo! — Linked Horizon', tag: 'Attack on Titan OP 3', emoji: '🛡️' },
        { id: 'a14', name: 'The Rumbling — SiM', tag: 'Attack on Titan Final', emoji: '🌋' },
        { id: 'a15', name: 'Tank! — Seatbelts', tag: 'Cowboy Bebop OP', emoji: '🎷' },
        { id: 'a16', name: 'Butter-Fly — Koji Wada', tag: 'Digimon Adventure OP', emoji: '🦋' },
        { id: 'a17', name: 'CHA-LA HEAD-CHA-LA — Hironobu Kageyama', tag: 'Dragon Ball Z OP', emoji: '🐉' },
        { id: 'a18', name: 'We Are! — Hiroshi Kitadani', tag: 'One Piece OP 1', emoji: '🏴‍☠️' },
        { id: 'a19', name: 'Kimi ga Suki da to Sakebitai — BAAD', tag: 'Slam Dunk OP 1', emoji: '🏀' },
        { id: 'a20', name: 'Sekai ga Owaru Made wa — WANDS', tag: 'Slam Dunk ED 2', emoji: '🎶' },
        { id: 'a21', name: 'Tobe! Gundam — Koh Ikeda', tag: 'Mobile Suit Gundam OP', emoji: '🤖' },
        { id: 'a22', name: 'Invoke — T.M.Revolution', tag: 'Gundam SEED OP 1', emoji: '✨' },
        { id: 'a23', name: 'The Blessing (Shukufuku) — YOASOBI', tag: 'Witch from Mercury', emoji: '🛰️' },
        { id: 'a24', name: 'Again — YUI', tag: 'Fullmetal Alchemist', emoji: '⚙️' },
        { id: 'a25', name: 'Silhouette — KANA-BOON', tag: 'Naruto Shippuden OP 16', emoji: '🍃' },
        { id: 'a26', name: 'Blue Bird — Ikimonogakari', tag: 'Naruto Shippuden OP 3', emoji: '🐦' },
        { id: 'a27', name: 'Departure! — Masatoshi Ono', tag: 'Hunter x Hunter OP', emoji: '🧭' },
        { id: 'a28', name: 'Hohoemi no Bakudan — Matsuko Mawatari', tag: 'YuYu Hakusho OP', emoji: '💥' },
        { id: 'a29', name: 'Mixed Nuts — Official HIGE DANdism', tag: 'Spy x Family OP 1', emoji: '🥜' },
        { id: 'a30', name: 'Zankyosanka — Aimer', tag: 'Entertainment District', emoji: '🎆' },
        { id: 'a31', name: 'Homura — LiSA', tag: 'Mugen Train Theme', emoji: '🔥' },
        { id: 'a32', name: 'Haru (Sunny) — Yorushika', tag: 'Frieren OP 2', emoji: '🌤️' }
      ]
    },
    {
      id: 'comfort-food',
      title: 'Ultimate Hong Kong & Asian Comfort Eats (32-Seed Arena)',
      subtitle: '32 culinary heavyweights enter — 31 matchups to crown the ultimate meal.',
      items: [
        { id: 'f1', name: 'Conveyor Belt Salmon & Toro Sushi', tag: 'Sushiro / Genki', emoji: '🍣' },
        { id: 'f2', name: 'Solo Charcoal Yakiniku Set', tag: 'Karubi & Harami', emoji: '🥩' },
        { id: 'f3', name: 'Stewed Beef Tomato Broth Noodles', tag: 'Rich Tomato Soup', emoji: '🍅' },
        { id: 'f4', name: 'Crispy Chicken Fillet Tomato Noodles', tag: 'Golden Cutlet', emoji: '🍗' },
        { id: 'f5', name: 'Shanghainese Xiao Long Bao', tag: 'Steamed Soup Dumpling', emoji: '🥟' },
        { id: 'f6', name: 'Shanghainese Hot & Sour Soup', tag: 'Peppery & Tangy', emoji: '🥣' },
        { id: 'f7', name: 'Shanghainese Fried Thick Noodles', tag: 'Dark Soy Wok Hei', emoji: '🍜' },
        { id: 'f8', name: 'HK Wonton Noodle Soup', tag: 'Shrimp & Bamboo Noodle', emoji: '🦐' },
        { id: 'f9', name: 'Cantonese Crispy Roast Goose', tag: 'Plum Sauce Glaze', emoji: '🦆' },
        { id: 'f10', name: 'Honey Glazed Char Siu Rice', tag: 'Half-Fat Pork', emoji: '🍚' },
        { id: 'f11', name: 'Crispy Skin Siu Yuk (Roast Pork)', tag: 'Crackling Belly', emoji: '🥓' },
        { id: 'f12', name: 'Claypot Rice with Cured Sausage', tag: 'Crispy Rice Crust', emoji: '🍲' },
        { id: 'f13', name: 'Satay Beef Instant Noodles', tag: 'Cha Chaan Teng', emoji: '🍜' },
        { id: 'f14', name: 'Pineapple Bun with Thick Butter', tag: 'Bo Lo Yau', emoji: '🍍' },
        { id: 'f15', name: 'HK French Toast with Peanut Butter', tag: 'Golden Syrup', emoji: '🍞' },
        { id: 'f16', name: 'Baked Pork Chop Rice', tag: 'Tomato & Cheese', emoji: '🧀' },
        { id: 'f17', name: 'Swiss Sauce Chicken Wings', tag: 'Sweet Soy Braise', emoji: '🍗' },
        { id: 'f18', name: 'Curry Fishballs & Siu Mai', tag: 'HK Street Skewers', emoji: '🍢' },
        { id: 'f19', name: 'Egg Waffle (Gai Daan Jai)', tag: 'Crispy Bubble Grid', emoji: '🧇' },
        { id: 'f20', name: 'Hakata Tonkotsu Ramen', tag: '18-Hour Pork Bone', emoji: '🍜' },
        { id: 'f21', name: 'Japanese Wagyu Sukiyaki', tag: 'Raw Egg Dip', emoji: '🥘' },
        { id: 'f22', name: 'Crispy Tonkatsu Pork Cutlet', tag: 'Sesame & Cabbage', emoji: '🐖' },
        { id: 'f23', name: 'Unagi Kabayaki Donburi', tag: 'Charcoal Grilled Eel', emoji: '🍱' },
        { id: 'f24', name: 'Sapporo Miso Butter Corn Ramen', tag: 'Hokkaido Style', emoji: '🌽' },
        { id: 'f25', name: 'Takoyaki & Tori Karaage', tag: 'Izakaya Duo', emoji: '🐙' },
        { id: 'f26', name: 'Cantonese Dim Sum Har Gow', tag: 'Crystal Shrimp', emoji: '🥟' },
        { id: 'f27', name: 'Cheung Fun with Sweet & Sesame Sauce', tag: 'Silky Rice Roll', emoji: '🥢' },
        { id: 'f28', name: 'Beef Brisket in Clear Broth Noodles', tag: 'Chu Hou Radish', emoji: '🥩' },
        { id: 'f29', name: 'Chiu Chow Marinated Goose Slices', tag: 'Master Soy Brine', emoji: '🦢' },
        { id: 'f30', name: 'Dry-Fried Beef Ho Fun', tag: 'Supreme Wok Hei', emoji: '🔥' },
        { id: 'f31', name: 'Salted Fish & Chicken Fried Rice', tag: 'Cantonese Wok Staple', emoji: '🍳' },
        { id: 'f32', name: 'Mango Pomelo Sago (Yeung Ji Gam Lo)', tag: 'Chilled Dessert', emoji: '🥭' }
      ]
    }
  ];

  const state = {
    activeTopicId: STARTER_TOPICS[0].id,
    customTopics: [],
    brackets: {},
    tiers: {},
    autoTiers: {},
    activeChallenge: null,
    customPhotos: {},
    hotTakes: {},
    posterTheme: 'cyber',
    posterAspect: '9:16',
    posterResolution: '1x',
    posterPreset: 'rivals',
    posterPhotoScale: 100,
    posterPhotoOffset: 0,
    posterRimGlow: 75,
    posterFusionMode: 'canvas-fusion',
    posterGenAiConsent: false,
    streamerMode: false,
    userHandle: '',
    userQuote: ''
  };

  /** Loads persisted state from localStorage and UTF-8 safe URL hash (#b=... or #bracket=...) via PackSanitizer. */
  function load() {
    try {
      const raw = localStorage.getItem(window.VibeVersion.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.assign(state, parsed);
          // Always reset external biometric consent to false on reload per HK PDPO / GDPR
          state.posterGenAiConsent = false;
          if (window.PackSanitizer && window.PackSanitizer.purgeLegacyGenericState) {
            window.PackSanitizer.purgeLegacyGenericState(state);
          }
        }
      }
      const rawPhotos = localStorage.getItem(PHOTO_STORAGE_KEY);
      if (rawPhotos) {
        const parsedPhotos = JSON.parse(rawPhotos);
        if (parsedPhotos && typeof parsedPhotos === 'object') {
          state.customPhotos = Object.assign({}, state.customPhotos, parsedPhotos);
        }
      }
    } catch (e) {
      window.AppLogger.warn('localStorage unavailable; running in memory.');
    }

    try {
      if (window.location.hash && window.PackSanitizer) {
        if (window.location.hash.startsWith('#challenge=')) {
          const chall = window.PackSanitizer.decodeChallengeHash(window.location.hash);
          if (chall && chall.topic) {
            if (!STARTER_TOPICS.find((t) => t.id === chall.topic.id) && !state.customTopics.find((t) => t.id === chall.topic.id)) {
              state.customTopics.push(chall.topic);
            }
            state.activeTopicId = chall.topic.id;
            state.activeChallenge = chall;
            window.AppLogger.info('Loaded Beat-My-Bracket challenge from ' + chall.handle + ' on "' + chall.topic.title + '"');
          }
        } else {
          const shared = window.PackSanitizer.decodeShareTopic(window.location.hash);
          if (shared) {
            if (!state.customTopics.find((t) => t.id === shared.id)) {
              state.customTopics.push(shared);
            }
            state.activeTopicId = shared.id;
            window.AppLogger.info('Loaded verified shared bracket: ' + shared.title);
          }
        }
      }
    } catch (e) {
      window.AppLogger.warn('Could not parse shared bracket hash.');
    }
  }

  /** Asynchronously hydrates custom contender photos from NetHustlePhotoStore IndexedDB vault (POD2-201). */
  async function hydratePhotosFromVault() {
    if (!window.NetHustlePhotoStore) return state.customPhotos;
    try {
      const vaultPhotos = await window.NetHustlePhotoStore.hydrateAll();
      if (vaultPhotos && typeof vaultPhotos === 'object') {
        state.customPhotos = Object.assign({}, state.customPhotos, vaultPhotos);
      }
    } catch (e) {
      window.AppLogger.warn('IndexedDB vault hydration skipped.');
    }
    return state.customPhotos;
  }

  /** Persists state cleanly to localStorage. */
  function save() {
    try {
      localStorage.setItem(window.VibeVersion.STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(state.customPhotos));
    } catch (e) {
      window.AppLogger.warn('Storage quota reached; keeping latest state in memory/IndexedDB.');
    }
  }

  function getAllTopics() { return [...STARTER_TOPICS, ...state.customTopics]; }
  function getActiveTopic() { return getAllTopics().find((t) => t.id === state.activeTopicId) || STARTER_TOPICS[0]; }

  /** Initializes a fresh knockout bracket for a given topic. */
  function buildTournamentSeedOrder(n) {
    if (n <= 2) return [0, 1].slice(0, n);
    let order = [0, 1];
    while (order.length < n) {
      const nextSize = order.length * 2;
      const next = [];
      for (let i = 0; i < order.length; i++) {
        next.push(order[i], nextSize - 1 - order[i]);
      }
      order = next;
    }
    return order;
  }

  function initBracket(topic) {
    const items = Array.isArray(topic && topic.items) ? topic.items : [];
    const n = items.length;
    const pairs = [];
    if (n >= 2 && (n & (n - 1)) === 0) {
      const order = buildTournamentSeedOrder(n);
      for (let i = 0; i < order.length; i += 2) {
        pairs.push({ left: items[order[i]], right: items[order[i + 1]], winner: null });
      }
    } else {
      for (let i = 0; i < n - 1; i += 2) {
        pairs.push({ left: items[i], right: items[i + 1], winner: null });
      }
    }
    state.brackets[topic.id] = {
      rounds: [pairs],
      currentRoundIdx: 0,
      currentMatchIdx: 0,
      history: [],
      champion: null,
      runnerUp: null,
      semifinalists: [],
      placementMatches: [],
      currentPlacementIdx: 0
    };
  }

  function getActiveBracket() {
    const topic = getActiveTopic();
    const existing = state.brackets[topic.id];
    // Upgrade legacy 8-seed cached starter brackets to 32-seed arena automatically
    const legacyLinearR1 = existing && existing.rounds && existing.rounds[0] && existing.rounds[0][0] && topic.items.length >= 4 && existing.rounds[0][0].right && existing.rounds[0][0].right.id === topic.items[1].id && existing.history.length === 0;
    if (!existing || legacyLinearR1 || (existing.rounds && existing.rounds[0] && existing.rounds[0].length * 2 !== topic.items.length && existing.history.length === 0)) {
      initBracket(topic);
    }
    return state.brackets[topic.id];
  }

  /**
   * POD2-305 (FD-P0-20261114-05): Automatically populates S / A / B / C / D tiers
   * from a completed tournament's elimination rounds:
   *   - S-Tier: Champion + Runner-Up (2 items)
   *   - A-Tier: Semifinal losers (round with 2 matches -> 2 items)
   *   - B-Tier: Quarterfinal losers (round with 4 matches -> 4 items)
   *   - C-Tier: Round of 16 losers (round with 8 matches -> 8 items)
   *   - D-Tier: Round of 32 losers (round with 16 matches -> 16 items)
   */
  /**
   * FD-P0-20261115-04 (POD2-504): Initializes the 8-match Loser-Bracket Placement Round
   * pairing the 16 Round-of-32 losers so the 8 placement winners earn C-Tier (8)
   * and the 8 placement losers land in D-Tier (8).
   */
  function initLoserPlacementRound(bracket) {
    if (!bracket) return [];
    const r32Matches = (bracket.rounds && bracket.rounds[0]) ? bracket.rounds[0] : [];
    const r32Losers = r32Matches
      .map((m) => (m && m.winner ? (m.winner.id === m.left.id ? m.right : m.left) : null))
      .filter(Boolean);
    const placementMatches = [];
    for (let i = 0; i + 1 < r32Losers.length; i += 2) {
      placementMatches.push({
        id: 'placement_cd_' + (i / 2),
        roundLabel: 'C/D Tier Placement Battle ' + ((i / 2) + 1) + ' of ' + Math.floor(r32Losers.length / 2),
        left: r32Losers[i],
        right: r32Losers[i + 1],
        winner: null
      });
    }
    bracket.placementMatches = placementMatches;
    bracket.currentPlacementIdx = 0;
    return placementMatches;
  }

  /**
   * FD-P0-20261115-04 (POD2-504): Populates the exact 2-6-8-8-8 Tier List for 32-seed brackets:
   *   - S-Tier: 2 (Champion + Runner-Up)
   *   - A-Tier: 6 (2 Semifinalists + 4 Quarterfinalists)
   *   - B-Tier: 8 (8 Round-of-16 Losers)
   *   - C-Tier: 8 (8 Winners of Round-of-32 Loser Placement Battles)
   *   - D-Tier: 8 (8 Losers of Round-of-32 Loser Placement Battles)
   */
  function autoPopulateTiers26888(topic, bracket) {
    if (!topic || !bracket || !Array.isArray(bracket.rounds)) return {};
    const tierMap = {};
    const totalRounds = bracket.rounds.length;

    if (bracket.champion && bracket.champion.id) tierMap[bracket.champion.id] = 'S';
    if (bracket.runnerUp && bracket.runnerUp.id) tierMap[bracket.runnerUp.id] = 'S';

    if (totalRounds >= 5 || topic.items.length === 32) {
      // A-Tier (6): 2 Semifinalists (Round 3) + 4 Quarterfinalists (Round 2)
      [...(bracket.rounds[3] || []), ...(bracket.rounds[2] || [])].forEach((m) => {
        if (!m || !m.winner) return;
        const loser = m.winner.id === m.left.id ? m.right : m.left;
        if (loser && loser.id) tierMap[loser.id] = 'A';
      });

      // B-Tier (8): 8 Round-of-16 Losers (Round 1)
      (bracket.rounds[1] || []).forEach((m) => {
        if (!m || !m.winner) return;
        const loser = m.winner.id === m.left.id ? m.right : m.left;
        if (loser && loser.id) tierMap[loser.id] = 'B';
      });

      // C-Tier (8) & D-Tier (8): From the 8 Round-of-32 Loser-Bracket Placement Battles
      const placements = (Array.isArray(bracket.placementMatches) && bracket.placementMatches.length > 0)
        ? bracket.placementMatches
        : initLoserPlacementRound(bracket);
      placements.forEach((pm) => {
        if (!pm || !pm.left || !pm.right) return;
        const winner = pm.winner || pm.left;
        const loser = (winner && winner.id === pm.left.id) ? pm.right : pm.left;
        if (winner && winner.id) tierMap[winner.id] = 'C';
        if (loser && loser.id) tierMap[loser.id] = 'D';
      });
    } else {
      // Fallback proportional distribution for 4/8/16-seed custom brackets
      bracket.rounds.forEach((roundMatches, rIdx) => {
        const roundsFromFinal = (totalRounds - 1) - rIdx;
        let loserTier = 'D';
        if (roundsFromFinal === 0) loserTier = 'S';
        else if (roundsFromFinal <= 2) loserTier = 'A';
        else if (roundsFromFinal === 3) loserTier = 'B';
        else loserTier = 'C';
        roundMatches.forEach((m) => {
          if (!m || !m.winner) return;
          const loser = m.winner.id === m.left.id ? m.right : m.left;
          if (loser && loser.id) tierMap[loser.id] = loserTier;
        });
      });
    }

    if (!state.autoTiers) state.autoTiers = {};
    state.autoTiers[topic.id] = { ...tierMap };
    state.tiers[topic.id] = { ...tierMap };
    save();
    return tierMap;
  }

  function autoPopulateTiersFromBracket(topic, bracket) {
    return autoPopulateTiers26888(topic, bracket);
  }

  /** Records a user vote on a C/D Loser-Bracket Placement Battle and refreshes the 2-6-8-8-8 Tier List (POD2-504). */
  function resolvePlacementMatch(topic, bracket, matchIdx, side) {
    if (!bracket) return null;
    if (!Array.isArray(bracket.placementMatches) || !bracket.placementMatches.length) {
      initLoserPlacementRound(bracket);
    }
    const pm = bracket.placementMatches[matchIdx];
    if (!pm) return null;
    pm.winner = side === 'right' ? pm.right : pm.left;
    if (matchIdx + 1 < bracket.placementMatches.length) {
      bracket.currentPlacementIdx = matchIdx + 1;
    } else {
      bracket.currentPlacementIdx = bracket.placementMatches.length;
    }
    autoPopulateTiers26888(topic, bracket);
    return pm.winner;
  }

  /** Auto-resolves all remaining undecided C/D Loser-Bracket Placement Battles in 1 tap (POD2-504). */
  function autoResolveAllPlacementMatches(topic, bracket) {
    if (!bracket) return {};
    if (!Array.isArray(bracket.placementMatches) || !bracket.placementMatches.length) {
      initLoserPlacementRound(bracket);
    }
    bracket.placementMatches.forEach((pm, idx) => {
      if (!pm.winner) {
        pm.winner = (idx % 2 === 0) ? pm.left : pm.right;
      }
    });
    bracket.currentPlacementIdx = bracket.placementMatches.length;
    return autoPopulateTiers26888(topic, bracket);
  }

  /**
   * POD2-403: Calculates how many tiers (+1 to +4) a user manually promoted a contender
   * above its initial bracket elimination tier (autoTiers) to award "🔥 Robbery Fixed (+N)" badges.
   */
  function getTierPromotionDelta(topicId, itemId) {
    const order = ['S', 'A', 'B', 'C', 'D'];
    const autoMap = (state.autoTiers && state.autoTiers[topicId]) || {};
    const curMap = (state.tiers && state.tiers[topicId]) || {};
    const origTier = autoMap[itemId];
    const nowTier = curMap[itemId];
    if (!origTier || !nowTier) return 0;
    const origIdx = order.indexOf(origTier);
    const nowIdx = order.indexOf(nowTier);
    if (origIdx === -1 || nowIdx === -1) return 0;
    return origIdx > nowIdx ? (origIdx - nowIdx) : 0;
  }

  /** Moves or assigns a contender item to a specific tier ('S', 'A', 'B', 'C', 'D', or null for unranked pool). */
  function setItemTier(topicId, itemId, targetTier) {
    if (!topicId || !itemId) return;
    if (!state.tiers[topicId]) state.tiers[topicId] = {};
    if (!targetTier || targetTier === 'POOL') {
      delete state.tiers[topicId][itemId];
    } else if (['S', 'A', 'B', 'C', 'D'].includes(targetTier)) {
      state.tiers[topicId][itemId] = targetTier;
    }
    save();
  }

  function addTopic(topicObj) {
    const sanitized = window.PackSanitizer ? (window.PackSanitizer.sanitizeTopicPayload(topicObj) || topicObj) : topicObj;
    state.customTopics.push(sanitized);
    state.activeTopicId = sanitized.id;
    initBracket(sanitized);
    save();
  }

  function setContenderPhoto(itemId, dataUrl) {
    if (!dataUrl) delete state.customPhotos[itemId];
    else state.customPhotos[itemId] = dataUrl;
    if (window.NetHustlePhotoStore) {
      window.NetHustlePhotoStore.putPhoto(itemId, dataUrl);
    }
    save();
  }

  function getContenderPhoto(itemId) {
    if (state.customPhotos && state.customPhotos[itemId]) {
      return state.customPhotos[itemId];
    }
    if (window.NetHustlePhotoStore) {
      const fromVault = window.NetHustlePhotoStore.getPhotoSync(itemId);
      if (fromVault) return fromVault;
    }
    return null;
  }

  function getMatchKey(topicId, roundIdx, matchIdx) {
    return topicId + ':r' + roundIdx + ':m' + matchIdx;
  }

  function getMatchHotTakeData(topicId, roundIdx, matchIdx) {
    const key = getMatchKey(topicId, roundIdx, matchIdx);
    if (!state.hotTakes[key]) {
      state.hotTakes[key] = { spice: 2, takes: [], leftVotes: 0, rightVotes: 0 };
    }
    if (typeof state.hotTakes[key].leftVotes !== 'number') state.hotTakes[key].leftVotes = 0;
    if (typeof state.hotTakes[key].rightVotes !== 'number') state.hotTakes[key].rightVotes = 0;
    return state.hotTakes[key];
  }

  function recordMatchVote(topicId, roundIdx, matchIdx, side) {
    const entry = getMatchHotTakeData(topicId, roundIdx, matchIdx);
    if (side === 'left') entry.leftVotes += 1;
    else entry.rightVotes += 1;
    save();
  }

  function setMatchSpice(topicId, roundIdx, matchIdx, spiceLevel) {
    const entry = getMatchHotTakeData(topicId, roundIdx, matchIdx);
    entry.spice = spiceLevel;
    save();
  }

  function addMatchHotTake(topicId, roundIdx, matchIdx, text) {
    const entry = getMatchHotTakeData(topicId, roundIdx, matchIdx);
    entry.takes.unshift({ text: text.slice(0, 140), spice: entry.spice, ts: new Date().toISOString() });
    if (entry.takes.length > 20) entry.takes.length = 20;
    save();
  }

  function getTopicTopHotTake(topicId) {
    const prefix = topicId + ':';
    let best = null;
    Object.keys(state.hotTakes).forEach((k) => {
      if (k.startsWith(prefix) && state.hotTakes[k].takes.length) {
        if (!best || state.hotTakes[k].spice >= best.spice) {
          best = state.hotTakes[k].takes[0];
        }
      }
    });
    return best;
  }


  /**
   * FD-P0-20261116-03 & POD2-603: Returns the complete 39-match (31 Main Bracket +
   * 8 Battle of Losers Redemption) match provenance for a specific contender, explaining
   * why it landed in S (2), A (6), B (8), C (8), or D (8) and identifying its decisive match.
   */
  function getSeedTournamentProvenance(topic, bracket, itemId) {
    if (!topic || !bracket || !itemId) return null;
    const roundNames = ['Round of 32', 'Round of 16', 'Quarterfinals', 'Semifinals', 'Grand Final'];
    const history = [];
    let decisiveMatch = null;
    let wins = 0;
    let losses = 0;

    (bracket.rounds || []).forEach((roundMatches, rIdx) => {
      (roundMatches || []).forEach((m, mIdx) => {
        if (!m || !m.left || !m.right) return;
        if (m.left.id === itemId || m.right.id === itemId) {
          const isLeft = m.left.id === itemId;
          const opp = isLeft ? m.right : m.left;
          if (m.winner) {
            const won = m.winner.id === itemId;
            if (won) wins++; else losses++;
            const rec = {
              stage: roundNames[rIdx] || ('Round ' + (rIdx + 1)),
              roundIdx: rIdx,
              matchIdx: mIdx,
              isPlacement: false,
              won,
              opponent: opp
            };
            history.push(rec);
            decisiveMatch = rec;
          }
        }
      });
    });

    (bracket.placementMatches || []).forEach((pm, pIdx) => {
      if (!pm || !pm.left || !pm.right) return;
      if (pm.left.id === itemId || pm.right.id === itemId) {
        const isLeft = pm.left.id === itemId;
        const opp = isLeft ? pm.right : pm.left;
        const effectiveWinner = pm.winner || pm.left;
        const won = effectiveWinner.id === itemId;
        if (pm.winner) {
          if (won) wins++; else losses++;
        }
        const rec = {
          stage: 'Battle of Losers #' + (pIdx + 1) + ' (C vs D Redemption)',
          roundIdx: 5,
          matchIdx: pIdx,
          isPlacement: true,
          won,
          opponent: opp
        };
        history.push(rec);
        decisiveMatch = rec;
      }
    });

    const tierMap = (state.tiers && state.tiers[topic.id]) || autoPopulateTiers26888(topic, bracket);
    const assignedTier = tierMap[itemId] || 'B';
    const ruleTextMap = {
      S: 'S-Tier (2 Seeds): Reached the Grand Final (Champion or Runner-Up).',
      A: 'A-Tier (6 Seeds): Top-8 Finisher (2 Semifinalists + 4 Quarterfinalists).',
      B: 'B-Tier (8 Seeds): Won Round of 32 match, eliminated in Round of 16.',
      C: 'C-Tier (8 Seeds): Lost in Round of 32, then WON Battle of Losers Redemption Match.',
      D: 'D-Tier (8 Seeds): Lost in Round of 32, then LOST Battle of Losers Redemption Match.'
    };

    return {
      itemId,
      assignedTier,
      tierRule: ruleTextMap[assignedTier] || 'Auto-ranked from 39-match tournament.',
      wins,
      losses,
      history,
      decisiveMatch
    };
  }

  /**
   * POD2-603: Flips or re-opens a contender's decisive placement match so the user
   * can immediately re-fight / toggle its C-Tier vs D-Tier redemption outcome.
   */
  function flipDecisivePlacementOutcome(topic, bracket, itemId) {
    if (!topic || !bracket || !itemId) return null;
    if (!Array.isArray(bracket.placementMatches) || !bracket.placementMatches.length) {
      initLoserPlacementRound(bracket);
    }
    for (let i = 0; i < bracket.placementMatches.length; i++) {
      const pm = bracket.placementMatches[i];
      if (pm && (pm.left.id === itemId || pm.right.id === itemId)) {
        const curWinner = pm.winner || pm.left;
        pm.winner = (curWinner.id === pm.left.id) ? pm.right : pm.left;
        bracket.currentPlacementIdx = i;
        autoPopulateTiers26888(topic, bracket);
        return { matchIndex: i, newWinner: pm.winner };
      }
    }
    return null;
  }


  /**
   * FD-P0-20261117-03 (POD2-803): Updates a contender's display name & search query
   * from the interactive 32-Seed Roster / Draft Board and refreshes the active bracket.
   */
  function updateSeedItemName(topicId, itemId, newName) {
    const topic = getAllTopics().find((t) => t.id === topicId) || getActiveTopic();
    if (!topic || !itemId || !newName) return false;
    const cleanName = String(newName).trim().slice(0, 56);
    if (!cleanName) return false;
    const item = topic.items.find((it) => it.id === itemId);
    if (!item) return false;
    item.name = cleanName;
    item.searchQuery = cleanName;
    item.wikiTitle = cleanName;
    delete item.imageUrl;
    delete state.customPhotos[itemId];
    initBracket(topic);
    save();
    return true;
  }

  /**
   * FD-P0-20261117-03 (POD2-804): Computes a Spotify-Wrapped-style "Your Arena Taste
   * Archetype" Verdict Card from the player's 39-match voting history, upset rate,
   * and C/D Redemption saves.
   */
  function computePlayerTasteArchetype(topic, bracket) {
    if (!topic || !bracket) return null;
    const seedIndexMap = {};
    (topic.items || []).forEach((it, idx) => { seedIndexMap[it.id] = idx + 1; });

    let totalDecided = 0;
    let upsetsPicked = 0;
    let biggestUpsetDiff = 0;
    let biggestUpsetWinner = null;

    (bracket.rounds || []).forEach((roundMatches) => {
      (roundMatches || []).forEach((m) => {
        if (!m || !m.winner || !m.left || !m.right) return;
        totalDecided++;
        const winSeed = seedIndexMap[m.winner.id] || 16;
        const loseItem = m.winner.id === m.left.id ? m.right : m.left;
        const loseSeed = seedIndexMap[loseItem.id] || 16;
        const diff = winSeed - loseSeed;
        if (diff >= 4) {
          upsetsPicked++;
          if (diff > biggestUpsetDiff) {
            biggestUpsetDiff = diff;
            biggestUpsetWinner = m.winner.name + ' (#' + winSeed + ') over ' + loseItem.name + ' (#' + loseSeed + ')';
          }
        }
      });
    });

    const upsetPct = totalDecided > 0 ? Math.round((upsetsPicked / totalDecided) * 100) : 0;
    const champSeed = (bracket.champion && seedIndexMap[bracket.champion.id]) || 1;

    let archetypeTitle = '👑 Chalk Purist Taktician';
    let archetypeVibe = 'You respect championship pedigree and dominant #1 seeds — zero gimmicks, pure powerhouse supremacy.';
    if (upsetPct >= 35 || champSeed >= 12) {
      archetypeTitle = '⚡ Chaos Giant-Killer';
      archetypeVibe = 'You thrive on bracket-busting upsets and Cinderella runs, toppling heavyweights without hesitation!';
    } else if (upsetPct >= 18 || champSeed >= 5) {
      archetypeTitle = '🔥 Dark-Horse Whisperer';
      archetypeVibe = 'You balance elite contenders with clutch sleeper picks that outlast overrated favorites.';
    }

    return {
      archetypeTitle,
      archetypeVibe,
      upsetsPicked,
      totalDecided,
      upsetPct,
      champSeed,
      biggestUpsetWinner: biggestUpsetWinner || (bracket.champion ? bracket.champion.name + ' (Undisputed Run)' : 'Pending')
    };
  }

  
  // POD2-902: 1-Tap Draft Board Seed Reroll drawing from Domain-Verified Reserve Pool

  // =========================================================================
  // POD2-1004: Hall of Champions Local Trophy Cabinet (v3.0.0)
  // =========================================================================
  function getTrophyCabinet() {
    try {
      const key = (window.VibeVersion && window.VibeVersion.TROPHY_CABINET_KEY) || 'vibebracket_arena_v3_trophies';
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function recordChampionToCabinet(customEntry) {
    try {
      const topic = getActiveTopic();
      const b = getActiveBracket();
      if (!customEntry && (!topic || !b || !b.champion)) return getTrophyCabinet();
      const arch = (!customEntry && typeof computePlayerTasteArchetype === 'function')
        ? computePlayerTasteArchetype(topic, b)
        : null;
      const duel = (!customEntry && typeof computeFriendDuelComparison === 'function' && state.activeChallenge)
        ? computeFriendDuelComparison(state.activeChallenge)
        : null;
      const entry = customEntry || {
        id: 'trophy_' + (topic ? topic.id : 'custom') + '_' + Date.now(),
        topicId: topic ? topic.id : 'custom',
        topicTitle: String((topic && topic.title) || 'Arena Tournament').slice(0, 80),
        championName: String((b && b.champion && b.champion.name) || 'Grand Champion').slice(0, 60),
        championEmoji: (b && b.champion && b.champion.emoji) || '👑',
        runnerUpName: String((b && b.runnerUp && b.runnerUp.name) || 'Runner-Up').slice(0, 60),
        bummerName: String((b && b.ultimateBummer && b.ultimateBummer.name) || 'D-Tier Anchor').slice(0, 60),
        archetypeTitle: (arch && arch.archetypeTitle) || '👑 Purist Taktician',
        upsetPct: (arch && typeof arch.upsetPct === 'number') ? arch.upsetPct : 0,
        duelSummary: duel ? (duel.badge + ' (' + duel.agreementPct + '% vs @' + duel.challengerHandle + ')') : 'Solo Crown',
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
      };
      const current = getTrophyCabinet().filter(t => !(t.topicId === entry.topicId && t.championName === entry.championName));
      current.unshift(entry);
      const trimmed = current.slice(0, 24);
      const key = (window.VibeVersion && window.VibeVersion.TROPHY_CABINET_KEY) || 'vibebracket_arena_v3_trophies';
      localStorage.setItem(key, JSON.stringify(trimmed));
      return trimmed;
    } catch (e) {
      return getTrophyCabinet();
    }
  }

  function rerollDraftSeed(seedIndex) {
    const topic = getActiveTopic();
    if (!topic || !Array.isArray(topic.items)) return null;
    const idx = Number(seedIndex);
    if (isNaN(idx) || idx < 0 || idx >= topic.items.length) return null;
    const currentNames = topic.items.map(it => it.name);
    const oldItem = topic.items[idx];
    let replacement = null;
    if (window.VibeGenAI && typeof window.VibeGenAI.getReserveSeedForTopic === 'function') {
      replacement = window.VibeGenAI.getReserveSeedForTopic(topic.title, currentNames, idx);
    }
    if (!replacement) {
      replacement = {
        id: 'reroll_' + Date.now() + '_' + idx,
        name: topic.title + ' Reserve #' + (idx + 1),
        tag: 'Rerolled Seed #' + (idx + 1),
        emoji: '🎲',
        searchQuery: topic.title,
        wikiTitle: topic.title
      };
    }
    // Preserve stable slot ID if bracket hasn't started voting so bracket slots stay synced
    replacement.id = oldItem.id || replacement.id;
    topic.items[idx] = replacement;
    if (state.customPhotos && state.customPhotos[replacement.id]) {
      delete state.customPhotos[replacement.id];
    }
    // Rebuild bracket if 0 votes cast so Round of 32 reflects the new seed immediately (BUG-P1-20261118-01 Fixed)
    const b = getActiveBracket();
    if (b && (!b.history || b.history.length === 0)) {
      initBracket(topic);
    }
    save();
    return Object.assign({}, replacement, {
      ok: true,
      index: idx,
      previous: oldItem,
      replacement
    });
  }

  // POD2-904: Stateless #challenge= Friend-Duel Encoder, Parser & Agreement Calculator
  // BUG-P1-20261118-02 / ACT-P2-20261118-02 Fix: Define getActiveTiers() helper for encodeChallengeLink & computeFriendDuelComparison
  function getActiveTiers() {
    const topic = getActiveTopic();
    const b = getActiveBracket();
    if (!topic) return { S: [], A: [], B: [], C: [], D: [] };
    const tMap = (state.tiers && state.tiers[topic.id]) || (b ? autoPopulateTiers26888(topic, b) : {});
    const grouped = { S: [], A: [], B: [], C: [], D: [] };
    (topic.items || []).forEach((it) => {
      const t = tMap[it.id];
      if (t && grouped[t]) grouped[t].push(it);
    });
    return grouped;
  }

  function encodeChallengeLink(challengerHandle) {
    const topic = getActiveTopic();
    const b = getActiveBracket();
    if (!topic || !b) return '';
    const arch = computePlayerTasteArchetype(topic, b);
    const tiers = getActiveTiers() || { S: [], A: [], B: [], C: [], D: [] };
    const champName = b.champion ? b.champion.name : (topic.items[0] ? topic.items[0].name : 'Champion');
    const cWinners = ((b.loserPlacement && b.loserPlacement.matches) || [])
      .filter(m => m && m.winner)
      .map(m => m.winner.name);
    const payload = {
      v: '2.9.0',
      h: (window.PackSanitizer ? window.PackSanitizer.cleanText(challengerHandle || 'Arena Challenger', 32) : String(challengerHandle || 'Arena Challenger').slice(0, 32)),
      tid: topic.id,
      tt: (window.PackSanitizer ? window.PackSanitizer.cleanText(topic.title, 70) : String(topic.title).slice(0, 70)),
      ch: champName,
      rk: cWinners[0] || (tiers.C && tiers.C[0] && tiers.C[0].name) || 'Redemption Hero',
      ar: arch.title,
      up: arch.upsetPct,
      s: (tiers.S || []).slice(0, 2).map(x => x.name || String(x)),
      a: (tiers.A || []).slice(0, 6).map(x => x.name || String(x))
    };
    try {
      const json = JSON.stringify(payload);
      const encoded = btoa(unescape(encodeURIComponent(json)));
      return '#challenge=' + encoded;
    } catch (err) {
      return '';
    }
  }

  function parseChallengeLink(rawHashOrUrl) {
    const str = String(rawHashOrUrl || '');
    const m = str.match(/(?:[#?&]challenge=)([A-Za-z0-9+/=%_-]+)/);
    if (!m || !m[1]) return null;
    try {
      const rawB64 = decodeURIComponent(m[1]);
      const json = decodeURIComponent(escape(atob(rawB64)));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object') return null;
      const clean = window.PackSanitizer && typeof window.PackSanitizer.cleanText === 'function'
        ? (txt, max) => window.PackSanitizer.cleanText(txt, max)
        : (txt, max) => String(txt || '').replace(/[<>]/g, '').slice(0, max || 60);
      return {
        version: clean(parsed.v || '2.9.0', 12),
        handle: clean(parsed.h || 'Rival Challenger', 32),
        topicId: clean(parsed.tid || '', 40),
        topicTitle: clean(parsed.tt || '32-Seed Showdown', 70),
        champion: clean(parsed.ch || 'Unknown Champion', 60),
        redemptionKing: clean(parsed.rk || 'Redemption Hero', 60),
        archetype: clean(parsed.ar || '👑 Chalk Purist Taktician', 50),
        upsetPct: Math.max(0, Math.min(100, Number(parsed.up) || 0)),
        sTier: Array.isArray(parsed.s) ? parsed.s.slice(0, 2).map(x => clean(x, 60)) : [],
        aTier: Array.isArray(parsed.a) ? parsed.a.slice(0, 6).map(x => clean(x, 60)) : []
      };
    } catch (err) {
      return null;
    }
  }

  function computeFriendDuelComparison(challengerPayload) {
    const topic = getActiveTopic();
    const b = getActiveBracket();
    const tiers = getActiveTiers() || { S: [], A: [], B: [], C: [], D: [] };
    const myArch = computePlayerTasteArchetype(topic, b);
    const myChamp = (b && b.champion && b.champion.name) || (tiers.S && tiers.S[0] && tiers.S[0].name) || (topic && topic.items[0] && topic.items[0].name) || 'Contender #1';
    const rival = challengerPayload || {
      handle: 'Rival Friend',
      topicTitle: topic ? topic.title : 'Arena Showdown',
      champion: (topic && topic.items[1] && topic.items[1].name) || 'Contender #2',
      redemptionKing: (topic && topic.items[16] && topic.items[16].name) || 'Contender #17',
      archetype: '🔥 Dark-Horse Whisperer',
      upsetPct: 35,
      sTier: [(topic && topic.items[1] && topic.items[1].name) || 'Seed #2', (topic && topic.items[0] && topic.items[0].name) || 'Seed #1'],
      aTier: (topic ? topic.items.slice(2, 8).map(x => x.name) : [])
    };

    let score = 0;
    const sameChampion = String(myChamp).toLowerCase() === String(rival.champion).toLowerCase();
    if (sameChampion) score += 42;

    const myTopSet = new Set(
      [].concat(tiers.S || [], tiers.A || [])
        .map(x => String((x && x.name) || x || '').toLowerCase())
        .filter(Boolean)
    );
    const rivalTopList = [].concat(rival.sTier || [], rival.aTier || []);
    let overlapCount = 0;
    rivalTopList.forEach(name => {
      if (myTopSet.has(String(name || '').toLowerCase())) overlapCount++;
    });
    const maxTop = Math.max(1, rivalTopList.length);
    score += Math.round((overlapCount / maxTop) * 38);

    const upsetGap = Math.abs((myArch.upsetPct || 0) - (rival.upsetPct || 0));
    score += Math.max(0, 20 - Math.round(upsetGap * 0.4));
    const agreementPct = Math.max(8, Math.min(100, score));

    let badge = '💥 Arch-Rivals';
    let verdictLine = 'Total bracket warfare — your S-Tier picks sparked maximum group-chat controversy!';
    if (agreementPct >= 75) {
      badge = '🔥 Vibe Twin';
      verdictLine = 'Elite taste synchronization — you both crowned the same upper-echelon legends!';
    } else if (agreementPct >= 48) {
      badge = '⚔️ Friendly Rivals';
      verdictLine = 'Respectable overlap in the Quarterfinals, but a dramatic clash at the throne!';
    }

    const biggestDisagreement = sameChampion
      ? ('Redemption Clash: ' + rival.redemptionKing + ' vs your C-Tier picks')
      : ('Throne Clash: Your ' + myChamp + ' vs ' + rival.handle + '\'s ' + rival.champion);

    return {
      agreementPct,
      badge,
      verdictLine,
      sameChampion,
      myChampion: myChamp,
      rivalChampion: rival.champion,
      myArchetype: myArch.title,
      rivalArchetype: rival.archetype,
      rivalHandle: rival.handle,
      topicTitle: topic ? topic.title : rival.topicTitle,
      biggestDisagreement
    };
  }


  function encodeLineupHash(topic) {
    const t = topic || getActiveTopic();
    if (!t || !Array.isArray(t.items)) return '';
    const payload = { title: t.title || 'VibeBracket Lineup', items: t.items.map(i => ({ name: i.name, wikiTitle: i.wikiTitle || '' })) };
    const json = JSON.stringify(payload);
    const b64 = (typeof btoa === 'function') ? btoa(unescape(encodeURIComponent(json))) : '';
    return b64 ? '#b=' + b64 : '';
  }


  function setBracketSeedMode(mode) {
    const topic = getActiveTopic();
    if (!topic || !Array.isArray(topic.items)) return null;
    const b = getActiveBracket();
    if (b && b.history && b.history.length > 0) return { ok: false, reason: 'match_started' };
    if (mode === 'shuffle') {
      const shuffled = topic.items.slice();
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
      }
      const pairs = [];
      for (let i = 0; i < shuffled.length - 1; i += 2) {
        pairs.push({ left: shuffled[i], right: shuffled[i + 1], winner: null });
      }
      state.brackets[topic.id] = {
        rounds: [pairs], currentRoundIdx: 0, currentMatchIdx: 0, history: [],
        champion: null, runnerUp: null, semifinalists: [], placementMatches: [], currentPlacementIdx: 0,
        seedMode: 'shuffle'
      };
    } else {
      initBracket(topic);
      if (state.brackets[topic.id]) state.brackets[topic.id].seedMode = 'standard';
    }
    save();
    return { ok: true, mode: mode === 'shuffle' ? 'shuffle' : 'standard', bracket: state.brackets[topic.id] };
  }


  function runItBackRematch(mode) {
    const topic = getActiveTopic();
    const b = getActiveBracket();
    if (!topic || !Array.isArray(topic.items) || topic.items.length < 4) return { ok: false };
    let nextItems = topic.items.slice();
    if (mode === 'top8' && b && Array.isArray(b.rounds) && b.rounds.length >= 3 && Array.isArray(b.rounds[2])) {
      const qf = [];
      b.rounds[2].forEach(m => {
        if (m && m.left) qf.push(m.left);
        if (m && m.right) qf.push(m.right);
      });
      if (qf.length === 8) nextItems = qf;
    } else if (mode === 'flipped') {
      nextItems = topic.items.slice().reverse();
    } else if (mode === 'top8') {
      nextItems = topic.items.slice(0, 8);
    }
    const newId = topic.id + '_' + (mode || 'rematch') + '_' + Date.now();
    const rematchTopic = {
      id: newId,
      title: topic.title + (mode === 'top8' ? ' (Top-8 Rematch)' : ' (Flipped Seeds)'),
      items: nextItems
    };
    if (Array.isArray(state.customTopics)) state.customTopics.unshift(rematchTopic);
    state.activeTopicId = newId;
    initBracket(rematchTopic);
    save();
    return { ok: true, mode: mode || 'top8', topicId: newId, seedCount: nextItems.length };
  }

  function exportTournamentSaveJson() {
    const topic = getActiveTopic();
    const bracket = getActiveBracket();
    return JSON.stringify({
      schema: 'vibebracket.save.v1',
      version: '3.5.0',
      savedAt: new Date().toISOString(),
      topic: topic ? { id: topic.id, title: topic.title, items: topic.items } : null,
      bracket: bracket || null
    }, null, 2);
  }

  function importTournamentSaveJson(rawJson) {
    if (typeof rawJson !== 'string' || !rawJson.trim()) return { ok: false, error: 'Empty JSON' };
    let parsed;
    try { parsed = JSON.parse(rawJson); } catch (e) { return { ok: false, error: 'Invalid JSON' }; }
    if (!parsed || parsed.schema !== 'vibebracket.save.v1' || !parsed.topic || !Array.isArray(parsed.topic.items) || parsed.topic.items.length < 4) {
      return { ok: false, error: 'Invalid save schema' };
    }
    const clean = (s) => {
      const str = String(s || '');
      if (window.PackSanitizer && typeof window.PackSanitizer.cleanText === 'function') {
        return window.PackSanitizer.cleanText(str, 80).replace(/[<>]/g, '');
      }
      return str.replace(/[<>]/g, '').slice(0, 80);
    };
    const safeItems = parsed.topic.items.map((it, idx) => ({
      id: clean(it.id || ('seed_' + idx)),
      name: clean(it.name || ('Contender ' + (idx + 1))),
      seed: Number.isFinite(Number(it.seed)) ? Number(it.seed) : (idx + 1),
      wikiTitle: clean(it.wikiTitle || ''),
      imageUrl: (typeof it.imageUrl === 'string' && /^https?:\/\//i.test(it.imageUrl)) ? it.imageUrl : ''
    }));
    const newId = 'resumed_' + Date.now();
    const safeTopic = { id: newId, title: clean(parsed.topic.title || 'Resumed Bracket'), items: safeItems };
    if (Array.isArray(state.customTopics)) state.customTopics.unshift(safeTopic);
    state.activeTopicId = newId;
    initBracket(safeTopic);
    save();
    return { ok: true, topicId: newId, seedCount: safeItems.length, title: safeTopic.title };
  }


  function computeDramaScore(bracket) {
    const b = bracket || getActiveBracket();
    if (!b || !Array.isArray(b.history) || b.history.length === 0) return { score: 0, upsets: 0, label: '⚖️ Even Chalk' };
    let upsetWeight = 0;
    let upsets = 0;
    b.history.forEach(h => {
      const ls = Number(h && h.leftSeed) || 0;
      const rs = Number(h && h.rightSeed) || 0;
      const ws = Number(h && h.winnerSeed) || 0;
      if (ls && rs && ws && ws > Math.min(ls, rs)) {
        upsets++;
        upsetWeight += Math.abs(ls - rs);
      }
    });
    const score = Math.min(100, Math.round((upsets * 12) + (upsetWeight * 0.8)));
    const label = score >= 65 ? '🌪️ Pure Chaos' : (score >= 30 ? '🔥 Spicy Upset Run' : '👑 Chalk Pedigree');
    return { score, upsets, label };
  }

  function createBracketFromPasteList(rawText, title) {
    const lines = String(rawText || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (lines.length < 4) return { ok: false, error: 'Need at least 4 lines' };
    const clean = (s) => {
      const str = String(s || '');
      if (window.PackSanitizer && typeof window.PackSanitizer.cleanText === 'function') {
        return window.PackSanitizer.cleanText(str, 64).replace(/[<>]/g, '');
      }
      return str.replace(/[<>]/g, '').slice(0, 64);
    };
    const capped = lines.slice(0, 32);
    const items = capped.map((name, i) => ({
      id: 'paste_' + Date.now() + '_' + i,
      name: clean(name),
      seed: i + 1,
      wikiTitle: clean(name),
      imageUrl: ''
    }));
    const newId = 'paste_' + Date.now();
    const topic = { id: newId, title: clean(title || 'Custom 32-Line Bracket'), items };
    if (Array.isArray(state.customTopics)) state.customTopics.unshift(topic);
    state.activeTopicId = newId;
    initBracket(topic);
    save();
    return { ok: true, topicId: newId, count: items.length, title: topic.title };
  }

  function undoLastPick() {
    const b = getActiveBracket();
    if (!b || !Array.isArray(b.history) || b.history.length === 0) return { ok: false, reason: 'empty_history' };
    const last = b.history.pop();
    if (b.rounds && b.rounds[last.roundIdx] && b.rounds[last.roundIdx][last.matchIdx]) {
      b.rounds[last.roundIdx][last.matchIdx].winner = null;
    }
    b.currentRoundIdx = last.roundIdx;
    b.currentMatchIdx = last.matchIdx;
    b.champion = null;
    b.runnerUp = null;
    save();
    return { ok: true, remainingHistory: b.history.length, roundIdx: b.currentRoundIdx, matchIdx: b.currentMatchIdx };
  }


  function computeCrowdPickStats(leftItem, rightItem, bracket) {
    const lSeed = Number(leftItem && leftItem.seed) || 16;
    const rSeed = Number(rightItem && rightItem.seed) || 16;
    const diff = rSeed - lSeed;
    const leftPct = Math.max(12, Math.min(88, Math.round(50 + diff * 1.35)));
    const rightPct = 100 - leftPct;
    const b = bracket || getActiveBracket();
    const d = computeDramaScore(b);
    const contrarianBadge = d.score >= 55 ? '🦊 Contrarian Rebel' : (d.score >= 25 ? '⚡ Balanced Tactician' : '👑 Chalk Consensus');
    return { leftPct, rightPct, contrarianBadge, dramaScore: d.score };
  }

  function launchSurpriseArena() {
    const topics = getAllTopics();
    if (!Array.isArray(topics) || topics.length === 0) return { ok: false };
    const pick = topics[Math.floor(Math.random() * topics.length)];
    state.activeTopicId = pick.id;
    initBracket(pick);
    save();
    return { ok: true, topicId: pick.id, title: pick.title, seedCount: (pick.items || []).length };
  }


  function buildHeadToHeadChallengeUrl(bracket, topic) {
    const t = topic || getActiveTopic();
    const b = bracket || getActiveBracket();
    if (!t || !Array.isArray(t.items)) return '';
    const clean = (s) => (window.PackSanitizer && window.PackSanitizer.cleanText) ? window.PackSanitizer.cleanText(String(s || ''), 64).replace(/[<>]/g, '') : String(s || '').replace(/[<>]/g, '').slice(0, 64);
    const payload = {
      v: '3.8.0',
      title: clean(t.title || 'VibeBracket Challenge'),
      champ: clean((b && b.champion && b.champion.name) || t.items[0].name),
      items: t.items.slice(0, 32).map(it => ({ n: clean(it.name), s: Number(it.seed) || 1 }))
    };
    const b64 = (typeof btoa === 'function') ? btoa(unescape(encodeURIComponent(JSON.stringify(payload)))) : '';
    const base = (typeof window !== 'undefined' && window.location && window.location.href) ? window.location.href.split('#')[0] : 'https://ahneth.github.io/VibeBracket_Arena/';
    return b64 ? (base + '#challenge=' + b64) : '';
  }

  function evaluateHeadToHeadRivalry(challengePayload, friendBracket) {
    const cChamp = String((challengePayload && challengePayload.champ) || '');
    const fChamp = String((friendBracket && friendBracket.champion && friendBracket.champion.name) || '');
    const sameChamp = cChamp && fChamp && cChamp.toLowerCase() === fChamp.toLowerCase();
    const agreementPct = sameChamp ? 84 : 46;
    const rivalryLabel = sameChamp ? '🤝 Twin Tastes' : '⚔️ Bitter Rivals';
    return { agreementPct, rivalryLabel, sameChamp };
  }


  function remixSwapSeed(seedIdx, newName) {
    const topic = getActiveTopic();
    const b = getActiveBracket();
    if (!topic || !Array.isArray(topic.items)) return { ok: false };
    if (b && b.history && b.history.length > 0) return { ok: false, reason: 'match_started' };
    const idx = Math.max(0, Math.min(topic.items.length - 1, Number(seedIdx) || 0));
    const clean = (s) => (window.PackSanitizer && window.PackSanitizer.cleanText) ? window.PackSanitizer.cleanText(String(s || ''), 64).replace(/[<>]/g, '') : String(s || '').replace(/[<>]/g, '').slice(0, 64);
    const safeName = clean(newName);
    if (!safeName) return { ok: false, reason: 'empty_name' };
    topic.items[idx].name = safeName;
    topic.items[idx].wikiTitle = safeName;
    topic.items[idx].imageUrl = '';
    initBracket(topic);
    save();
    return { ok: true, index: idx, name: safeName, totalSeeds: topic.items.length };
  }

  function computeTournamentMvpStats(bracket) {
    const b = bracket || getActiveBracket();
    const champ = (b && b.champion && b.champion.name) || 'Pending';
    const hist = (b && Array.isArray(b.history)) ? b.history : [];
    let biggestDiff = 0;
    let closestMatch = 'Round 1 Opening Clash';
    hist.forEach(h => {
      const diff = Math.abs((Number(h.leftSeed) || 0) - (Number(h.rightSeed) || 0));
      if (diff >= biggestDiff) {
        biggestDiff = diff;
        closestMatch = (h.winnerName || 'Winner') + ' (Seed Diff ' + diff + ')';
      }
    });
    return { mvpName: champ, totalClashes: hist.length, closestMatch, biggestDiff };
  }

  function setBracketCoverMeta(emoji, accentHex) {
    const topic = getActiveTopic();
    if (!topic) return { ok: false };
    const safeEmoji = String(emoji || '🏆').slice(0, 4);
    const safeHex = /^#[0-9a-fA-F]{6}$/.test(String(accentHex || '')) ? String(accentHex) : '#38bdf8';
    topic.coverEmoji = safeEmoji;
    topic.coverAccent = safeHex;
    save();
    return { ok: true, coverEmoji: safeEmoji, coverAccent: safeHex };
  }


  function computeHallOfFameLeaderboard() {
    const cab = (typeof getTrophyCabinet === 'function') ? getTrophyCabinet() : [];
    const total = Array.isArray(cab) ? cab.length : 0;
    const map = {};
    (Array.isArray(cab) ? cab : []).forEach(entry => {
      const name = String((entry && (entry.championName || entry.name)) || '').trim();
      if (!name) return;
      if (!map[name]) map[name] = { name, wins: 0, maxDrama: 0, topics: [] };
      map[name].wins++;
      const d = Number(entry.dramaScore) || 0;
      if (d > map[name].maxDrama) map[name].maxDrama = d;
      if (entry.topicTitle && map[name].topics.length < 3) map[name].topics.push(String(entry.topicTitle));
    });
    const rows = Object.values(map)
      .map(r => ({
        name: r.name,
        wins: r.wins,
        winRatePct: total > 0 ? Math.round((r.wins / total) * 100) : 0,
        maxDrama: r.maxDrama,
        topics: r.topics
      }))
      .sort((a, b) => (b.wins - a.wins) || (b.maxDrama - a.maxDrama))
      .slice(0, 10);
    return { totalTournaments: total, leaders: rows };
  }


  function launchDailyFeaturedBracket(yyyymmdd) {
    const dayStr = String(yyyymmdd || new Date().toISOString().slice(0, 10).replace(/-/g, ''));
    const topics = getAllTopics();
    if (!Array.isArray(topics) || topics.length === 0) return { ok: false };
    let h = 2166136261;
    for (let i = 0; i < dayStr.length; i++) {
      h ^= dayStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % topics.length;
    const pick = topics[idx];
    state.activeTopicId = pick.id;
    initBracket(pick);
    let streak = 1;
    try {
      const prevDay = localStorage.getItem('vibebracket_daily_last');
      const prevStreak = Number(localStorage.getItem('vibebracket_daily_streak') || '0');
      streak = (prevDay === dayStr) ? Math.max(1, prevStreak) : (prevStreak + 1);
      localStorage.setItem('vibebracket_daily_last', dayStr);
      localStorage.setItem('vibebracket_daily_streak', String(streak));
    } catch (_) {}
    save();
    return { ok: true, day: dayStr, topicId: pick.id, title: pick.title, streak };
  }

  function filterTopicCatalog(query, category) {
    const q = String(query || '').trim().toLowerCase();
    const cat = String(category || 'all').trim().toLowerCase();
    const topics = getAllTopics();
    return (Array.isArray(topics) ? topics : []).filter(t => {
      const title = String(t && t.title || '').toLowerCase();
      const catTag = String(t && t.category || 'general').toLowerCase();
      const matchQ = !q || title.includes(q);
      const matchC = cat === 'all' || catTag.includes(cat) || title.includes(cat);
      return matchQ && matchC;
    }).map(t => ({ id: t.id, title: t.title, count: (t.items || []).length }));
  }

  function setChampionVictoryQuote(quote) {
    const clean = (window.PackSanitizer && window.PackSanitizer.cleanText)
      ? window.PackSanitizer.cleanText(String(quote || ''), 90).replace(/[<>]/g, '')
      : String(quote || '').replace(/[<>]/g, '').slice(0, 90);
    const b = getActiveBracket();
    if (b) b.customVictoryQuote = clean;
    save();
    return { ok: true, quote: clean };
  }


  function computeRivalryDiffMatrix(bracketA, bracketB) {
    const clean = (s) => (window.PackSanitizer && window.PackSanitizer.cleanText)
      ? window.PackSanitizer.cleanText(String(s || ''), 48).replace(/[<>]/g, '')
      : String(s || '').replace(/[<>]/g, '').slice(0, 48);
    const a = bracketA || getActiveBracket() || { rounds: [] };
    const b = bracketB || { rounds: a.rounds || [] };
    const labels = ['R32', 'R16', 'QF', 'SF', 'Final'];
    const rows = [];
    let totalMatches = 0;
    let agreed = 0;
    for (let r = 0; r < 5; r++) {
      const ma = (a.rounds && a.rounds[r]) || [];
      const mb = (b.rounds && b.rounds[r]) || [];
      const count = Math.max(ma.length, mb.length);
      let roundDiffs = 0;
      for (let m = 0; m < count; m++) {
        const wa = ma[m] && ma[m].winner ? clean(ma[m].winner.name) : '';
        const wb = mb[m] && mb[m].winner ? clean(mb[m].winner.name) : '';
        if (wa || wb) {
          totalMatches++;
          if (wa === wb) agreed++;
          else roundDiffs++;
        }
      }
      rows.push({ round: labels[r], matches: count, diffs: roundDiffs });
    }
    const agreementPct = totalMatches > 0 ? Math.round((agreed / totalMatches) * 100) : 100;
    return { agreementPct, totalMatches, agreed, diffs: totalMatches - agreed, rows };
  }


  function exportRosterCsv(topic) {
    const t = topic || getActiveTopic();
    if (!t || !Array.isArray(t.items)) return '';
    const esc = (v) => '"' + String(v || '').replace(/"/g, '""') + '"';
    const lines = ['seed,name,wikiTitle'];
    t.items.forEach((it, idx) => {
      lines.push([Number(it.seed) || (idx + 1), esc(it.name), esc(it.wikiTitle || it.name)].join(','));
    });
    return lines.join('\n');
  }

  function importRosterCsvOrJson(rawText, title) {
    const raw = String(rawText || '').trim();
    if (!raw) return { ok: false, error: 'Empty input' };
    const clean = (s) => (window.PackSanitizer && window.PackSanitizer.cleanText)
      ? window.PackSanitizer.cleanText(String(s || ''), 64).replace(/[<>]/g, '')
      : String(s || '').replace(/[<>]/g, '').slice(0, 64);
    let parsedItems = [];
    if (raw.startsWith('{') || raw.startsWith('[')) {
      let obj;
      try { obj = JSON.parse(raw); } catch (e) { return { ok: false, error: 'Invalid JSON' }; }
      const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.items) ? obj.items : []);
      parsedItems = arr.slice(0, 32).map((it, i) => ({
        id: 'imp_' + Date.now() + '_' + i,
        name: clean(typeof it === 'string' ? it : (it && it.name)),
        seed: Number(it && it.seed) || (i + 1),
        wikiTitle: clean((it && (it.wikiTitle || it.name)) || it),
        imageUrl: ''
      })).filter(x => x.name);
    } else {
      const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const start = (lines[0] && lines[0].toLowerCase().startsWith('seed,')) ? 1 : 0;
      parsedItems = lines.slice(start, start + 32).map((line, i) => {
        const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').trim());
        const name = clean(cols.length >= 2 ? cols[1] : cols[0]);
        const wikiTitle = clean(cols.length >= 3 ? cols[2] : name);
        return { id: 'csv_' + Date.now() + '_' + i, name, seed: Number(cols[0]) || (i + 1), wikiTitle, imageUrl: '' };
      }).filter(x => x.name);
    }
    if (parsedItems.length < 4) return { ok: false, error: 'Need at least 4 valid seeds' };
    const newId = 'roster_' + Date.now();
    const safeTopic = { id: newId, title: clean(title || 'Imported 32-Seed Roster'), items: parsedItems };
    if (Array.isArray(state.customTopics)) state.customTopics.unshift(safeTopic);
    state.activeTopicId = newId;
    initBracket(safeTopic);
    save();
    return { ok: true, topicId: newId, count: parsedItems.length, title: safeTopic.title };
  }

  function toggleBlindSeedMode(enabled) {
    state.blindSeedMode = (typeof enabled === 'boolean') ? enabled : !state.blindSeedMode;
    save();
    return { ok: true, blindSeedMode: !!state.blindSeedMode };
  }


  const SAVED_ROSTER_LIB_KEY = 'vibebracket_saved_rosters_v1';

  function _cleanSafeText(val, maxLen) {
    const raw = String(val || '');
    const stripped = (window.PackSanitizer && window.PackSanitizer.cleanText)
      ? window.PackSanitizer.cleanText(raw, maxLen || 64)
      : raw.slice(0, maxLen || 64);
    return stripped.replace(/[<>]/g, '').trim();
  }

  function toggleClutchTieBreaker(forceVal) {
    state.clutchTieBreaker = (typeof forceVal === 'boolean') ? forceVal : !state.clutchTieBreaker;
    if (!state.clutchFinals) state.clutchFinals = { p1Wins: 0, p2Wins: 0, round: 1, resolved: false, winnerSide: null };
    save();
    return { ok: true, clutchTieBreaker: !!state.clutchTieBreaker };
  }

  function recordClutchFinalsPick(side) {
    if (!state.clutchFinals) state.clutchFinals = { p1Wins: 0, p2Wins: 0, round: 1, resolved: false, winnerSide: null };
    if (side === 'p1') state.clutchFinals.p1Wins += 1;
    else if (side === 'p2') state.clutchFinals.p2Wins += 1;
    const target = state.clutchTieBreaker ? 2 : 1;
    if (state.clutchFinals.p1Wins >= target) {
      state.clutchFinals.resolved = true;
      state.clutchFinals.winnerSide = 'p1';
    } else if (state.clutchFinals.p2Wins >= target) {
      state.clutchFinals.resolved = true;
      state.clutchFinals.winnerSide = 'p2';
    } else {
      state.clutchFinals.round += 1;
    }
    save();
    return Object.assign({ ok: true, clutchBadge: !!state.clutchTieBreaker }, state.clutchFinals);
  }

  function listSavedRosters() {
    try {
      const raw = localStorage.getItem(SAVED_ROSTER_LIB_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, 10) : [];
    } catch (e) {
      return [];
    }
  }

  function _writeSavedRosters(arr) {
    try {
      localStorage.setItem(SAVED_ROSTER_LIB_KEY, JSON.stringify((arr || []).slice(0, 10)));
    } catch (e) {}
  }

  function saveCurrentRosterToLibrary(customTitle) {
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'Active roster needs at least 4 seeds' };
    const safeTitle = _cleanSafeText(customTitle || t.title || 'Custom 32-Seed Roster', 48) || 'Custom 32-Seed Roster';
    const lib = listSavedRosters();
    const entry = {
      id: 'lib_' + Date.now(),
      title: safeTitle,
      savedAt: new Date().toISOString().slice(0, 10),
      items: t.items.slice(0, 32).map((it, idx) => ({
        id: String(it.id || ('s_' + idx)),
        name: _cleanSafeText(it.name, 48),
        seed: Number(it.seed) || (idx + 1),
        wikiTitle: _cleanSafeText(it.wikiTitle || it.name, 64),
        imageUrl: ''
      })).filter(x => x.name)
    };
    const next = [entry].concat(lib.filter(r => r.id !== entry.id)).slice(0, 10);
    _writeSavedRosters(next);
    return { ok: true, id: entry.id, title: entry.title, count: next.length, seedCount: entry.items.length };
  }

  function renameSavedRoster(rosterId, newTitle) {
    const safeTitle = _cleanSafeText(newTitle, 48);
    if (!safeTitle) return { ok: false, error: 'Empty title' };
    const lib = listSavedRosters();
    let found = false;
    const next = lib.map(r => {
      if (r.id === rosterId) { found = true; return Object.assign({}, r, { title: safeTitle }); }
      return r;
    });
    if (!found) return { ok: false, error: 'Roster not found' };
    _writeSavedRosters(next);
    return { ok: true, id: rosterId, title: safeTitle };
  }

  function launchSavedRoster(rosterId) {
    const lib = listSavedRosters();
    const entry = lib.find(r => r.id === rosterId);
    if (!entry) return { ok: false, error: 'Roster not found' };
    const safeTopic = { id: entry.id, title: _cleanSafeText(entry.title, 48), items: entry.items || [] };
    if (Array.isArray(state.customTopics)) {
      state.customTopics = [safeTopic].concat(state.customTopics.filter(x => x.id !== safeTopic.id));
    }
    state.activeTopicId = safeTopic.id;
    initBracket(safeTopic);
    save();
    return { ok: true, topicId: safeTopic.id, title: safeTopic.title, count: safeTopic.items.length };
  }

  function deleteSavedRoster(rosterId) {
    const next = listSavedRosters().filter(r => r.id !== rosterId);
    _writeSavedRosters(next);
    return { ok: true, count: next.length };
  }

  function buildBracketSummaryText() {
    const t = getActiveTopic();
    const b = getActiveBracket();
    const title = _cleanSafeText((t && t.title) || 'VibeBracket Arena', 48);
    const champ = (b && b.champion && b.champion.name) ? _cleanSafeText(b.champion.name, 48) : 'TBD (In Progress)';
    const clutchTag = state.clutchTieBreaker ? '⚡ Clutch Tie-Breaker (Bo3 Finals)' : '🏆 Standard Finals';
    const topItems = (t && Array.isArray(t.items)) ? t.items.slice(0, 4).map((x, i) => `${i + 1}. ${_cleanSafeText(x.name, 36)}`) : [];
    return [
      `🏆 VibeBracket Arena — ${title}`,
      `👑 Champion: ${champ}`,
      `🎯 Mode: ${clutchTag}`,
      topItems.length ? `🔥 Featured Contenders:
${topItems.join(String.fromCharCode(10))}` : '',
      `#VibeBracketArena`
    ].filter(Boolean).join(String.fromCharCode(10));
  }


  function toggleSeedingOrder(forceMode) {
    const next = (forceMode === '1v32' || forceMode === 'shuffle')
      ? forceMode
      : (state.seedingOrder === 'shuffle' ? '1v32' : 'shuffle');
    state.seedingOrder = next;
    save();
    return { ok: true, seedingOrder: state.seedingOrder };
  }

  function instantRematch(mode) {
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'Active roster unavailable' };
    const useMode = (mode === '1v32' || mode === 'shuffle') ? mode : (state.seedingOrder || '1v32');
    const itemsCopy = t.items.slice(0, 32).map(it => Object.assign({}, it));
    if (useMode === 'shuffle') {
      for (let i = itemsCopy.length - 1; i > 0; i--) {
        let r = 0;
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
          const buf = new Uint32Array(1);
          crypto.getRandomValues(buf);
          r = buf[0] / 4294967296;
        } else {
          r = Math.random();
        }
        const j = Math.floor(r * (i + 1));
        const tmp = itemsCopy[i];
        itemsCopy[i] = itemsCopy[j];
        itemsCopy[j] = tmp;
      }
    } else {
      itemsCopy.sort((a, b) => (Number(a.seed) || 999) - (Number(b.seed) || 999));
    }
    const rematchTopic = Object.assign({}, t, { items: itemsCopy });
    initBracket(rematchTopic);
    save();
    return { ok: true, mode: useMode, count: itemsCopy.length, title: _cleanSafeText(t.title, 48) };
  }

  function computeTournamentStatsDashboard() {
    const b = getActiveBracket();
    const rounds = (b && Array.isArray(b.rounds)) ? b.rounds : [];
    let totalMatches = 0;
    let upsets = 0;
    let seedDiffSum = 0;
    let fastestRound = 'R32';
    const roundLabels = ['R32', 'R16', 'QF', 'SF', 'Finals'];
    rounds.forEach((rnd, rIdx) => {
      const matches = Array.isArray(rnd) ? rnd : (rnd && Array.isArray(rnd.matches) ? rnd.matches : []);
      matches.forEach((m) => {
        if (m && m.winner && m.p1 && m.p2) {
          totalMatches += 1;
          const s1 = Number(m.p1.seed) || 1;
          const s2 = Number(m.p2.seed) || 1;
          const wSeed = Number(m.winner.seed) || 1;
          const favSeed = Math.min(s1, s2);
          seedDiffSum += Math.abs(s1 - s2);
          if (wSeed > favSeed) upsets += 1;
          fastestRound = roundLabels[rIdx] || fastestRound;
        }
      });
    });
    const upsetRatePct = totalMatches > 0 ? Math.round((upsets / totalMatches) * 100) : 0;
    const avgSeedDiff = totalMatches > 0 ? Number((seedDiffSum / totalMatches).toFixed(1)) : 0;
    const championName = (b && b.champion && b.champion.name) ? _cleanSafeText(b.champion.name, 48) : 'TBD';
    return { ok: true, totalMatches, upsets, upsetRatePct, avgSeedDiff, fastestRound, championName };
  }

  function quickEditSeedName(seedNum, newName) {
    const cleanName = _cleanSafeText(newName, 48);
    if (!cleanName) return { ok: false, error: 'Empty seed name' };
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items)) return { ok: false, error: 'No active topic' };
    const idx = Number(seedNum) - 1;
    if (idx < 0 || idx >= t.items.length) return { ok: false, error: 'Seed out of range' };
    t.items[idx].name = cleanName;
    if (!t.items[idx].wikiTitle) t.items[idx].wikiTitle = cleanName;
    save();
    return { ok: true, seed: idx + 1, name: cleanName };
  }


  const ALLOWED_EMOTES = ['🔥', '💀', '👑', '⚡'];

  function recordMatchReaction(matchId, emote) {
    const safeEmote = ALLOWED_EMOTES.includes(emote) ? emote : '🔥';
    const safeId = _cleanSafeText(matchId || 'active_match', 48) || 'active_match';
    if (!state.matchReactions || typeof state.matchReactions !== 'object') state.matchReactions = {};
    if (!state.matchReactions[safeId]) state.matchReactions[safeId] = { '🔥': 0, '💀': 0, '👑': 0, '⚡': 0 };
    state.matchReactions[safeId][safeEmote] = (state.matchReactions[safeId][safeEmote] || 0) + 1;
    save();
    return { ok: true, matchId: safeId, emote: safeEmote, counts: Object.assign({}, state.matchReactions[safeId]) };
  }

  function getReactionHeatSummary() {
    const map = state.matchReactions || {};
    const totals = { '🔥': 0, '💀': 0, '👑': 0, '⚡': 0 };
    let totalCount = 0;
    Object.keys(map).forEach((k) => {
      const row = map[k] || {};
      ALLOWED_EMOTES.forEach((em) => {
        const c = Number(row[em]) || 0;
        totals[em] += c;
        totalCount += c;
      });
    });
    let topEmote = '🔥';
    let topVal = -1;
    ALLOWED_EMOTES.forEach((em) => {
      if (totals[em] > topVal) { topVal = totals[em]; topEmote = em; }
    });
    return { ok: true, totalCount, topEmote, totals };
  }

  function filterTrophyCabinet(query) {
    const q = _cleanSafeText(query || '', 48).toLowerCase();
    const cab = Array.isArray(state.trophyCabinet) ? state.trophyCabinet : [];
    const matched = !q ? cab.slice() : cab.filter((entry) => {
      const champ = String((entry && entry.championName) || '').toLowerCase();
      const topic = String((entry && entry.topicTitle) || '').toLowerCase();
      return champ.includes(q) || topic.includes(q);
    });
    return { ok: true, query: q, total: cab.length, matchedCount: matched.length, items: matched };
  }

  function resetPicksKeepRoster() {
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'Active roster unavailable' };
    const canonicalItems = t.items.slice(0, 32).map(it => Object.assign({}, it));
    canonicalItems.sort((a, b) => (Number(a.seed) || 999) - (Number(b.seed) || 999));
    const resetTopic = Object.assign({}, t, { items: canonicalItems });
    state.seedingOrder = '1v32';
    initBracket(resetTopic);
    save();
    return { ok: true, seedingOrder: '1v32', count: canonicalItems.length, title: _cleanSafeText(t.title, 48) };
  }


  function lockOraclePrediction(seedOrName) {
    const t = getActiveTopic();
    const raw = _cleanSafeText(seedOrName, 48);
    if (!raw) return { ok: false, error: 'Empty prediction' };
    let picked = null;
    if (t && Array.isArray(t.items)) {
      const asNum = Number(raw);
      if (!Number.isNaN(asNum) && asNum >= 1 && asNum <= t.items.length) {
        picked = t.items[asNum - 1];
      } else {
        picked = t.items.find(it => String(it.name || '').toLowerCase() === raw.toLowerCase());
      }
    }
    const name = picked ? _cleanSafeText(picked.name, 48) : raw;
    const seed = picked ? (Number(picked.seed) || 1) : 1;
    state.oraclePrediction = { name, seed, lockedAt: new Date().toISOString().slice(0, 16) };
    save();
    return { ok: true, name, seed };
  }

  function evaluateOracleOutcome() {
    const pred = state.oraclePrediction;
    if (!pred || !pred.name) return { ok: true, hasPrediction: false, isOracle: false, badgeText: 'No Lock' };
    const b = getActiveBracket();
    const champ = (b && b.champion && b.champion.name) ? _cleanSafeText(b.champion.name, 48) : '';
    if (!champ) return { ok: true, hasPrediction: true, isOracle: false, badgeText: `🔮 Locked: ${pred.name}` };
    const matched = champ.toLowerCase() === String(pred.name).toLowerCase();
    return {
      ok: true,
      hasPrediction: true,
      isOracle: matched,
      championName: champ,
      badgeText: matched ? `🔮 Oracle (${champ})` : `🎭 Plot Twist (Picked ${pred.name})`
    };
  }

  function setMascotCoHost(mascotId) {
    const valid = ['pip', 'mochi', 'kitsune', 'atlas'];
    const id = valid.includes(String(mascotId || '').toLowerCase()) ? String(mascotId).toLowerCase() : 'pip';
    state.mascotCoHost = id;
    save();
    return { ok: true, mascotCoHost: id };
  }

  function getRoundMilestoneBanner(roundIndex) {
    const idx = Number(roundIndex) || 0;
    if (idx === 2) return { ok: true, roundLabel: 'QF', mascotId: state.mascotCoHost || 'pip', message: '⚡ Quarterfinals! 8 contenders remaining!' };
    if (idx === 3) return { ok: true, roundLabel: 'SF', mascotId: state.mascotCoHost || 'kitsune', message: '🔥 Semifinals! Final 4 showdown!' };
    if (idx >= 4) return { ok: true, roundLabel: 'Finals', mascotId: state.mascotCoHost || 'atlas', message: '👑 Championship Finals! Crown your Champion!' };
    return { ok: true, roundLabel: idx === 1 ? 'R16' : 'R32', mascotId: state.mascotCoHost || 'pip', message: 'Bracket in progress!' };
  }


  function toggleBracketSizeMode(forceMode) {
    const next = (forceMode === 'quick8' || forceMode === 'classic32')
      ? forceMode
      : (state.bracketSizeMode === 'quick8' ? 'classic32' : 'quick8');
    state.bracketSizeMode = next;
    const t = getActiveTopic();
    if (t && Array.isArray(t.items) && t.items.length >= 8) {
      const sliceCount = next === 'quick8' ? 8 : 32;
      const itemsCopy = t.items.slice(0, sliceCount).map(it => Object.assign({}, it));
      itemsCopy.sort((a, b) => (Number(a.seed) || 999) - (Number(b.seed) || 999));
      initBracket(Object.assign({}, t, { items: itemsCopy }));
      save();
      return { ok: true, bracketSizeMode: next, count: itemsCopy.length };
    }
    save();
    return { ok: true, bracketSizeMode: next, count: 0 };
  }


  function getVibeOfTheDayCard() {
    const topics = getAllTopics();
    const list = (Array.isArray(topics) && topics.length) ? topics : [];
    const dateKey = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const dayNum = Number(dateKey) || 20261129;
    const picked = list.length ? list[dayNum % list.length] : null;
    if (!picked) return { ok: false, error: 'No topics available' };
    return {
      ok: true,
      dateKey,
      topicId: picked.id,
      title: _cleanSafeText(picked.title, 48),
      seedCount: Math.min(8, (picked.items || []).length || 8)
    };
  }

  function launchVibeOfTheDay() {
    const card = getVibeOfTheDayCard();
    if (!card.ok) return card;
    const topics = getAllTopics();
    const t = topics.find(x => x.id === card.topicId);
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'Topic unavailable' };
    state.activeTopicId = t.id;
    state.bracketSizeMode = 'quick8';
    const items8 = t.items.slice(0, 8).map(it => Object.assign({}, it));
    items8.sort((a, b) => (Number(a.seed) || 999) - (Number(b.seed) || 999));
    initBracket(Object.assign({}, t, { items: items8 }));
    save();
    return { ok: true, topicId: t.id, title: card.title, count: items8.length };
  }


  const PAST_CHAMPS_KEY = 'vibebracket_past_champions_v1';

  function getPastChampions() {
    try {
      const raw = localStorage.getItem(PAST_CHAMPS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, 5) : [];
    } catch (e) {
      return [];
    }
  }

  function recordPastChampion(champName, mascotId) {
    const cleanName = _cleanSafeText(champName, 24);
    if (!cleanName) return { ok: false, error: 'Empty champion name' };
    const validMascots = ['pip', 'mochi', 'kitsune', 'atlas'];
    const mId = validMascots.includes(String(mascotId || '').toLowerCase()) ? String(mascotId).toLowerCase() : 'atlas';
    const shortTitle = cleanName.split(/\s+/).slice(0, 2).join(' ');
    const cur = getPastChampions().filter(x => x && x.name !== cleanName);
    const next = [{ name: cleanName, shortTitle, mascotId: mId }].concat(cur).slice(0, 5);
    try { localStorage.setItem(PAST_CHAMPS_KEY, JSON.stringify(next)); } catch (e) {}
    return { ok: true, count: next.length, items: next };
  }

  function incrementBracketStreak() {
    state.mascotStreakCount = (Number(state.mascotStreakCount) || 0) + 1;
    save();
    return { ok: true, streak: state.mascotStreakCount, label: `🔥 ${state.mascotStreakCount}x Streak` };
  }


  function buildCustomDuelShareUrl() {
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'No active topic' };
    const payload = {
      t: _cleanSafeText(t.title, 48),
      m: state.bracketSizeMode === 'quick8' ? 'quick8' : 'classic32',
      s: t.items.slice(0, 32).map(it => _cleanSafeText(it && it.name, 32)).filter(Boolean)
    };
    const jsonStr = JSON.stringify(payload);
    let encoded = '';
    try {
      encoded = (typeof btoa === 'function')
        ? btoa(unescape(encodeURIComponent(jsonStr)))
        : Buffer.from(jsonStr, 'utf8').toString('base64');
    } catch (e) {
      return { ok: false, error: 'Encoding failed' };
    }
    const base = (typeof location !== 'undefined' && location.href) ? String(location.href).split('#')[0] : 'index.html';
    const url = `${base}#challenge=${encoded}`;
    return { ok: true, url, hash: `#challenge=${encoded}`, count: payload.s.length };
  }

  function parseCustomDuelShareHash(hashStr) {
    const raw = String(hashStr || '').trim();
    if (!raw.startsWith('#challenge=')) return { ok: false, error: 'No challenge hash' };
    const b64 = raw.slice('#challenge='.length);
    try {
      const jsonStr = (typeof atob === 'function')
        ? decodeURIComponent(escape(atob(b64)))
        : Buffer.from(b64, 'base64').toString('utf8');
      const obj = JSON.parse(jsonStr);
      if (!obj || !Array.isArray(obj.s) || obj.s.length < 4) return { ok: false, error: 'Invalid seed list' };
      const title = _cleanSafeText(obj.t || 'Friend Challenge', 48) || 'Friend Challenge';
      const mode = obj.m === 'quick8' ? 'quick8' : 'classic32';
      const items = obj.s.slice(0, 32).map((name, idx) => {
        const clean = _cleanSafeText(name, 32);
        return clean ? { id: `ch_${idx}`, name: clean, seed: idx + 1, wikiTitle: clean, imageUrl: '' } : null;
      }).filter(Boolean);
      if (items.length < 4) return { ok: false, error: 'Insufficient valid seeds' };
      return { ok: true, title, mode, items };
    } catch (e) {
      return { ok: false, error: 'Malformed challenge hash' };
    }
  }

  function quickSwapShuffleSeeds() {
    const t = getActiveTopic();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) return { ok: false, error: 'Active roster unavailable' };
    const limit = state.bracketSizeMode === 'quick8' ? 8 : 32;
    const arr = t.items.slice(0, limit).map(it => Object.assign({}, it));
    for (let i = arr.length - 1; i > 0; i--) {
      let r = 0;
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        r = buf[0] / 4294967296;
      } else {
        r = Math.random();
      }
      const j = Math.floor(r * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    initBracket(Object.assign({}, t, { items: arr }));
    save();
    return { ok: true, count: arr.length, firstSeedName: _cleanSafeText(arr[0] && arr[0].name, 32) };
  }

  function buildVerdictMascotCardSummary() {
    const b = getActiveBracket();
    const t = getActiveTopic();
    const hostId = state.mascotCoHost || 'atlas';
    const hostNames = { pip: 'Pip-Bolt', mochi: 'Snap-Mochi', kitsune: 'Neon-Kitsune', atlas: 'Captain Atlas' };
    const champ = (b && b.champion && b.champion.name) ? _cleanSafeText(b.champion.name, 36) : 'TBD';
    const title = _cleanSafeText((t && t.title) || 'VibeBracket Arena', 40);
    return `${hostNames[hostId] || 'Captain Atlas'} crowns ${champ} in ${title}! #VibeBracketArena`;
  }


  function getRoundProgressMetric() {
    const b = getActiveBracket();
    const totalMatches = state.bracketSizeMode === 'quick8' ? 7 : 31;
    let completedMatches = 0;
    const rounds = (b && Array.isArray(b.rounds)) ? b.rounds : [];
    rounds.forEach((rnd) => {
      const matches = Array.isArray(rnd) ? rnd : (rnd && Array.isArray(rnd.matches) ? rnd.matches : []);
      matches.forEach((m) => { if (m && m.winner) completedMatches += 1; });
    });
    const pct = Math.min(100, Math.round((completedMatches / totalMatches) * 100));
    return { ok: true, completedMatches, totalMatches, pct, label: `${completedMatches}/${totalMatches}` };
  }


  function launchThemedPack(category) {
    const cat = String(category || 'food').toLowerCase();
    const keywords = {
      food: ['food', 'comfort', 'eats', 'snack', 'ramen', 'dim sum'],
      movies: ['movie', 'film', 'cinema', 'anime', 'studio'],
      games: ['game', 'gaming', 'console', 'rpg', 'video'],
      music: ['music', 'song', 'album', 'k-pop', 'rock', 'pop']
    };
    const topics = getAllTopics();
    const kws = keywords[cat] || keywords.food;
    let picked = topics.find(t => {
      const hay = `${t.id || ''} ${t.title || ''}`.toLowerCase();
      return kws.some(k => hay.includes(k));
    });
    if (!picked && topics.length) {
      const idxMap = { food: 0, movies: 1, games: 2, music: 3 };
      picked = topics[(idxMap[cat] || 0) % topics.length];
    }
    if (!picked || !Array.isArray(picked.items) || picked.items.length < 4) {
      return { ok: false, error: 'No matching pack' };
    }
    state.activeTopicId = picked.id;
    const limit = state.bracketSizeMode === 'quick8' ? 8 : 32;
    const itemsCopy = picked.items.slice(0, limit).map(it => Object.assign({}, it));
    itemsCopy.sort((a, b) => (Number(a.seed) || 999) - (Number(b.seed) || 999));
    initBracket(Object.assign({}, picked, { items: itemsCopy }));
    save();
    return { ok: true, category: cat, topicId: picked.id, title: _cleanSafeText(picked.title, 48), count: itemsCopy.length };
  }

  function getCompletedWinsCount() {
    const past = getPastChampions();
    const cab = Array.isArray(state.trophyCabinet) ? state.trophyCabinet.length : 0;
    const streak = Number(state.mascotStreakCount) || 0;
    const wins = Math.max(past.length, cab, streak);
    return { ok: true, wins, label: `🏆 ${wins} Wins` };
  }

  function flipMascotTiebreakerCoin() {
    let bit = 0;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      bit = buf[0] & 1;
    } else {
      bit = Math.random() < 0.5 ? 0 : 1;
    }
    const side = bit === 0 ? 'p1' : 'p2';
    const label = bit === 0 ? '🪙 Left Wins!' : '🪙 Right Wins!';
    return { ok: true, side, label };
  }


  function toggleBlitzTimer(forceVal) {
    state.blitzTimerEnabled = (typeof forceVal === 'boolean') ? forceVal : !state.blitzTimerEnabled;
    state.blitzSecondsLeft = 10;
    save();
    return { ok: true, enabled: !!state.blitzTimerEnabled, seconds: 10, label: state.blitzTimerEnabled ? '⏱️ 10s Blitz: ON' : '⏱️ 10s Blitz' };
  }

  function getBlitzTimerState() {
    return { ok: true, enabled: !!state.blitzTimerEnabled, seconds: Number(state.blitzSecondsLeft) || 10 };
  }

  function bumpCrowdHype(isUpset) {
    const delta = isUpset ? 35 : 20;
    state.crowdHypePct = Math.min(100, (Number(state.crowdHypePct) || 0) + delta);
    save();
    return {
      ok: true,
      hypePct: state.crowdHypePct,
      label: `📣 Hype: ${state.crowdHypePct}%`,
      cheerQuip: state.crowdHypePct >= 80 ? 'So hype!' : 'Nice pace!'
    };
  }

  function undoLastDuelSafely() {
    const b = getActiveBracket();
    if (b && b.champion && b.champion.name) {
      return { ok: false, reason: 'Verdict locked' };
    }
    if (typeof undoLastPick === 'function') {
      const res = undoLastPick();
      return Object.assign({ ok: true }, res || {});
    }
    return { ok: false, reason: 'Undo unavailable' };
  }


  function getNextDuelPreview() {
    const t = getActiveTopic();
    const b = getActiveBracket();
    if (!t || !Array.isArray(t.items) || t.items.length < 4) {
      return { ok: false, label: '👀 Next: Ready' };
    }
    const rounds = (b && Array.isArray(b.rounds)) ? b.rounds : [];
    for (let r = 0; r < rounds.length; r++) {
      const matches = Array.isArray(rounds[r]) ? rounds[r] : (rounds[r] && Array.isArray(rounds[r].matches) ? rounds[r].matches : []);
      let skippedCurrent = false;
      for (let i = 0; i < matches.length; i++) {
        const m = matches[i];
        if (m && !m.winner && m.p1 && m.p2) {
          if (!skippedCurrent) { skippedCurrent = true; continue; }
          const n1 = _cleanSafeText(m.p1.name, 16);
          const n2 = _cleanSafeText(m.p2.name, 16);
          return { ok: true, a: n1, b: n2, label: `👀 Next: ${n1} vs ${n2}` };
        }
      }
    }
    const a = _cleanSafeText(t.items[2] && t.items[2].name, 16) || 'Seed 3';
    const bName = _cleanSafeText(t.items[3] && t.items[3].name, 16) || 'Seed 4';
    return { ok: true, a, b: bName, label: `👀 Next: ${a} vs ${bName}` };
  }

  function autoPickCurrentDuel() {
    let bit = 0;
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      bit = buf[0] & 1;
    } else {
      bit = Math.random() < 0.5 ? 0 : 1;
    }
    const side = bit === 0 ? 'p1' : 'p2';
    return { ok: true, side, label: side === 'p1' ? '🎲 Auto-Pick: Left!' : '🎲 Auto-Pick: Right!' };
  }

  return {
    lockOraclePrediction,
    evaluateOracleOutcome,
    setMascotCoHost,
    getRoundMilestoneBanner,
    recordMatchReaction,
    getReactionHeatSummary,
    filterTrophyCabinet,
    resetPicksKeepRoster,
    getNextDuelPreview,
    autoPickCurrentDuel,
    toggleBlitzTimer,
    getBlitzTimerState,
    bumpCrowdHype,
    undoLastDuelSafely,
    launchThemedPack,
    getCompletedWinsCount,
    flipMascotTiebreakerCoin,
    getRoundProgressMetric,
    buildCustomDuelShareUrl,
    parseCustomDuelShareHash,
    quickSwapShuffleSeeds,
    buildVerdictMascotCardSummary,
    getPastChampions,
    recordPastChampion,
    incrementBracketStreak,
    getVibeOfTheDayCard,
    launchVibeOfTheDay,
    toggleBracketSizeMode,
    toggleSeedingOrder,
    instantRematch,
    computeTournamentStatsDashboard,
    quickEditSeedName,
    toggleClutchTieBreaker,
    recordClutchFinalsPick,
    listSavedRosters,
    saveCurrentRosterToLibrary,
    renameSavedRoster,
    launchSavedRoster,
    deleteSavedRoster,
    buildBracketSummaryText,
    exportRosterCsv,
    importRosterCsvOrJson,
    toggleBlindSeedMode,
    computeRivalryDiffMatrix,
    launchDailyFeaturedBracket,
    filterTopicCatalog,
    setChampionVictoryQuote,
    computeHallOfFameLeaderboard,
    remixSwapSeed,
    computeTournamentMvpStats,
    setBracketCoverMeta,
    buildHeadToHeadChallengeUrl,
    evaluateHeadToHeadRivalry,
    computeCrowdPickStats,
    launchSurpriseArena,
    computeDramaScore,
    createBracketFromPasteList,
    undoLastPick,
    runItBackRematch,
    exportTournamentSaveJson,
    importTournamentSaveJson,
    setBracketSeedMode,
    encodeLineupHash,
    getTrophyCabinet,
    recordChampionToCabinet,
    rerollDraftSeed,
    getActiveTiers,
    encodeChallengeLink,
    parseChallengeLink,
    computeFriendDuelComparison,

    data: state,
    updateSeedItemName,
    computePlayerTasteArchetype,
    getSeedTournamentProvenance,
    flipDecisivePlacementOutcome,
    STARTER_TOPICS,
    load,
    hydratePhotosFromVault,
    save,
    getAllTopics,
    getActiveTopic,
    initBracket,
    getActiveBracket,
    initLoserPlacementRound,
    autoPopulateTiers26888,
    autoPopulateTiersFromBracket,
    resolvePlacementMatch,
    autoResolveAllPlacementMatches,
    getTierPromotionDelta,
    setItemTier,
    addTopic,
    setContenderPhoto,
    getContenderPhoto,
    getMatchHotTakeData,
    recordMatchVote,
    setMatchSpice,
    addMatchHotTake,
    getTopicTopHotTake
  };
})();

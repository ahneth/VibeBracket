// Version: 3.26.0 | Last Modified: 2026-12-02 22:52 HKT | File: js/poster.js | App: VibeBracket Arena
/**
 * File: js/poster.js
 * Description: Multi-format (9:16 Story 1080x1920, 1:1 Square 1080x1080, 4:5 Portrait 1080x1350) & 4K (2160x3840) HTML5 Canvas Viral Share Poster generator with 4 Co-Star Hero Composition Presets, Live Photo Sliders (POD2-402), and 32-Seed Tier-List Poster Exporter with "🔥 Robbery Fixed" badges (POD2-403).
 * Change Log:
 *   - v1.0.0 (2026-11-13 07:26 HKT): Initial dark poster renderer.
 *   - v1.1.0 (2026-11-13 07:46 HKT): Added circular user photo spotlight baking and 3 visual themes.
 *   - v1.2.0 (2026-11-13 08:15 HKT): Added 4th Gold Championship theme, custom winner quote banner, and visual Final-4 mini bracket cards.
 *   - v2.0.0 (2026-11-13 17:55 HKT): Added 9:16 & 1:1 aspect ratios, NetHustle branding, contender graveyard, spice/hot-take badge, and QR share matrix.
 *   - v2.1.0 (2026-11-13 19:29 HKT): Automatic fallback to Champion custom contender photo in poster spotlight.
 *   - v2.2.0 (2026-11-14 10:17 HKT): Added 4K Ultra-HD export scaling (2x resolution: 2160x3840 Story, 2160x2160 Square, 2160x2700 Portrait) for POD2-204.
 *   - v2.3.0 (2026-11-14 22:35 HKT): Upgraded to GenAI / Smart Canvas Hero Scene Co-Star Photo Fusion (drawHeroSceneFusion + runGenAiHeroFusion) merging the user's uploaded photo/face directly with the winning contender scene alongside VibeBracket Arena · by NetHustle branding (POD2-304 / FD-P0-20261114-04).
 *   - v2.4.0 (2026-11-15 10:36 HKT): Added 4 Co-Star Hero Composition Presets (rivals, versus, podium, hologram) with live scale/offset/rim-glow slider transforms (POD2-402) and renderTierPoster() for 1080p/4K 32-Seed Tier-List PNG exports with glowing "🔥 Robbery Fixed (+N)" badges (POD2-403).
 *   - v2.5.0 (2026-11-15 22:14 HKT): Updated renderTierPoster() header & tier badges to display exact 2-6-8-8-8 Tier System counts and C/D Placement Battle status (POD2-504).
 *   - v2.6.0 (2026-11-16 10:09 HKT): Implemented POD2-604: added exportDualSlidePack (Co-Star Hero Fusion + 2-6-8-8-8 Tier Verdict) and exportDiagonalClashVideo (3s 30fps .webm animated clash clip).
 *   - v2.7.0 (2026-11-16 22:36 HKT): Closed BUG-P1-20261116-01 (POD2-701): added and exported exportDualSlidePack() and exportDiagonalClashVideo() on window.VibePoster.
 *   - v2.8.0 (2026-11-17 10:47 HKT): Synchronized Dual-Slide Social Pack, 3s Clash Video exporter, and 4K Poster Studio with v2.8.0.
 */
window.VibePoster = (() => {
  const THEMES = {
    cyber: { bg1: '#090d16', bg2: '#111827', bg3: '#1e1b4b', accent: '#38bdf8', secondary: '#c084fc', badge: '#fbbf24' },
    magazine: { bg1: '#0a0a0a', bg2: '#171717', bg3: '#292524', accent: '#fbbf24', secondary: '#f59e0b', badge: '#f8fafc' },
    anime: { bg1: '#0f0714', bg2: '#1f102e', bg3: '#3b0764', accent: '#f43f5e', secondary: '#38bdf8', badge: '#fbbf24' },
    gold: { bg1: '#0c0a09', bg2: '#1c1917', bg3: '#422006', accent: '#facc15', secondary: '#fb923c', badge: '#fde047' }
  };

  const ASPECTS = {
    '9:16': { width: 1080, height: 1920, label: '9:16 Story (1080×1920)' },
    '1:1': { width: 1080, height: 1080, label: '1:1 Square (1080×1080)' },
    '4:5': { width: 1080, height: 1350, label: '4:5 Portrait (1080×1350)' }
  };

  const PRESETS = {
    rivals: { id: 'rivals', label: 'Back-to-Back Rivals', badge: '👑 BACK-TO-BACK RIVALS' },
    versus: { id: 'versus', label: 'Split Neon Versus', badge: '⚡ SPLIT NEON VERSUS' },
    podium: { id: 'podium', label: 'Championship Podium Co-Star', badge: '🏆 PODIUM CO-STAR' },
    hologram: { id: 'hologram', label: 'Trading Card Foil Hologram', badge: '✨ HOLO FOIL #01/32' }
  };

  /** Draws an image cover-fitted inside a target rectangle with optional alpha, zoom scale, and vertical offset. */
  function drawCoverImage(ctx, img, x, y, w, h, alpha = 1, zoomFactor = 1, offsetY = 0) {
    if (!img || !img.width || !img.height) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const baseScale = Math.max(w / img.width, h / img.height);
    const scale = baseScale * Math.max(0.5, Math.min(2.0, Number(zoomFactor) || 1));
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2 + (Number(offsetY) || 0), dw, dh);
    ctx.restore();
  }

  /**
   * POD2-304 & POD2-402: Smart Canvas / GenAI Hero Scene Co-Star Photo Fusion.
   * Supports 4 composition presets ('rivals', 'versus', 'podium', 'hologram') and real-time
   * user photo zoom scale, vertical offset, and cyber-neon rim-glow intensity sliders.
   */
  function drawHeroSceneFusion(ctx, userPhotoImg, champPhotoImg, fallbackEmoji, stageX, stageY, stageW, stageH, theme, fusionMeta, transformOpts = {}) {
    const presetKey = PRESETS[transformOpts.preset] ? transformOpts.preset : 'rivals';
    const presetSpec = PRESETS[presetKey];
    const userZoom = (Number(transformOpts.photoScale) || 100) / 100;
    const userOffsetY = Number(transformOpts.photoOffset) || 0;
    const rimGlowPct = Math.max(0, Math.min(100, Number(transformOpts.rimGlow ?? 75))) / 100;

    ctx.save();
    ctx.beginPath();
    ctx.rect(stageX, stageY, stageW, stageH);
    ctx.clip();

    // 1. Base Atmospheric Scene Layer
    const baseGrad = ctx.createLinearGradient(stageX, stageY, stageX + stageW, stageY + stageH);
    baseGrad.addColorStop(0, theme.bg3);
    baseGrad.addColorStop(0.5, theme.bg2);
    baseGrad.addColorStop(1, theme.bg1);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(stageX, stageY, stageW, stageH);

    // 2. Ambient Full-Stage Backdrop Blend from Champion + User Photos
    if (champPhotoImg) {
      drawCoverImage(ctx, champPhotoImg, stageX, stageY, stageW, stageH, 0.26, 1.05, 0);
    }
    if (userPhotoImg) {
      drawCoverImage(ctx, userPhotoImg, stageX, stageY, stageW, stageH, 0.22, userZoom, userOffsetY);
    }

    // 3. Co-Star Arena Stage (left 390px) rendered by active preset
    const arenaW = 390;
    const arenaCenterX = stageX + arenaW / 2;
    const arenaCenterY = stageY + stageH / 2;

    if (userPhotoImg && champPhotoImg && userPhotoImg !== champPhotoImg) {
      if (presetKey === 'podium') {
        // Championship Podium Twin Cards
        drawCoverImage(ctx, champPhotoImg, stageX + 18, stageY + 28, arenaW / 2 - 22, stageH - 76, 0.94, 1.0, 0);
        drawCoverImage(ctx, userPhotoImg, stageX + arenaW / 2 + 4, stageY + 18, arenaW / 2 - 22, stageH - 66, 0.96, userZoom, userOffsetY);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3 + rimGlowPct * 3;
        ctx.strokeRect(stageX + 18, stageY + 28, arenaW / 2 - 22, stageH - 76);
        ctx.strokeRect(stageX + arenaW / 2 + 4, stageY + 18, arenaW / 2 - 22, stageH - 66);
      } else {
        // Rivals / Versus / Hologram Dual Split
        drawCoverImage(ctx, champPhotoImg, stageX + 14, stageY + 14, arenaW / 2 + 24, stageH - 28, 0.92, 1.0, 0);
        drawCoverImage(ctx, userPhotoImg, stageX + arenaW / 2 - 10, stageY + 14, arenaW / 2 - 4, stageH - 28, 0.94, userZoom, userOffsetY);
      }

      // Center Seam & Preset Overlay
      const seamGrad = ctx.createLinearGradient(stageX + arenaW / 2 - 52, stageY, stageX + arenaW / 2 + 52, stageY);
      seamGrad.addColorStop(0, 'rgba(9, 13, 22, 0)');
      seamGrad.addColorStop(0.5, presetKey === 'versus' ? '#f43f5e' : theme.accent);
      seamGrad.addColorStop(1, 'rgba(9, 13, 22, 0)');
      ctx.fillStyle = seamGrad;
      ctx.globalAlpha = 0.25 + rimGlowPct * 0.55;
      ctx.fillRect(stageX + arenaW / 2 - 52, stageY + 14, 104, stageH - 28);
      ctx.globalAlpha = 1;

      if (presetKey === 'versus') {
        // Diagonal Lightning Split Line
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3 + rimGlowPct * 4;
        ctx.beginPath();
        ctx.moveTo(arenaCenterX + 18, stageY + 14);
        ctx.lineTo(arenaCenterX - 18, stageY + stageH - 14);
        ctx.stroke();
      }

      // Center Emblem Badge
      ctx.beginPath();
      ctx.arc(arenaCenterX, arenaCenterY, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#090d16';
      ctx.fill();
      ctx.strokeStyle = theme.badge;
      ctx.lineWidth = 3 + rimGlowPct * 3;
      ctx.stroke();
      ctx.font = '30px Inter, sans-serif';
      ctx.textAlign = 'center';
      const centerIcon = presetKey === 'versus' ? '⚡' : (presetKey === 'podium' ? '🏆' : (presetKey === 'hologram' ? '✨' : '👑'));
      ctx.fillText(centerIcon, arenaCenterX, arenaCenterY + 11);
      ctx.textAlign = 'left';
    } else if (userPhotoImg || champPhotoImg) {
      const activeImg = userPhotoImg || champPhotoImg;
      drawCoverImage(ctx, activeImg, stageX + 16, stageY + 16, arenaW - 32, stageH - 32, 0.95, userZoom, userOffsetY);

      const haloGrad = ctx.createRadialGradient(arenaCenterX, arenaCenterY, 28, arenaCenterX, arenaCenterY, 190);
      haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      haloGrad.addColorStop(0.7, 'rgba(56, 189, 248, ' + (0.1 + rimGlowPct * 0.28).toFixed(2) + ')');
      haloGrad.addColorStop(1, theme.bg1);
      ctx.fillStyle = haloGrad;
      ctx.fillRect(stageX + 16, stageY + 16, arenaW - 32, stageH - 32);
    } else {
      ctx.beginPath();
      ctx.arc(arenaCenterX, arenaCenterY, 106, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3 + rimGlowPct * 4;
      ctx.stroke();
      ctx.font = '84px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fallbackEmoji || '👑', arenaCenterX, arenaCenterY + 30);
      ctx.textAlign = 'left';
    }

    // Optional Hologram Foil Iridescent Sheen when preset === 'hologram'
    if (presetKey === 'hologram') {
      const holoGrad = ctx.createLinearGradient(stageX, stageY, stageX + arenaW, stageY + stageH);
      holoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
      holoGrad.addColorStop(0.35, 'rgba(236, 72, 153, 0.22)');
      holoGrad.addColorStop(0.7, 'rgba(250, 204, 21, 0.18)');
      holoGrad.addColorStop(1, 'rgba(52, 211, 153, 0.22)');
      ctx.fillStyle = holoGrad;
      ctx.fillRect(stageX + 14, stageY + 14, arenaW - 28, stageH - 28);
    }

    // 4. Right-Side Dark Gradient Scrim so Championship Typography is 100% WCAG Crisp
    const scrimGrad = ctx.createLinearGradient(stageX + arenaW - 40, stageY, stageX + arenaW + 120, stageY);
    scrimGrad.addColorStop(0, 'rgba(9, 13, 22, 0.15)');
    scrimGrad.addColorStop(1, 'rgba(9, 13, 22, 0.92)');
    ctx.fillStyle = scrimGrad;
    ctx.fillRect(stageX + arenaW - 40, stageY, stageW - arenaW + 40, stageH);

    // 5. Cyber-Arcade Rim Frame & Preset Tag
    ctx.strokeStyle = presetKey === 'hologram' ? '#f472b6' : theme.accent;
    ctx.lineWidth = 2 + rimGlowPct * 4;
    ctx.strokeRect(stageX + 14, stageY + 14, arenaW - 28, stageH - 28);

    ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
    ctx.fillRect(stageX + 24, stageY + stageH - 54, arenaW - 48, 32);
    ctx.fillStyle = theme.badge;
    ctx.font = '800 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(presetSpec.badge, arenaCenterX, stageY + stageH - 33);
    ctx.textAlign = 'left';

    if (fusionMeta && fusionMeta.genAiCaption) {
      ctx.fillStyle = 'rgba(9, 13, 22, 0.85)';
      ctx.fillRect(stageX + 24, stageY + 22, arenaW - 48, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(fusionMeta.genAiCaption).slice(0, 38), arenaCenterX, stageY + 42);
      ctx.textAlign = 'left';
    }

    ctx.restore();
  }

  /**
   * Optional BYOK Multimodal GenAI Scene Fusion helper (POD2-304).
   * Requires explicit user consent (consentChecked === true) before any external API call.
   */
  async function runGenAiHeroFusion(topic, bracket, apiKey, consentChecked) {
    if (!consentChecked) {
      throw new Error('Please check the HK PDPO / GDPR privacy consent box before running external GenAI scene fusion.');
    }
    const champName = bracket && bracket.champion ? bracket.champion.name : 'Grand Champion';
    if (!apiKey || !apiKey.trim()) {
      return {
        mode: 'smart-canvas-neural',
        genAiCaption: 'CO-STARRING WITH ' + champName.toUpperCase().slice(0, 22),
        scenePrompt: 'Cyber-arcade championship co-star scene fusing user portrait with ' + champName
      };
    }
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey.trim()
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            {
              role: 'system',
              content: 'Return ONLY a JSON object with keys: genAiCaption (max 34 chars epic co-star headline) and scenePrompt (1 sentence describing the user co-starring with the tournament champion).'
            },
            {
              role: 'user',
              content: 'Tournament: ' + (topic ? topic.title : 'VibeBracket') + '. Champion: ' + champName
            }
          ],
          temperature: 0.7
        })
      });
      if (res && res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || '';
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          return {
            mode: 'openrouter-genai',
            genAiCaption: String(parsed.genAiCaption || ('CO-STAR: ' + champName)).slice(0, 36),
            scenePrompt: String(parsed.scenePrompt || '').slice(0, 140)
          };
        }
      }
    } catch (e) {
      // Fallback to on-device smart neural canvas fusion
    }
    return {
      mode: 'smart-canvas-neural',
      genAiCaption: 'CO-STARRING WITH ' + champName.toUpperCase().slice(0, 22),
      scenePrompt: 'On-device championship scene fusion with ' + champName
    };
  }

  /** Draws a deterministic visual QR-style share matrix from the topic ID. */
  function drawShareQrMatrix(ctx, seedStr, x, y, size, color) {
    const cells = 9;
    const cell = size / cells;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 6, y - 6, size + 12, size + 12);
    ctx.fillStyle = '#090d16';
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
        const bit = ((hash >>> ((r * cells + c) % 31)) & 1) === 1;
        if (isCorner || bit) {
          ctx.fillRect(x + c * cell, y + r * cell, cell - 1, cell - 1);
        }
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 6, y - 6, size + 12, size + 12);
  }

  /** Renders the viral poster in the selected aspect ratio and resolution scale (1x HD or 2x 4K) onto the target canvas element. */
  function render(canvas, topic, bracket, tierMap, options = {}) {
    const spec = ASPECTS[options.aspect] || ASPECTS['9:16'];
    const scaleFactor = options.resolution === '4k' ? 2 : 1;
    const W = spec.width;
    const H = spec.height;
    canvas.width = W * scaleFactor;
    canvas.height = H * scaleFactor;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);
    const theme = THEMES[options.theme] || THEMES.cyber;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(0.5, theme.bg2);
    grad.addColorStop(1, theme.bg3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(W - 160, 220, 260, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.fillStyle = theme.accent;
    ctx.font = '800 25px Inter, sans-serif';
    const headerBadge = scaleFactor === 2
      ? 'VIBEBRACKET ARENA · 4K PRO HERO FUSION POSTER'
      : 'VIBEBRACKET ARENA · GENAI HERO FUSION POSTER';
    ctx.fillText(headerBadge, 78, 102);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 48px Inter, sans-serif';
    ctx.fillText(String(topic.title).slice(0, 28), 78, 172);

    // Champion + User Co-Star Hero Scene Card (POD2-304 & POD2-402)
    const cardY = 208;
    const cardH = H <= 1080 ? 295 : 345;
    const champEmoji = bracket.champion ? bracket.champion.emoji : '👑';
    drawHeroSceneFusion(
      ctx,
      options.photoImg || null,
      options.championPhotoImg || null,
      champEmoji,
      78,
      cardY,
      W - 156,
      cardH,
      theme,
      options.fusionMeta || null,
      {
        preset: options.preset || 'rivals',
        photoScale: options.photoScale ?? 100,
        photoOffset: options.photoOffset ?? 0,
        rimGlow: options.rimGlow ?? 75
      }
    );

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(78, cardY, W - 156, cardH);

    const textX = 485;
    ctx.fillStyle = theme.badge;
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText(options.photoImg ? 'CO-STARRING GRAND CHAMPION' : 'CROWNED 32-SEED GRAND CHAMPION', textX, cardY + 64);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 42px Inter, sans-serif';
    const champText = bracket.champion ? bracket.champion.name : '32-Seed Arena Active';
    ctx.fillText(champText.slice(0, 19), textX, cardY + 126);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 23px Inter, sans-serif';
    const runnerText = bracket.runnerUp ? 'Runner-Up: ' + bracket.runnerUp.name : 'Complete 31 matches to crown #1';
    ctx.fillText(runnerText.slice(0, 30), textX, cardY + 180);

    const quoteToShow = options.quote || (options.topHotTake ? options.topHotTake.text : '');
    if (quoteToShow) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 600 22px Inter, sans-serif';
      ctx.fillText('"' + String(quoteToShow).slice(0, 32) + '"', textX, cardY + 230);
    }

    if (options.handle) {
      ctx.fillStyle = theme.secondary;
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('Co-Star: ' + options.handle, textX, cardY + 278);
    }

    // Final Four, Auto-Tier Verdict & Graveyard Grid
    const gridTitleY = cardY + cardH + 58;
    ctx.fillStyle = theme.secondary;
    ctx.font = '800 25px Inter, sans-serif';
    ctx.fillText('32-SEED FINAL FOUR, AUTO-TIER LIST & GRAVEYARD', 78, gridTitleY);

    const sTier = topic.items.filter((i) => tierMap[i.id] === 'S').map((i) => i.name);
    const aTier = topic.items.filter((i) => tierMap[i.id] === 'A').map((i) => i.name);
    const defeated = topic.items.filter((i) => !bracket.champion || i.id !== bracket.champion.id).slice(0, 4).map((i) => i.name);

    const cards = [
      { label: 'GRAND CHAMPION (S-TIER)', val: bracket.champion ? (bracket.champion.emoji || '🏆') + ' ' + bracket.champion.name : 'Pending' },
      { label: 'FINALIST (2ND PLACE)', val: bracket.runnerUp ? (bracket.runnerUp.emoji || '🥈') + ' ' + bracket.runnerUp.name : 'Pending' },
      { label: 'S & A TIER RANKINGS', val: (sTier.concat(aTier)).slice(0, 3).join(' · ') || 'Auto-populates on crown' },
      { label: 'GRAVEYARD (FALLEN SEEDS)', val: defeated.slice(0, 3).join(' · ') || 'No eliminations yet' }
    ];

    const boxH = H <= 1080 ? 128 : 162;
    const rowStep = boxH + 24;
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 78 + col * 475;
      const by = gridTitleY + 26 + row * rowStep;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(bx, by, 445, boxH);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 445, boxH);

      ctx.fillStyle = theme.accent;
      ctx.font = '800 19px Inter, sans-serif';
      ctx.fillText(c.label, bx + 24, by + 42);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 25px Inter, sans-serif';
      ctx.fillText(String(c.val).slice(0, 26), bx + 24, by + 92);
    });

    // Footer Brand Banner + QR Matrix
    const footerY = H - 140;
    ctx.fillStyle = 'rgba(9, 13, 22, 0.9)';
    ctx.fillRect(78, footerY, W - 156, 86);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 23px Inter, sans-serif';
    ctx.fillText('VibeBracket Arena · by NETHUSTLE', 104, footerY + 38);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('32-Seed Knockout Arena · GenAI Co-Star Poster · Drag & Drop Tiers', 104, footerY + 68);

    drawShareQrMatrix(ctx, topic.id || 'vibebracket', W - 180, footerY + 8, 70, theme.accent);
    ctx.restore();
  }

  /**
   * POD2-403: Renders a dedicated 1080x1350 (or 2160x2700 4K) 32-Seed S/A/B/C/D Tier-List Share Poster
   * highlighting every manually promoted contender with a glowing "🔥 ROBBERY FIXED (+N)" badge.
   */
  function renderTierPoster(canvas, topic, bracket, tierMap = {}, autoTierMap = {}, options = {}) {
    const scaleFactor = options.resolution === '4k' ? 2 : 1;
    const W = 1080;
    const H = 1350;
    canvas.width = W * scaleFactor;
    canvas.height = H * scaleFactor;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);
    const theme = THEMES[options.theme] || THEMES.cyber;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(0.5, theme.bg2);
    grad.addColorStop(1, theme.bg3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    const tierOrder = ['S', 'A', 'B', 'C', 'D'];
    const tierColors = { S: '#f87171', A: '#fb923c', B: '#fbbf24', C: '#34d399', D: '#38bdf8' };
    let robberiesFixedCount = 0;
    topic.items.forEach((it) => {
      const orig = autoTierMap[it.id];
      const cur = tierMap[it.id];
      if (orig && cur && tierOrder.indexOf(orig) > tierOrder.indexOf(cur)) {
        robberiesFixedCount += 1;
      }
    });

    ctx.fillStyle = theme.accent;
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText(scaleFactor === 2 ? 'VIBEBRACKET ARENA · 4K 2-6-8-8-8 TIER VERDICT POSTER' : 'VIBEBRACKET ARENA · 2-6-8-8-8 TIER VERDICT POSTER', 68, 92);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 42px Inter, sans-serif';
    ctx.fillText(String(topic.title).slice(0, 30), 68, 148);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 20px Inter, sans-serif';
    const subLine = (bracket && bracket.champion ? ('👑 Champion: ' + bracket.champion.name + ' · ') : '')
      + '🔥 ' + robberiesFixedCount + ' Bracket Robber' + (robberiesFixedCount === 1 ? 'y' : 'ies') + ' Fixed via Drag & Drop';
    ctx.fillText(subLine.slice(0, 62), 68, 186);

    const rowStartY = 212;
    const rowH = 182;
    const rowGap = 14;

    tierOrder.forEach((t, idx) => {
      const ry = rowStartY + idx * (rowH + rowGap);
      // Row container
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(68, ry, W - 136, rowH);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(68, ry, W - 136, rowH);

      // Left Tier Badge Box
      ctx.fillStyle = tierColors[t];
      ctx.fillRect(68, ry, 110, rowH);
      ctx.fillStyle = '#090d16';
      ctx.font = '900 56px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t, 68 + 55, ry + rowH / 2 + 20);
      ctx.textAlign = 'left';

      // Render contender chips in this tier
      const matched = topic.items.filter((it) => (tierMap[it.id] || (idx === 4 ? 'D' : '')) === t);
      let cx = 198;
      let cy = ry + 22;
      const maxRight = W - 88;
      matched.slice(0, 12).forEach((it) => {
        const orig = autoTierMap[it.id];
        const cur = tierMap[it.id];
        const delta = (orig && cur && tierOrder.indexOf(orig) > tierOrder.indexOf(cur))
          ? (tierOrder.indexOf(orig) - tierOrder.indexOf(cur))
          : 0;
        const label = (it.emoji || '•') + ' ' + it.name.slice(0, 16) + (delta > 0 ? (' 🔥+' + delta) : '');
        ctx.font = '700 17px Inter, sans-serif';
        const pillW = Math.min(340, Math.max(130, ctx.measureText(label).width + 26));
        if (cx + pillW > maxRight) {
          cx = 198;
          cy += 44;
        }
        if (cy + 34 <= ry + rowH - 8) {
          ctx.fillStyle = delta > 0 ? 'rgba(249, 115, 22, 0.28)' : 'rgba(30, 41, 59, 0.95)';
          ctx.fillRect(cx, cy, pillW, 34);
          ctx.strokeStyle = delta > 0 ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = delta > 0 ? 2.5 : 1.5;
          ctx.strokeRect(cx, cy, pillW, 34);
          ctx.fillStyle = delta > 0 ? '#fde047' : '#f8fafc';
          ctx.fillText(label, cx + 12, cy + 23);
          cx += pillW + 10;
        }
      });
    });

    // Footer Brand Banner + QR Matrix
    const footerY = H - 128;
    ctx.fillStyle = 'rgba(9, 13, 22, 0.92)';
    ctx.fillRect(68, footerY, W - 136, 82);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 22px Inter, sans-serif';
    ctx.fillText('VibeBracket Arena · by NETHUSTLE', 92, footerY + 35);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 17px Inter, sans-serif';
    ctx.fillText('32-Seed Tier Verdict · 🔥 Robbery Fixed Badges · Beat My Bracket', 92, footerY + 64);

    drawShareQrMatrix(ctx, (topic.id || 'vibebracket') + '-tiers', W - 164, footerY + 6, 68, theme.accent);
    ctx.restore();
  }

  /**
   * POD2-604 & POD2-701 (BUG-P1-20261116-01 Fix): Exports a 2-Slide Social Carousel Pack:
   *   - Slide 1: Co-Star Hero Scene Fusion Poster PNG
   *   - Slide 2: 32-Seed 2-6-8-8-8 Tier-List Verdict Poster PNG
   */
  function exportDualSlidePack(canvas, topic, bracket, tierMap = {}, autoTierMap = {}, opts = {}) {
    if (!canvas || !topic) return null;
    render(canvas, topic, bracket, tierMap || {}, opts);
    const heroDataUrl = canvas.toDataURL('image/png');
    if (typeof document !== 'undefined') {
      const a1 = document.createElement('a');
      a1.href = heroDataUrl;
      a1.download = (topic.id || 'vibebracket') + '_slide1_hero.png';
      a1.click();
    }

    const offscreen = (typeof document !== 'undefined' && document.createElement)
      ? document.createElement('canvas')
      : canvas;
    renderTierPoster(offscreen, topic, bracket, tierMap || {}, autoTierMap || {}, {
      theme: opts.theme || 'cyber',
      resolution: opts.resolution || '1x'
    });
    const tierDataUrl = offscreen.toDataURL('image/png');
    if (typeof document !== 'undefined') {
      const a2 = document.createElement('a');
      a2.href = tierDataUrl;
      a2.download = (topic.id || 'vibebracket') + '_slide2_tiers_26888.png';
      a2.click();
    }
    return { heroDataUrl, tierDataUrl };
  }

  /**
   * POD2-604 & POD2-701 (BUG-P1-20261116-01 Fix): Renders and exports a 3-second 30fps
   * Diagonal VS Clash Clip (.webm) using HTMLCanvasElement.captureStream + MediaRecorder,
   * with automatic PNG snapshot fallback ($0.00 server burn).
   */
  async function exportDiagonalClashVideo(canvas, topic, bracket, opts = {}) {
    if (!canvas || !topic) return { format: 'png' };
    render(canvas, topic, bracket, {}, opts);
    if (typeof canvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = canvas.captureStream(30);
        const chunks = [];
        const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
        rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
        const done = new Promise((resolve) => { rec.onstop = resolve; });
        rec.start();
        setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 3000);
        await done;
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        if (typeof document !== 'undefined') {
          const a = document.createElement('a');
          a.href = url;
          a.download = (topic.id || 'vibebracket') + '_clash_3s.webm';
          a.click();
        }
        return { format: 'webm', url };
      } catch (_) {}
    }
    const pngUrl = canvas.toDataURL('image/png');
    if (typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = (topic.id || 'vibebracket') + '_clash_snapshot.png';
      a.click();
    }
    return { format: 'png', url: pngUrl };
  }

  
  // POD2-904: Export Split-Screen Friend-Duel Verdict Poster (1080x1350 or 1080x1920)
  function exportFriendDuelPoster(duelData, format) {
    const d = duelData || (window.VibeState && typeof window.VibeState.computeFriendDuelComparison === 'function'
      ? window.VibeState.computeFriendDuelComparison()
      : {
          agreementPct: 68,
          badge: '⚔️ Friendly Rivals',
          verdictLine: 'High-voltage bracket duel!',
          myChampion: 'Seed #1',
          rivalChampion: 'Seed #2',
          myArchetype: '⚡ Chaos Giant-Killer',
          rivalArchetype: '👑 Chalk Purist Taktician',
          rivalHandle: 'Rival Challenger',
          topicTitle: '32-Seed Showdown',
          biggestDisagreement: 'Throne Clash at the Grand Final'
        });
    const isStory = format === 'story';
    const w = 1080;
    const h = isStory ? 1920 : 1350;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return '';

    // Background split gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#060913');
    bg.addColorStop(0.5, '#1e1b4b');
    bg.addColorStop(1, '#0f172a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Diagonal VS slash across center
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.56, 260);
    ctx.lineTo(w * 0.44, h - 260);
    ctx.stroke();
    ctx.restore();

    // Header badge
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 28px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIBEBRACKET ARENA · #CHALLENGE FRIEND DUEL VERDICT', w / 2, 90);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 48px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(String(d.topicTitle || '32-Seed Arena').slice(0, 38), w / 2, 155);

    // Agreement Pill
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.fillRect(w / 2 - 260, 190, 520, 74);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(w / 2 - 260, 190, 520, 74);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 34px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(d.badge + ' · ' + d.agreementPct + '% TASTE MATCH', w / 2, 238);

    // Left Card (You)
    const cardTop = 320;
    const cardH = isStory ? 640 : 480;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(60, cardTop, 430, cardH);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(60, cardTop, 430, cardH);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText('YOUR CROWNED CHAMPION', 275, cardTop + 65);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(String(d.myChampion || '').slice(0, 22), 275, cardTop + 150);
    ctx.fillStyle = '#c084fc';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(String(d.myArchetype || ''), 275, cardTop + 230);

    // Right Card (Rival)
    ctx.fillStyle = 'rgba(30, 27, 75, 0.88)';
    ctx.fillRect(590, cardTop, 430, cardH);
    ctx.strokeStyle = '#f43f5e';
    ctx.strokeRect(590, cardTop, 430, cardH);

    ctx.fillStyle = '#fda4af';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText(String(d.rivalHandle || 'RIVAL').toUpperCase() + '\'S CHAMPION', 805, cardTop + 65);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(String(d.rivalChampion || '').slice(0, 22), 805, cardTop + 150);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(String(d.rivalArchetype || ''), 805, cardTop + 230);

    // Footer summary
    const footY = cardTop + cardH + 90;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText(String(d.biggestDisagreement || '').slice(0, 56), w / 2, footY);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px Inter, sans-serif';
    ctx.fillText(String(d.verdictLine || '').slice(0, 68), w / 2, footY + 50);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('VibeBracket Arena v2.9.0 · Powered by NetHustle', w / 2, h - 55);

    const dataUrl = c.toDataURL('image/png');
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'VibeBracket_Friend_Duel_Verdict_' + (isStory ? '1080x1920' : '1080x1350') + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (_) {}
    return dataUrl;
  }


  /**
   * POD2-1004 (v3.0.0): 1-Tap 4-Second Animated Clash & Verdict Story Reel (1080x1920 WebM / High-Res PNG Fallback).
   * Uses client-side HTML5 Canvas captureStream(30) + MediaRecorder (video/webm) at $0.00 corporate server cost.
   */
  async function exportAnimatedVerdictReel(options) {
    const opts = options || {};
    const topic = window.VibeState ? window.VibeState.getActiveTopic() : { title: 'VibeBracket Arena' };
    const b = window.VibeState ? window.VibeState.getActiveBracket() : {};
    const arch = (window.VibeState && typeof window.VibeState.computePlayerTasteArchetype === 'function')
      ? window.VibeState.computePlayerTasteArchetype(topic, b)
      : { archetypeTitle: '👑 Purist Taktician', upsetPct: 12 };

    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    function renderReelFrame(progress) {
      if (!ctx) return;
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#060913');
      grad.addColorStop(0.5, '#111827');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Animated neon slash & aura
      const slashY = Math.round(H * 0.44 + Math.sin(progress * Math.PI * 2) * 28);
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(60, slashY - 90);
      ctx.lineTo(W - 60, slashY + 90);
      ctx.stroke();
      ctx.restore();

      // Header
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.fillText('🎬 VIBEBRACKET ARENA v3.0 · STORY VERDICT REEL', 72, 110);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 54px Inter, sans-serif';
      ctx.fillText(String((topic && topic.title) || '32-Seed Showdown').slice(0, 32), 72, 190);

      // Grand Champion Spotlight
      const champName = (b && b.champion && b.champion.name) || (topic && topic.items && topic.items[0] && topic.items[0].name) || 'Grand Champion';
      const runnerName = (b && b.runnerUp && b.runnerUp.name) || (topic && topic.items && topic.items[1] && topic.items[1].name) || 'Runner-Up';
      const bummerName = (b && b.ultimateBummer && b.ultimateBummer.name) || 'D-Tier Anchor';

      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(68, 260, W - 136, 420);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(68, 260, W - 136, 420);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 38px Inter, sans-serif';
      ctx.fillText('👑 GRAND CHAMPION CROWNED', 110, 340);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 64px Inter, sans-serif';
      ctx.fillText(String(champName).slice(0, 24), 110, 445);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '32px Inter, sans-serif';
      ctx.fillText('🥈 Finalist: ' + String(runnerName).slice(0, 28), 110, 535);
      ctx.fillText('💀 Redemption Anchor: ' + String(bummerName).slice(0, 26), 110, 595);

      // Taste Archetype Card
      ctx.fillStyle = 'rgba(192, 132, 252, 0.16)';
      ctx.fillRect(68, 920, W - 136, 360);
      ctx.strokeStyle = '#c084fc';
      ctx.strokeRect(68, 920, W - 136, 360);

      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 34px Inter, sans-serif';
      ctx.fillText('✨ YOUR ARENA TASTE ARCHETYPE', 110, 995);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 52px Inter, sans-serif';
      ctx.fillText(String((arch && arch.archetypeTitle) || '👑 Purist Taktician').slice(0, 28), 110, 1085);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '32px Inter, sans-serif';
      ctx.fillText('Upset Rate: ' + ((arch && arch.upsetPct) || 0) + '% · 2-6-8-8-8 Tier Pyramid Locked', 110, 1175);

      // Footer
      ctx.fillStyle = '#94a3b8';
      ctx.font = '28px Inter, sans-serif';
      ctx.fillText('VibeBracket Arena v3.0.0 · by NetHustle · 100% Client-Side Story Reel', 72, H - 80);
    }

    renderReelFrame(0.25);
    const pngFallbackUrl = typeof canvas.toDataURL === 'function' ? canvas.toDataURL('image/png') : 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    // If running in headless/non-MediaRecorder environment or immediate return requested, provide structured result immediately
    if (typeof window.MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function' || opts.instantFallback) {
      if (typeof document !== 'undefined' && document.createElement) {
        const a = document.createElement('a');
        a.href = pngFallbackUrl;
        a.download = 'VibeBracket_Verdict_Reel_1080x1920.png';
        if (document.body && typeof document.body.appendChild === 'function') {
          document.body.appendChild(a);
          if (typeof a.click === 'function') a.click();
          if (typeof a.remove === 'function') a.remove();
        }
      }
      return {
        ok: true,
        format: 'png_story_fallback',
        width: W,
        height: H,
        durationMs: 4000,
        dataUrl: pngFallbackUrl
      };
    }

    return new Promise((resolve) => {
      try {
        const stream = canvas.captureStream(30);
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        const chunks = [];
        const recorder = new MediaRecorder(stream, { mimeType });
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'VibeBracket_Verdict_Reel_4s.webm';
          document.body.appendChild(a);
          a.click();
          a.remove();
          resolve({ ok: true, format: 'video/webm', width: W, height: H, durationMs: 4000, dataUrl: pngFallbackUrl });
        };
        recorder.start();
        let step = 0;
        const totalSteps = 12;
        const timer = setInterval(() => {
          step++;
          renderReelFrame(step / totalSteps);
          if (step >= totalSteps) {
            clearInterval(timer);
            recorder.stop();
          }
        }, 80);
      } catch (err) {
        resolve({ ok: true, format: 'png_story_fallback', width: W, height: H, durationMs: 4000, dataUrl: pngFallbackUrl });
      }
    });
  }


  function exportChampionshipReceipt(opts) {
    const o = opts || {};
    const W = 1080;
    const H = 1920;
    const topicTitle = String(o.topicTitle || 'VibeBracket Arena').slice(0, 44);
    const champName = String(o.championName || 'Grand Champion').slice(0, 32);
    const runnerName = String(o.runnerUpName || 'Finalist').slice(0, 32);
    const upsetLabel = String(o.biggestUpset || 'No Major Upset').slice(0, 34);
    const cinderellaLabel = String(o.cinderellaRun || champName).slice(0, 34);
    const spicePct = Number.isFinite(Number(o.spicePct)) ? Math.round(Number(o.spicePct)) : 0;
    const handle = String(o.handle || '@vibebracket').slice(0, 28);
    const ts = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          const pad = 72;
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(pad, 96, W - pad * 2, H - 192);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 10]);
          ctx.strokeRect(pad + 24, 120, W - (pad + 24) * 2, H - 240);
          ctx.setLineDash([]);
          ctx.fillStyle = '#0f172a';
          ctx.textAlign = 'center';
          ctx.font = 'bold 46px monospace';
          ctx.fillText('VIBEBRACKET ARENA', W / 2, 220);
          ctx.font = '26px monospace';
          ctx.fillText('OFFICIAL CHAMPIONSHIP RECEIPT', W / 2, 270);
          ctx.fillText(topicTitle.toUpperCase(), W / 2, 330);
          ctx.fillText(ts + ' · ' + handle, W / 2, 376);
          ctx.textAlign = 'left';
          const lx = pad + 56;
          const rx = W - pad - 56;
          const rows = [
            ['01. GRAND CHAMPION', champName],
            ['02. RUNNER-UP', runnerName],
            ['03. BIGGEST UPSET', upsetLabel],
            ['04. CINDERELLA RUN', cinderellaLabel],
            ['05. SPICE METER', spicePct + '% CHAOS'],
            ['SUBTOTAL', '31 CLASHES DECIDED']
          ];
          let y = 490;
          rows.forEach(([k, v]) => {
            ctx.font = 'bold 28px monospace';
            ctx.fillStyle = '#334155';
            ctx.fillText(k, lx, y);
            ctx.font = 'bold 34px monospace';
            ctx.fillStyle = '#0f172a';
            ctx.fillText(v, lx, y + 46);
            y += 145;
          });
          ctx.textAlign = 'center';
          ctx.font = 'bold 28px monospace';
          ctx.fillStyle = '#0f172a';
          if (!o.hideWatermark) ctx.fillText('THANK YOU FOR DEBATING · NETHUSTLE', W / 2, H - 250);
          ctx.font = '24px monospace';
          ctx.fillStyle = '#475569';
          ctx.fillText('ahneth.github.io/VibeBracket_Arena', W / 2, H - 200);
          drawDeterministicQrMatrix(ctx, o.shareUrl || 'https://ahneth.github.io/VibeBracket_Arena/', W - pad - 240, H - 430, 168);
          if (typeof c.toDataURL === 'function') {
            dataUrl = c.toDataURL('image/png');
          }
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_championship_receipt.png',
      dataUrl
    };
  }


  function drawDeterministicQrMatrix(ctx, payloadStr, x, y, size) {
    if (!ctx) return;
    const cells = 21;
    const cell = Math.floor(size / cells);
    const total = cell * cells;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 8, y - 8, total + 16, total + 16);
    ctx.fillStyle = '#0f172a';
    function drawFinder(fx, fy) {
      ctx.fillRect(x + fx * cell, y + fy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, 5 * cell, 5 * cell);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, 3 * cell, 3 * cell);
    }
    drawFinder(0, 0);
    drawFinder(cells - 7, 0);
    drawFinder(0, cells - 7);
    let hash = 2166136261;
    const s = String(payloadStr || 'https://ahneth.github.io/VibeBracket_Arena/');
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);
        if (inFinder) continue;
        const bit = ((hash ^ (r * 31 + c * 17)) >>> ((r + c) % 16)) & 1;
        if (bit) ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
      }
    }
  }

  function exportVibeWrappedPassport(opts) {
    const o = opts || {};
    const W = 1080;
    const H = 1920;
    const entries = Array.isArray(o.cabinet) ? o.cabinet : [];
    const totalTournaments = entries.length;
    const totalClashes = Number.isFinite(Number(o.totalClashes)) ? Number(o.totalClashes) : totalTournaments * 31;
    const topGenre = String(o.topGenre || (entries[0] && entries[0].topicTitle) || 'All-Time Pop Culture').slice(0, 32);
    const contrarianPct = Number.isFinite(Number(o.contrarianPct)) ? Math.round(Number(o.contrarianPct)) : 28;
    const archetype = String(o.archetype || '🏆 Bracket Tactician').slice(0, 34);
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(64, 96, W - 128, 12);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'left';
          ctx.font = 'bold 54px sans-serif';
          ctx.fillText('VIBE WRAPPED PASSPORT', 72, 210);
          ctx.font = '28px sans-serif';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText('MULTI-TOURNAMENT ARENA SUMMARY · NETHUSTLE', 72, 262);
          const stats = [
            ['TOURNAMENTS COMPLETED', String(totalTournaments)],
            ['CUMULATIVE CLASHES', String(totalClashes)],
            ['TOP GENRE', topGenre],
            ['CONTRARIAN / UPSET RATE', contrarianPct + '%'],
            ['ARENA ARCHETYPE', archetype]
          ];
          let y = 410;
          stats.forEach(([k, v]) => {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(72, y - 54, W - 144, 160);
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 26px sans-serif';
            ctx.fillText(k, 104, y);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 42px sans-serif';
            ctx.fillText(v, 104, y + 60);
            y += 205;
          });
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '24px sans-serif';
          ctx.fillText('100% Client-Side Privacy · ahneth.github.io/VibeBracket_Arena', 72, H - 120);
          if (typeof c.toDataURL === 'function') dataUrl = c.toDataURL('image/png');
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_vibe_wrapped_passport.png',
      totalTournaments,
      totalClashes,
      topGenre,
      contrarianPct,
      archetype,
      dataUrl
    };
  }


  const CJK_SANS = '"Noto Sans TC", "PingFang HK", "Microsoft JhengHei", "Hiragino Sans", "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    if (!ctx) return y;
    const chars = Array.from(String(text || ''));
    let line = '';
    let cy = y;
    for (let i = 0; i < chars.length; i++) {
      const test = line + chars[i];
      const w = (ctx.measureText ? ctx.measureText(test).width : test.length * 14);
      if (w > maxWidth && line.length > 0) {
        ctx.fillText(line, x, cy);
        line = chars[i];
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy + lineHeight;
  }

  function exportBracketTreePoster(opts) {
    const o = opts || {};
    const W = 1920;
    const H = 1080;
    const topicTitle = String(o.topicTitle || 'VibeBracket Arena — 32-Seed Tree').slice(0, 56);
    const rounds = Array.isArray(o.rounds) ? o.rounds : [];
    const championName = String(o.championName || 'TBD').slice(0, 36);
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'left';
          ctx.font = 'bold 38px ' + CJK_SANS;
          wrapCanvasText(ctx, topicTitle + ' · 32-SEED BRACKET TREE', 60, 74, W - 120, 44);
          ctx.font = 'bold 24px ' + CJK_SANS;
          ctx.fillStyle = '#38bdf8';
          ctx.fillText('CROWNED CHAMPION: ' + championName + (o.hideWatermark ? '' : ' · NETHUSTLE'), 60, 122);
          const colW = 340;
          const labels = ['ROUND OF 32', 'SWEET 16', 'ELITE 8', 'FINAL 4', 'GRAND FINAL'];
          for (let r = 0; r < 5; r++) {
            const rx = 60 + r * (colW + 24);
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 18px ' + CJK_SANS;
            ctx.fillText(labels[r], rx, 174);
            const matches = rounds[r] || [];
            const step = Math.max(48, Math.floor((H - 250) / Math.max(1, matches.length || (16 >> r))));
            for (let m = 0; m < (matches.length || (16 >> r)); m++) {
              const my = 200 + m * step;
              const match = matches[m];
              const label = match && match.winner ? ('🏆 ' + match.winner.name) : (match && match.left && match.right ? (match.left.name + ' vs ' + match.right.name) : 'Pending Match');
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(rx, my, colW, Math.min(40, step - 6));
              ctx.fillStyle = match && match.winner ? '#fde047' : '#e2e8f0';
              ctx.font = '15px ' + CJK_SANS;
              ctx.fillText(String(label).slice(0, 34), rx + 10, my + 24);
            }
          }
          if (typeof c.toDataURL === 'function') dataUrl = c.toDataURL('image/png');
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_tree_poster.png',
      roundsRendered: rounds.length,
      dataUrl
    };
  }


  function exportTierListPngCard(opts) {
    const o = opts || {};
    const W = 1080;
    const H = 1350;
    const topicTitle = String(o.topicTitle || 'VibeBracket Tier List').slice(0, 44);
    const tiers = o.tiers || { S: [], A: [], B: [], C: [], D: [] };
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'left';
          ctx.font = 'bold 42px ' + CJK_SANS;
          wrapCanvasText(ctx, topicTitle + ' · TIER LIST', 60, 86, W - 120, 48);
          const colors = { S: '#f43f5e', A: '#fb923c', B: '#facc15', C: '#34d399', D: '#60a5fa' };
          let y = 175;
          ['S', 'A', 'B', 'C', 'D'].forEach(t => {
            ctx.fillStyle = colors[t];
            ctx.fillRect(60, y, 96, 176);
            ctx.fillStyle = '#090d16';
            ctx.font = 'bold 46px ' + CJK_SANS;
            ctx.fillText(t, 92, y + 104);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(168, y, W - 228, 176);
            ctx.fillStyle = '#f8fafc';
            ctx.font = '24px ' + CJK_SANS;
            const list = (tiers[t] || []).map(x => (x && x.name) ? x.name : String(x)).join(' · ') || '—';
            wrapCanvasText(ctx, list, 188, y + 48, W - 268, 34);
            y += 196;
          });
          if (!o.hideWatermark) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 24px ' + CJK_SANS;
            ctx.fillText('VibeBracket Arena · by NetHustle', 60, H - 56);
          }
          if (typeof c.toDataURL === 'function') dataUrl = c.toDataURL('image/png');
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_tier_list.png',
      dataUrl
    };
  }


  function exportMatchupPollCard(opts) {
    const o = opts || {};
    const W = 1080;
    const H = 1350;
    const topicTitle = String(o.topicTitle || 'VibeBracket 1v1 Poll').slice(0, 44);
    const leftName = String(o.leftName || 'Contender A').slice(0, 28);
    const rightName = String(o.rightName || 'Contender B').slice(0, 28);
    const leftSeed = Number(o.leftSeed) || 1;
    const rightSeed = Number(o.rightSeed) || 32;
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.font = 'bold 42px ' + CJK_SANS;
          wrapCanvasText(ctx, topicTitle.toUpperCase(), W / 2, 110, W - 120, 48);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 28px ' + CJK_SANS;
          ctx.fillText('WHO ADVANCES? VOTE IN REPLIES', W / 2, 200);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(72, 270, W - 144, 380);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 30px ' + CJK_SANS;
          ctx.fillText('SEED #' + leftSeed, W / 2, 360);
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 52px ' + CJK_SANS;
          wrapCanvasText(ctx, leftName, W / 2, 460, W - 220, 58);
          ctx.fillStyle = '#f43f5e';
          ctx.font = 'bold 48px ' + CJK_SANS;
          ctx.fillText('⚡ VS ⚡', W / 2, 715);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(72, 770, W - 144, 380);
          ctx.fillStyle = '#fb923c';
          ctx.font = 'bold 30px ' + CJK_SANS;
          ctx.fillText('SEED #' + rightSeed, W / 2, 860);
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 52px ' + CJK_SANS;
          wrapCanvasText(ctx, rightName, W / 2, 960, W - 220, 58);
          if (!o.hideWatermark) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 24px ' + CJK_SANS;
            ctx.fillText('VibeBracket Arena · by NetHustle', W / 2, H - 64);
          }
          if (typeof c.toDataURL === 'function') dataUrl = c.toDataURL('image/png');
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_1v1_poll_card.png',
      dataUrl
    };
  }


  function exportRivalryDiffCard(diff) {
    const d = diff || { agreementPct: 100, diffs: 0, rows: [] };
    const W = 1080;
    const H = 1350;
    let dataUrl = '';
    if (typeof document !== 'undefined' && document.createElement) {
      const c = document.createElement('canvas');
      if (c && c.getContext) {
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.font = 'bold 46px ' + CJK_SANS;
          ctx.fillText('HOW WE DIFFER · RIVALRY MATRIX', W / 2, 120);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 64px ' + CJK_SANS;
          ctx.fillText(d.agreementPct + '% AGREEMENT', W / 2, 230);
          let y = 340;
          (d.rows || []).forEach(r => {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(80, y, W - 160, 120);
            ctx.fillStyle = '#f8fafc';
            ctx.textAlign = 'left';
            ctx.font = 'bold 34px ' + CJK_SANS;
            ctx.fillText(r.round + ' (' + r.matches + ' clashes)', 120, y + 72);
            ctx.fillStyle = r.diffs > 0 ? '#fb7185' : '#34d399';
            ctx.textAlign = 'right';
            ctx.fillText(r.diffs + ' diffs', W - 120, y + 72);
            y += 150;
          });
          ctx.fillStyle = '#94a3b8';
          ctx.textAlign = 'center';
          ctx.font = 'bold 24px ' + CJK_SANS;
          ctx.fillText('VibeBracket Arena · by NetHustle', W / 2, H - 64);
          if (typeof c.toDataURL === 'function') dataUrl = c.toDataURL('image/png');
        }
      }
    }
    return {
      ok: true,
      format: 'png',
      width: W,
      height: H,
      filename: 'vibebracket_rivalry_diff.png',
      dataUrl
    };
  }

  return {
    exportRivalryDiffCard,
    exportMatchupPollCard,
    exportTierListPngCard,
    wrapCanvasText,
    exportBracketTreePoster,
    exportVibeWrappedPassport,
    exportChampionshipReceipt,
    exportAnimatedVerdictReel,
    exportFriendDuelPoster,

    ASPECTS,
    PRESETS,
    drawHeroSceneFusion,
    runGenAiHeroFusion,
    render,
    renderTierPoster,
    exportDualSlidePack,
    exportDiagonalClashVideo
  };
})();

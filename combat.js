/* =========================================================================
   LUNCH FIGHTER — High-Impact Motion Graphics Combat & Audio Engine
   10-second choreographed arcade battles. Outcome remains an independent
   cryptographically fair 50:50 draw decided by app.js.
   ========================================================================= */

const CombatSound = (() => {
  let enabled = true;
  let ctx = null;
  let noiseBuf = null;

  function ensureCtx() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    // Pre-generate 1-second white noise buffer for punches, whooshes, and explosions
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  async function unlock() {
    if (!enabled) return;
    const c = ensureCtx();
    if (c && c.state === 'suspended') {
      try { await c.resume(); } catch {}
    }
  }

  function tone(c, t, type, f0, f1, dur, gainPeak, dest) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(22, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(c, t, filterType, freq0, freq1, q, dur, gainPeak) {
    if (!noiseBuf) return;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const flt = c.createBiquadFilter();
    flt.type = filterType;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(freq0, t);
    if (freq1 !== freq0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, freq1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainPeak, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function play(kind) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
      return;
    }
    const t = c.currentTime;

    switch (kind) {
      case 'start': {
        // Boxing ring bell clang + punchy sub
        tone(c, t, 'triangle', 980, 960, 0.45, 0.09);
        tone(c, t, 'sine', 1470, 1450, 0.35, 0.06);
        tone(c, t, 'sine', 210, 85, 0.16, 0.10);
        break;
      }
      case 'whoosh': {
        noise(c, t, 'bandpass', 650, 2200, 2.2, 0.11, 0.045);
        break;
      }
      case 'hit': {
        tone(c, t, 'sine', 165, 42, 0.14, 0.16);
        tone(c, t, 'sawtooth', 260, 68, 0.08, 0.05);
        noise(c, t, 'bandpass', 1800, 520, 1.2, 0.09, 0.12);
        break;
      }
      case 'heavy': {
        tone(c, t, 'sine', 140, 32, 0.22, 0.22);
        tone(c, t, 'triangle', 220, 50, 0.16, 0.11);
        noise(c, t, 'lowpass', 2400, 340, 0.8, 0.16, 0.16);
        break;
      }
      case 'launch': {
        tone(c, t, 'sine', 150, 520, 0.18, 0.11);
        tone(c, t, 'sine', 130, 38, 0.16, 0.18);
        noise(c, t, 'bandpass', 900, 3200, 1.8, 0.18, 0.11);
        break;
      }
      case 'counter': {
        tone(c, t, 'triangle', 1280, 1760, 0.14, 0.09);
        tone(c, t, 'sine', 150, 34, 0.22, 0.22);
        noise(c, t, 'bandpass', 2400, 480, 1.0, 0.14, 0.15);
        break;
      }
      case 'clash': {
        tone(c, t, 'sawtooth', 940, 620, 0.18, 0.07);
        tone(c, t, 'triangle', 1520, 1180, 0.22, 0.08);
        noise(c, t, 'highpass', 1800, 900, 1.5, 0.16, 0.12);
        break;
      }
      case 'block': {
        tone(c, t, 'triangle', 680, 460, 0.11, 0.08);
        tone(c, t, 'sine', 1120, 880, 0.09, 0.05);
        noise(c, t, 'highpass', 2200, 1400, 2.0, 0.06, 0.07);
        break;
      }
      case 'dodge': {
        noise(c, t, 'highpass', 1400, 4200, 1.6, 0.11, 0.06);
        tone(c, t, 'sine', 520, 980, 0.08, 0.04);
        break;
      }
      case 'charge': {
        tone(c, t, 'sawtooth', 180, 760, 0.45, 0.055);
        tone(c, t, 'triangle', 360, 1140, 0.45, 0.05);
        noise(c, t, 'bandpass', 400, 2600, 2.4, 0.42, 0.06);
        break;
      }
      case 'finish': {
        tone(c, t, 'sine', 120, 24, 0.46, 0.28);
        tone(c, t, 'sawtooth', 190, 34, 0.36, 0.11);
        noise(c, t, 'lowpass', 3200, 220, 0.7, 0.38, 0.22);
        tone(c, t + 0.06, 'triangle', 880, 640, 0.26, 0.07);
        break;
      }
      case 'ko': {
        tone(c, t, 'triangle', 1020, 990, 0.42, 0.09);
        tone(c, t + 0.15, 'triangle', 1020, 990, 0.55, 0.10);
        tone(c, t, 'sine', 110, 40, 0.28, 0.14);
        break;
      }
      case 'champion': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          tone(c, t + idx * 0.09, 'triangle', freq, freq, 0.34, 0.085);
          tone(c, t + idx * 0.09, 'sine', freq * 0.5, freq * 0.5, 0.32, 0.05);
        });
        break;
      }
    }
  }

  const btn = document.getElementById('sound-toggle');
  if (btn) {
    btn.onclick = async () => {
      try {
        const c = ensureCtx();
        if (!c) throw Error('No WebAudio');
        enabled = !enabled;
        if (enabled && c.state === 'suspended') await c.resume();
        btn.textContent = enabled ? '효과음 켜짐' : '효과음 꺼짐';
        btn.setAttribute('aria-pressed', String(enabled));
        if (enabled) play('start');
      } catch {
        enabled = false;
        btn.textContent = '효과음 사용 불가';
      }
    };
  }

  return { play, unlock };
})();

const Combat = (() => {
  const el = id => document.getElementById(id);
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - (1 - clamp(t)) ** 3;
  const easeOutBack = t => {
    const c1 = 1.70158, c3 = c1 + 1;
    const x = clamp(t) - 1;
    return 1 + c3 * x * x * x + c1 * x * x;
  };
  const rand = n => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  };
  const randF = (min, max) => min + (rand(10000) / 10000) * (max - min);

  // Preload sprite sheet images for canvas ghost afterimage rendering
  const SpriteCache = new Map();
  function getSheetImage(src) {
    const key = src || 'combat-sprites.png';
    if (!SpriteCache.has(key)) {
      const img = new Image();
      img.src = key;
      SpriteCache.set(key, img);
    }
    return SpriteCache.get(key);
  }
  ['combat-sprites.png', 'food-fighters-a.png', 'food-fighters-b.png', 'yukhoe-fighter.png', 'jokbal-fighter.png', 'neutral-fighter.png'].forEach(getSheetImage);

  // Offscreen scratch canvas for color-tinted ghost sprites
  const ghostScratch = document.createElement('canvas');
  ghostScratch.width = 256;
  ghostScratch.height = 256;
  const ghostCtx = ghostScratch.getContext('2d');

  // Engine state
  let rafId = null;
  let lastFrameTs = 0;
  let mode = 'idle'; // 'idle' | 'fighting' | 'ko'
  let matchStartTs = 0;
  let combatElapsed = 0;
  let idleTime = 0;
  let hitStopLeft = 0;
  let hitStopTarget = -1;
  let impactFlashMs = 0;
  let impactInvertMs = 0;
  let crowdExcite = 0;
  let stageHeat = 0;
  let finisherChargeActive = false;
  let finisherAttacker = 0;
  let winner = 0;
  let onEnd = null;
  let lastCall = '';
  let motion = true;
  let events = [];
  let players = [];
  let airborne = [0, 0];

  // Camera state
  const cam = {
    x: 0, y: 0, zoom: 1,
    targetX: 0, targetY: 0, targetZoom: 1,
    trauma: 0, shakeX: 0, shakeY: 0, shakeRot: 0,
    kickX: 0, kickY: 0
  };

  // VFX pools
  let ghosts = [];
  let slashes = [];
  let rings = [];
  let particles = [];
  let shields = [];
  let popups = [];
  let scorchMarks = [];
  let confetti = [];
  let ambientMotes = [];
  let speedlineIntensity = 0;
  let speedlineColor = '#20231f';

  // Canvas references
  let W = 720, H = 360, DPR = 1;
  let bgCtx = null, fgCtx = null, scrCtx = null;

  function resizeCanvases() {
    const stage = el('fight-stage');
    if (!stage) return;
    W = stage.clientWidth || 720;
    H = stage.clientHeight || 360;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    for (const id of ['vfx-bg', 'vfx-fg', 'vfx-screen']) {
      const c = el(id);
      if (!c) continue;
      if (c.width !== Math.round(W * DPR) || c.height !== Math.round(H * DPR)) {
        c.width = Math.round(W * DPR);
        c.height = Math.round(H * DPR);
      }
    }
    bgCtx = el('vfx-bg')?.getContext('2d') || null;
    fgCtx = el('vfx-fg')?.getContext('2d') || null;
    scrCtx = el('vfx-screen')?.getContext('2d') || null;
  }

  window.addEventListener('resize', () => {
    if (rafId !== null) resizeCanvases();
  });

  function getBaseBottom() {
    return W <= 540 ? 26 : 36;
  }

  function getFighterMetrics(i) {
    const p = players[i];
    const actor = el('fighter-' + p.side);
    const fw = actor?.offsetWidth || clamp(W * 0.3, 140, 220);
    const baseBottom = getBaseBottom();
    const cx = W * (p.x / 100);
    const feetY = H - baseBottom - p.jump;
    const groundY = H - baseBottom + 4;
    const centerY = feetY - fw * 0.48;
    return { cx, feetY, groundY, centerY, fw };
  }

  function getTheme(food) {
    return food.theme || { color: '#ff5c29', glow: '#ffad42', spark: '#fff0a6', move: '점심 왕좌 필살기' };
  }

  function say(text) {
    if (lastCall !== text) {
      el('message').textContent = text;
      lastCall = text;
    }
  }

  function updateHp(i, value, jolt = false) {
    const p = players[i];
    const prev = p.hp;
    p.hp = Math.max(0, Math.round(value));
    const fill = el('hp-' + p.side);
    const delay = el('hp-delay-' + p.side);
    const label = el('hp-label-' + p.side);
    fill.style.width = p.hp + '%';
    fill.classList.toggle('critical', p.hp < 30);
    delay.style.width = p.hp + '%';
    label.textContent = p.hp + ' HP';
    if (jolt && p.hp < prev && motion) {
      const hud = el('hud-' + p.side);
      hud.classList.remove('hud-jolt');
      void hud.offsetWidth;
      hud.classList.add('hud-jolt');
    }
  }

  function updatePower(i, value) {
    const p = players[i];
    p.power = clamp(value, 0, 100);
    const fill = el('power-' + p.side);
    const label = el('power-label-' + p.side);
    const row = fill?.closest('.power-row');
    if (fill) fill.style.width = Math.round(p.power) + '%';
    if (row) row.classList.toggle('maxed', p.power >= 99);
    if (label) label.textContent = p.power >= 99 ? 'MAX!' : 'SUPER';
  }

  function updateComboBadge(i, count) {
    const badge = el('combo-' + players[i].side);
    if (!badge) return;
    if (count >= 2) {
      badge.innerHTML = `<strong>${count}</strong><span>HIT COMBO</span>`;
      badge.classList.add('visible');
      badge.classList.remove('pop');
      void badge.offsetWidth;
      badge.classList.add('pop');
    } else {
      badge.classList.remove('visible', 'pop');
    }
  }

  function showCutIn(attackerIdx) {
    const cutin = el('finisher-cutin');
    if (!cutin) return;
    const p = players[attackerIdx];
    const theme = getTheme(p.food);
    cutin.style.setProperty('--cutin-color', theme.color);
    cutin.classList.toggle('from-right', attackerIdx === 1);
    const portrait = el('cutin-portrait');
    const sheet = p.food.custom ? 'neutral-fighter.png' : (p.food.sheet || 'combat-sprites.png');
    const cols = p.food.custom || p.food.spriteCols === 3 ? 3 : 6;
    const rows = p.food.custom || p.food.spriteCols === 3 ? 2 : (p.food.spriteRows ?? 8);
    const rowIdx = p.food.custom || p.food.spriteCols === 3 ? 0 : (p.food.spriteRow ?? p.food.id);
    const py = rows > 1 ? (rowIdx * 100 / (rows - 1)) : 0;
    portrait.style.backgroundImage = `url('${sheet}')`;
    portrait.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
    portrait.style.backgroundPosition = `0% ${py}%`;
    el('cutin-name').textContent = p.food.name;
    el('cutin-move').textContent = `${theme.move}!!`;
    cutin.classList.add('active');
  }

  function hideCutIn() {
    el('finisher-cutin')?.classList.remove('active');
  }

  function applyPose(i, frame, x, jump = 0, tilt = 0, sx = 1, sy = 1) {
    const p = players[i];
    const actor = el('fighter-' + p.side);
    if (!actor) return;
    const actualJump = Math.max(jump, airborne[i] || 0);
    let actualFrame = frame;
    if (actualFrame === 0 && airborne[i] > 5) actualFrame = 4;

    p.x = x;
    p.jump = motion ? actualJump : 0;
    p.frame = actualFrame;
    p.lean = motion ? tilt : 0;
    p.sx = motion ? sx : 1;
    p.sy = motion ? sy : 1;

    const baseBottom = getBaseBottom();
    actor.style.left = x + '%';
    actor.style.bottom = (baseBottom + p.jump) + 'px';
    actor.style.setProperty('--dir', i === 0 ? '1' : '-1');
    actor.style.setProperty('--lean', p.lean + 'deg');
    actor.style.setProperty('--sx', p.sx);
    actor.style.setProperty('--sy', p.sy);

    // Hit-stop high-frequency vibration on struck fighter
    if (hitStopLeft > 0 && hitStopTarget === i && motion) {
      actor.style.setProperty('--jx', randF(-7, 7).toFixed(1) + 'px');
      actor.style.setProperty('--jy', randF(-5, 5).toFixed(1) + 'px');
    } else {
      actor.style.setProperty('--jx', '0px');
      actor.style.setProperty('--jy', '0px');
    }

    const sprite = actor.querySelector('.combat-sprite');
    if (sprite) {
      if (p.food.custom || p.food.spriteCols === 3) {
        sprite.style.backgroundPosition = `${(actualFrame % 3) * 50}% ${actualFrame < 3 ? 0 : 100}%`;
      } else {
        const rows = p.food.spriteRows ?? 8;
        const row = p.food.spriteRow ?? p.food.id;
        sprite.style.backgroundPosition = `${actualFrame * 20}% ${(row * 100) / (rows - 1)}%`;
      }
    }
    actor.dataset.pose = ['idle', 'punch', 'kick', 'guard', 'hit', 'down'][actualFrame];
  }

  /* ================= VFX SPAWNERS ================= */

  function spawnGhost(i, colorOverride = null, alpha = 0.55, ttl = 200) {
    if (!motion || !players[i]) return;
    const p = players[i];
    const m = getFighterMetrics(i);
    const theme = getTheme(p.food);
    ghosts.push({
      food: p.food,
      frame: p.frame,
      cx: m.cx,
      feetY: m.feetY,
      fw: m.fw,
      dir: i === 0 ? 1 : -1,
      lean: p.lean,
      sx: p.sx,
      sy: p.sy,
      color: colorOverride || theme.glow,
      alpha,
      age: 0,
      ttl
    });
  }

  function spawnSlash(x, y, dir, kind, theme, scale = 1) {
    if (!motion) return;
    slashes.push({
      x, y, dir, kind,
      color: theme.color,
      glow: theme.glow,
      spark: theme.spark,
      scale,
      age: 0,
      ttl: kind === 'finisher' ? 380 : kind === 'uppercut' ? 280 : 210
    });
  }

  function spawnRing(x, y, maxR, color, lineWidth = 5, ttl = 260, elliptical = false) {
    if (!motion) return;
    rings.push({ x, y, maxR, color, lineWidth, age: 0, ttl, elliptical });
  }

  function spawnShield(x, y, dir, ttl = 250) {
    if (!motion) return;
    shields.push({ x, y, dir, age: 0, ttl });
  }

  function spawnPopup(x, y, text, opts = {}) {
    popups.push({
      x, y,
      vx: opts.vx ?? randF(-32, 32),
      vy: opts.vy ?? -105,
      text,
      color: opts.color || '#ffffff',
      stroke: opts.stroke || '#20231f',
      size: opts.size || 26,
      age: 0,
      ttl: opts.ttl || 680
    });
  }

  function spawnDust(x, y, dir, count = 6, scale = 1) {
    if (!motion) return;
    for (let k = 0; k < count; k++) {
      particles.push({
        kind: 'dust',
        x: x + randF(-18, 18),
        y: y + randF(-6, 4),
        vx: -dir * randF(30, 140) + randF(-35, 35),
        vy: randF(-75, -18),
        r: randF(7, 16) * scale,
        color: '#e2e9d2',
        age: 0,
        ttl: randF(240, 440)
      });
    }
  }

  function spawnSparks(x, y, dir, count, theme, power = 1, isBlock = false) {
    if (!motion) return;
    const cols = isBlock
      ? ['#ffffff', '#8cecff', '#34c6f4']
      : ['#ffffff', theme.spark, theme.glow, theme.color];
    for (let k = 0; k < count; k++) {
      const ang = isBlock
        ? randF(-Math.PI * 0.85, Math.PI * 0.85) + (dir > 0 ? Math.PI : 0)
        : randF(-Math.PI, Math.PI);
      const spd = randF(170, 520) * power;
      particles.push({
        kind: 'spark',
        x, y,
        vx: Math.cos(ang) * spd + (isBlock ? 0 : dir * 90 * power),
        vy: Math.sin(ang) * spd - randF(30, 120),
        len: randF(10, 26) * power,
        w: randF(2.2, 4.5),
        color: cols[rand(cols.length)],
        age: 0,
        ttl: randF(220, 480),
        gravity: 980
      });
    }
    // Star burst spikes
    const spikes = isBlock ? 5 : Math.round(7 + 5 * power);
    for (let k = 0; k < spikes; k++) {
      const ang = (Math.PI * 2 * k) / spikes + randF(-0.22, 0.22);
      particles.push({
        kind: 'spike',
        x, y,
        ang,
        dist: randF(26, 68) * power,
        width: randF(4, 9) * power,
        color: isBlock ? '#8cecff' : (k % 2 === 0 ? '#ffffff' : theme.glow),
        age: 0,
        ttl: 170 + power * 70
      });
    }
  }

  function spawnScorch(x, y, rx = 44) {
    scorchMarks.push({ x, y, rx, age: 0, ttl: 2600 });
  }

  function spawnConfetti(count = 65, burstX = null) {
    if (!motion) return;
    const palette = ['#ff5c29', '#d8ef6a', '#ffd54a', '#48d2ff', '#ffffff', '#ff75a0'];
    for (let k = 0; k < count; k++) {
      const originX = burstX !== null ? burstX + randF(-60, 60) : randF(W * 0.1, W * 0.9);
      const originY = burstX !== null ? H * 0.42 : randF(-20, H * 0.25);
      confetti.push({
        x: originX,
        y: originY,
        vx: burstX !== null ? randF(-280, 280) : randF(-75, 75),
        vy: burstX !== null ? randF(-360, -90) : randF(40, 150),
        w: randF(6, 12),
        h: randF(4, 8),
        rot: randF(0, Math.PI * 2),
        vrot: randF(-9, 9),
        color: palette[rand(palette.length)],
        age: 0,
        ttl: randF(1900, 3200)
      });
    }
  }

  function addCameraTrauma(amount, kickX = 0, kickY = 0) {
    if (!motion) return;
    cam.trauma = Math.min(1.0, cam.trauma + amount);
    cam.kickX += kickX;
    cam.kickY += kickY;
  }

  function initAmbientMotes() {
    ambientMotes = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.78,
      r: 1.5 + Math.random() * 2.5,
      vy: 0.015 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2
    }));
  }

  /* ================= CANVAS RENDERERS ================= */

  function renderBg(dtSec) {
    if (!bgCtx) return;
    const ctx = bgCtx;
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const floorTop = H * 0.72;
    const midX = players.length === 2 ? W * ((players[0].x + players[1].x) / 200) : W * 0.5;

    // 1. Dynamic sky / backdrop gradient (heats subtly near climax & finisher)
    const sky = ctx.createLinearGradient(0, 0, 0, floorTop);
    if (finisherChargeActive) {
      sky.addColorStop(0, '#cfd8bc');
      sky.addColorStop(1, '#bcc9a4');
    } else if (stageHeat > 0.2) {
      sky.addColorStop(0, '#ebe8d1');
      sky.addColorStop(1, '#dde3c4');
    } else {
      sky.addColorStop(0, '#eef3e3');
      sky.addColorStop(1, '#e1e9d1');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorTop);

    // 2. Soft overhead arena spotlights tracking fighter midpoint
    const spotShift = (midX - W * 0.5) * 0.45;
    for (const offset of [-W * 0.22, W * 0.22]) {
      const topX = W * 0.5 + offset * 0.7;
      const botX = W * 0.5 + offset * 0.35 + spotShift;
      const grad = ctx.createLinearGradient(topX, 0, botX, floorTop + 40);
      grad.addColorStop(0, finisherChargeActive ? 'rgba(255, 224, 130, 0.24)' : 'rgba(255, 255, 240, 0.32)');
      grad.addColorStop(1, 'rgba(255, 255, 240, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - 38, 0);
      ctx.lineTo(topX + 38, 0);
      ctx.lineTo(botX + 135, floorTop + 45);
      ctx.lineTo(botX - 135, floorTop + 45);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Distant stadium banner & bouncing silhouette crowd
    const crowdBounce = Math.abs(Math.sin(idleTime * 9)) * crowdExcite * 7;
    ctx.fillStyle = '#d3ddc0';
    ctx.fillRect(0, floorTop - 44, W, 44);
    // Subtle championship banner rail
    ctx.fillStyle = '#c4d2ae';
    ctx.fillRect(0, floorTop - 46, W, 6);
    // Stylized cheering crowd heads along horizon
    ctx.fillStyle = '#c0cea9';
    const step = 28;
    for (let x = -10; x < W + 20; x += step) {
      const wave = Math.sin(idleTime * 6 + x * 0.08) * (1.2 + crowdExcite * 4.5);
      const h = 16 + ((x * 13) % 9) + crowdBounce * ((x / step) % 2 === 0 ? 1 : 0.6) + Math.max(0, wave);
      ctx.beginPath();
      ctx.arc(x, floorTop - h, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 10, floorTop - h, 20, h);
    }

    // 4. Perspective fighting ring floor
    const fl = ctx.createLinearGradient(0, floorTop, 0, H);
    fl.addColorStop(0, '#c8d7b0');
    fl.addColorStop(0.5, '#d5e2bf');
    fl.addColorStop(1, '#c3d3a9');
    ctx.fillStyle = fl;
    ctx.fillRect(0, floorTop, W, H - floorTop);

    // Arena floor center glow
    const glow = ctx.createRadialGradient(midX, floorTop + (H - floorTop) * 0.45, 10, midX, floorTop + (H - floorTop) * 0.45, W * 0.42);
    glow.addColorStop(0, finisherChargeActive ? 'rgba(255, 164, 66, 0.25)' : 'rgba(255, 255, 230, 0.35)');
    glow.addColorStop(1, 'rgba(255, 255, 230, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, floorTop, W, H - floorTop);

    // Horizon ring border line
    ctx.strokeStyle = '#92a57a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, floorTop);
    ctx.lineTo(W, floorTop);
    ctx.stroke();

    // Perspective receding floor grid lines
    ctx.strokeStyle = 'rgba(130, 154, 102, 0.32)';
    ctx.lineWidth = 1.2;
    const vanishX = W * 0.5;
    const vanishY = floorTop - 165;
    for (let i = -7; i <= 7; i++) {
      const bx = vanishX + i * (W / 9.5);
      const t = (floorTop - vanishY) / (H - vanishY);
      const tx = lerp(vanishX, bx, t);
      ctx.beginPath();
      ctx.moveTo(tx, floorTop);
      ctx.lineTo(bx, H);
      ctx.stroke();
    }
    for (let r = 1; r <= 3; r++) {
      const py = floorTop + ((r / 4) ** 1.35) * (H - floorTop);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(W, py);
      ctx.stroke();
    }

    // Center ring emblem oval on floor
    ctx.save();
    ctx.strokeStyle = 'rgba(116, 139, 89, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, floorTop + (H - floorTop) * 0.52, W * 0.16, (H - floorTop) * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 5. Floor scorch / skid marks
    for (let i = scorchMarks.length - 1; i >= 0; i--) {
      const s = scorchMarks[i];
      s.age += dtSec * 1000;
      if (s.age >= s.ttl) { scorchMarks.splice(i, 1); continue; }
      const a = (1 - s.age / s.ttl) * 0.32;
      ctx.save();
      ctx.fillStyle = `rgba(48, 56, 38, ${a})`;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.rx, s.rx * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Ambient floating dust/steam motes
    ctx.fillStyle = 'rgba(255, 255, 245, 0.45)';
    for (const m of ambientMotes) {
      m.y -= m.vy * dtSec;
      if (m.y < 0.04) { m.y = 0.74; m.x = Math.random(); }
      const mx = m.x * W + Math.sin(idleTime * 1.4 + m.phase) * 14;
      const my = m.y * H;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Fighter ground contact shadows + charging/winner aura rings
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      const m = getFighterMetrics(i);
      const scale = Math.max(0.42, 1 - p.jump / 170);
      const rx = m.fw * 0.34 * scale;
      const ry = Math.max(6, m.fw * 0.065 * scale);
      const shGrad = ctx.createRadialGradient(m.cx, m.groundY, 2, m.cx, m.groundY, rx);
      shGrad.addColorStop(0, `rgba(42, 56, 28, ${0.38 * scale})`);
      shGrad.addColorStop(1, 'rgba(42, 56, 28, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(m.cx, m.groundY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Charging energy aura behind finisher attacker or glowing halo under winner
      if ((finisherChargeActive && finisherAttacker === i) || (mode === 'ko' && winner === i)) {
        const theme = getTheme(p.food);
        const pulse = 0.85 + 0.2 * Math.sin(idleTime * 18);
        ctx.save();
        ctx.strokeStyle = theme.glow;
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.ellipse(m.cx, m.groundY, m.fw * 0.44 * pulse, m.fw * 0.11 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Rising aura columns
        const auraGrad = ctx.createRadialGradient(m.cx, m.centerY, 8, m.cx, m.centerY, m.fw * 0.72);
        auraGrad.addColorStop(0, theme.glow + '66');
        auraGrad.addColorStop(0.55, theme.color + '26');
        auraGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(m.cx, m.centerY, m.fw * 0.72 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 8. Sprite Ghost Afterimages (drawn behind live fighters!)
    for (let i = ghosts.length - 1; i >= 0; i--) {
      const g = ghosts[i];
      g.age += dtSec * 1000;
      if (g.age >= g.ttl) { ghosts.splice(i, 1); continue; }
      const img = getSheetImage(g.food.custom ? 'neutral-fighter.png' : (g.food.sheet || 'combat-sprites.png'));
      if (!img.complete || img.naturalWidth === 0) continue;

      const is3x2 = g.food.custom || g.food.spriteCols === 3;
      const cols = is3x2 ? 3 : 6;
      const rows = is3x2 ? 2 : (g.food.spriteRows ?? 8);
      const cellW = img.naturalWidth / cols;
      const cellH = img.naturalHeight / rows;
      const col = is3x2 ? (g.frame % 3) : g.frame;
      const row = is3x2 ? (g.frame < 3 ? 0 : 1) : (g.food.spriteRow ?? g.food.id);

      // Tint sprite frame onto scratch canvas (with slight inset crop to prevent cell-edge bleed)
      const padX = cellW * 0.025;
      const padTop = cellH * 0.02;
      const padBot = cellH * 0.045;
      ghostCtx.clearRect(0, 0, 256, 256);
      ghostCtx.globalCompositeOperation = 'source-over';
      ghostCtx.drawImage(
        img,
        col * cellW + padX,
        row * cellH + padTop,
        cellW - padX * 2,
        cellH - padTop - padBot,
        0, 0, 256, 256
      );
      ghostCtx.globalCompositeOperation = 'source-atop';
      ghostCtx.fillStyle = g.color;
      ghostCtx.fillRect(0, 0, 256, 256);
      ghostCtx.globalCompositeOperation = 'source-over';

      const alpha = (1 - g.age / g.ttl) * g.alpha;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(g.cx, g.feetY - g.fw * 0.12);
      ctx.scale(g.dir * g.sx, g.sy);
      ctx.rotate((g.lean * Math.PI) / 180);
      ctx.drawImage(ghostScratch, -g.fw / 2, -g.fw * 0.88, g.fw, g.fw);
      ctx.restore();
    }

    ctx.restore();
  }

  function renderFg(dtSec) {
    if (!fgCtx) return;
    const ctx = fgCtx;
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Expanding shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dtSec * 1000;
      if (r.age >= r.ttl) { rings.splice(i, 1); continue; }
      const p = easeOutCubic(r.age / r.ttl);
      const rad = 10 + (r.maxR - 10) * p;
      ctx.save();
      ctx.globalAlpha = (1 - r.age / r.ttl) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, r.lineWidth * (1 - p * 0.72));
      ctx.beginPath();
      if (r.elliptical) {
        ctx.ellipse(r.x, r.y, rad, rad * 0.28, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 2. Kinetic Slash / Punch / Uppercut Arcs
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.age += dtSec * 1000;
      if (s.age >= s.ttl) { slashes.splice(i, 1); continue; }
      const t = s.age / s.ttl;
      const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      const grow = easeOutCubic(Math.min(1, t * 2.2));

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.dir, 1);
      ctx.globalAlpha = clamp(alpha);

      if (s.kind === 'punch') {
        // Directional Mach punch shock-cone + core flare
        const reach = (56 + grow * 34) * s.scale;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 11 * (1 - t * 0.65) * s.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-18 * s.scale, 0, reach, -0.58, 0.58);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5 * (1 - t * 0.5) * s.scale;
        ctx.beginPath();
        ctx.arc(-16 * s.scale, 0, reach * 0.96, -0.45, 0.45);
        ctx.stroke();

        // Speed thrust streaks
        ctx.strokeStyle = s.spark;
        ctx.lineWidth = 2.5;
        for (const dy of [-18, 0, 18]) {
          ctx.beginPath();
          ctx.moveTo(-26 * s.scale, dy * s.scale);
          ctx.lineTo((reach - 8) * (0.7 + grow * 0.35), dy * 0.5 * s.scale);
          ctx.stroke();
        }
      } else if (s.kind === 'kick' || s.kind === 'finisher') {
        // Sweeping tapered crescent moon slash ribbon
        const rad = (s.kind === 'finisher' ? 105 : 74) * (0.75 + grow * 0.32) * s.scale;
        const startA = -1.35 + t * 0.45;
        const endA = 0.95 + t * 0.25;

        // Outer glow stroke
        ctx.strokeStyle = s.color;
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = s.kind === 'finisher' ? 22 : 12;
        ctx.lineWidth = (s.kind === 'finisher' ? 26 : 16) * (1 - t * 0.55) * s.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-18 * s.scale, 6 * s.scale, rad, startA, endA);
        ctx.stroke();

        // Mid vibrant glow
        ctx.strokeStyle = s.glow;
        ctx.lineWidth = (s.kind === 'finisher' ? 14 : 9) * (1 - t * 0.5) * s.scale;
        ctx.beginPath();
        ctx.arc(-15 * s.scale, 6 * s.scale, rad * 0.97, startA + 0.12, endA - 0.08);
        ctx.stroke();

        // Hot white core
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (s.kind === 'finisher' ? 6 : 3.8) * (1 - t * 0.45) * s.scale;
        ctx.beginPath();
        ctx.arc(-13 * s.scale, 6 * s.scale, rad * 0.95, startA + 0.22, endA - 0.14);
        ctx.stroke();
      } else if (s.kind === 'uppercut') {
        // Rising tornado vortex crescent
        const h = (90 + grow * 50) * s.scale;
        ctx.strokeStyle = s.color;
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 14 * (1 - t * 0.6) * s.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, 38);
        ctx.quadraticCurveTo(42 * s.scale, 6, 12 * s.scale, -h * 0.72);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.lineWidth = 4.5 * (1 - t * 0.5) * s.scale;
        ctx.beginPath();
        ctx.moveTo(-10, 32);
        ctx.quadraticCurveTo(36 * s.scale, 4, 12 * s.scale, -h * 0.68);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Hexagonal Guard Shields
    for (let i = shields.length - 1; i >= 0; i--) {
      const sh = shields[i];
      sh.age += dtSec * 1000;
      if (sh.age >= sh.ttl) { shields.splice(i, 1); continue; }
      const t = sh.age / sh.ttl;
      const alpha = (1 - t) * 0.95;
      const r = 46 + easeOutCubic(t) * 18;
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.scale(sh.dir, 1);
      ctx.globalAlpha = alpha;
      // Glowing arc barrier
      ctx.strokeStyle = '#4ad8ff';
      ctx.shadowColor = '#4ad8ff';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-16, 0, r, -1.05, 1.05);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-16, 0, r * 0.9, -0.9, 0.9);
      ctx.stroke();
      // Mini hex cells
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(190, 246, 255, 0.85)';
      ctx.lineWidth = 1.6;
      for (const [hx, hy] of [[18, -22], [26, 0], [18, 22]]) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = hx + Math.cos(a) * 10;
          const py = hy + Math.sin(a) * 10;
          k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Particles (sparks, dust puffs, impact star spikes)
    const groundFloor = H - getBaseBottom() + 6;
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.age += dtSec * 1000;
      if (pt.age >= pt.ttl) { particles.splice(i, 1); continue; }
      const t = pt.age / pt.ttl;

      if (pt.kind === 'spark') {
        pt.vy += pt.gravity * dtSec;
        pt.x += pt.vx * dtSec;
        pt.y += pt.vy * dtSec;
        if (pt.y > groundFloor) {
          pt.y = groundFloor;
          pt.vy *= -0.45;
          pt.vx *= 0.72;
        }
        const spd = Math.hypot(pt.vx, pt.vy) || 1;
        const tail = Math.min(pt.len, spd * 0.045) * (1 - t * 0.5);
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = pt.w * (1 - t * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - (pt.vx / spd) * tail, pt.y - (pt.vy / spd) * tail);
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === 'dust') {
        pt.x += pt.vx * dtSec;
        pt.y += pt.vy * dtSec;
        pt.vx *= 0.92;
        pt.vy *= 0.94;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.62;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.65 + t * 0.95), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === 'spike') {
        const p = easeOutCubic(t);
        const inner = 8 + p * pt.dist * 0.45;
        const outer = 16 + p * pt.dist * 1.45;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.ang);
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(inner, -pt.width * 0.45 * (1 - t));
        ctx.lineTo(outer, 0);
        ctx.lineTo(inner, pt.width * 0.45 * (1 - t));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. Floating Kinetic Damage Numbers & Callouts
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.age += dtSec * 1000;
      if (pop.age >= pop.ttl) { popups.splice(i, 1); continue; }
      const t = pop.age / pop.ttl;
      pop.x += pop.vx * dtSec;
      pop.y += pop.vy * dtSec;
      pop.vy += 280 * dtSec;
      const scale = t < 0.16 ? easeOutBack(t / 0.16) : 1;
      const alpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;

      ctx.save();
      ctx.translate(pop.x, pop.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = clamp(alpha);
      ctx.font = `900 italic ${pop.size}px 'Black Han Sans', 'Noto Sans KR', sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, pop.size * 0.18);
      ctx.strokeStyle = pop.stroke;
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function renderScreen(dtSec) {
    if (!scrCtx) return;
    const ctx = scrCtx;
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Anime Radial Speedlines (during rushes, counters, climax, and finisher!)
    if (motion && speedlineIntensity > 0.02) {
      const cx = W * 0.5;
      const cy = H * 0.48;
      const maxR = Math.hypot(W, H) * 0.62;
      const count = Math.round(28 + speedlineIntensity * 34);
      ctx.save();
      ctx.globalAlpha = clamp(speedlineIntensity * 0.48);
      ctx.fillStyle = speedlineColor;
      const seed = Math.floor(idleTime * 24);
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + ((seed * 37 + i * 19) % 100) * 0.0012;
        const inner = maxR * (0.48 + ((i * 23 + seed * 11) % 30) * 0.01 - speedlineIntensity * 0.14);
        const spread = 0.012 + ((i * 7) % 5) * 0.003;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a - spread) * maxR, cy + Math.sin(a - spread) * maxR);
        ctx.lineTo(cx + Math.cos(a + spread) * maxR, cy + Math.sin(a + spread) * maxR);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Dramatic Finisher / Climax Vignette
    if (finisherChargeActive || stageHeat > 0.3) {
      const strength = finisherChargeActive ? 0.34 : (stageHeat - 0.3) * 0.22;
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.24, W * 0.5, H * 0.5, W * 0.65);
      vig.addColorStop(0, 'rgba(32, 35, 31, 0)');
      vig.addColorStop(1, `rgba(24, 28, 22, ${strength})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Crisp Anime Impact Frame Flash
    if (motion && impactFlashMs > 0) {
      const alpha = clamp(impactFlashMs / 110) * 0.72;
      ctx.fillStyle = `rgba(255, 252, 236, ${alpha})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 4. Celebratory Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.age += dtSec * 1000;
      if (c.age >= c.ttl) { confetti.splice(i, 1); continue; }
      c.vy += 320 * dtSec;
      c.vx *= 0.985;
      c.x += c.vx * dtSec;
      c.y += c.vy * dtSec;
      c.rot += c.vrot * dtSec;
      const alpha = c.age > c.ttl - 500 ? (c.ttl - c.age) / 500 : 1;
      ctx.save();
      ctx.globalAlpha = clamp(alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * (0.4 + 0.6 * Math.abs(Math.cos(c.rot * 1.5))));
      ctx.restore();
    }

    ctx.restore();
  }

  function updateCamera(dtSec) {
    const camEl = el('stage-camera');
    if (!camEl) return;
    if (!motion) {
      camEl.style.transform = '';
      return;
    }

    const smooth = 1 - Math.exp(-8.5 * dtSec);
    cam.x = lerp(cam.x, cam.targetX, smooth);
    cam.y = lerp(cam.y, cam.targetY, smooth);
    cam.zoom = lerp(cam.zoom, cam.targetZoom, smooth);

    // Damped impact kick & trauma shake
    cam.kickX *= Math.exp(-16 * dtSec);
    cam.kickY *= Math.exp(-16 * dtSec);
    cam.trauma = Math.max(0, cam.trauma - 2.6 * dtSec);
    const shakePow = cam.trauma * cam.trauma;
    cam.shakeX = (Math.random() * 2 - 1) * 18 * shakePow;
    cam.shakeY = (Math.random() * 2 - 1) * 13 * shakePow;
    cam.shakeRot = (Math.random() * 2 - 1) * 1.6 * shakePow;

    const tx = cam.x + cam.kickX + cam.shakeX;
    const ty = cam.y + cam.kickY + cam.shakeY;
    camEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)}) rotate(${cam.shakeRot.toFixed(3)}deg)`;
  }

  /* ================= MATCH CHOREOGRAPHY ================= */

  function generateEvents(winIdx) {
    const list = [];
    let at = 460 + rand(200);
    let actor = rand(2);
    let lastMotif = -1;

    const add = (time, a, type, response = 'hit', extra = {}) => {
      if (time > 8280) return;
      list.push({
        at: time,
        a,
        type,
        response,
        launch: false,
        air: false,
        clash: false,
        counter: false,
        heavy: false,
        rush: false,
        final: false,
        applied: false,
        whooshed: false,
        ghostCount: 0,
        damage: 0,
        speed: 0.95 + rand(30) / 100,
        grounded: rand(2) === 0,
        ...extra
      });
    };

    while (at < 7950) {
      let motif = rand(7);
      if (motif === lastMotif) motif = (motif + 1 + rand(6)) % 7;
      lastMotif = motif;

      if (motif === 0) {
        // Clean single exchange
        add(at, actor, ['punch', 'kick', 'uppercut'][rand(3)], ['hit', 'hit', 'block', 'dodge'][rand(4)]);
        at += 610 + rand(240);
        actor = rand(2);
      } else if (motif === 1) {
        // Multi-hit Rush Combo (2-4 hits)
        const count = 2 + rand(3);
        for (let i = 0; i < count; i++) {
          const isLast = i === count - 1;
          add(at, actor, i === 0 ? 'punch' : ['punch', 'kick'][rand(2)], isLast && rand(4) === 0 ? 'block' : 'hit', {
            speed: 1.18 + rand(25) / 100,
            rush: true,
            heavy: isLast && count >= 3
          });
          at += 275 + rand(110);
        }
        at += 220 + rand(200);
        actor = 1 - actor;
      } else if (motif === 2) {
        // Uppercut Launch -> Air Juggle Kick!
        add(at, actor, 'uppercut', 'hit', { launch: true, heavy: true, speed: 1.02 });
        add(at + 340 + rand(80), actor, 'kick', 'hit', { air: true, rush: true, heavy: true, speed: 1.12 });
        at += 1080 + rand(200);
        actor = 1 - actor;
      } else if (motif === 3) {
        // Feint -> Perfect Dodge -> Instant Counter!
        add(at, actor, rand(2) ? 'punch' : 'kick', 'dodge', { speed: 1.2 });
        at += 290 + rand(90);
        actor = 1 - actor;
        add(at, actor, rand(2) ? 'punch' : 'uppercut', 'hit', { counter: true, heavy: true, speed: 1.28 });
        at += 680 + rand(200);
      } else if (motif === 4) {
        // Heavy Jump Kick / Power Slam
        add(at, actor, 'kick', rand(4) ? 'hit' : 'block', { grounded: false, heavy: true, speed: 0.92 });
        at += 740 + rand(240);
        actor = rand(2);
      } else if (motif === 5) {
        // CLASH! Simultaneous Double-Strike!
        add(at, actor, 'punch', 'clash', { clash: true, speed: 1.08 });
        at += 640 + rand(220);
        actor = rand(2);
      } else {
        // Guard Pressure -> Guard Breakthrough!
        add(at, actor, 'punch', 'block', { speed: 1.2, rush: true });
        at += 270;
        add(at, actor, 'kick', 'hit', { heavy: true, rush: true, speed: 1.1 });
        at += 660 + rand(200);
        actor = 1 - actor;
      }
    }

    // Final Strike Event (after dramatic 8420..9160 buildup & cut-in!)
    list.push({
      at: 9160,
      a: winIdx,
      type: ['kick', 'uppercut', 'punch'][rand(3)],
      response: 'hit',
      launch: false,
      air: false,
      clash: false,
      counter: false,
      heavy: true,
      rush: true,
      final: true,
      applied: false,
      whooshed: false,
      ghostCount: 0,
      damage: 0,
      speed: 1.0,
      grounded: false
    });

    // Allocate damage proportionally across actual damaging hits.
    // Loser reaches 0 HP strictly on the finishing blow; winner ends with 14..38 HP.
    for (let target = 0; target < 2; target++) {
      const hits = list.filter(e => e.a !== target && e.response !== 'dodge' && e.response !== 'clash');
      const total = target === winIdx ? 62 + rand(24) : 100;
      const weights = hits.map(e =>
        e.final ? 4.4 :
        e.response === 'block' ? 0.16 :
        e.counter ? 1.85 :
        e.air ? 1.6 :
        e.heavy ? 1.45 : 1.0
      );
      const sum = weights.reduce((a, b) => a + b, 0) || 1;
      let assigned = 0;
      hits.forEach((e, idx) => {
        e.damage = idx === hits.length - 1 ? total - assigned : Math.max(1, Math.floor((total * weights[idx]) / sum));
        assigned += e.damage;
      });
    }

    return list;
  }

  /* ================= MAIN LOOP ================= */

  function stepFight(dtMs, dtSec) {
    // Handle hit-stop freeze frames (world VFX & camera shake keep updating for crisp feel!)
    if (hitStopLeft > 0) {
      hitStopLeft = Math.max(0, hitStopLeft - dtMs);
      // Keep hit-target jittering during hit-stop
      for (let i = 0; i < 2; i++) {
        applyPose(i, players[i].frame, players[i].x, players[i].jump, players[i].lean, players[i].sx, players[i].sy);
      }
      if (hitStopLeft === 0) {
        hitStopTarget = -1;
      }
      return;
    }

    // Slow-motion knockdown after the Final Strike lands!
    const finalEvt = events[events.length - 1];
    const inSlowMo = finalEvt && finalEvt.applied && combatElapsed < 10000;
    const timeScale = inSlowMo ? 0.56 : 1.0;
    combatElapsed = Math.min(10000, combatElapsed + dtMs * timeScale);

    const elapsed = combatElapsed;
    const secLeft = Math.ceil((10000 - elapsed) / 1000);
    const cdEl = el('countdown');
    cdEl.innerHTML = `${secLeft}<span>SECONDS</span>`;
    cdEl.classList.toggle('urgent', secLeft <= 3 && secLeft > 0);
    el('arena').classList.toggle('climax', secLeft <= 3);

    // Stage tension heat ramps smoothly in final 3.5 seconds
    stageHeat = clamp((elapsed - 6500) / 3000);
    if (stageHeat > 0.25) {
      speedlineIntensity = Math.max(speedlineIntensity, stageHeat * 0.45);
      speedlineColor = '#20231f';
    }

    // Hide FIGHT! banner cleanly after 620ms
    el('versus').hidden = elapsed > 620;

    // Entry dash dust puffs
    if (elapsed > 90 && elapsed < 360 && rand(3) === 0) {
      spawnDust(W * 0.24, H - getBaseBottom(), 1, 1, 0.7);
      spawnDust(W * 0.76, H - getBaseBottom(), -1, 1, 0.7);
    }

    // Finisher buildup & Anime Cut-In (8220ms .. 9160ms)
    if (elapsed >= 8220 && elapsed < 9160) {
      if (!finisherChargeActive) {
        finisherChargeActive = true;
        finisherAttacker = winner;
        updatePower(winner, 100);
        showCutIn(winner);
        CombatSound.play('charge');
        const wm = getFighterMetrics(winner);
        const wTheme = getTheme(players[winner].food);
        spawnRing(wm.cx, wm.centerY, 125, wTheme.glow, 6, 360, false);
        spawnRing(wm.cx, wm.groundY, 110, wTheme.color, 5, 340, true);
        speedlineColor = wTheme.color;
        say(`${players[winner].food.name}, 필살기 「${wTheme.move}」 발동 준비!!`);
      }
      speedlineIntensity = Math.max(speedlineIntensity, 0.92);
      // Camera zooms dynamically toward the charging winner
      const wm = getFighterMetrics(winner);
      cam.targetX = (W * 0.5 - wm.cx) * 0.26;
      cam.targetY = -6;
      cam.targetZoom = 1.18;
      // Converging energy sparks into winner
      if (rand(2) === 0) {
        const wTheme = getTheme(players[winner].food);
        const ang = randF(0, Math.PI * 2);
        const rad = randF(75, 130);
        particles.push({
          kind: 'spark',
          x: wm.cx + Math.cos(ang) * rad,
          y: wm.centerY + Math.sin(ang) * rad,
          vx: -Math.cos(ang) * 340,
          vy: -Math.sin(ang) * 340,
          len: 18,
          w: 3,
          color: rand(2) ? wTheme.glow : '#ffffff',
          age: 0,
          ttl: 240,
          gravity: 0
        });
      }
    } else if (finisherChargeActive && elapsed >= 9160) {
      finisherChargeActive = false;
      hideCutIn();
    }

    // Compute base fighting stances
    const entry = easeOutCubic(elapsed / 560);
    const base = [20 + entry * 14, 80 - entry * 14];
    airborne = [0, 0];

    for (const e of events) {
      if (e.launch) {
        const ft = (elapsed - e.at) * e.speed - 210;
        if (ft > 0 && ft < 920) {
          airborne[1 - e.a] = Math.sin((Math.PI * ft) / 920) * 84;
          // Floor bounce dust right as launched fighter lands
          if (ft > 870 && !e.bounced) {
            e.bounced = true;
            const dm = getFighterMetrics(1 - e.a);
            spawnDust(dm.cx, dm.groundY, e.a === 0 ? 1 : -1, 7, 1.1);
            spawnRing(dm.cx, dm.groundY, 55, '#a8ba8d', 3, 240, true);
          }
        }
      }
    }

    // Reset per-frame fighter classes & idle breathing pose
    players.forEach((p, i) => {
      const actor = el('fighter-' + p.side);
      actor.classList.remove('hit-flash', 'impact-invert', 'blocking', 'charging', 'dodging', 'on-top');
      if (finisherChargeActive && finisherAttacker === i) {
        actor.classList.add('charging', 'on-top');
      }
      const breathe = Math.sin(elapsed / 230 + i * 2.1);
      const bob = Math.abs(Math.sin(elapsed / 160 + i)) * 3.5;
      const chargePose = finisherChargeActive && finisherAttacker === i ? 3 : 0;
      const chargeSquash = finisherChargeActive && finisherAttacker === i ? 0.92 : 1 + breathe * 0.025;
      applyPose(i, chargePose, base[i] + breathe * 0.7, bob, breathe * 1.8, 1 / Math.sqrt(chargeSquash), chargeSquash);
    });

    let activeZoom = 1.03 + stageHeat * 0.04;
    let activeFocusX = 0;

    // Evaluate choreography events
    for (const e of events) {
      const raw = (elapsed - e.at) * e.speed;
      if (raw < 0) continue;

      const a = e.a;
      const d = 1 - a;
      const dir = a === 0 ? 1 : -1;
      const contact = e.final ? 190 : 205;
      const hold = e.final ? 120 : e.heavy || e.counter ? 55 : 30;
      const age = raw < contact ? raw : raw < contact + hold ? contact : raw - hold;
      const aTheme = getTheme(players[a].food);
      const dTheme = getTheme(players[d].food);

      // Attack launch whoosh sound + dash dust
      if (!e.whooshed && raw >= 60) {
        e.whooshed = true;
        CombatSound.play('whoosh');
        const am = getFighterMetrics(a);
        spawnDust(am.cx, am.groundY, dir, e.final ? 9 : 4, e.final ? 1.3 : 0.85);
      }

      // === IMPACT CONTACT TRIGGER ===
      if (raw >= contact && !e.applied) {
        e.applied = true;
        const am = getFighterMetrics(a);
        const dm = getFighterMetrics(d);
        const hitX = lerp(am.cx, dm.cx, 0.56);
        const hitY = Math.min(am.centerY, dm.centerY) - (e.type === 'kick' ? 14 : 2);

        if (e.response === 'clash') {
          // Mutual Clash!
          CombatSound.play('clash');
          updatePower(a, players[a].power + 14);
          updatePower(d, players[d].power + 14);
          spawnSlash(hitX - 10, hitY, 1, 'punch', aTheme, 1.05);
          spawnSlash(hitX + 10, hitY, -1, 'punch', dTheme, 1.05);
          spawnRing(hitX, hitY, 95, '#ffffff', 6, 260);
          spawnRing(hitX, hitY, 125, '#ffd54a', 4, 320);
          spawnSparks(hitX, hitY, 0, 22, { color: '#ff5c29', glow: '#ffd54a', spark: '#ffffff' }, 1.25);
          spawnPopup(hitX, hitY - 34, 'CLASH!!', { color: '#ffe347', size: 30, vy: -120 });
          addCameraTrauma(0.55, 0, -6);
          hitStopLeft = 85;
          hitStopTarget = -1;
          impactFlashMs = 70;
          crowdExcite = 1.0;
          speedlineIntensity = Math.max(speedlineIntensity, 0.78);
          say(`정면 충돌!! ${players[a].food.name} vs ${players[d].food.name} 불꽃 튀는 격돌!`);
        } else if (e.response === 'dodge') {
          // Perfect Dodge!
          CombatSound.play('dodge');
          players[a].combo = 0;
          updateComboBadge(a, 0);
          updatePower(d, players[d].power + 12);
          spawnGhost(d, '#63e3ff', 0.75, 340);
          spawnDust(dm.cx, dm.groundY, -dir, 5, 0.8);
          spawnPopup(dm.cx, dm.centerY - 40, 'DODGE!', { color: '#7beaff', size: 23, vy: -95 });
          say(`${players[d].food.name}, 아슬아슬한 잔상 회피!`);
        } else if (e.response === 'block') {
          // Hexagonal Guard Shield!
          CombatSound.play('block');
          updateHp(d, players[d].hp - e.damage, false);
          players[a].combo = 0;
          updateComboBadge(a, 0);
          updatePower(d, players[d].power + 15);
          updatePower(a, players[a].power + 6);
          spawnShield(dm.cx - dir * dm.fw * 0.28, dm.centerY, -dir);
          spawnSparks(hitX, hitY, dir, 12, dTheme, 0.85, true);
          spawnRing(hitX, hitY, 58, '#7beaff', 4, 210);
          spawnPopup(hitX, hitY - 28, `GUARD -${e.damage}`, { color: '#8eeeff', size: 21, vy: -88 });
          addCameraTrauma(0.24, dir * 5, 0);
          hitStopLeft = 36;
          hitStopTarget = d;
          say(`${players[d].food.name}, 철벽 가드 성공!`);
        } else {
          // CLEAN HIT / COUNTER / LAUNCH / AIR HIT / FINAL STRIKE!
          updateHp(d, players[d].hp - e.damage, true);
          players[a].combo++;
          players[d].combo = 0;
          updateComboBadge(a, players[a].combo);
          updateComboBadge(d, 0);

          const powerGain = e.final ? 0 : (e.counter ? 22 : e.heavy ? 18 : 12);
          updatePower(a, players[a].power + powerGain);
          updatePower(d, players[d].power + 8);

          const soundKind = e.final ? 'finish' : e.counter ? 'counter' : e.launch ? 'launch' : e.heavy ? 'heavy' : 'hit';
          CombatSound.play(soundKind);

          const scale = e.final ? 1.55 : e.counter ? 1.25 : e.heavy ? 1.15 : 0.92;
          const slashKind = e.final ? 'finisher' : e.type;
          spawnSlash(hitX, hitY, dir, slashKind, aTheme, scale);
          spawnSparks(hitX, hitY, dir, e.final ? 42 : e.heavy ? 24 : 15, aTheme, scale);
          spawnRing(hitX, hitY, e.final ? 175 : e.heavy ? 105 : 70, aTheme.glow, e.final ? 8 : 5, e.final ? 420 : 250);
          if (e.final || e.counter || e.heavy) {
            spawnRing(hitX, hitY, e.final ? 230 : 140, '#ffffff', e.final ? 5 : 3, e.final ? 480 : 300);
            spawnScorch(dm.cx, dm.groundY, e.final ? 72 : 44);
            spawnDust(dm.cx, dm.groundY, -dir, e.final ? 12 : 6, e.final ? 1.4 : 1.0);
          }

          // Floating damage & dramatic callout
          if (e.final) {
            spawnPopup(hitX, hitY - 46, 'FINISH!!', {
              color: '#ffe44d',
              stroke: '#181a17',
              size: 40,
              vx: 0,
              vy: -135,
              ttl: 1150
            });
            spawnPopup(hitX, hitY - 4, `-${e.damage}!`, {
              color: '#ff6a33',
              stroke: '#181a17',
              size: 32,
              vx: dir * 24,
              vy: -95,
              ttl: 1050
            });
          } else {
            const dmgText = `-${e.damage}${e.heavy || e.counter ? '!' : ''}`;
            spawnPopup(hitX, hitY - 20, dmgText, {
              color: e.counter ? '#ff8f3a' : '#ffffff',
              size: e.counter || e.heavy ? 30 : 24,
              vy: -115,
              ttl: 680
            });
          }
          if (e.counter) {
            spawnPopup(hitX, hitY - 56, 'COUNTER!', { color: '#d8ef6a', size: 22, vy: -90 });
          } else if (e.air) {
            spawnPopup(hitX, hitY - 56, 'AIR HIT!', { color: '#ffd54a', size: 22, vy: -90 });
          } else if (e.launch) {
            spawnPopup(hitX, hitY - 56, 'LAUNCH!', { color: aTheme.spark, size: 22, vy: -95 });
          }

          // Hit-stop, anime impact frame flash, camera trauma, crowd bounce
          if (e.final) {
            hitStopLeft = 210;
            hitStopTarget = d;
            impactFlashMs = 155;
            impactInvertMs = 95;
            addCameraTrauma(1.0, dir * 18, -10);
            speedlineIntensity = 1.0;
            speedlineColor = aTheme.color;
            crowdExcite = 1.0;
            spawnConfetti(32, hitX);
            say(`${players[a].food.name} 필살기 「${aTheme.move}」 작렬!! 결정타!!`);
          } else if (e.counter) {
            hitStopLeft = 105;
            hitStopTarget = d;
            impactFlashMs = 95;
            impactInvertMs = 55;
            addCameraTrauma(0.68, dir * 13, -5);
            speedlineIntensity = Math.max(speedlineIntensity, 0.85);
            speedlineColor = aTheme.color;
            crowdExcite = 0.9;
            say(`${players[a].food.name}, 완벽한 카운터 반격!!`);
          } else if (e.heavy || e.launch || e.air) {
            hitStopLeft = 72;
            hitStopTarget = d;
            impactFlashMs = 55;
            addCameraTrauma(0.48, dir * 10, -4);
            speedlineIntensity = Math.max(speedlineIntensity, 0.55);
            speedlineColor = aTheme.color;
            crowdExcite = 0.72;
            say(`${players[a].food.name} ${e.air ? '공중 콤보 추가타!' : e.launch ? '호쾌한 띄우기 어퍼컷!' : '강력한 점프 킥!'}${players[a].combo > 1 ? ` (${players[a].combo}연타!)` : ''}`);
          } else {
            hitStopLeft = 42;
            hitStopTarget = d;
            addCameraTrauma(0.26, dir * 6, -2);
            crowdExcite = Math.max(crowdExcite, 0.35);
            say(`${players[a].food.name} ${e.type === 'kick' ? '빠른 로우킥!' : e.type === 'uppercut' ? '날카로운 어퍼컷!' : '직선 스트레이트!'}${players[a].combo > 1 ? ` ${players[a].combo}연속 타격!` : ''}`);
          }
        }
      }

      if (!e.final && raw > 620) continue;

      // === MOTION CHOREOGRAPHY FOR ATTACKER & DEFENDER ===
      const prep = clamp(age / 115);
      const strike = easeOutCubic((age - 115) / 90);
      const recover = easeOutCubic((age - 260) / 255);

      // Attacker lunge curve with squash/stretch anticipation!
      const lungeDist = e.final ? 17 : e.rush ? 13 : 11.5;
      const offset = age < 115
        ? -3.4 * Math.sin((prep * Math.PI) / 2)
        : age < 260
          ? -3.4 + (3.4 + lungeDist) * strike
          : lungeDist * (1 - recover);

      const frame = age < 115 ? 3 : age < 305 ? (e.type === 'kick' ? 2 : 1) : 0;
      const jump = e.air
        ? Math.sin(clamp((age - 40) / 480) * Math.PI) * 78
        : e.type === 'kick' && !e.grounded
          ? Math.sin(clamp((age - 75) / 420) * Math.PI) * 48
          : e.type === 'uppercut'
            ? Math.sin(clamp((age - 110) / 360) * Math.PI) * (e.final ? 56 : 26)
            : 0;

      // Dynamic squash-and-stretch
      let sx = 1, sy = 1;
      if (age < 115) {
        sx = 1 + 0.08 * prep;
        sy = 1 - 0.09 * prep;
      } else if (age < 260) {
        sx = 1 + 0.11 * (1 - strike * 0.5);
        sy = 1 - 0.07 * (1 - strike * 0.5);
      }

      const lean = age < 115 ? -9 * prep : (e.final ? 14 : 9) * (1 - recover);
      applyPose(a, frame, base[a] + dir * offset, jump, lean, sx, sy);
      el('fighter-' + players[a].side).classList.add('on-top');

      // Spawn trail ghosts during fast dashes, rushes, air kicks, counters, and finishers
      if ((e.rush || e.air || e.counter || e.final) && age >= 115 && age <= 285) {
        const expectedGhosts = e.final ? 5 : 3;
        const idx = Math.floor(((age - 115) / 170) * expectedGhosts);
        if (idx >= e.ghostCount && e.ghostCount < expectedGhosts) {
          e.ghostCount++;
          spawnGhost(a, aTheme.glow, e.final ? 0.65 : 0.45, e.final ? 260 : 185);
        }
      }

      // Camera tracks heavy strikes & finishers
      if (age >= 115 && age < 420) {
        if (e.final) {
          activeZoom = Math.max(activeZoom, 1.19);
          activeFocusX = dir * -22;
        } else if (e.counter || e.air || e.clash) {
          activeZoom = Math.max(activeZoom, 1.11);
        } else if (e.heavy) {
          activeZoom = Math.max(activeZoom, 1.07);
        }
      }

      // === DEFENDER REACTION ===
      if (e.response === 'clash') {
        // Both fighters mirror-lunge and bounce back!
        const cOffset = age < 115
          ? -3 * Math.sin((prep * Math.PI) / 2)
          : age < 220
            ? -3 + 12 * strike
            : 9 * (1 - easeOutCubic((age - 220) / 140)) - 7 * Math.sin(clamp((age - 220) / 260) * Math.PI);
        applyPose(d, age < 260 ? 1 : 3, base[d] - dir * cOffset, 0, age < 220 ? 8 : -8 * (1 - recover), 1.05, 0.96);
      } else if (age >= 105) {
        const hitAge = Math.max(0, age - contact);
        const reaction = easeOutCubic(hitAge / 95);
        const returning = easeOutCubic((hitAge - 130) / 180);
        const hit = raw >= contact;
        const dodge = e.response === 'dodge';

        let dx = 0;
        let fall = 0;
        let targetFrame = 0;
        let dTilt = 0;
        let dSx = 1, dSy = 1;

        if (dodge) {
          dx = 9.5 * Math.sin(clamp((age - 105) / 420) * Math.PI);
          targetFrame = 3;
          dTilt = -10;
          el('fighter-' + players[d].side).classList.add('dodging');
        } else if (e.response === 'block') {
          dx = hit ? 3.2 * reaction * (1 - returning) : 0;
          targetFrame = 3;
          dSx = hit ? 0.92 : 1;
          dSy = hit ? 1.05 : 1;
          if (hit) el('fighter-' + players[d].side).classList.add('blocking');
        } else if (hit) {
          if (e.final) {
            // Dramatic slow-mo knockout flight + floor bounce!
            const flyP = clamp(hitAge / 420);
            dx = 24 * easeOutCubic(flyP);
            if (flyP < 0.72) {
              fall = Math.sin((flyP / 0.72) * Math.PI) * 88;
            } else {
              // Secondary floor bounce!
              const bP = (flyP - 0.72) / 0.28;
              fall = Math.sin(bP * Math.PI) * 22;
              if (!e.koBounced) {
                e.koBounced = true;
                const dm = getFighterMetrics(d);
                spawnDust(dm.cx, dm.groundY, -dir, 10, 1.3);
                spawnRing(dm.cx, dm.groundY, 85, '#9eb084', 4, 280, true);
                addCameraTrauma(0.38, 0, 8);
              }
            }
            targetFrame = hitAge > 210 ? 5 : 4;
            dTilt = -(22 * Math.min(1, hitAge / 150));
          } else {
            dx = (e.heavy || e.counter ? 8.5 : 5.5) * reaction * (1 - returning);
            targetFrame = age > 490 ? 0 : 4;
            dTilt = -(e.heavy ? 18 : 13) * reaction * (1 - returning);
            dSx = 1 - 0.1 * reaction * (1 - returning);
            dSy = 1 + 0.1 * reaction * (1 - returning);
          }

          if (raw < contact + hold + 65) {
            el('fighter-' + players[d].side).classList.add('hit-flash');
          }
          if (impactInvertMs > 0) {
            el('fighter-' + players[d].side).classList.add('impact-invert');
          }
        }

        applyPose(d, targetFrame, base[d] + dir * dx, fall, dTilt, dSx, dSy);
      }
    }

    // Smooth camera tracking
    if (!finisherChargeActive) {
      const midPct = (players[0].x + players[1].x) / 2;
      cam.targetX = ((50 - midPct) / 100) * W * 0.45 + activeFocusX;
      cam.targetY = airborne[0] > 15 || airborne[1] > 15 ? 10 : 0;
      cam.targetZoom = activeZoom;
    }

    // === K.O. FINISH ===
    if (elapsed >= 10000) {
      mode = 'ko';
      airborne = [0, 0];
      finisherChargeActive = false;
      hideCutIn();
      cam.targetX = 0;
      cam.targetY = 0;
      cam.targetZoom = 1.04;
      cdEl.classList.remove('urgent');
      cdEl.innerHTML = '0<span>SECONDS</span>';

      const loser = 1 - winner;
      applyPose(loser, 5, loser ? 82 : 18, 0, 0, 1, 1);
      applyPose(winner, 0, winner ? 60 : 40, 0, 0, 1, 1);

      players.forEach(p => {
        el('fighter-' + p.side).classList.remove('hit-flash', 'impact-invert', 'blocking', 'charging', 'dodging');
      });
      el('fighter-' + players[winner].side).classList.add('victorious', 'on-top');
      updateComboBadge(0, 0);
      updateComboBadge(1, 0);

      const vs = el('versus');
      vs.textContent = 'K.O.!';
      vs.className = 'versus ko-stamp';
      vs.hidden = false;

      const wm = getFighterMetrics(winner);
      spawnConfetti(52, wm.cx);
      spawnRing(wm.cx, wm.centerY, 150, '#ffd54a', 6, 480);
      CombatSound.play('ko');

      const done = onEnd;
      onEnd = null;
      done?.();
    }
  }

  function frameLoop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const rawDt = Math.min(48, Math.max(0, ts - lastFrameTs));
    lastFrameTs = ts;
    const dtSec = rawDt / 1000;
    idleTime += dtSec;

    // Decay transient screen effects
    impactFlashMs = Math.max(0, impactFlashMs - rawDt);
    impactInvertMs = Math.max(0, impactInvertMs - rawDt);
    crowdExcite = Math.max(0, crowdExcite - dtSec * 1.4);
    speedlineIntensity = Math.max(0, speedlineIntensity - dtSec * 2.2);

    if (mode === 'fighting') {
      stepFight(rawDt, dtSec);
    } else if (mode === 'idle' && players.length === 2) {
      // Subtle living idle breathing while READY
      players.forEach((p, i) => {
        const breathe = Math.sin(idleTime * 4.2 + i * 2.3);
        applyPose(i, 0, i ? 76 : 24, Math.abs(Math.sin(idleTime * 3.2 + i)) * 2.5, breathe * 1.4, 1 - breathe * 0.02, 1 + breathe * 0.02);
      });
      cam.targetX = 0;
      cam.targetY = 0;
      cam.targetZoom = 1;
    }

    updateCamera(dtSec);
    renderBg(dtSec);
    renderFg(dtSec);
    renderScreen(dtSec);

    rafId = requestAnimationFrame(frameLoop);
  }

  function ensureLoop() {
    if (rafId === null) {
      lastFrameTs = 0;
      rafId = requestAnimationFrame(frameLoop);
    }
  }

  /* ================= PUBLIC API ================= */

  function setup(a, b) {
    stop();
    motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    resizeCanvases();
    initAmbientMotes();

    mode = 'idle';
    combatElapsed = 0;
    hitStopLeft = 0;
    hitStopTarget = -1;
    impactFlashMs = 0;
    impactInvertMs = 0;
    crowdExcite = 0;
    stageHeat = 0;
    speedlineIntensity = 0;
    finisherChargeActive = false;
    airborne = [0, 0];
    ghosts = [];
    slashes = [];
    rings = [];
    particles = [];
    shields = [];
    popups = [];
    scorchMarks = [];
    confetti = [];

    cam.x = cam.y = cam.targetX = cam.targetY = 0;
    cam.zoom = cam.targetZoom = 1;
    cam.trauma = cam.kickX = cam.kickY = 0;

    players = [a, b].map((food, i) => ({
      food,
      side: i ? 'b' : 'a',
      hp: 100,
      power: 0,
      combo: 0,
      x: i ? 76 : 24,
      jump: 0,
      frame: 0,
      lean: 0,
      sx: 1,
      sy: 1
    }));

    players.forEach((p, i) => {
      const actor = el('fighter-' + p.side);
      const theme = getTheme(p.food);
      actor.className = 'fighter ' + (i ? 'right' : 'left');
      actor.style.setProperty('--aura', theme.glow);
      actor.innerHTML = `<div class="sprite-facing"><div class="combat-sprite ${p.food.custom ? 'neutral-combat' : ''}" style="${spriteStyle(p.food)}" role="img" aria-label="${escapeHTML(p.food.name)} 격투 캐릭터"></div></div>`;
      el('name-' + p.side).textContent = p.food.name;
      updateHp(i, 100, false);
      updatePower(i, 0);
      updateComboBadge(i, 0);
      applyPose(i, 0, i ? 76 : 24);
    });

    hideCutIn();
    el('combo-callout').textContent = '';
    const vs = el('versus');
    vs.className = 'versus';
    vs.textContent = 'VS';
    vs.hidden = false;
    el('fight-stage').className = 'fight-stage';
    say('준비 완료! 시작하면 결승까지 자동으로 진행됩니다.');
    ensureLoop();
  }

  function start(winIdx, callback) {
    if (mode === 'fighting') return;
    resizeCanvases();
    winner = winIdx;
    onEnd = callback;
    events = generateEvents(winIdx);
    combatElapsed = 0;
    hitStopLeft = 0;
    hitStopTarget = -1;
    finisherChargeActive = false;
    mode = 'fighting';

    const vs = el('versus');
    vs.textContent = 'FIGHT!';
    vs.className = 'versus slam';
    vs.hidden = false;

    spawnRing(W * 0.5, H * 0.48, 160, '#ff5c29', 7, 360);
    spawnRing(W * 0.5, H * 0.48, 210, '#d8ef6a', 4, 420);
    addCameraTrauma(0.32, 0, 0);
    CombatSound.play('start');
    say('공이 울렸다! 불꽃 튀는 10초 맞장 시작!');
    ensureLoop();
  }

  function celebrate(winnerFood) {
    if (!motion) return;
    spawnConfetti(85, null);
    setTimeout(() => { if (mode === 'ko') spawnConfetti(60, W * 0.5); }, 450);
    if (winnerFood) {
      const theme = getTheme(winnerFood);
      spawnRing(W * 0.5, H * 0.48, 240, theme.glow, 6, 560);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    mode = 'idle';
    onEnd = null;
    events = [];
    airborne = [0, 0];
    finisherChargeActive = false;
    hideCutIn();
  }

  return { setup, start, stop, celebrate };
})();

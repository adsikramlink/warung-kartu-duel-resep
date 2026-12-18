// render.js — the night-market table: awning, lamps, lanes, cards, floaters.
'use strict';
const W = 1280, H = 720;
const LANE_X = [34, 344, 654], LANE_W = 292;
const SIDE_X = 972, SIDE_W = 274;
const HAND_Y = 512, HAND_W = 164, HAND_H = 192;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px ' + (font || 'Georgia, serif');
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawBackdrop(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b1a12'); g.addColorStop(0.45, '#4a2c18'); g.addColorStop(1, '#241207');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // wooden table planks
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2;
  for (let y = 150; y < H; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,190,110,.06)';
  for (let y = 154; y < H; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // striped warung awning
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#b23a2a' : '#f3e2c2';
    ctx.beginPath();
    ctx.moveTo(i * 80, 0); ctx.lineTo(i * 80 + 80, 0); ctx.lineTo(i * 80 + 68, 34); ctx.lineTo(i * 80 + 12, 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 34, W, 5);
  // hanging lamps with a gentle sway
  [180, 480, 800, 1110].forEach((x, i) => {
    const sway = Math.sin(now / 900 + i * 1.7) * 5;
    const glow = ctx.createRadialGradient(x + sway, 78, 4, x + sway, 78, 120);
    glow.addColorStop(0, 'rgba(255,196,92,.55)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + sway, 78, 120, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1c0f08'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x + sway, 62); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x + sway, 74, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#8f2413'; ctx.beginPath(); ctx.arc(x + sway, 66, 16, Math.PI, 0); ctx.fill();
  });
}
function drawFamilyIcon(ctx, family, x, y, s, color) {
  const shape = FAMILIES[family].shape;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (shape === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.55, s * 0.8, 0, s);
    ctx.bezierCurveTo(-s * 0.55, s * 0.8, -s * 0.9, -s * 0.2, 0, -s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.32, s * 0.48, 0, 0, 7); ctx.fill();
  } else if (shape === 'bowl') {
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.55, s * 0.82, s * 1.1, s * 0.22);
    ctx.lineWidth = s * 0.18; ctx.lineCap = 'round';
    [-0.45, 0, 0.45].forEach((dx) => {
      ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.45);
      ctx.quadraticCurveTo(dx * s + s * 0.3, -s * 0.85, dx * s, -s * 1.15); ctx.stroke();
    });
  } else if (shape === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, s * 0.8); ctx.quadraticCurveTo(-s * 0.9, -s * 0.8, s * 0.9, -s * 0.9);
    ctx.quadraticCurveTo(s * 0.9, s * 0.8, -s * 0.8, s * 0.8); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.7); ctx.lineTo(s * 0.7, -s * 0.7); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.75, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.75, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawCardFace(ctx, card, x, y, w, h, opts) {
  opts = opts || {};
  const fam = FAMILIES[card.family];
  const age = card.bornAt ? Math.min(1, (performance.now() - card.bornAt) / 380) : 1;
  const lift = opts.selected ? -18 : 0;
  const scale = 0.7 + 0.3 * (1 - Math.pow(1 - age, 3));
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + lift);
  ctx.scale(scale, scale);
  ctx.rotate(opts.tilt || 0);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = opts.selected ? 26 : 12; ctx.shadowOffsetY = 7;
  roundRect(ctx, 0, 0, w, h, 14);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#fff7e6'); g.addColorStop(1, '#f3dfba');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 6 : 3; ctx.strokeStyle = opts.selected ? '#ffd23e' : fam.dark; ctx.stroke();
  // family banner
  ctx.save(); roundRect(ctx, 0, 0, w, h, 14); ctx.clip();
  ctx.fillStyle = fam.color; ctx.fillRect(0, 0, w, h * 0.30);
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  for (let i = -2; i < 7; i++) { ctx.beginPath(); ctx.arc(i * w * 0.22, h * 0.30, w * 0.11, 0, Math.PI); ctx.fill(); }
  ctx.restore();
  drawFamilyIcon(ctx, card.family, w / 2, h * 0.155, h * 0.105, '#ffffff');
  // coin cost, top-left
  ctx.fillStyle = '#ffcf3f'; ctx.beginPath(); ctx.arc(w * 0.16, h * 0.13, w * 0.135, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#9a6405'; ctx.stroke();
  text(ctx, String(card.cost), w * 0.16, h * 0.135, w * 0.19, '#5c3a00', 'center', '900', 'Arial, sans-serif');
  // rasa power, top-right
  ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.arc(w * 0.845, h * 0.13, w * 0.135, 0, 7); ctx.fill();
  text(ctx, String(card.power), w * 0.845, h * 0.135, w * 0.19, '#ffd98a', 'center', '900', 'Arial, sans-serif');
  // name + family + note
  const nameSize = w > 120 ? 21 : (card.name.length > 12 ? 12 : 15);
  text(ctx, card.name, w / 2, h * 0.43, nameSize, '#33200f', 'center', '900');
  text(ctx, fam.label + ' · ' + fam.english, w / 2, h * 0.55, w > 120 ? 14 : 11, fam.dark, 'center', '900', 'Arial, sans-serif');
  if (h > 130) text(ctx, card.note, w / 2, h * 0.68, 13, '#7a5a34', 'center', '400', 'Georgia, serif');
  // cost / power captions
  text(ctx, 'COIN', w * 0.24, h * 0.88, w > 120 ? 12 : 9, '#9a6405', 'center', '900', 'Arial, sans-serif');
  text(ctx, 'RASA', w * 0.76, h * 0.88, w > 120 ? 12 : 9, '#8f2413', 'center', '900', 'Arial, sans-serif');
  text(ctx, card.cost + ' 🪙'.replace(' 🪙', ''), w * 0.24, h * 0.79, w > 120 ? 24 : 17, '#5c3a00', 'center', '900', 'Arial, sans-serif');
  text(ctx, String(card.power), w * 0.76, h * 0.79, w > 120 ? 24 : 17, '#8f2413', 'center', '900', 'Arial, sans-serif');
  if (opts.dim) { ctx.fillStyle = 'rgba(40,25,15,.45)'; roundRect(ctx, 0, 0, w, h, 14); ctx.fill(); }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h, tilt) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt || 0); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  roundRect(ctx, 0, 0, w, h, 12); ctx.fillStyle = '#7c2d1e'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = '#f3dfba'; ctx.stroke();
  roundRect(ctx, 8, 8, w - 16, h - 16, 9); ctx.strokeStyle = 'rgba(243,223,186,.65)'; ctx.lineWidth = 2; ctx.stroke();
  drawFamilyIcon(ctx, 'gurih', w / 2, h / 2 - 8, w * 0.26, '#ffd98a');
  text(ctx, 'WARUNG', w / 2, h - 18, 13, '#f3dfba', 'center', '900', 'Arial, sans-serif');
  ctx.restore();
}
function drawLifeBar(ctx, x, y, w, life, label, color) {
  text(ctx, label, x, y - 16, 17, '#ffe9c4', 'left', '900', 'Arial, sans-serif');
  roundRect(ctx, x, y, w, 22, 11); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
  const frac = Math.max(0, Math.min(1, life / START_LIFE));
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 18, 9); ctx.fillStyle = color; ctx.fill(); }
  text(ctx, '♥ ' + Math.max(0, life) + ' / ' + START_LIFE, x + w / 2, y + 11, 17, '#ffffff', 'center', '900', 'Arial, sans-serif');
}
function drawAvatar(ctx, x, y, r, initials, bg) {
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#f3dfba'; ctx.stroke();
  text(ctx, initials, x, y + 1, r * 0.85, '#fff7e6', 'center', '900');
}

function drawLane(ctx, game, laneIndex, now) {
  const x = LANE_X[laneIndex], lane = LANES[laneIndex];
  const mine = lanePower(game.lanes[laneIndex].player);
  const hers = lanePower(game.lanes[laneIndex].rival);
  const winning = mine.total > hers.total, losing = mine.total < hers.total;
  roundRect(ctx, x, 196, LANE_W, 292, 18);
  ctx.fillStyle = 'rgba(24,12,6,.72)'; ctx.fill();
  ctx.lineWidth = winning ? 5 : 3;
  ctx.strokeStyle = winning ? '#ffd23e' : losing ? '#e5482e' : 'rgba(243,223,186,.5)';
  ctx.stroke();
  // lane header with both totals, readable at a glance
  text(ctx, lane.label, x + LANE_W / 2, 220, 27, '#ffe9c4', 'center', '900');
  text(ctx, lane.english + '  [' + lane.keyHint + ']', x + LANE_W / 2, 244, 14, '#d9b98a', 'center', '700', 'Arial, sans-serif');
  text(ctx, String(hers.total), x + 34, 220, 34, '#ff9d8a', 'center', '900', 'Arial, sans-serif');
  text(ctx, String(mine.total), x + LANE_W - 34, 220, 34, '#ffe27a', 'center', '900', 'Arial, sans-serif');
  text(ctx, 'SARI', x + 34, 244, 11, '#ff9d8a', 'center', '900', 'Arial, sans-serif');
  text(ctx, 'YOU', x + LANE_W - 34, 244, 11, '#ffe27a', 'center', '900', 'Arial, sans-serif');
  // rival cards (top row) and your cards (bottom row)
  game.lanes[laneIndex].rival.forEach((card, i) => {
    drawCardFace(ctx, card, x + 18 + i * 92, 258, 84, 104, { tilt: (i - 1) * 0.03 });
  });
  game.lanes[laneIndex].player.forEach((card, i) => {
    drawCardFace(ctx, card, x + 18 + i * 92, 372, 84, 104, { tilt: (1 - i) * 0.03 });
  });
  // empty slots
  for (let i = game.lanes[laneIndex].rival.length; i < LANE_CAPACITY; i++) {
    roundRect(ctx, x + 18 + i * 92, 258, 84, 104, 12);
    ctx.strokeStyle = 'rgba(243,223,186,.28)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (let i = game.lanes[laneIndex].player.length; i < LANE_CAPACITY; i++) {
    const pulse = game.selected >= 0 ? 0.45 + 0.3 * Math.sin(now / 180) : 0.28;
    roundRect(ctx, x + 18 + i * 92, 372, 84, 104, 12);
    ctx.strokeStyle = 'rgba(255,210,62,' + pulse + ')'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  // combo badges
  if (hers.comboName) {
    roundRect(ctx, x + LANE_W / 2 - 86, 338, 172, 26, 13); ctx.fillStyle = '#8f2413'; ctx.fill();
    text(ctx, hers.comboName, x + LANE_W / 2, 351, 15, '#ffe9c4', 'center', '900', 'Arial, sans-serif');
  }
  if (mine.comboName) {
    roundRect(ctx, x + LANE_W / 2 - 86, 452, 172, 26, 13); ctx.fillStyle = '#b8860b'; ctx.fill();
    text(ctx, '★ ' + mine.comboName, x + LANE_W / 2, 465, 15, '#ffffff', 'center', '900', 'Arial, sans-serif');
  }
}
function drawSidePanel(ctx, game) {
  roundRect(ctx, SIDE_X, 196, SIDE_W, 292, 18);
  ctx.fillStyle = 'rgba(24,12,6,.78)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(243,223,186,.5)'; ctx.stroke();
  text(ctx, 'ROUND ' + game.round, SIDE_X + SIDE_W / 2, 224, 26, '#ffe9c4', 'center', '900');
  text(ctx, 'Lanes won  YOU ' + game.wins.player + ' — ' + game.wins.rival + ' SARI', SIDE_X + SIDE_W / 2, 250, 15, '#d9b98a', 'center', '700', 'Arial, sans-serif');
  // recipe legend: colour + shape per family
  FAMILY_KEYS.forEach((key, i) => {
    const lx = SIDE_X + 34 + (i % 2) * 132, ly = 282 + Math.floor(i / 2) * 38;
    drawFamilyIcon(ctx, key, lx, ly, 13, FAMILIES[key].color);
    text(ctx, FAMILIES[key].label, lx + 22, ly, 15, '#ffe9c4', 'left', '900', 'Arial, sans-serif');
  });
  text(ctx, 'Pair = RESEP +3 · 3 flavours = +5', SIDE_X + SIDE_W / 2, 368, 14, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  // turn log
  ctx.strokeStyle = 'rgba(243,223,186,.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(SIDE_X + 18, 388); ctx.lineTo(SIDE_X + SIDE_W - 18, 388); ctx.stroke();
  game.log.slice(-4).forEach((line, i) => {
    text(ctx, line.length > 38 ? line.slice(0, 38) + '…' : line, SIDE_X + 20, 406 + i * 21, 13.5, '#e8d3ac', 'left', '400', 'Arial, sans-serif');
  });
  // end-turn button
  const ready = game.phase === 'player' && game.screen === 'play';
  roundRect(ctx, SIDE_X + 22, 500 - 64, SIDE_W - 44, 0, 0); // (kept layout anchor)
  const buttonLabel = ready ? '▶  END TURN  [Enter]' : (game.screen === 'play' ? '… Bu Sari is serving …' : 'DUEL OVER');
  drawButton(ctx, SIDE_X + 22, 428 + 64, SIDE_W - 44, 52, buttonLabel, ready ? '#c93b22' : '#5c4632');
}
function drawButton(ctx, x, y, w, h, label, color) {
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 16); ctx.fillStyle = color; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffe9c4'; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 21, '#ffffff', 'center', '900', 'Arial, sans-serif');
  return { x, y, w, h };
}
function drawTable(ctx, game, now) {
  drawBackdrop(ctx, now);
  if (game.shake > 0) { ctx.save(); ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake); }
  // header: rival left, title centre, you right
  drawAvatar(ctx, 66, 112, 34, 'S', '#8f2413');
  drawLifeBar(ctx, 112, 104, 300, game.rival.life, 'BU SARI · Warung Sebelah', '#e5482e');
  text(ctx, '🪙'.replace('🪙', 'Coins') + ' ' + game.rival.coins + '   ·   Deck ' + game.rival.deck.length, 112, 146, 16, '#ffd98a', 'left', '700', 'Arial, sans-serif');
  text(ctx, 'WARUNG KARTU · DUEL RESEP', 640, 56, 30, '#ffe9c4', 'center', '900');
  drawAvatar(ctx, 1214, 112, 34, 'Y', '#1f6b35');
  drawLifeBar(ctx, 868, 104, 300, game.player.life, 'YOU · Warung Kita', '#3fae5a');
  text(ctx, 'Coins ' + game.player.coins + '   ·   Deck ' + game.player.deck.length, 1168, 146, 16, '#ffd98a', 'right', '700', 'Arial, sans-serif');
  // rival hand: card backs, fanned
  game.rival.hand.forEach((card, i) => {
    drawCardBack(ctx, 512 + i * 54, 76 + Math.abs(i - 2) * 4, 64, 84, (i - 2) * 0.07);
  });
  text(ctx, 'Bu Sari\'s hand (' + game.rival.hand.length + ')', 640, 178, 15, '#ffcf9e', 'center', '700', 'Arial, sans-serif');
  // lanes + side panel
  for (let i = 0; i < 3; i++) drawLane(ctx, game, i, now);
  drawSidePanel(ctx, game);
  // your hand
  const n = game.player.hand.length;
  const totalW = n * HAND_W + (n - 1) * 14;
  const startX = Math.max(30, (960 - totalW) / 2);
  game.player.hand.forEach((card, i) => {
    const affordable = card.cost <= game.player.coins;
    drawCardFace(ctx, card, startX + i * (HAND_W + 14), HAND_Y, HAND_W, HAND_H, {
      selected: game.selected === i, dim: !affordable, tilt: (i - (n - 1) / 2) * 0.018,
    });
    text(ctx, String(i + 1), startX + i * (HAND_W + 14) + HAND_W / 2, HAND_Y + HAND_H + 13, 14, '#d9b98a', 'center', '900', 'Arial, sans-serif');
  });
  text(ctx, game.phase === 'player'
    ? (game.selected >= 0 ? 'Now click a lane (Q/W/E)' : 'Click a card — keys 1-7')
    : game.message, SIDE_X + SIDE_W / 2, 572, 16, '#ffe9c4', 'center', '700', 'Arial, sans-serif');
  text(ctx, 'Pair = RESEP +3', SIDE_X + SIDE_W / 2, 600, 15, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  text(ctx, '3 flavours = PESTA +5', SIDE_X + SIDE_W / 2, 624, 15, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  text(ctx, 'Lane lead = damage ♥', SIDE_X + SIDE_W / 2, 648, 15, '#ffd98a', 'center', '700', 'Arial, sans-serif');
  // floating damage numbers
  const t = performance.now();
  game.floaters = game.floaters.filter((f) => t - f.at < 1500);
  for (const f of game.floaters) {
    const k = (t - f.at) / 1500;
    ctx.globalAlpha = 1 - k;
    text(ctx, f.text, f.x, f.y - k * 64, f.size || 44, f.color, 'center', '900', 'Arial, sans-serif');
    ctx.globalAlpha = 1;
  }
  // spice particles
  game.particles = game.particles.filter((p) => t - p.at < 900);
  for (const p of game.particles) {
    const k = (t - p.at) / 900;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x + p.vx * k * 90, p.y + p.vy * k * 90 - k * 40, 5 - k * 3, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (game.shake > 0) { ctx.restore(); game.shake *= 0.86; if (game.shake < 0.4) game.shake = 0; }
}
function drawTitle(ctx, game, now) {
  drawBackdrop(ctx, now);
  // fanned hero cards
  const hero = [CARD_DEFS[5], CARD_DEFS[7], CARD_DEFS[17], CARD_DEFS[21]].map((d, i) => makeCard(d, 900 + i));
  hero.forEach((card, i) => {
    drawCardFace(ctx, card, 120 + i * 150, 300 + Math.abs(i - 1.5) * 26, 190, 238, { tilt: (i - 1.5) * 0.09 });
  });
  text(ctx, 'WARUNG KARTU', 640, 128, 92, '#ffe9c4', 'center', '900');
  text(ctx, '— DUEL RESEP —', 640, 196, 38, '#ffd23e', 'center', '900', 'Arial, sans-serif');
  text(ctx, 'Out-cook Bu Sari across Starter · Main · Dessert', 640, 242, 24, '#f3dfba', 'center', '400');
  // how to play panel
  roundRect(ctx, 800, 300, 410, 238, 20);
  ctx.fillStyle = 'rgba(24,12,6,.85)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  text(ctx, 'HOW TO PLAY', 1005, 334, 24, '#ffd23e', 'center', '900', 'Arial, sans-serif');
  const lines = [
    '1. Spend coins on ingredient cards.',
    '2. Serve them into 3 lanes: Pembuka,',
    '    Utama, Penutup (Q / W / E).',
    '3. Same flavour pair = RESEP +3.',
    '    Three flavours = PESTA RASA +5.',
    '4. Stronger lane deals its lead as',
    '    damage. First warung to 0 ♥ falls!',
  ];
  lines.forEach((line, i) => text(ctx, line, 832, 372 + i * 24, 18, '#ffe9c4', 'left', '400', 'Arial, sans-serif'));
  drawButton(ctx, 470, 592, 340, 66, '▶  START THE DUEL', '#c93b22');
  text(ctx, '24 recipe cards · 4 flavour families · AI rival Bu Sari · ♥ 20 vs 20', 640, 692, 17, '#d9b98a', 'center', '700', 'Arial, sans-serif');
}
function drawEnd(ctx, game, now, won) {
  drawTable(ctx, game, now);
  ctx.fillStyle = 'rgba(16,7,3,.78)'; ctx.fillRect(0, 0, W, H);
  if (won) {
    for (let i = 0; i < 70; i++) {
      const x = (i * 173 + Math.floor(now / 9) * (1 + i % 3)) % W;
      const y = (i * 97 + Math.floor(now / 4)) % H;
      ctx.fillStyle = ['#ffd23e', '#e5482e', '#3fae5a', '#e56aa0'][i % 4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(now / 300 + i); ctx.fillRect(-7, -3, 14, 6); ctx.restore();
    }
  }
  text(ctx, won ? '★ WARUNG KITA MENANG! ★' : 'WARUNG KITA TUMBANG', 640, 220, 68, won ? '#ffd23e' : '#ff9d8a', 'center', '900');
  text(ctx, won ? 'You win — Bu Sari bows to your recipes!' : 'You lose — Bu Sari keeps the corner spot…', 640, 286, 28, '#ffe9c4', 'center', '400');
  roundRect(ctx, 440, 330, 400, 132, 20);
  ctx.fillStyle = 'rgba(24,12,6,.9)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  text(ctx, 'Final life   YOU ♥ ' + Math.max(0, game.player.life) + '  —  ♥ ' + Math.max(0, game.rival.life) + ' SARI', 640, 372, 24, '#ffe9c4', 'center', '900', 'Arial, sans-serif');
  text(ctx, 'Rounds played: ' + game.round + '   ·   Lanes won: ' + game.wins.player + ' — ' + game.wins.rival, 640, 414, 20, '#d9b98a', 'center', '700', 'Arial, sans-serif');
  drawButton(ctx, 470, 510, 340, 66, '↻  PLAY AGAIN  [R]', won ? '#1f6b35' : '#c93b22');
}

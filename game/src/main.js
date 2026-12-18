// main.js — input (mouse + keyboard), turn flow, animation loop, screenshot scenes.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let game = createGame(20261218);
let busy = false;

function handCardAt(mx, my) {
  const n = game.player.hand.length;
  const totalW = n * HAND_W + (n - 1) * 14;
  const startX = Math.max(30, (960 - totalW) / 2);
  for (let i = n - 1; i >= 0; i--) {
    const x = startX + i * (HAND_W + 14);
    if (mx >= x && mx <= x + HAND_W && my >= HAND_Y - 20 && my <= HAND_Y + HAND_H) return i;
  }
  return -1;
}
function laneAt(mx, my) {
  if (my < 196 || my > 488) return -1;
  for (let i = 0; i < 3; i++) if (mx >= LANE_X[i] && mx <= LANE_X[i] + LANE_W) return i;
  return -1;
}
function inRect(mx, my, x, y, w, h) { return mx >= x && mx <= x + w && my >= y && my <= y + h; }

function tryPlaySelected(laneIndex) {
  if (game.selected < 0 || game.phase !== 'player' || busy) return;
  const card = game.player.hand[game.selected];
  const problem = playCard(game, 'player', game.selected, laneIndex);
  if (problem) { game.message = problem; pushLog(game, problem + '.'); return; }
  ensureAudio(); soundPlay(); soundCoin();
  burst(LANE_X[laneIndex] + LANE_W / 2, 430, FAMILIES[card.family].color);
  game.selected = -1;
}
function burst(x, y, color) {
  for (let i = 0; i < 16; i++) {
    game.particles.push({
      x, y, at: performance.now(), color,
      vx: Math.cos(i / 16 * 6.28), vy: Math.sin(i / 16 * 6.28),
    });
  }
}
function endTurn() {
  if (game.phase !== 'player' || busy || game.screen !== 'play') return;
  ensureAudio();
  busy = true;
  game.phase = 'rival';
  game.selected = -1;
  game.message = 'Bu Sari is serving…';
  setTimeout(() => {
    const moves = aiTakeTurn(game);
    if (moves.length) soundPlay();
    game.phase = 'clash';
    game.message = 'Lane clash!';
    setTimeout(() => {
      const clash = resolveClash(game);
      soundClash();
      if (clash.results.some((r) => r.player.combo || r.rival.combo)) soundCombo();
      game.shake = 9;
      clash.results.forEach((r) => {
        const cx = LANE_X[r.lane] + LANE_W / 2;
        if (r.winner === 'player') game.floaters.push({ text: '-' + r.diff + ' ♥', x: cx, y: 300, at: performance.now(), color: '#ff6b4a', size: 46 });
        if (r.winner === 'rival') game.floaters.push({ text: '-' + r.diff + ' ♥', x: cx, y: 420, at: performance.now(), color: '#ff6b4a', size: 46 });
        if (r.winner === 'tie') game.floaters.push({ text: 'SERI', x: cx, y: 360, at: performance.now(), color: '#ffe9c4', size: 34 });
      });
      setTimeout(() => {
        busy = false;
        if (checkGameOver(game)) {
          if (game.screen === 'win') soundWin(); else soundLose();
          return;
        }
        nextRound(game);
      }, 1500);
    }, 900);
  }, 650);
}
function restart() {
  game = createGame(Math.floor(Math.random() * 1e9));
  game.screen = 'play';
  busy = false;
}
canvas.addEventListener('click', (ev) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * W / rect.width;
  const my = (ev.clientY - rect.top) * H / rect.height;
  if (game.screen === 'title') {
    if (inRect(mx, my, 470, 592, 340, 66)) { game.screen = 'play'; soundPlay(); }
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') {
    if (inRect(mx, my, 470, 510, 340, 66)) restart();
    return;
  }
  if (inRect(mx, my, SIDE_X + 22, 492, SIDE_W - 44, 52)) { endTurn(); return; }
  const lane = laneAt(mx, my);
  if (lane >= 0 && game.selected >= 0) { tryPlaySelected(lane); return; }
  const hand = handCardAt(mx, my);
  if (hand >= 0 && game.phase === 'player') {
    game.selected = game.selected === hand ? -1 : hand;
    soundSelect();
  }
});
window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  ensureAudio();
  if (game.screen === 'title' && (key === 'enter' || key === ' ')) { game.screen = 'play'; return; }
  if ((game.screen === 'win' || game.screen === 'lose') && key === 'r') { restart(); return; }
  if (game.screen !== 'play') return;
  if (key >= '1' && key <= '7') {
    const i = Number(key) - 1;
    if (i < game.player.hand.length) { game.selected = i; soundSelect(); }
  } else if (key === 'q') tryPlaySelected(0);
  else if (key === 'w') tryPlaySelected(1);
  else if (key === 'e') tryPlaySelected(2);
  else if (key === 'enter') endTurn();
  else if (key === 'escape') game.selected = -1;
});

// ---- deterministic screenshot scenes (?shot=duel|title|win|lose) ----
function giveCards(sideName, names) {
  game[sideName].hand = names.map((name, i) => {
    const def = CARD_DEFS.find((d) => d[0] === name);
    return makeCard(def, 5000 + i * 7 + name.length);
  });
}
function placeCard(sideName, name, laneIndex) {
  const def = CARD_DEFS.find((d) => d[0] === name);
  const card = makeCard(def, 6000 + laneIndex * 13 + name.length);
  card.bornAt = performance.now() - 1000;
  game.lanes[laneIndex][sideName].push(card);
}
function setupShot(shot) {
  game = createGame(424242);
  game.screen = 'play';
  game.round = 3;
  game.player.life = 15; game.rival.life = 12;
  game.player.coins = 5; game.rival.coins = 4;
  game.wins = { player: 4, rival: 3 };
  placeCard('rival', 'Sambal Terasi', 0); placeCard('rival', 'Jeruk Nipis', 0);
  placeCard('player', 'Cabai Rawit', 0); placeCard('player', 'Balado Merah', 0);
  placeCard('rival', 'Santan Kental', 1); placeCard('rival', 'Bawang Goreng', 1); placeCard('rival', 'Merica Hitam', 1);
  placeCard('player', 'Rendang Sapi', 1); placeCard('player', 'Soto Ayam', 1);
  placeCard('rival', 'Kopi Tubruk', 2);
  placeCard('player', 'Klepon', 2); placeCard('player', 'Gula Aren', 2);
  giveCards('player', ['Dabu-Dabu', 'Es Kelapa Muda', 'Pisang Goreng', 'Daun Kemangi', 'Teh Melati']);
  giveCards('rival', ['Rica-Rica', 'Telur Balado', 'Sayur Asem', 'Kecap Manis', 'Bubur Sumsum']);
  game.selected = 1;
  game.log = ['You serve Rendang Sapi → UTAMA', 'Bu Sari serves Santan Kental → UTAMA', 'RESEP GURIH +3!', 'Round 3: win the lanes, deal damage'];
  game.floaters = [
    { text: '-4 ♥', x: LANE_X[1] + LANE_W / 2, y: 292, at: performance.now() - 350, color: '#ff6b4a', size: 48 },
    { text: 'RESEP +3', x: LANE_X[0] + LANE_W / 2, y: 430, at: performance.now() - 500, color: '#ffd23e', size: 36 },
  ];
  if (shot === 'title') game.screen = 'title';
  if (shot === 'win') { game.screen = 'win'; game.phase = 'over'; game.round = 6; game.rival.life = 0; game.player.life = 9; game.wins = { player: 11, rival: 6 }; }
  if (shot === 'lose') { game.screen = 'lose'; game.phase = 'over'; game.round = 6; game.player.life = 0; game.rival.life = 7; game.wins = { player: 5, rival: 12 }; }
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) setupShot(shotParam);

function frame(now) {
  if (game.screen === 'title') drawTitle(ctx, game, now);
  else if (game.screen === 'win') drawEnd(ctx, game, now, true);
  else if (game.screen === 'lose') drawEnd(ctx, game, now, false);
  else drawTable(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

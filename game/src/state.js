// state.js — duel rules: three lanes, coins, recipe combos, lane clashes, life.
'use strict';
const LANES = [
  { key: 'pembuka', label: 'PEMBUKA', english: 'Starter', keyHint: 'Q' },
  { key: 'utama', label: 'UTAMA', english: 'Main course', keyHint: 'W' },
  { key: 'penutup', label: 'PENUTUP', english: 'Dessert', keyHint: 'E' },
];
const LANE_CAPACITY = 3;
const START_LIFE = 20;

function createGame(seed) {
  const rng = mulberry32(seed || 20261218);
  const deck = makeDeck(rng);
  const rivalDeck = makeDeck(rng);
  const game = {
    screen: 'title', // title | play | win | lose
    phase: 'player', // player | rival | clash | over
    round: 1,
    rng,
    player: { name: 'YOU · Warung Kita', life: START_LIFE, coins: 4, hand: [], deck },
    rival: { name: 'BU SARI · Warung Sebelah', life: START_LIFE, coins: 4, hand: [], deck: rivalDeck },
    lanes: LANES.map(() => ({ player: [], rival: [] })),
    selected: -1,
    log: ['Selamat datang! Build three dishes.', 'Click a card, then a lane.'],
    floaters: [],
    particles: [],
    shake: 0,
    lastClash: null,
    wins: { player: 0, rival: 0 },
    message: '',
  };
  drawCards(game.player, 5);
  drawCards(game.rival, 5);
  return game;
}

function drawCards(side, count) {
  for (let i = 0; i < count && side.deck.length; i++) {
    if (side.hand.length < 7) side.hand.push(side.deck.pop());
  }
}

function coinsForRound(round) { return Math.min(4 + (round - 1), 8); }

// Combo scoring: a matched flavour pair is a recipe (+3), three flavours is a feast (+5).
function lanePower(cards) {
  if (!cards.length) return { total: 0, base: 0, combo: 0, comboName: '' };
  const base = cards.reduce((sum, c) => sum + c.power, 0);
  const counts = {};
  for (const c of cards) counts[c.family] = (counts[c.family] || 0) + 1;
  const families = Object.keys(counts);
  let combo = 0, comboName = '';
  if (families.length >= 3) { combo = 5; comboName = 'PESTA RASA +5'; }
  else if (families.some((f) => counts[f] >= 2)) {
    const fam = families.find((f) => counts[f] >= 2);
    combo = 3; comboName = 'RESEP ' + FAMILIES[fam].label + ' +3';
  }
  return { total: base + combo, base, combo, comboName };
}

function canPlay(game, sideName, handIndex, laneIndex) {
  const side = game[sideName];
  const card = side.hand[handIndex];
  if (!card) return 'No card there';
  if (game.lanes[laneIndex][sideName].length >= LANE_CAPACITY) return 'That lane is full';
  if (card.cost > side.coins) return 'Not enough coins';
  return '';
}

function playCard(game, sideName, handIndex, laneIndex) {
  const problem = canPlay(game, sideName, handIndex, laneIndex);
  if (problem) return problem;
  const side = game[sideName];
  const card = side.hand.splice(handIndex, 1)[0];
  side.coins -= card.cost;
  card.bornAt = performance.now();
  game.lanes[laneIndex][sideName].push(card);
  const who = sideName === 'player' ? 'You serve' : 'Bu Sari serves';
  pushLog(game, who + ' ' + card.name + ' → ' + LANES[laneIndex].label);
  const power = lanePower(game.lanes[laneIndex][sideName]);
  if (power.combo) pushLog(game, '  ' + power.comboName + '!');
  return '';
}

function pushLog(game, line) {
  game.log.push(line);
  if (game.log.length > 7) game.log.splice(0, game.log.length - 7);
}

// Every lane clashes: the stronger dish deals the difference (max 4) to the rival warung.
function resolveClash(game) {
  const results = [];
  let playerDamage = 0, rivalDamage = 0;
  game.lanes.forEach((lane, i) => {
    const p = lanePower(lane.player);
    const r = lanePower(lane.rival);
    const diff = Math.min(Math.abs(p.total - r.total), 4);
    if (p.total > r.total) { rivalDamage += diff; game.wins.player++; }
    if (r.total > p.total) { playerDamage += diff; game.wins.rival++; }
    results.push({ lane: i, player: p, rival: r, diff, winner: p.total === r.total ? 'tie' : (p.total > r.total ? 'player' : 'rival') });
  });
  game.player.life -= playerDamage;
  game.rival.life -= rivalDamage;
  game.lastClash = { results, playerDamage, rivalDamage, at: performance.now() };
  pushLog(game, 'Clash! You take ' + playerDamage + ', Bu Sari takes ' + rivalDamage + '.');
  return game.lastClash;
}

function nextRound(game) {
  game.round++;
  game.lanes = LANES.map(() => ({ player: [], rival: [] }));
  game.player.coins = coinsForRound(game.round);
  game.rival.coins = coinsForRound(game.round);
  drawCards(game.player, 2);
  drawCards(game.rival, 2);
  game.selected = -1;
  game.phase = 'player';
  game.lastClash = null;
  pushLog(game, '— Round ' + game.round + ': ' + game.player.coins + ' coins each —');
}

function checkGameOver(game) {
  if (game.rival.life <= 0 && game.player.life > 0) { game.screen = 'win'; game.phase = 'over'; return true; }
  if (game.player.life <= 0) { game.screen = 'lose'; game.phase = 'over'; return true; }
  return false;
}

// ai.js — Bu Sari, the rival warung owner. Readable, counterable, not random:
// she chases recipe combos first, then defends lanes she is losing, then value.
'use strict';
function aiScoreMove(game, handIndex, laneIndex) {
  const card = game.rival.hand[handIndex];
  if (!card || card.cost > game.rival.coins) return -Infinity;
  if (game.lanes[laneIndex].rival.length >= LANE_CAPACITY) return -Infinity;
  const before = lanePower(game.lanes[laneIndex].rival);
  const after = lanePower(game.lanes[laneIndex].rival.concat([card]));
  const yours = lanePower(game.lanes[laneIndex].player).total;
  let score = (after.total - before.total) * 10 - card.cost * 2;
  if (after.combo > before.combo) score += 26;                 // complete a recipe
  if (before.total < yours && after.total > yours) score += 30; // flip a losing lane
  if (before.total > yours + 4) score -= 18;                    // do not over-serve
  if (laneIndex === 1) score += 3;                              // main course pride
  score += game.rng() * 4;                                      // a little personality
  return score;
}

function aiTakeTurn(game) {
  const moves = [];
  let guard = 0;
  while (guard++ < 12) {
    let best = null;
    for (let h = 0; h < game.rival.hand.length; h++) {
      for (let lane = 0; lane < LANES.length; lane++) {
        const score = aiScoreMove(game, h, lane);
        if (score > -Infinity && (!best || score > best.score)) best = { h, lane, score };
      }
    }
    if (!best || best.score < 6) break;
    const card = game.rival.hand[best.h];
    const problem = playCard(game, 'rival', best.h, best.lane);
    if (problem) break;
    moves.push({ card, lane: best.lane });
  }
  if (!moves.length) pushLog(game, 'Bu Sari saves her coins…');
  return moves;
}

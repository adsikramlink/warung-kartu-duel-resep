// cards.js — the 24 ingredient cards and the four flavour families.
// Each family has its own colour AND shape, so a card reads at thumbnail size.
'use strict';
const FAMILIES = {
  pedas: { label: 'PEDAS', english: 'Spicy',  color: '#e5482e', dark: '#8f2413', shape: 'flame' },
  gurih: { label: 'GURIH', english: 'Savoury', color: '#f2a71b', dark: '#9a6405', shape: 'bowl' },
  segar: { label: 'SEGAR', english: 'Fresh',   color: '#3fae5a', dark: '#1f6b35', shape: 'leaf' },
  manis: { label: 'MANIS', english: 'Sweet',   color: '#e56aa0', dark: '#93355f', shape: 'diamond' },
};
const FAMILY_KEYS = Object.keys(FAMILIES);

// name, family, coin cost, rasa (power), one-line flavour note
const CARD_DEFS = [
  ['Cabai Rawit', 'pedas', 1, 3, 'Tiny fire, big mouth'],
  ['Sambal Terasi', 'pedas', 2, 4, 'The house signature'],
  ['Merica Hitam', 'pedas', 1, 2, 'Slow, warm bite'],
  ['Rica-Rica', 'pedas', 3, 6, 'Manado heat wave'],
  ['Balado Merah', 'pedas', 2, 5, 'Sweet fire glaze'],
  ['Dabu-Dabu', 'pedas', 4, 7, 'Raw chilli thunder'],
  ['Santan Kental', 'gurih', 2, 4, 'Coconut silk'],
  ['Rendang Sapi', 'gurih', 4, 7, 'Eight-hour legend'],
  ['Bawang Goreng', 'gurih', 1, 3, 'Crisp golden rain'],
  ['Kecap Manis', 'gurih', 1, 2, 'Dark sweet soy'],
  ['Soto Ayam', 'gurih', 3, 6, 'Turmeric gold broth'],
  ['Telur Balado', 'gurih', 2, 5, 'Rich and fiery'],
  ['Jeruk Nipis', 'segar', 1, 3, 'A bright squeeze'],
  ['Daun Kemangi', 'segar', 1, 2, 'Basil perfume'],
  ['Asinan Buah', 'segar', 2, 4, 'Sour-sweet crunch'],
  ['Sayur Asem', 'segar', 3, 6, 'Tamarind garden'],
  ['Timun Suri', 'segar', 2, 5, 'Cool as rain'],
  ['Es Kelapa Muda', 'segar', 4, 7, 'Young coconut ice'],
  ['Gula Aren', 'manis', 1, 3, 'Palm sugar melt'],
  ['Kopi Tubruk', 'manis', 2, 4, 'Thick black courage'],
  ['Pisang Goreng', 'manis', 2, 5, 'Crisp banana gold'],
  ['Klepon', 'manis', 3, 6, 'Pandan sugar burst'],
  ['Teh Melati', 'manis', 1, 2, 'Jasmine calm'],
  ['Bubur Sumsum', 'manis', 4, 7, 'Silky rice pudding'],
];

function makeCard(def, uid) {
  return { uid, name: def[0], family: def[1], cost: def[2], power: def[3], note: def[4] };
}

// Two copies of every recipe card: a 48-card deck, shuffled with a seedable RNG.
function makeDeck(rng) {
  const deck = [];
  let uid = 1;
  for (let copy = 0; copy < 2; copy++) {
    for (const def of CARD_DEFS) deck.push(makeCard(def, uid++));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
  }
  return deck;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

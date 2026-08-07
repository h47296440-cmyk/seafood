import { Stage } from '../types';

export const STAGES_DATABASE: Stage[] = [
  {
    id: 'stage_1',
    name: '浅瀬のサンゴ礁',
    area: 'エリア 1: 平和な沿岸',
    recommendedLevel: 1,
    enemies: [
      { baseId: 'tuna_recruit', level: 1, captureChance: 0.6 },
      { baseId: 'shrimp_boxer', level: 2, captureChance: 0.55 },
      { baseId: 'scallop_shield', level: 2, captureChance: 0.5 },
    ],
    boss: {
      baseId: 'puffer_bomb',
      level: 4,
      name: 'BOSS: 親分ハリセンボンボン',
    },
    rewards: {
      coins: 300,
      pearls: 50,
      foodId: 'plankton',
    },
  },
  {
    id: 'stage_2',
    name: '電撃の岩場ゾーン',
    area: 'エリア 2: 荒波の岩場',
    recommendedLevel: 5,
    enemies: [
      { baseId: 'volt_eel', level: 5, captureChance: 0.45 },
      { baseId: 'shrimp_boxer', level: 6, captureChance: 0.5 },
      { baseId: 'squid_ninja', level: 7, captureChance: 0.4 },
    ],
    boss: {
      baseId: 'crab_gladiator',
      level: 10,
      name: 'BOSS: ズワイグラディエーター',
    },
    rewards: {
      coins: 600,
      pearls: 100,
      foodId: 'krill',
    },
  },
  {
    id: 'stage_3',
    name: '漆黒の深海トレンチ',
    area: 'エリア 3: 水深1,000m',
    recommendedLevel: 12,
    enemies: [
      { baseId: 'squid_ninja', level: 12, captureChance: 0.35 },
      { baseId: 'angler_mage', level: 14, captureChance: 0.35 },
      { baseId: 'puffer_bomb', level: 15, captureChance: 0.4 },
    ],
    boss: {
      baseId: 'poison_kraken',
      level: 18,
      name: 'BOSS: ヴェノムクラーケン',
    },
    rewards: {
      coins: 1200,
      pearls: 150,
      foodId: 'kelp',
    },
  },
  {
    id: 'stage_4',
    name: '灼熱の熱水噴出孔',
    area: 'エリア 4: 海底マグマ地帯',
    recommendedLevel: 20,
    enemies: [
      { baseId: 'crab_gladiator', level: 20, captureChance: 0.3 },
      { baseId: 'thunder_prawn', level: 22, captureChance: 0.25 },
      { baseId: 'tuna_knight', level: 24, captureChance: 0.25 },
    ],
    boss: {
      baseId: 'volcanic_crab',
      level: 28,
      name: 'BOSS: マグマズワイガニ',
    },
    rewards: {
      coins: 2500,
      pearls: 250,
      foodId: 'squid_ring',
    },
  },
  {
    id: 'stage_5',
    name: '古代アトランティス神殿',
    area: 'エリア 5: 伝説の沈没都市',
    recommendedLevel: 32,
    enemies: [
      { baseId: 'tuna_knight', level: 32, captureChance: 0.2 },
      { baseId: 'thunder_prawn', level: 35, captureChance: 0.2 },
      { baseId: 'mecha_megalodon', level: 38, captureChance: 0.15 },
    ],
    boss: {
      baseId: 'cosmic_oarfish',
      level: 42,
      name: 'BOSS: リュウグウノツカイ神',
    },
    rewards: {
      coins: 5000,
      pearls: 500,
      foodId: 'urchin_paste',
    },
  },
  {
    id: 'stage_raid',
    name: '【降臨】創世海神決戦',
    area: 'スペシャル: レイドボス',
    recommendedLevel: 50,
    enemies: [
      { baseId: 'crimson_salmon_dragon', level: 50, captureChance: 0.1 },
    ],
    boss: {
      baseId: 'god_poseidon_whale',
      level: 60,
      name: 'RAID BOSS: 海神ポセイドンホエール',
    },
    rewards: {
      coins: 10000,
      pearls: 1000,
      foodId: 'golden_caviar',
    },
  },
];

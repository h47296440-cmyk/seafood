import { Stage } from '../types';

export const STAGES_DATABASE: Stage[] = [
  // エリア 1: サンゴ礁の浅瀬
  {
    id: 'stage_1_1',
    name: '1-1 サンゴ礁の入り口',
    area: 'エリア 1: 平和な沿岸',
    recommendedLevel: 1,
    enemies: [
      { baseId: 'tuna_recruit', level: 1, captureChance: 0.7 },
      { baseId: 'clownfish_star', level: 1, captureChance: 0.65 },
    ],
    boss: { baseId: 'shrimp_boxer', level: 2, name: 'BOSS: エビボクサー' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '30秒以内に勝利する', targetValue: 30 },
      { type: 'r_or_lower_only', description: '全員R以下のキャラ編成で勝利' },
    ],
    rewards: { coins: 300, pearls: 50, foodId: 'plankton' },
  },
  {
    id: 'stage_1_2',
    name: '1-2 陽だまりの藻場',
    area: 'エリア 1: 平和な沿岸',
    recommendedLevel: 3,
    enemies: [
      { baseId: 'sardine_swarm', level: 2, captureChance: 0.6 },
      { baseId: 'scallop_shield', level: 3, captureChance: 0.55 },
    ],
    boss: { baseId: 'puffer_bomb', level: 4, name: 'BOSS: ハリセンボンボン' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利する' },
      { type: 'no_faint', description: '1体も倒されずに勝利する' },
    ],
    rewards: { coins: 500, pearls: 80, foodId: 'plankton' },
  },
  {
    id: 'stage_1_3',
    name: '1-3 サンゴの秘密基地',
    area: 'エリア 1: 平和な沿岸',
    recommendedLevel: 5,
    enemies: [
      { baseId: 'jellyfish_spark', level: 4, captureChance: 0.5 },
      { baseId: 'octopus_painter', level: 5, captureChance: 0.45 },
    ],
    boss: { baseId: 'volt_eel', level: 7, name: 'BOSS: シビレウナギ男爵' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'mono_element', description: '水属性のみの編成で勝利', targetElement: 'water' },
      { type: 'soultimate_count', description: '必殺技を2回以上発動して勝利', targetValue: 2 },
    ],
    rewards: { coins: 800, pearls: 120, foodId: 'krill' },
  },

  // エリア 2: 荒波と電撃の岩場
  {
    id: 'stage_2_1',
    name: '2-1 渦潮の回廊',
    area: 'エリア 2: 荒波の岩場',
    recommendedLevel: 8,
    enemies: [
      { baseId: 'volt_eel', level: 8, captureChance: 0.45 },
      { baseId: 'shrimp_boxer', level: 9, captureChance: 0.4 },
    ],
    boss: { baseId: 'squid_ninja', level: 11, name: 'BOSS: ニンジャスライドイカ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '35秒以内に勝利する', targetValue: 35 },
      { type: 'r_or_lower_only', description: '全員R以下のキャラ編成で勝利' },
    ],
    rewards: { coins: 1200, pearls: 150, foodId: 'krill' },
  },
  {
    id: 'stage_2_2',
    name: '2-2 電撃洞窟の抜け道',
    area: 'エリア 2: 荒波の岩場',
    recommendedLevel: 12,
    enemies: [
      { baseId: 'angler_mage', level: 12, captureChance: 0.35 },
      { baseId: 'jellyfish_spark', level: 13, captureChance: 0.35 },
    ],
    boss: { baseId: 'thunder_prawn', level: 15, name: 'BOSS: 電撃将軍クルマエビ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利する' },
      { type: 'no_faint', description: '1体も倒されずに勝利する' },
    ],
    rewards: { coins: 1800, pearls: 200, foodId: 'kelp' },
  },
  {
    id: 'stage_2_3',
    name: '2-3 決戦！ズワイコロシアム',
    area: 'エリア 2: 荒波の岩場',
    recommendedLevel: 16,
    enemies: [
      { baseId: 'squid_ninja', level: 15, captureChance: 0.3 },
      { baseId: 'volt_eel', level: 16, captureChance: 0.3 },
    ],
    boss: { baseId: 'crab_gladiator', level: 18, name: 'BOSS: ズワイグラディエーター' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'soultimate_count', description: '必殺技を3回以上発動して勝利', targetValue: 3 },
      { type: 'under_time', description: '40秒以内に勝利する', targetValue: 40 },
    ],
    rewards: { coins: 2500, pearls: 250, foodId: 'kelp' },
  },

  // エリア 3: 漆黒の深海トレンチ
  {
    id: 'stage_3_1',
    name: '3-1 水深1,000mの静寂',
    area: 'エリア 3: 深海トレンチ',
    recommendedLevel: 20,
    enemies: [
      { baseId: 'angler_mage', level: 20, captureChance: 0.3 },
      { baseId: 'octopus_painter', level: 21, captureChance: 0.28 },
    ],
    boss: { baseId: 'tuna_knight', level: 23, name: 'BOSS: 深海マグロナイト' },
    rewards: { coins: 3200, pearls: 300, foodId: 'squid_ring' },
  },
  {
    id: 'stage_3_2',
    name: '3-2 発光生物の巣窟',
    area: 'エリア 3: 深海トレンチ',
    recommendedLevel: 24,
    enemies: [
      { baseId: 'puffer_bomb', level: 24, captureChance: 0.25 },
      { baseId: 'thunder_prawn', level: 25, captureChance: 0.25 },
    ],
    boss: { baseId: 'poison_kraken', level: 28, name: 'BOSS: ヴェノムクラーケン' },
    rewards: { coins: 4000, pearls: 350, foodId: 'squid_ring' },
  },
  {
    id: 'stage_3_3',
    name: '3-3 奈落のアビスゲート',
    area: 'エリア 3: 深海トレンチ',
    recommendedLevel: 28,
    enemies: [
      { baseId: 'tuna_knight', level: 27, captureChance: 0.22 },
      { baseId: 'poison_kraken', level: 28, captureChance: 0.2 },
    ],
    boss: { baseId: 'abyssal_leviathan', level: 29, name: 'BOSS: 冥王レヴィアタン' },
    rewards: { coins: 5500, pearls: 450, foodId: 'urchin_paste' },
  },

  // エリア 4: 灼熱の海底火山
  {
    id: 'stage_4_1',
    name: '4-1 熱水噴出孔の脅威',
    area: 'エリア 4: 海底火山地帯',
    recommendedLevel: 32,
    enemies: [
      { baseId: 'crab_gladiator', level: 32, captureChance: 0.2 },
      { baseId: 'thunder_prawn', level: 33, captureChance: 0.18 },
    ],
    boss: { baseId: 'volcanic_crab', level: 36, name: 'BOSS: マグマズワイガニ' },
    rewards: { coins: 7000, pearls: 500, foodId: 'urchin_paste' },
  },
  {
    id: 'stage_4_2',
    name: '4-2 溶岩流の紅蓮回廊',
    area: 'エリア 4: 海底火山地帯',
    recommendedLevel: 36,
    enemies: [
      { baseId: 'volcanic_crab', level: 36, captureChance: 0.18 },
      { baseId: 'tuna_knight', level: 37, captureChance: 0.18 },
    ],
    boss: { baseId: 'crimson_salmon_dragon', level: 40, name: 'BOSS: 紅蓮サーモンドラゴン' },
    rewards: { coins: 8500, pearls: 600, foodId: 'golden_caviar' },
  },

  // エリア 5: 伝説の沈没都市アトランティス
  {
    id: 'stage_5_1',
    name: '5-1 崩落した神殿外郭',
    area: 'エリア 5: アトランティス遺跡',
    recommendedLevel: 42,
    enemies: [
      { baseId: 'mecha_megalodon', level: 42, captureChance: 0.15 },
      { baseId: 'crimson_salmon_dragon', level: 43, captureChance: 0.15 },
    ],
    boss: { baseId: 'cosmic_oarfish', level: 46, name: 'BOSS: リュウグウノツカイ神' },
    rewards: { coins: 12000, pearls: 800, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_5_2',
    name: '5-2 ポセイドンの玉座の間',
    area: 'エリア 5: アトランティス遺跡',
    recommendedLevel: 48,
    enemies: [
      { baseId: 'cosmic_oarfish', level: 48, captureChance: 0.12 },
      { baseId: 'abyssal_leviathan', level: 49, captureChance: 0.12 },
    ],
    boss: { baseId: 'god_poseidon_whale', level: 52, name: 'BOSS: 海神ポセイドンホエール' },
    rewards: { coins: 18000, pearls: 1200, foodId: 'cosmic_jelly' },
  },

  // エリア 6: 異次元ヴォイド極限海域
  {
    id: 'stage_6_1',
    name: '6-1 時空の亀裂域',
    area: 'エリア 6: ヴォイド極限海域',
    recommendedLevel: 55,
    enemies: [
      { baseId: 'ex_dragon_king_seahorse', level: 55, captureChance: 0.08 },
    ],
    boss: { baseId: 'ex_ancient_kraken_god', level: 60, name: 'BOSS: EX 太古魔神クラーケン' },
    rewards: { coins: 25000, pearls: 1500, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_6_2',
    name: '6-2 聖なる黄金炸裂回廊',
    area: 'エリア 6: ヴォイド極限海域',
    recommendedLevel: 62,
    enemies: [
      { baseId: 'ex_ancient_kraken_god', level: 62, captureChance: 0.06 },
    ],
    boss: { baseId: 'ex_golden_ebifry_god', level: 68, name: 'BOSS: EX 黄金エビフライ神' },
    rewards: { coins: 35000, pearls: 2000, foodId: 'cosmic_jelly' },
  },

  // 特別降臨・レイド
  {
    id: 'stage_raid_ex',
    name: '【降臨】終焉の龍神EX降臨',
    area: 'スペシャル: EX超激闘',
    recommendedLevel: 75,
    enemies: [
      { baseId: 'ex_ancient_kraken_god', level: 75, captureChance: 0.05 },
      { baseId: 'ex_golden_ebifry_god', level: 75, captureChance: 0.05 },
    ],
    boss: {
      baseId: 'ex_dragon_king_seahorse',
      level: 85,
      name: 'SPECIAL RAID: EX 龍神タツノオトシゴ神',
    },
    rewards: {
      coins: 50000,
      pearls: 3000,
      foodId: 'cosmic_jelly',
    },
  },

  // エリア 7: 【裏エンドコンテンツ】深淵ヴォイド・アビスゾーン
  {
    id: 'stage_7_1',
    name: '7-1 裏・水深100,000mの狂気',
    area: 'エリア 7: 【裏】深淵ヴォイド',
    recommendedLevel: 100,
    enemies: [
      { baseId: 'abyssal_leviathan', level: 100, captureChance: 0.03 },
      { baseId: 'ex_ancient_kraken_god', level: 105, captureChance: 0.03 },
    ],
    boss: { baseId: 'ex_dragon_king_seahorse', level: 115, name: '裏BOSS: 終焉龍神ヴォイド' },
    rewards: { coins: 80000, pearls: 5000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_2',
    name: '7-2 裏・ブラックホール海溝',
    area: 'エリア 7: 【裏】深淵ヴォイド',
    recommendedLevel: 130,
    enemies: [
      { baseId: 'god_poseidon_whale', level: 130, captureChance: 0.02 },
      { baseId: 'ex_golden_ebifry_god', level: 135, captureChance: 0.02 },
    ],
    boss: { baseId: 'abyssal_leviathan', level: 150, name: '裏BOSS: 覚醒・深海冥王レヴィアタン' },
    rewards: { coins: 120000, pearls: 8000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_3',
    name: '7-3 裏・下剋上！低レア魚の覚醒試練',
    area: 'エリア 7: 【裏】深淵ヴォイド',
    recommendedLevel: 160,
    enemies: [
      { baseId: 'mecha_megalodon', level: 160, captureChance: 0.05 },
      { baseId: 'ex_dragon_king_seahorse', level: 165, captureChance: 0.03 },
    ],
    boss: { baseId: 'ex_ancient_kraken_god', level: 180, name: '裏BOSS: 超巨大古代クラーケン' },
    rewards: { coins: 200000, pearls: 12000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_4',
    name: '7-4 裏・神々の終焉バトル領域',
    area: 'エリア 7: 【裏】深淵ヴォイド',
    recommendedLevel: 220,
    enemies: [
      { baseId: 'ex_golden_ebifry_god', level: 220, captureChance: 0.01 },
      { baseId: 'ex_ancient_kraken_god', level: 230, captureChance: 0.01 },
    ],
    boss: { baseId: 'god_poseidon_whale', level: 260, name: '裏BOSS: 狂乱海神ポセイドン' },
    rewards: { coins: 350000, pearls: 20000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_5',
    name: '7-5 【最終鬼畜】無限覇王レヴィアタン降臨',
    area: 'エリア 7: 【裏】深淵ヴォイド',
    recommendedLevel: 350,
    enemies: [
      { baseId: 'ex_dragon_king_seahorse', level: 350, captureChance: 0.01 },
      { baseId: 'ex_ancient_kraken_god', level: 380, captureChance: 0.01 },
    ],
    boss: {
      baseId: 'abyssal_leviathan',
      level: 500,
      name: 'GOD RAID: 【極解禁】次元破壊神レヴィアタン (Lv.500)',
    },
    rewards: {
      coins: 1000000,
      pearls: 50000,
      foodId: 'cosmic_jelly',
    },
  },

  // エリア 8: 新海域・深海竜宮神殿
  {
    id: 'stage_8_1',
    name: '8-1 竜宮回廊の守護者',
    area: 'エリア 8: 深海竜宮神殿',
    recommendedLevel: 50,
    enemies: [
      { baseId: 'tuna_knight', level: 50, captureChance: 0.15 },
      { baseId: 'cosmic_oarfish', level: 52, captureChance: 0.12 },
    ],
    boss: { baseId: 'tuna_emperor', level: 55, name: 'BOSS: 覇王マグロゼウス' },
    rewards: { coins: 30000, pearls: 2500, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_8_2',
    name: '8-2 竜宮大神殿の決戦',
    area: 'エリア 8: 深海竜宮神殿',
    recommendedLevel: 65,
    enemies: [
      { baseId: 'crimson_salmon_dragon', level: 65, captureChance: 0.1 },
      { baseId: 'shrimp_god', level: 68, captureChance: 0.08 },
    ],
    boss: { baseId: 'egg_golden_dragon', level: 75, name: 'BOSS: 覚醒・黄金龍王神' },
    rewards: { coins: 50000, pearls: 4000, foodId: 'cosmic_jelly' },
  },

  // エリア 9: 覚醒終焉・アビスコアゾーン
  {
    id: 'stage_9_1',
    name: '9-1 冥王の覚醒領域',
    area: 'エリア 9: アビスコアゾーン',
    recommendedLevel: 80,
    enemies: [
      { baseId: 'abyssal_leviathan', level: 80, captureChance: 0.05 },
      { baseId: 'egg_demon_kraken', level: 85, captureChance: 0.04 },
    ],
    boss: { baseId: 'egg_ancient_leviathan', level: 90, name: 'BOSS: 覚醒・古代神海竜' },
    rewards: { coins: 80000, pearls: 6000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_9_2',
    name: '9-2 【聖域解禁】聖海神の試練',
    area: 'エリア 9: アビスコアゾーン',
    recommendedLevel: 100,
    enemies: [
      { baseId: 'god_poseidon_whale', level: 100, captureChance: 0.02 },
      { baseId: 'ex_golden_ebifry_god', level: 105, captureChance: 0.02 },
    ],
    boss: { baseId: 'egg_holy_poseidon', level: 120, name: 'BOSS: 覚醒・聖海神ポセイドン' },
    rewards: { coins: 150000, pearls: 10000, foodId: 'cosmic_jelly' },
  },

  // ★章: 超極ムズ・★集め弱体化ダンジョン
  {
    id: 'stage_star_1',
    name: '★-1 アビスの門番',
    area: '【★章】超極ムズ秘境',
    recommendedLevel: 25,
    isStarChapter: true,
    enemies: [
      { baseId: 'tuna_knight', level: 25, captureChance: 0.1 },
      { baseId: 'poison_kraken', level: 25, captureChance: 0.1 },
    ],
    boss: { baseId: 'squid_ninja', level: 28, name: 'BOSS: アビスニンジャイカ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'r_or_lower_only', description: '全員R以下のキャラ編成で勝利' },
      { type: 'under_time', description: '30秒以内に勝利する', targetValue: 30 },
    ],
    rewards: { coins: 10000, pearls: 800, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_star_2',
    name: '★-2 虚無の螺旋',
    area: '【★章】超極ムズ秘境',
    recommendedLevel: 30,
    isStarChapter: true,
    enemies: [
      { baseId: 'crimson_salmon_dragon', level: 30, captureChance: 0.08 },
      { baseId: 'volcanic_crab', level: 30, captureChance: 0.08 },
    ],
    boss: { baseId: 'mecha_megalodon', level: 35, name: 'BOSS: メガロドン・ゼロ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利する' },
      { type: 'mono_element', description: '水属性のみの編成で勝利', targetElement: 'water' },
    ],
    rewards: { coins: 15000, pearls: 1200, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_star_boss',
    name: '★-3 終焉の魔海皇（★集めで弱体化！）',
    area: '【★章】超極ムズ秘境',
    recommendedLevel: 40,
    isStarChapter: true,
    enemies: [
      { baseId: 'abyssal_leviathan', level: 40, captureChance: 0.05 },
    ],
    boss: {
      baseId: 'ex_ancient_kraken_god',
      level: 50,
      name: 'BOSS: 魔海皇オメガクラーケン (極強)',
      isStarBoss: true,
    },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_faint', description: '1体も倒されずに勝利する' },
      { type: 'soultimate_count', description: '必殺技を5回以上発動して勝利', targetValue: 5 },
    ],
    rewards: { coins: 50000, pearls: 3000, foodId: 'cosmic_jelly' },
  },

  // リリリース記念特別イベントステージ
  {
    id: 'stage_release_memorial',
    name: '【リリース記念】ツナボーイLv.500降臨！',
    area: 'スペシャルイベント',
    recommendedLevel: 50,
    enemies: [
      { baseId: 'tuna_recruit', level: 100, captureChance: 0.2 },
      { baseId: 'tuna_recruit', level: 200, captureChance: 0.15 },
    ],
    boss: {
      baseId: 'tuna_recruit',
      level: 500,
      name: 'BOSS: 【伝説の極致】ツナボーイ Lv.500',
    },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_faint', description: '1体も倒されずに勝利する' },
      { type: 'under_time', description: '60秒以内に勝利する', targetValue: 60 },
    ],
    rewards: { coins: 100000, pearls: 5000, foodId: 'golden_shrimp' },
  },
];

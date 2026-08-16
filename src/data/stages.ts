import { Stage } from '../types';

export interface WorldMapNode extends Stage {
  worldId: string;
  worldName: string;
  worldTheme: 'sea' | 'savanna' | 'jungle' | 'sky_canyon' | 'sky_palace' | 'volcano' | 'cosmic';
  pos: { x: number; y: number }; // Relative coordinates in world map (0 to 100)
  connections?: string[]; // IDs of connected next stages
  isBossStage?: boolean;
}

export const WORLDS_CONFIG = [
  {
    id: 'world_1',
    name: 'ワールド 1: 🌊 碧海とサンゴの浅瀬',
    subTitle: '海域の覇権をめぐる旅立ち',
    theme: 'sea' as const,
    bgGradient: 'from-sky-950 via-blue-900 to-slate-950',
    primaryColor: '#0284c7',
  },
  {
    id: 'world_2',
    name: 'ワールド 2: 🐾 黄金の大サバンナ',
    subTitle: '陸の猛獣たちが犇めく灼熱の平原',
    theme: 'savanna' as const,
    bgGradient: 'from-amber-950 via-yellow-950 to-slate-950',
    primaryColor: '#d97706',
  },
  {
    id: 'world_3',
    name: 'ワールド 3: 🐾 太古の密林と永久氷河',
    subTitle: '怪力巨獣と古代恐竜の聖域',
    theme: 'jungle' as const,
    bgGradient: 'from-emerald-950 via-teal-950 to-slate-950',
    primaryColor: '#059669',
  },
  {
    id: 'world_4',
    name: 'ワールド 4: 🦅 疾風の浮島と嵐の峡谷',
    subTitle: '天空の支配者・猛禽類が舞う空',
    theme: 'sky_canyon' as const,
    bgGradient: 'from-indigo-950 via-sky-950 to-slate-950',
    primaryColor: '#6366f1',
  },
  {
    id: 'world_5',
    name: 'ワールド 5: 🦅 神鳥の極光天宮城',
    subTitle: '太陽の不死鳥と天馬が守る雲上',
    theme: 'sky_palace' as const,
    bgGradient: 'from-fuchsia-950 via-purple-950 to-slate-950',
    primaryColor: '#a855f7',
  },
  {
    id: 'world_6',
    name: 'ワールド 6: 🌋 三界混沌・紅蓮の深淵',
    subTitle: '海・陸・空の境界が交わる激戦地',
    theme: 'volcano' as const,
    bgGradient: 'from-red-950 via-orange-950 to-slate-950',
    primaryColor: '#ef4444',
  },
  {
    id: 'world_7',
    name: 'ワールド 7: 🌌 シーフードロワイヤル終極神域',
    subTitle: '全生物の頂点・終極覇者への試練',
    theme: 'cosmic' as const,
    bgGradient: 'from-slate-950 via-purple-950 to-pink-950',
    primaryColor: '#ec4899',
  },
  {
    id: 'world_collab_pacman',
    name: 'ワールド 8: 🟡 PAC-MAN (パックマン) 特設コラボ迷宮',
    subTitle: 'ネオンの迷路とゴーストが徘徊する暴食の宴',
    theme: 'cosmic' as const,
    bgGradient: 'from-amber-950 via-slate-950 to-blue-950',
    primaryColor: '#facc15',
  },
];

export const STAGES_DATABASE: (Stage & {
  worldId?: string;
  pos?: { x: number; y: number };
  connections?: string[];
  isBossStage?: boolean;
})[] = [
  // ============================================================
  // 🌊 WORLD 1: 碧海とサンゴの浅瀬 (Sea)
  // ============================================================
  {
    id: 'stage_1_1',
    worldId: 'world_1',
    pos: { x: 12, y: 70 },
    connections: ['stage_1_2'],
    name: '1-1 サンゴ礁の入り口',
    area: 'W1: 碧海とサンゴの浅瀬',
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
    worldId: 'world_1',
    pos: { x: 38, y: 45 },
    connections: ['stage_1_3'],
    name: '1-2 陽だまりの藻場',
    area: 'W1: 碧海とサンゴの浅瀬',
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
    worldId: 'world_1',
    pos: { x: 65, y: 60 },
    connections: ['stage_1_4'],
    name: '1-3 渦潮の回廊',
    area: 'W1: 碧海とサンゴの浅瀬',
    recommendedLevel: 5,
    enemies: [
      { baseId: 'jellyfish_spark', level: 4, captureChance: 0.5 },
      { baseId: 'squid_ninja', level: 5, captureChance: 0.45 },
    ],
    boss: { baseId: 'volt_eel', level: 7, name: 'BOSS: シビレウナギ男爵' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'mono_element', description: '水属性のみの編成で勝利', targetElement: 'water' },
      { type: 'soultimate_count', description: '必殺技を2回以上発動して勝利', targetValue: 2 },
    ],
    rewards: { coins: 800, pearls: 120, foodId: 'krill' },
  },
  {
    id: 'stage_1_4',
    worldId: 'world_1',
    pos: { x: 88, y: 35 },
    connections: ['stage_2_1'],
    isBossStage: true,
    name: '1-4 海洋砦の城塞 🏰',
    area: 'W1: 碧海とサンゴの浅瀬',
    recommendedLevel: 8,
    enemies: [
      { baseId: 'crab_gladiator', level: 7, captureChance: 0.4 },
      { baseId: 'octopus_painter', level: 8, captureChance: 0.35 },
    ],
    boss: { baseId: 'tuna_emperor', level: 10, name: 'WORLD BOSS: キングツナエンペラー' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '45秒以内に勝利する', targetValue: 45 },
      { type: 'no_faint', description: '1体も倒されずに勝利する' },
    ],
    rewards: { coins: 1500, pearls: 250, foodId: 'golden_shrimp' },
  },

  // ============================================================
  // 🐾 WORLD 2: 黄金の大サバンナ (Land 1)
  // ============================================================
  {
    id: 'stage_2_1',
    worldId: 'world_2',
    pos: { x: 15, y: 65 },
    connections: ['stage_2_2'],
    name: '2-1 陽光の大草原',
    area: 'W2: 黄金の大サバンナ',
    recommendedLevel: 10,
    enemies: [
      { baseId: 'land_red_panda', level: 10, captureChance: 0.45 },
      { baseId: 'land_savanna_zebra', level: 11, captureChance: 0.4 },
    ],
    boss: { baseId: 'land_rabbit_monk', level: 13, name: 'BOSS: カンフーラビット' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '40秒以内に勝利する', targetValue: 40 },
      { type: 'mono_element', description: '陸または炎属性で勝利' },
    ],
    rewards: { coins: 1800, pearls: 280, foodId: 'krill' },
  },
  {
    id: 'stage_2_2',
    worldId: 'world_2',
    pos: { x: 40, y: 35 },
    connections: ['stage_2_3'],
    name: '2-2 ハイエナの乾いた渓谷',
    area: 'W2: 黄金の大サバンナ',
    recommendedLevel: 13,
    enemies: [
      { baseId: 'land_savanna_zebra', level: 12, captureChance: 0.35 },
      { baseId: 'land_hyena_crusher', level: 14, captureChance: 0.3 },
    ],
    boss: { baseId: 'land_hyena_crusher', level: 16, name: 'BOSS: ハイエナ首領' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利' },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 2200, pearls: 320, foodId: 'golden_shrimp' },
  },
  {
    id: 'stage_2_3',
    worldId: 'world_2',
    pos: { x: 65, y: 70 },
    connections: ['stage_2_4'],
    name: '2-3 カンガルーのストリート荒野',
    area: 'W2: 黄金の大サバンナ',
    recommendedLevel: 16,
    enemies: [
      { baseId: 'land_kangaroo_boxer', level: 15, captureChance: 0.3 },
      { baseId: 'land_hyena_crusher', level: 16, captureChance: 0.25 },
    ],
    boss: { baseId: 'land_kangaroo_boxer', level: 18, name: 'BOSS: カンガルー王者' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '35秒以内に勝利する', targetValue: 35 },
      { type: 'soultimate_count', description: '必殺技を2回以上発動', targetValue: 2 },
    ],
    rewards: { coins: 2800, pearls: 380, foodId: 'golden_shrimp' },
  },
  {
    id: 'stage_2_4',
    worldId: 'world_2',
    pos: { x: 88, y: 40 },
    connections: ['stage_3_1'],
    isBossStage: true,
    name: '2-4 百獣の覇王宮殿 🏰',
    area: 'W2: 黄金の大サバンナ',
    recommendedLevel: 20,
    enemies: [
      { baseId: 'land_kangaroo_boxer', level: 18, captureChance: 0.25 },
      { baseId: 'land_jaguar_fang', level: 19, captureChance: 0.2 },
    ],
    boss: { baseId: 'land_lion_king', level: 22, name: 'WORLD BOSS: ライオンキング' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '50秒以内に勝利する', targetValue: 50 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 4000, pearls: 500, foodId: 'golden_caviar' },
  },

  // ============================================================
  // 🐾 WORLD 3: 太古の密林と永久氷河 (Land 2)
  // ============================================================
  {
    id: 'stage_3_1',
    worldId: 'world_3',
    pos: { x: 15, y: 70 },
    connections: ['stage_3_2'],
    name: '3-1 迷宮の緑深き密林',
    area: 'W3: 太古の密林と永久氷河',
    recommendedLevel: 22,
    enemies: [
      { baseId: 'land_jaguar_fang', level: 21, captureChance: 0.3 },
      { baseId: 'land_shadow_wolf', level: 23, captureChance: 0.25 },
    ],
    boss: { baseId: 'land_shadow_wolf', level: 25, name: 'BOSS: 魔狼フェンリル' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '45秒以内に勝利する', targetValue: 45 },
      { type: 'r_or_lower_only', description: '全員SR以下で勝利' },
    ],
    rewards: { coins: 4500, pearls: 550, foodId: 'golden_shrimp' },
  },
  {
    id: 'stage_3_2',
    worldId: 'world_3',
    pos: { x: 42, y: 35 },
    connections: ['stage_3_3'],
    name: '3-2 剛腕ゴリラの巨樹要塞',
    area: 'W3: 太古の密林と永久氷河',
    recommendedLevel: 26,
    enemies: [
      { baseId: 'land_gorilla_crusher', level: 25, captureChance: 0.2 },
      { baseId: 'land_jaguar_fang', level: 26, captureChance: 0.2 },
    ],
    boss: { baseId: 'land_gorilla_crusher', level: 28, name: 'BOSS: 剛腕シルバーバック' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利' },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 5200, pearls: 620, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_3_3',
    worldId: 'world_3',
    pos: { x: 68, y: 65 },
    connections: ['stage_3_4'],
    name: '3-3 氷河期の永久凍土',
    area: 'W3: 太古の密林と永久氷河',
    recommendedLevel: 30,
    enemies: [
      { baseId: 'land_bear_blizzard', level: 29, captureChance: 0.18 },
      { baseId: 'land_mammoth_ancient', level: 31, captureChance: 0.12 },
    ],
    boss: { baseId: 'land_mammoth_ancient', level: 34, name: 'BOSS: 巨神アイスマンモス' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '40秒以内に勝利する', targetValue: 40 },
      { type: 'soultimate_count', description: '必殺技を3回以上発動', targetValue: 3 },
    ],
    rewards: { coins: 6500, pearls: 750, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_3_4',
    worldId: 'world_3',
    pos: { x: 90, y: 35 },
    connections: ['stage_4_1'],
    isBossStage: true,
    name: '3-4 暴君竜の古代火口砦 🏰',
    area: 'W3: 太古の密林と永久氷河',
    recommendedLevel: 36,
    enemies: [
      { baseId: 'land_rhino_titan', level: 34, captureChance: 0.15 },
      { baseId: 'land_trex_thunder', level: 36, captureChance: 0.1 },
    ],
    boss: { baseId: 'land_trex_thunder', level: 40, name: 'WORLD BOSS: 暴君竜ティラノサウルス' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '50秒以内に勝利する', targetValue: 50 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 8500, pearls: 950, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🦅 WORLD 4: 疾風の浮島と嵐の峡谷 (Sky 1)
  // ============================================================
  {
    id: 'stage_4_1',
    worldId: 'world_4',
    pos: { x: 15, y: 65 },
    connections: ['stage_4_2'],
    name: '4-1 乱気流の渡り鳥航路',
    area: 'W4: 疾風の浮島と嵐の峡谷',
    recommendedLevel: 40,
    enemies: [
      { baseId: 'sky_sparrow_dash', level: 38, captureChance: 0.25 },
      { baseId: 'sky_seagull_scout', level: 40, captureChance: 0.22 },
    ],
    boss: { baseId: 'sky_falcon_flash', level: 43, name: 'BOSS: 迅雷のハヤブサ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '35秒以内に勝利する', targetValue: 35 },
      { type: 'mono_element', description: '空属性キャラを編成して勝利' },
    ],
    rewards: { coins: 9500, pearls: 1000, foodId: 'golden_caviar' },
  },
  {
    id: 'stage_4_2',
    worldId: 'world_4',
    pos: { x: 42, y: 35 },
    connections: ['stage_4_3'],
    name: '4-2 夜啼く月影の樹海',
    area: 'W4: 疾風の浮島と嵐の峡谷',
    recommendedLevel: 44,
    enemies: [
      { baseId: 'sky_owl_sage', level: 43, captureChance: 0.18 },
      { baseId: 'sky_crow_ninja', level: 45, captureChance: 0.15 },
    ],
    boss: { baseId: 'sky_crow_ninja', level: 48, name: 'BOSS: 八咫烏 (ヤタガラス)' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利' },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 11000, pearls: 1200, foodId: 'glowing_algae' },
  },
  {
    id: 'stage_4_3',
    worldId: 'world_4',
    pos: { x: 68, y: 70 },
    connections: ['stage_4_4'],
    name: '4-3 極彩色のオーロラ回廊',
    area: 'W4: 疾風の浮島と嵐の峡谷',
    recommendedLevel: 48,
    enemies: [
      { baseId: 'sky_toucan_prism', level: 47, captureChance: 0.15 },
      { baseId: 'sky_pteranodon', level: 49, captureChance: 0.12 },
    ],
    boss: { baseId: 'sky_pteranodon', level: 52, name: 'BOSS: 翼竜プテラノドン' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '40秒以内に勝利する', targetValue: 40 },
      { type: 'soultimate_count', description: '必殺技を3回以上発動', targetValue: 3 },
    ],
    rewards: { coins: 13000, pearls: 1400, foodId: 'glowing_algae' },
  },
  {
    id: 'stage_4_4',
    worldId: 'world_4',
    pos: { x: 88, y: 40 },
    connections: ['stage_5_1'],
    isBossStage: true,
    name: '4-4 天空の覇王金翼城 🏰',
    area: 'W4: 疾風の浮島と嵐の峡谷',
    recommendedLevel: 54,
    enemies: [
      { baseId: 'sky_pteranodon', level: 52, captureChance: 0.1 },
      { baseId: 'sky_eagle_emperor', level: 55, captureChance: 0.08 },
    ],
    boss: { baseId: 'sky_eagle_emperor', level: 60, name: 'WORLD BOSS: ゴールデンイーグル' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '55秒以内に勝利する', targetValue: 55 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 16000, pearls: 1800, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🦅 WORLD 5: 神鳥の極光天宮城 (Sky 2)
  // ============================================================
  {
    id: 'stage_5_1',
    worldId: 'world_5',
    pos: { x: 15, y: 68 },
    connections: ['stage_5_2'],
    name: '5-1 星天の雲海橋',
    area: 'W5: 神鳥の極光天宮城',
    recommendedLevel: 60,
    enemies: [
      { baseId: 'sky_longtailed_tit', level: 58, captureChance: 0.15 },
      { baseId: 'sky_pegasus_storm', level: 62, captureChance: 0.08 },
    ],
    boss: { baseId: 'sky_pegasus_storm', level: 65, name: 'BOSS: 聖天馬ペガサス' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '45秒以内に勝利する', targetValue: 45 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 20000, pearls: 2200, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_5_2',
    worldId: 'world_5',
    pos: { x: 45, y: 38 },
    connections: ['stage_5_3'],
    name: '5-2 雷神鳥の嵐雲ドーム',
    area: 'W5: 神鳥の極光天宮城',
    recommendedLevel: 66,
    enemies: [
      { baseId: 'sky_falcon_flash', level: 64, captureChance: 0.1 },
      { baseId: 'sky_thunderbird', level: 68, captureChance: 0.06 },
    ],
    boss: { baseId: 'sky_thunderbird', level: 72, name: 'BOSS: 雷神鳥サンダーバード' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'no_soultimate', description: '必殺技を使わずに勝利' },
      { type: 'soultimate_count', description: '必殺技を3回以上発動', targetValue: 3 },
    ],
    rewards: { coins: 24000, pearls: 2600, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_5_3',
    worldId: 'world_5',
    pos: { x: 85, y: 45 },
    connections: ['stage_6_1'],
    isBossStage: true,
    name: '5-3 不滅なる太陽神殿 🏰',
    area: 'W5: 神鳥の極光天宮城',
    recommendedLevel: 75,
    enemies: [
      { baseId: 'sky_pegasus_storm', level: 72, captureChance: 0.05 },
      { baseId: 'sky_phoenix_solar', level: 76, captureChance: 0.03 },
    ],
    boss: { baseId: 'sky_phoenix_solar', level: 80, name: 'WORLD BOSS: 不死鳥フェニックス' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '60秒以内に勝利する', targetValue: 60 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 30000, pearls: 3500, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🌋 WORLD 6: 三界混沌・紅蓮の深淵 (Elemental Clash)
  // ============================================================
  {
    id: 'stage_6_1',
    worldId: 'world_6',
    pos: { x: 20, y: 70 },
    connections: ['stage_6_2'],
    name: '6-1 灼熱の地殻亀裂',
    area: 'W6: 三界混沌・紅蓮の深淵',
    recommendedLevel: 82,
    enemies: [
      { baseId: 'land_rhino_titan', level: 80, captureChance: 0.05 },
      { baseId: 'shark_berserker', level: 82, captureChance: 0.05 },
    ],
    boss: { baseId: 'land_behemoth_terra', level: 88, name: 'BOSS: 大地創世巨獣ベヒーモス' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '50秒以内に勝利する', targetValue: 50 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 36000, pearls: 4200, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_6_2',
    worldId: 'world_6',
    pos: { x: 50, y: 40 },
    connections: ['stage_6_3'],
    name: '6-2 深淵海溝と冥海クラーケン',
    area: 'W6: 三界混沌・紅蓮の深淵',
    recommendedLevel: 90,
    enemies: [
      { baseId: 'abyss_kraken', level: 88, captureChance: 0.04 },
      { baseId: 'sea_kraken_overlord', level: 92, captureChance: 0.02 },
    ],
    boss: { baseId: 'sea_kraken_overlord', level: 96, name: 'BOSS: クラーケンオーバーロード' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'soultimate_count', description: '必殺技を3回以上発動', targetValue: 3 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 45000, pearls: 5000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_6_3',
    worldId: 'world_6',
    pos: { x: 82, y: 45 },
    connections: ['stage_7_1'],
    isBossStage: true,
    name: '6-3 原初海龍の深淵宮 🏰',
    area: 'W6: 三界混沌・紅蓮の深淵',
    recommendedLevel: 100,
    enemies: [
      { baseId: 'sea_leviathan_abyss', level: 98, captureChance: 0.02 },
      { baseId: 'poseidon_dragon', level: 100, captureChance: 0.02 },
    ],
    boss: { baseId: 'sea_leviathan_abyss', level: 105, name: 'WORLD BOSS: 超海龍リヴァイアサン' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '60秒以内に勝利する', targetValue: 60 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 60000, pearls: 7000, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🌌 WORLD 7: シーフードロワイヤル終極神域 (Cosmic Apex)
  // ============================================================
  {
    id: 'stage_7_1',
    worldId: 'world_7',
    pos: { x: 18, y: 65 },
    connections: ['stage_7_2'],
    name: '7-1 蒼穹の聖獣門',
    area: 'W7: シーフードロワイヤル神域',
    recommendedLevel: 110,
    enemies: [
      { baseId: 'sky_griffon_celestial', level: 108, captureChance: 0.02 },
      { baseId: 'sky_pegasus_storm', level: 110, captureChance: 0.02 },
    ],
    boss: { baseId: 'sky_griffon_celestial', level: 115, name: 'BOSS: 聖獣グリフォン' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '55秒以内に勝利する', targetValue: 55 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 80000, pearls: 9000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_2',
    worldId: 'world_7',
    pos: { x: 48, y: 35 },
    connections: ['stage_7_3'],
    name: '7-2 天帝竜の星雲座',
    area: 'W7: シーフードロワイヤル神域',
    recommendedLevel: 125,
    enemies: [
      { baseId: 'sky_bahamut_apex', level: 122, captureChance: 0.01 },
      { baseId: 'land_chimera_apex', level: 125, captureChance: 0.01 },
    ],
    boss: { baseId: 'sky_bahamut_apex', level: 130, name: 'BOSS: 天帝竜スカイバハムート' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'soultimate_count', description: '必殺技を3回以上発動', targetValue: 3 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 100000, pearls: 12000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_7_3',
    worldId: 'world_7',
    pos: { x: 82, y: 50 },
    isBossStage: true,
    name: '7-3 終極神域・シーフードロワイヤル覇皇宮 👑',
    area: 'W7: シーフードロワイヤル神域',
    recommendedLevel: 150,
    enemies: [
      { baseId: 'sea_orochi_god', level: 145, captureChance: 0.005 },
      { baseId: 'land_chimera_apex', level: 148, captureChance: 0.005 },
    ],
    boss: { baseId: 'land_chimera_apex', level: 160, name: 'FINAL GOD: 百獣超越神キマイラ＆海神龍オロチ' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '70秒以内に勝利する', targetValue: 70 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 200000, pearls: 25000, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🟡 WORLD 8: PAC-MAN コラボ特設迷宮 (Collab Special Maze)
  // ============================================================
  {
    id: 'stage_pacman_1',
    worldId: 'world_collab_pacman',
    pos: { x: 15, y: 70 },
    connections: ['stage_pacman_2'],
    name: '8-1 ネオンメイズ・迷路の侵入路 🟡',
    area: 'W8: PAC-MAN コラボ迷宮',
    recommendedLevel: 25,
    enemies: [
      { baseId: 'pacman_clyde', level: 24, captureChance: 0.35 },
      { baseId: 'pacman_inky', level: 25, captureChance: 0.35 },
    ],
    boss: { baseId: 'pacman_blinky', level: 28, name: 'BOSS: アカベエ (Blinky)' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'under_time', description: '45秒以内にクリア', targetValue: 45 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 8000, pearls: 1200, foodId: 'golden_shrimp' },
  },
  {
    id: 'stage_pacman_2',
    worldId: 'world_collab_pacman',
    pos: { x: 40, y: 40 },
    connections: ['stage_pacman_3'],
    name: '8-2 ゴーストパニック回廊 👻',
    area: 'W8: PAC-MAN コラボ迷宮',
    recommendedLevel: 35,
    enemies: [
      { baseId: 'pacman_pinky', level: 34, captureChance: 0.3 },
      { baseId: 'pacman_scared_ghost', level: 35, captureChance: 0.4 },
    ],
    boss: { baseId: 'pacman_blinky', level: 40, name: 'BOSS: 急襲アカベエ ＆ ピンキー' },
    starMissions: [
      { type: 'clear', description: 'ステージをクリアする' },
      { type: 'soultimate_count', description: '必殺技を2回以上発動', targetValue: 2 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 15000, pearls: 2500, foodId: 'golden_shrimp' },
  },
  {
    id: 'stage_pacman_3',
    worldId: 'world_collab_pacman',
    pos: { x: 65, y: 65 },
    connections: ['stage_pacman_ex'],
    name: '8-3 パワーエサの祭壇 🟡',
    area: 'W8: PAC-MAN コラボ迷宮',
    recommendedLevel: 50,
    enemies: [
      { baseId: 'pacman_blinky', level: 48, captureChance: 0.25 },
      { baseId: 'pacman_pinky', level: 48, captureChance: 0.25 },
    ],
    boss: { baseId: 'pacman_hero', level: 55, name: 'LEGEND BOSS: 【コラボ】パックマン' },
    starMissions: [
      { type: 'clear', description: 'パックマンに勝利する' },
      { type: 'under_time', description: '60秒以内に勝利', targetValue: 60 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 35000, pearls: 5000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_pacman_ex',
    worldId: 'world_collab_pacman',
    pos: { x: 88, y: 35 },
    isBossStage: true,
    name: '8-EX 暴食終極神殿・スーパーパックマン 👑',
    area: 'W8: PAC-MAN コラボ迷宮',
    recommendedLevel: 80,
    enemies: [
      { baseId: 'pacman_hero', level: 75, captureChance: 0.15 },
      { baseId: 'pacman_blinky', level: 78, captureChance: 0.2 },
    ],
    boss: { baseId: 'pacman_god', level: 90, name: 'EX BOSS: 【コラボEX】スーパー・パックマン神' },
    starMissions: [
      { type: 'clear', description: 'スーパー・パックマン神を撃破する' },
      { type: 'under_time', description: '90秒以内に勝利', targetValue: 90 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 100000, pearls: 15000, foodId: 'cosmic_jelly' },
  },

  // ============================================================
  // 🌟 リリース記念 & レイド特別ステージ
  // ============================================================
  {
    id: 'stage_release_memorial',
    name: '【リリース記念】ツナボーイLv.500降臨！',
    area: '特別記念イベント',
    recommendedLevel: 500,
    enemies: [
      { baseId: 'tuna_recruit', level: 500, captureChance: 0.1 },
      { baseId: 'shrimp_boxer', level: 500, captureChance: 0.1 },
    ],
    boss: { baseId: 'tuna_recruit', level: 500, name: '神速の黄金ツナボーイ Lv.500' },
    starMissions: [
      { type: 'clear', description: '伝説のツナボーイに勝利する' },
      { type: 'under_time', description: '60秒以内に撃破する', targetValue: 60 },
      { type: 'no_faint', description: '1体も倒されずに勝利' },
    ],
    rewards: { coins: 500000, pearls: 50000, foodId: 'cosmic_jelly' },
  },
  {
    id: 'stage_raid_boss',
    name: 'EX レイドボス: 覚醒クラーケン大決戦',
    area: 'ワールドレイド',
    recommendedLevel: 50,
    enemies: [
      { baseId: 'abyss_kraken', level: 50, captureChance: 0.05 },
      { baseId: 'megalodon_dread', level: 50, captureChance: 0.05 },
    ],
    boss: { baseId: 'abyss_kraken', level: 60, name: 'RAID BOSS: 覚醒クラーケン' },
    rewards: { coins: 50000, pearls: 3000, foodId: 'golden_caviar' },
  },
];

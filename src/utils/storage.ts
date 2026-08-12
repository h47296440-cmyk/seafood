import { PlayerState, PlayerCreature, CultivationSlot, Quest } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';

const STORAGE_KEY = 'seafood_royale_save_v1';

export function calculateCreatureStats(
  baseId: string,
  level: number,
  rebirthCount = 0,
  personality?: any,
  mutations: string[] = []
) {
  const base = CREATURE_DATABASE[baseId];
  if (!base) {
    return { hp: 100, atk: 20, def: 10, spd: 10 };
  }

  // Low rarity creatures get massive growth bonuses (Giant Killing / Underdog Power!)
  let growthRate = 0.15; // default for SR, UR, SSR, EX
  let rarityBaseBonus = 1.0;

  if (base.rarity === 'C') {
    growthRate = 0.35; // Huge 35% stat growth per level for C rarity!
    rarityBaseBonus = 1.5; // +50% base stats boost
  } else if (base.rarity === 'R') {
    growthRate = 0.28; // 28% stat growth per level for R rarity!
    rarityBaseBonus = 1.3; // +30% base stats boost
  } else if (base.rarity === 'SR') {
    growthRate = 0.20;
    rarityBaseBonus = 1.1;
  }

  // Rebirth multiplier (+50% per rebirth star)
  const rebirthMult = 1 + (rebirthCount || 0) * 0.5;

  const growthMultiplier = (1 + (level - 1) * growthRate) * rebirthMult;

  let baseCalc = {
    hp: Math.floor(base.baseHp * rarityBaseBonus * growthMultiplier),
    atk: Math.floor(base.baseAtk * rarityBaseBonus * growthMultiplier),
    def: Math.floor(base.baseDef * rarityBaseBonus * growthMultiplier),
    spd: Math.floor(base.baseSpd * rarityBaseBonus * growthMultiplier),
  };

  // Personality Modifiers
  if (personality) {
    baseCalc.hp = Math.floor(baseCalc.hp * (personality.hpMod || 1));
    baseCalc.atk = Math.floor(baseCalc.atk * (personality.atkMod || 1));
    baseCalc.def = Math.floor(baseCalc.def * (personality.defMod || 1));
    baseCalc.spd = Math.floor(baseCalc.spd * (personality.spdMod || 1));
  }

  // Mutation Modifiers
  if (mutations.includes('frenzy')) baseCalc.atk = Math.floor(baseCalc.atk * 1.3);
  if (mutations.includes('gigant')) baseCalc.hp = Math.floor(baseCalc.hp * 1.4);
  if (mutations.includes('ironhide')) baseCalc.def = Math.floor(baseCalc.def * 1.3);
  if (mutations.includes('godspeed')) baseCalc.spd = Math.floor(baseCalc.spd * 1.3);

  return baseCalc;
}

export function calculateMaxExp(level: number, rarity = 'C'): number {
  const rarityMults: Record<string, number> = {
    'C': 1.0,
    'R': 1.25,
    'SR': 1.6,
    'SSR': 2.0,
    'UR': 2.5,
    'EX': 3.0,
  };
  const mult = rarityMults[rarity] || 1.0;
  // Dynamic scaling: Level 1 starts around 100 * mult, growing exponentially
  const expReq = Math.floor(100 * (1 + (level - 1) * 0.35 + Math.pow(level - 1, 1.25) * 0.2) * mult);
  return Math.max(100, expReq);
}

export function getMaxLevelCap(clearedStages: string[] = []): number {
  let cap = 10; // 初期上限はLv.10
  if (clearedStages.includes('stage_1_3')) cap = 20;
  if (clearedStages.includes('stage_2_3')) cap = 30;
  if (clearedStages.includes('stage_3_3')) cap = 40;
  if (clearedStages.includes('stage_4_3')) cap = 50;
  if (clearedStages.includes('stage_5_3')) cap = 60;
  if (clearedStages.includes('stage_6_3')) cap = 70;
  return cap;
}

export function createPlayerCreatureInstance(baseId: string, level = 1): PlayerCreature {
  const base = CREATURE_DATABASE[baseId];

  // Random Personality Generator
  const personalities = [
    { id: 'abarenbo', name: '暴れん坊', desc: '攻撃力+20%, 防御-10%', atkMod: 1.2, hpMod: 1, defMod: 0.9, spdMod: 1, coinMod: 1 },
    { id: 'teppeki', name: '鉄壁', desc: '防御力+30%, 攻撃-10%', atkMod: 0.9, hpMod: 1, defMod: 1.3, spdMod: 1, coinMod: 1 },
    { id: 'dokonjo', name: 'ド根性', desc: 'HP+25%, 素早さ-10%', atkMod: 1, hpMod: 1.25, defMod: 1, spdMod: 0.9, coinMod: 1 },
    { id: 'denko', name: '電光石火', desc: '素早さ+30%, HP-10%', atkMod: 1, hpMod: 0.9, defMod: 1, spdMod: 1.3, coinMod: 1 },
    { id: 'goyoku', name: '強欲', desc: '獲得コイン+50%', atkMod: 1, hpMod: 1, defMod: 1, spdMod: 1, coinMod: 1.5 },
  ];
  const randomPersonality = personalities[Math.floor(Math.random() * personalities.length)];

  const stats = calculateCreatureStats(baseId, level, 0, randomPersonality, []);
  const maxExp = calculateMaxExp(level, base ? base.rarity : 'C');

  return {
    instanceId: 'c_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    baseId,
    level,
    exp: 0,
    maxExp,
    currentHp: stats.hp,
    stats,
    soulGauge: 0,
    friendship: 50,
    acquiredAt: Date.now(),
    rebirthCount: 0,
    personality: randomPersonality,
    mutations: [],
    equipments: [null, null, null],
  };
}

const DEFAULT_QUESTS: Quest[] = [
  // 初心者応援イベント (Beginner Event - Harder & Balanced Rewards)
  {
    id: 'q_beginner_area1',
    category: 'beginner',
    title: '【試練】エリア1制覇',
    description: '1-3 サンゴの秘密基地をクリアしてレベル上限(Lv.20)を開放せよ！',
    rewardType: 'ticket_sr', // 唯一の確定チケット(1枚)
    rewardAmount: 1,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_colosseum',
    category: 'beginner',
    title: '【試練】コロシアム勝ち抜き',
    description: 'エンドレスコロシアムで累計5WAVE以上の撃破を達成せよ！',
    rewardType: 'pearls',
    rewardAmount: 500,
    targetCount: 5,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_lv10',
    category: 'beginner',
    title: '【試練】限界突破への育成',
    description: '海洋生物をLv.10まで育て上げよ！',
    rewardType: 'coins',
    rewardAmount: 10000,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_stars',
    category: 'beginner',
    title: '【試練】★ミッションハンター',
    description: 'ステージミッションの★(星)を合計5個獲得せよ！',
    rewardType: 'ticket_normal',
    rewardAmount: 3,
    targetCount: 5,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_fusion',
    category: 'beginner',
    title: '【試練】生命の合成進化',
    description: '交配・合成進化を2回成功させよ！',
    rewardType: 'pearls',
    rewardAmount: 800,
    targetCount: 2,
    currentCount: 0,
    isClaimed: false,
  },

  // 通常・デイリーミッション (Daily & Regular Missions)
  {
    id: 'q_battle_win_5',
    category: 'daily',
    title: '大海原の覇者',
    description: 'バトルで通算5回勝利する',
    rewardType: 'coins',
    rewardAmount: 3000,
    targetCount: 5,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_feed_10',
    category: 'daily',
    title: '海獣大食い選手権',
    description: '海洋生物にエサを10回与える',
    rewardType: 'pearls',
    rewardAmount: 800,
    targetCount: 10,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_cultivate_5',
    category: 'daily',
    title: 'バイオ培養マスター',
    description: '培養所でエサを5回収穫する',
    rewardType: 'coins',
    rewardAmount: 4000,
    targetCount: 5,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_gacha_5',
    category: 'achievement',
    title: '召喚狂想曲',
    description: 'ガチャを合計5回引く',
    rewardType: 'ticket_sr',
    rewardAmount: 1,
    targetCount: 5,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_fusion_3',
    category: 'achievement',
    title: 'ブリーダーの極致',
    description: '合成進化を3回行う',
    rewardType: 'ticket_ex',
    rewardAmount: 1,
    targetCount: 3,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_sell_fish',
    category: 'achievement',
    title: '魚介デリバリー',
    description: '不要な魚を3体以上売却する',
    rewardType: 'coins',
    rewardAmount: 10000,
    targetCount: 3,
    currentCount: 0,
    isClaimed: false,
  },
];

export function getInitialPlayerState(): PlayerState {
  const c1 = createPlayerCreatureInstance('tuna_recruit', 1);
  const c2 = createPlayerCreatureInstance('shrimp_boxer', 1);
  const c3 = createPlayerCreatureInstance('scallop_shield', 1);

  const initialCultivationSlots: CultivationSlot[] = [
    { id: 0, unlocked: true, foodId: null, startTime: null, duration: 0, isComplete: false },
    { id: 1, unlocked: true, foodId: null, startTime: null, duration: 0, isComplete: false },
    { id: 2, unlocked: false, foodId: null, startTime: null, duration: 0, isComplete: false },
    { id: 3, unlocked: false, foodId: null, startTime: null, duration: 0, isComplete: false },
  ];

  return {
    level: 1,
    exp: 0,
    maxExp: 100,
    coins: 5000,
    pearls: 1500,
    tickets: {
      normalTicket: 2,
      srTicket: 1,
      exTicket: 0,
    },
    energy: 100,
    maxEnergy: 100,
    lastEnergyRefill: Date.now(),
    team: [c1.instanceId, c2.instanceId, c3.instanceId, null, null, null],
    inventory: [c1, c2, c3],
    foods: {
      plankton: 10,
      krill: 5,
    },
    cultivationSlots: initialCultivationSlots,
    unlockedFoodIds: ['plankton', 'krill'],
    codexCaptured: ['tuna_recruit', 'shrimp_boxer', 'scallop_shield'],
    codexFoods: ['plankton', 'krill'],
    currentStageId: 'stage_1_1',
    clearedStages: [],
    quests: DEFAULT_QUESTS,
    lastLoginDate: new Date().toISOString().split('T')[0],
    materials: {
      evolutionPearl: 5,
      abyssStone: 5,
      dragonTear: 5,
    },
    maxColosseumWave: 0,
  };
}

export function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialPlayerState();
    const parsed = JSON.parse(raw) as PlayerState;

    // Merge default tickets if missing
    if (!parsed.tickets) {
      parsed.tickets = {
        normalTicket: 2,
        srTicket: 1,
        exTicket: 0,
      };
    }

    // Merge materials and colosseum defaults
    if (!parsed.materials) {
      parsed.materials = {
        evolutionPearl: 5,
        abyssStone: 5,
        dragonTear: 5,
      };
    }
    if (parsed.maxColosseumWave === undefined) parsed.maxColosseumWave = 0;

    // Recalculate maxExp for inventory creatures if needed
    if (parsed.inventory && Array.isArray(parsed.inventory)) {
      parsed.inventory.forEach((c) => {
        const base = CREATURE_DATABASE[c.baseId];
        const correctMaxExp = calculateMaxExp(c.level, base ? base.rarity : 'C');
        c.maxExp = correctMaxExp;
      });
    }

    // Merge 20 feature persistent defaults
    if (!parsed.equipmentInventory) parsed.equipmentInventory = [];
    if (!parsed.artifactsUnlocked) parsed.artifactsUnlocked = [];
    if (parsed.pvpPoints === undefined) parsed.pvpPoints = 1000;
    if (parsed.pvpWins === undefined) parsed.pvpWins = 0;
    if (!parsed.aquariumDecor) parsed.aquariumDecor = 'default';
    if (!parsed.aquariumLastCollected) parsed.aquariumLastCollected = Date.now();
    if (!parsed.expeditions) parsed.expeditions = [];
    if (!parsed.recycledShards) parsed.recycledShards = { geneShard: 0, elemOrb: 0, ticketShard: 0 };
    if (parsed.devilPact === undefined) parsed.devilPact = null;
    if (parsed.towerFloor === undefined) parsed.towerFloor = 1;
    if (parsed.towerHighFloor === undefined) parsed.towerHighFloor = 1;
    if (parsed.raidBossHp === undefined) parsed.raidBossHp = 2000000;
    if (parsed.raidTotalDamage === undefined) parsed.raidTotalDamage = 0;

    // Merge new DEFAULT_QUESTS if missing from loaded state
    const existingQuestIds = parsed.quests ? parsed.quests.map((q) => q.id) : [];
    const missingQuests = DEFAULT_QUESTS.filter((dq) => !existingQuestIds.includes(dq.id));
    if (missingQuests.length > 0) {
      parsed.quests = [...(parsed.quests || []), ...missingQuests];
    }

    return parsed;
  } catch (err) {
    console.error('Failed to load save state:', err);
    return getInitialPlayerState();
  }
}

export function savePlayerState(state: PlayerState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save state:', err);
  }
}

export function resetPlayerSaveData(): PlayerState {
  localStorage.removeItem(STORAGE_KEY);
  const newState = getInitialPlayerState();
  savePlayerState(newState);
  return newState;
}

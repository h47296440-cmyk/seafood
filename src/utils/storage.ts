import { PlayerState, PlayerCreature, CultivationSlot, Quest } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';

const STORAGE_KEY = 'seafood_royale_save_v1';

export function calculateCreatureStats(baseId: string, level: number) {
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

  const growthMultiplier = 1 + (level - 1) * growthRate;
  return {
    hp: Math.floor(base.baseHp * rarityBaseBonus * growthMultiplier),
    atk: Math.floor(base.baseAtk * rarityBaseBonus * growthMultiplier),
    def: Math.floor(base.baseDef * rarityBaseBonus * growthMultiplier),
    spd: Math.floor(base.baseSpd * rarityBaseBonus * growthMultiplier),
  };
}

export function createPlayerCreatureInstance(baseId: string, level = 1): PlayerCreature {
  const base = CREATURE_DATABASE[baseId];
  const stats = calculateCreatureStats(baseId, level);
  return {
    instanceId: 'c_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    baseId,
    level,
    exp: 0,
    maxExp: level * 100,
    currentHp: stats.hp,
    stats,
    soulGauge: 0,
    friendship: 50,
    acquiredAt: Date.now(),
  };
}

const DEFAULT_QUESTS: Quest[] = [
  // 初心者応援イベント (Beginner Event)
  {
    id: 'q_beginner_win',
    category: 'beginner',
    title: '【初心者応援】初陣の勝利',
    description: 'バトルで1回勝利して仲間を増やそう！',
    rewardType: 'ticket_sr',
    rewardAmount: 1,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_feed',
    category: 'beginner',
    title: '【初心者応援】海洋生命の育成',
    description: '魚にエサを与えて成長させよう！',
    rewardType: 'pearls',
    rewardAmount: 1000,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_gacha',
    category: 'beginner',
    title: '【初心者応援】召喚の神秘',
    description: 'ガチャを1回引いて召喚を試そう！',
    rewardType: 'coins',
    rewardAmount: 5000,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_fusion',
    category: 'beginner',
    title: '【初心者応援】生命の合成進化',
    description: '同じ魚または異なる魚を合成進化させよう！',
    rewardType: 'ticket_ex',
    rewardAmount: 1,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_beginner_cultivate',
    category: 'beginner',
    title: '【初心者応援】バイオエサの自家栽培',
    description: '培養所でエサを1回収穫しよう！',
    rewardType: 'ticket_normal',
    rewardAmount: 3,
    targetCount: 1,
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

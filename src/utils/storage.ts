import { PlayerState, PlayerCreature, CultivationSlot, Quest } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';

const STORAGE_KEY = 'seafood_royale_save_v1';

export function calculateCreatureStats(baseId: string, level: number) {
  const base = CREATURE_DATABASE[baseId];
  if (!base) {
    return { hp: 100, atk: 20, def: 10, spd: 10 };
  }
  const growthMultiplier = 1 + (level - 1) * 0.15;
  return {
    hp: Math.floor(base.baseHp * growthMultiplier),
    atk: Math.floor(base.baseAtk * growthMultiplier),
    def: Math.floor(base.baseDef * growthMultiplier),
    spd: Math.floor(base.baseSpd * growthMultiplier),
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
  {
    id: 'q_battle_win',
    title: '海原の初陣',
    description: 'バトルで1回勝利する',
    rewardType: 'coins',
    rewardAmount: 500,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_feed',
    title: 'グルメな仲間たち',
    description: '海洋生物にエサを3回与える',
    rewardType: 'pearls',
    rewardAmount: 150,
    targetCount: 3,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_cultivate',
    title: '培養室の管理者',
    description: '培養所でエサを2回収穫する',
    rewardType: 'coins',
    rewardAmount: 800,
    targetCount: 2,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_gacha',
    title: '深海の運試し',
    description: 'シーフードガチャを1回引く',
    rewardType: 'pearls',
    rewardAmount: 300,
    targetCount: 1,
    currentCount: 0,
    isClaimed: false,
  },
  {
    id: 'q_fusion',
    title: '交配進化の神秘',
    description: '魚同士を1回掛け合わせて進化させる',
    rewardType: 'pearls',
    rewardAmount: 500,
    targetCount: 1,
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
    coins: 2000,
    pearls: 900,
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
    currentStageId: 'stage_1',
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

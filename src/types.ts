export type Rarity = 'C' | 'R' | 'SR' | 'UR' | 'SSR' | 'EX';

export type ElementType = 'water' | 'electric' | 'flame' | 'poison' | 'dark' | 'cosmic';

export interface SpecialTrait {
  id: string;
  name: string;        // e.g., "深海の威圧"
  description: string; // e.g., "攻撃力 +15%"
  iconSymbol: string;  // e.g., "⚡", "🛡️", "🔥", "💰"
  statBonus?: {
    atkMultiplier?: number;
    hpMultiplier?: number;
    defMultiplier?: number;
    spdMultiplier?: number;
    coinBonus?: number;
  };
}

export interface BaseCreature {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: ElementType;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  favoriteFoodId: string;
  skillName: string;
  skillDesc: string;
  skillType: 'attack' | 'heal' | 'buff' | 'debuff';
  skillPower: number;
  miniGameType: 'tap' | 'trace' | 'spin';
  description: string;
  svgType: string;
  evolutionFrom?: [string, string]; // Fusion requirement IDs
}

export interface PlayerCreature {
  instanceId: string;
  baseId: string;
  nickname?: string;
  level: number;
  exp: number;
  maxExp: number;
  currentHp: number;
  stats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };
  soulGauge: number; // 0 to 100 for Soultimate
  friendship: number; // For captured/wild creatures
  specialTrait?: SpecialTrait; // Fusion/Mutation special feature
  isLocked?: boolean;
  acquiredAt: number;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  expValue: number;
  rarity: Rarity;
  iconSymbol: string;
  favElementType?: ElementType;
  baseCultivateTime: number; // in seconds
  yieldCount: number;
  unlocked: boolean;
}

export interface PlayerFoodInventory {
  [foodId: string]: number; // count
}

export interface CultivationSlot {
  id: number;
  unlocked: boolean;
  foodId: string | null;
  startTime: number | null; // timestamp
  duration: number; // in seconds
  isComplete: boolean;
}

export interface Stage {
  id: string;
  name: string;
  area: string;
  recommendedLevel: number;
  enemies: {
    baseId: string;
    level: number;
    captureChance: number;
  }[];
  boss?: {
    baseId: string;
    level: number;
    name: string;
  };
  rewards: {
    coins: number;
    pearls: number;
    foodId?: string;
  };
}

export type QuestCategory = 'beginner' | 'daily' | 'achievement';

export interface Quest {
  id: string;
  category?: QuestCategory;
  title: string;
  description: string;
  rewardType: 'coins' | 'pearls' | 'food' | 'ticket_sr' | 'ticket_ex' | 'ticket_normal';
  rewardAmount: number;
  rewardFoodId?: string;
  targetCount: number;
  currentCount: number;
  isClaimed: boolean;
}

export interface PlayerTickets {
  normalTicket: number;
  srTicket: number;
  exTicket: number;
}

export interface PlayerState {
  level: number;
  exp: number;
  maxExp: number;
  coins: number;
  pearls: number;
  tickets?: PlayerTickets;
  energy: number;
  maxEnergy: number;
  lastEnergyRefill: number;
  team: (string | null)[]; // array of 6 instanceIds (0..2 front, 3..5 back)
  inventory: PlayerCreature[];
  foods: PlayerFoodInventory;
  cultivationSlots: CultivationSlot[];
  unlockedFoodIds: string[];
  codexCaptured: string[]; // baseIds discovered
  codexFoods: string[]; // foodIds discovered
  currentStageId: string;
  clearedStages: string[];
  quests: Quest[];
  lastLoginDate: string;
  lastVersionSeen?: string;
}

export interface GachaResult {
  type: 'creature' | 'food';
  creature?: BaseCreature;
  food?: FoodItem;
  foodAmount?: number;
  isNew: boolean;
}

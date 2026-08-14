export type Rarity = 'C' | 'R' | 'SR' | 'UR' | 'SSR' | 'EX';

export type ElementType = 'water' | 'electric' | 'flame' | 'poison' | 'dark' | 'cosmic';

export type HabitatType = 'sea' | 'land' | 'sky'; // 海・陸・空（三すくみ: 空 > 陸 > 海 > 空）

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

export interface CreaturePersonality {
  id: string;
  name: string;        // e.g. "暴れん坊", "鉄壁", "電光石火", "強欲", "ド根性"
  desc: string;
  atkMod: number;      // e.g. 1.2
  hpMod: number;
  defMod: number;
  spdMod: number;
  coinMod: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  iconSymbol: string;
  statBonus: {
    atk?: number;
    hp?: number;
    def?: number;
    spd?: number;
    critChance?: number;
  };
}

export interface EvolutionRequirement {
  targetBaseId: string; // The baseId of Form 2 / Awakened Form
  reqLevel: number;     // e.g. 20
  reqMaterials: {
    evolutionPearl?: number; // 進化の真珠
    abyssStone?: number;     // 深海の秘石
    dragonTear?: number;     // 竜宮の結晶
  };
}

export interface BaseCreature {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  element: ElementType;
  habitat?: HabitatType; // 'sea' | 'land' | 'sky'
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
  evolutionTo?: EvolutionRequirement; // Second Form (Awakening) evolution info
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
  
  // New 20 Feature Enhancements
  mutations?: string[]; // e.g. ['vampire', 'gigant', 'frenzy']
  rebirthCount?: number; // 0 to 5
  personality?: CreaturePersonality;
  equipments?: (string | null)[]; // Up to 3 equipment instance IDs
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

export interface PlayerExpedition {
  id: string;
  name: string;
  durationMinutes: number;
  startTime: number;
  assignedCreatureIds: string[];
  rewardType: 'coins' | 'pearls' | 'ticket' | 'equips';
  rewardAmount: number;
  isComplete: boolean;
}

export type StarConditionType =
  | 'clear'
  | 'under_time'
  | 'r_or_lower_only'
  | 'no_soultimate'
  | 'soultimate_count'
  | 'mono_element'
  | 'no_faint';

export interface StageStarMission {
  type: StarConditionType;
  description: string;
  targetValue?: number;
  targetElement?: ElementType;
}

export interface Stage {
  id: string;
  name: string;
  area: string;
  recommendedLevel: number;
  isStarChapter?: boolean;
  enemies: {
    baseId: string;
    level: number;
    captureChance: number;
  }[];
  boss?: {
    baseId: string;
    level: number;
    name: string;
    isStarBoss?: boolean;
  };
  starMissions?: [StageStarMission, StageStarMission, StageStarMission];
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

  // New 20 Feature Persistent Fields
  equipmentInventory?: {
    instanceId: string;
    equipmentId: string;
    level: number;
  }[];
  artifactsUnlocked?: string[]; // list of unlocked relic IDs
  pvpPoints?: number;
  pvpWins?: number;
  aquariumDecor?: string; // background theme ID
  aquariumLastCollected?: number; // timestamp
  expeditions?: PlayerExpedition[];
  recycledShards?: {
    geneShard: number;
    elemOrb: number;
    ticketShard: number;
  };
  devilPact?: 'blood' | 'phoenix' | 'tyrant' | null;
  towerFloor?: number;
  towerHighFloor?: number;
  raidBossHp?: number;
  raidTotalDamage?: number;
  // v3.0 Evolution Materials & Colosseum State
  materials?: {
    evolutionPearl?: number; // 進化の真珠
    abyssStone?: number;     // 深海の秘石
    dragonTear?: number;     // 竜宮の結晶
  };
  maxColosseumWave?: number;
  stageStars?: Record<string, [boolean, boolean, boolean]>;
}

export interface GachaResult {
  type: 'creature' | 'food';
  creature?: BaseCreature;
  food?: FoodItem;
  foodAmount?: number;
  isNew: boolean;
}


import { HabitatType } from '../types';

export interface HabitatInfo {
  type: HabitatType;
  name: string;
  symbol: string;
  iconBg: string;
  badgeClass: string;
  strongAgainst: HabitatType;
  weakAgainst: HabitatType;
  advantageText: string;
}

export const HABITAT_CONFIG: Record<HabitatType, HabitatInfo> = {
  sky: {
    type: 'sky',
    name: '空',
    symbol: '🦅',
    iconBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
    strongAgainst: 'land',
    weakAgainst: 'sea',
    advantageText: '空は陸に強い！(1.5倍)',
  },
  land: {
    type: 'land',
    name: '陸',
    symbol: '🐾',
    iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
    strongAgainst: 'sea',
    weakAgainst: 'sky',
    advantageText: '陸は海に強い！(1.5倍)',
  },
  sea: {
    type: 'sea',
    name: '海',
    symbol: '🌊',
    iconBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
    strongAgainst: 'sky',
    weakAgainst: 'land',
    advantageText: '海は空に強い！(1.5倍)',
  },
};

/**
 * 空は陸に強く (1.5倍)
 * 陸は海に強く (1.5倍)
 * 海は空に強く (1.5倍)
 * 不利な場合は (0.75倍)
 * 同属性は (1.0倍)
 */
export function getHabitatEffectiveness(
  attackerHabitat?: HabitatType,
  defenderHabitat?: HabitatType
): {
  multiplier: number;
  relation: 'advantage' | 'disadvantage' | 'neutral';
  message?: string;
} {
  const att = attackerHabitat || 'sea';
  const def = defenderHabitat || 'sea';

  if (att === def) {
    return { multiplier: 1.0, relation: 'neutral' };
  }

  // Check advantage
  if (
    (att === 'sky' && def === 'land') ||
    (att === 'land' && def === 'sea') ||
    (att === 'sea' && def === 'sky')
  ) {
    const msg =
      att === 'sky'
        ? '🦅 空から陸へ急襲！有利(1.5倍)'
        : att === 'land'
        ? '🐾 陸の猛獣が海を圧倒！有利(1.5倍)'
        : '🌊 荒波が空を飲み込む！有利(1.5倍)';
    return { multiplier: 1.5, relation: 'advantage', message: msg };
  }

  // Check disadvantage
  if (
    (att === 'land' && def === 'sky') ||
    (att === 'sea' && def === 'land') ||
    (att === 'sky' && def === 'sea')
  ) {
    const msg = '半減(0.75倍)';
    return { multiplier: 0.75, relation: 'disadvantage', message: msg };
  }

  return { multiplier: 1.0, relation: 'neutral' };
}

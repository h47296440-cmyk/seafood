import { SpecialTrait } from '../types';

export const SPECIAL_TRAITS_DATABASE: SpecialTrait[] = [
  {
    id: 'trait_abyssal_pressure',
    name: '深海の威圧',
    description: '深海の水圧を支配し、攻撃力が15%上昇する。',
    iconSymbol: '⚔️',
    statBonus: { atkMultiplier: 1.15 },
  },
  {
    id: 'trait_light_speed_fin',
    name: '光速のヒレ',
    description: '水流を切り裂くヒレにより、素早さが25%上昇する。',
    iconSymbol: '⚡',
    statBonus: { spdMultiplier: 1.25 },
  },
  {
    id: 'trait_indomitable_shell',
    name: '不屈の強固甲羅',
    description: '鋼鉄の皮膚を持ち、防御力が20%上昇する。',
    iconSymbol: '🛡️',
    statBonus: { defMultiplier: 1.20 },
  },
  {
    id: 'trait_golden_scales',
    name: '金運の黄金ウロコ',
    description: '眩い光を放つウロコ。戦闘勝利時の獲得コインが30%増加する。',
    iconSymbol: '💰',
    statBonus: { coinBonus: 1.30 },
  },
  {
    id: 'trait_vampire_fang',
    name: '吸血の鋭牙',
    description: '与えたダメージの10%分のHPを即座に吸収回復する。',
    iconSymbol: '🩸',
  },
  {
    id: 'trait_aurora_blessing',
    name: '極光の祝福',
    description: '神秘のオーラに守られ、最大HPが20%上昇する。',
    iconSymbol: '✨',
    statBonus: { hpMultiplier: 1.20 },
  },
  {
    id: 'trait_critical_flash',
    name: '会心の閃光',
    description: '急所を撃ち抜く眼力。攻撃時のクリティカル威力が極大化。',
    iconSymbol: '💥',
    statBonus: { atkMultiplier: 1.10, spdMultiplier: 1.10 },
  },
  {
    id: 'trait_ancient_divinity',
    name: '太古の神気',
    description: '太古の海神の全能力補正。全ステータスが15%上昇する。',
    iconSymbol: '👑',
    statBonus: { hpMultiplier: 1.15, atkMultiplier: 1.15, defMultiplier: 1.15, spdMultiplier: 1.15 },
  },
];

export const getRandomSpecialTrait = (): SpecialTrait => {
  const index = Math.floor(Math.random() * SPECIAL_TRAITS_DATABASE.length);
  return SPECIAL_TRAITS_DATABASE[index];
};

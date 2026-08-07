import React from 'react';
import { PlayerCreature, ElementType, Rarity } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureAvatar } from './CreatureAvatar';
import { Zap, Heart, Shield, Sparkles } from 'lucide-react';

interface Props {
  creature: PlayerCreature;
  isSelected?: boolean;
  onClick?: () => void;
  actionButtonLabel?: string;
  onActionButtonClick?: (e: React.MouseEvent) => void;
  showStats?: boolean;
  compact?: boolean;
}

export const CreatureCard: React.FC<Props> = ({
  creature,
  isSelected = false,
  onClick,
  actionButtonLabel,
  onActionButtonClick,
  showStats = true,
  compact = false,
}) => {
  const base = CREATURE_DATABASE[creature.baseId];
  if (!base) return null;

  const getRarityBadge = (r: Rarity) => {
    switch (r) {
      case 'C':
        return 'bg-slate-200 text-slate-700 border-slate-300';
      case 'R':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'SR':
        return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'UR':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
      case 'SSR':
        return 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-extrabold animate-pulse';
      case 'EX':
        return 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white font-black ring-1 ring-amber-300 animate-pulse';
    }
  };

  const getElementBadge = (el: ElementType) => {
    switch (el) {
      case 'water':
        return { label: '水', color: 'bg-blue-500 text-white' };
      case 'electric':
        return { label: '雷', color: 'bg-amber-400 text-slate-900' };
      case 'flame':
        return { label: '炎', color: 'bg-red-500 text-white' };
      case 'poison':
        return { label: '毒', color: 'bg-purple-600 text-white' };
      case 'dark':
        return { label: '闇', color: 'bg-slate-800 text-white' };
      case 'cosmic':
        return { label: '光', color: 'bg-pink-500 text-white' };
    }
  };

  const elBadge = getElementBadge(base.element);

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`relative flex items-center gap-3 p-2.5 rounded-2xl bg-white/90 backdrop-blur border transition-all cursor-pointer ${
          isSelected ? 'border-sky-500 ring-2 ring-sky-300 bg-sky-50/90 shadow-md scale-[1.02]' : 'border-slate-200 hover:border-sky-300 shadow-sm'
        }`}
      >
        <CreatureAvatar svgType={base.svgType} element={base.element} size={54} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${getRarityBadge(base.rarity)}`}>
              {base.rarity}
            </span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${elBadge.color}`}>
              {elBadge.label}
            </span>
            <span className="text-xs font-bold text-slate-500">Lv.{creature.level}</span>
          </div>
          <p className="text-sm font-bold text-slate-800 truncate">{base.name}</p>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-0.5"><Heart className="w-3 h-3 text-red-500" /> {creature.stats.hp}</span>
            <span className="flex items-center gap-0.5"><Zap className="w-3 h-3 text-amber-500" /> {creature.stats.atk}</span>
          </div>
          {creature.specialTrait && (
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full border border-purple-300">
              {creature.specialTrait.iconSymbol} {creature.specialTrait.name}
            </span>
          )}
          {base.rarity === 'C' && (
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full border border-amber-500">
              ⚡ 下剋上特効 (2.5倍ダメ)
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col justify-between p-3.5 rounded-3xl bg-white border transition-all cursor-pointer ${
        isSelected
          ? 'border-sky-500 ring-4 ring-sky-200 shadow-lg scale-[1.02]'
          : 'border-slate-200/80 hover:border-sky-300 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Header Badges */}
      <div className="flex items-center justify-between gap-1 mb-2">
        <div className="flex items-center gap-1">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${getRarityBadge(base.rarity)}`}>
            {base.rarity}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${elBadge.color}`}>
            {elBadge.label}
          </span>
        </div>
        <span className="text-xs font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
          Lv.{creature.level}
        </span>
      </div>

      {/* Avatar Center */}
      <div className="flex flex-col items-center justify-center my-1">
        <CreatureAvatar svgType={base.svgType} element={base.element} size={76} />
        <p className="text-xs font-medium text-slate-400 mt-1.5">{base.title}</p>
        <h3 className="text-base font-black text-slate-800 text-center truncate w-full">{base.name}</h3>
        {creature.specialTrait && (
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-2.5 py-0.5 rounded-full shadow-sm">
            {creature.specialTrait.iconSymbol} 【{creature.specialTrait.name}】
          </span>
        )}
        {base.rarity === 'C' && (
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow-sm border border-amber-500">
            ⚡ 爆速成長・下剋上特効 (2.5倍ダメ)
          </span>
        )}
        {base.rarity === 'R' && (
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black bg-sky-500 text-white px-2 py-0.5 rounded-full shadow-sm">
            ✨ 下剋上ブースト (1.8倍ダメ)
          </span>
        )}
      </div>

      {/* Stats preview */}
      {showStats && (
        <div className="grid grid-cols-2 gap-1.5 my-2 p-2 rounded-2xl bg-slate-50 text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-red-500" />
            <span className="font-bold">{creature.stats.hp}</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-bold">{creature.stats.atk}</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-bold">{creature.stats.def}</span>
          </div>
          <div className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            <span className="font-bold">{creature.stats.spd}</span>
          </div>
        </div>
      )}

      {/* EXP Bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2">
        <div
          className="bg-sky-500 h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, (creature.exp / creature.maxExp) * 100)}%` }}
        />
      </div>

      {/* Action button if provided */}
      {actionButtonLabel && onActionButtonClick && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onActionButtonClick(e);
          }}
          className="w-full py-1.5 px-3 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
        >
          {actionButtonLabel}
        </button>
      )}
    </div>
  );
};

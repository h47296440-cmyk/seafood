import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { calculateCreatureStats } from '../utils/storage';
import { soundManager } from '../utils/audio';
import { Utensils, Heart, Zap, Shield, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  playerState: PlayerState;
  onFeedCreature: (instanceId: string, foodId: string, expGained: number, newLevel: number) => void;
}

export const FeedingScreen: React.FC<Props> = ({ playerState, onFeedCreature }) => {
  const [selectedInstanceId, setSelectedInstanceId] = useState<string>(
    playerState.inventory[0]?.instanceId || ''
  );
  const [selectedFoodId, setSelectedFoodId] = useState<string>('plankton');
  const [feedingMessage, setFeedingMessage] = useState<string | null>(null);

  const creature = playerState.inventory.find((c) => c.instanceId === selectedInstanceId) || playerState.inventory[0];
  const base = creature ? CREATURE_DATABASE[creature.baseId] : null;

  const handleFeed = () => {
    if (!creature || !base) return;
    const foodCount = playerState.foods[selectedFoodId] || 0;
    if (foodCount <= 0) return;

    const foodSpec = FOOD_DATABASE[selectedFoodId];
    if (!foodSpec) return;

    soundManager.playFeedBite();

    // Check favorite food multiplier (1.5x)
    const isFavorite = base.favoriteFoodId === selectedFoodId;
    const baseExp = foodSpec.expValue;
    const finalExp = isFavorite ? Math.floor(baseExp * 1.5) : baseExp;

    let currentExp = creature.exp + finalExp;
    let currentLevel = creature.level;
    let maxExp = creature.maxExp;
    let levelUpOccurred = false;

    while (currentExp >= maxExp) {
      currentExp -= maxExp;
      currentLevel += 1;
      maxExp = currentLevel * 100;
      levelUpOccurred = true;
    }

    if (levelUpOccurred) {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      setFeedingMessage(`🎉 LEVEL UP! Lv.${currentLevel} に到達！ ステータスが大幅アップ！`);
    } else {
      setFeedingMessage(
        `😋 ${foodSpec.name} をパクリ！ +${finalExp} EXP 獲得！ ${isFavorite ? ' (★大好物ボーナス 1.5倍!)' : ''}`
      );
    }

    onFeedCreature(creature.instanceId, selectedFoodId, currentExp, currentLevel);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-4 rounded-3xl shadow-md">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Utensils className="w-5 h-5" /> 海洋生物のご飯タイム (育成)
        </h2>
        <p className="text-xs text-amber-100 mt-1">
          大好物のエサを与えると経験値が1.5倍！レベルを上げてステータスを強化しよう！
        </p>
      </div>

      {/* Selected Creature Showcase */}
      {creature && base && (
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <div>
              <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                育成対象
              </span>
              <h3 className="text-lg font-black text-slate-800 mt-0.5">{base.name}</h3>
            </div>
            <span className="text-sm font-black bg-slate-800 text-amber-300 px-3 py-1 rounded-2xl">
              Lv.{creature.level}
            </span>
          </div>

          <div className="flex items-center justify-around py-2">
            <CreatureAvatar svgType={base.svgType} element={base.element} size={90} />

            <div className="space-y-1.5 text-xs text-slate-600 font-bold bg-slate-50 p-3 rounded-2xl border border-slate-200 min-w-[150px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-slate-400"><Heart className="w-3 h-3 text-red-500" /> HP:</span>
                <span>{creature.stats.hp}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-slate-400"><Zap className="w-3 h-3 text-amber-500" /> 攻撃:</span>
                <span>{creature.stats.atk}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-slate-400"><Shield className="w-3 h-3 text-blue-500" /> 防御:</span>
                <span>{creature.stats.def}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-slate-400"><Sparkles className="w-3 h-3 text-purple-500" /> 素早さ:</span>
                <span>{creature.stats.spd}</span>
              </div>
            </div>
          </div>

          {/* EXP Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>EXP 進捗</span>
              <span>
                {creature.exp} / {creature.maxExp}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
              <div
                className="bg-gradient-to-r from-sky-400 to-amber-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (creature.exp / creature.maxExp) * 100)}%` }}
              />
            </div>
          </div>

          {/* Favorite Food Hint */}
          <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-bold flex items-center justify-between">
            <span>★ 大好物のエサ:</span>
            <span>
              {FOOD_DATABASE[base.favoriteFoodId]?.iconSymbol}{' '}
              {FOOD_DATABASE[base.favoriteFoodId]?.name}
            </span>
          </div>
        </div>
      )}

      {/* Feeding Result Message Toast */}
      {feedingMessage && (
        <div className="p-3 bg-amber-900 text-amber-200 text-xs font-black rounded-2xl border border-amber-700 shadow animate-fade-in text-center">
          {feedingMessage}
        </div>
      )}

      {/* Food Selector Grid */}
      <div className="space-y-2">
        <h3 className="text-base font-black text-slate-800">エサを選択</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.keys(playerState.foods).map((foodId) => {
            const count = playerState.foods[foodId] || 0;
            const fSpec = FOOD_DATABASE[foodId];
            if (!fSpec) return null;

            const isSelected = selectedFoodId === foodId;
            const isFav = base?.favoriteFoodId === foodId;

            return (
              <div
                key={foodId}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedFoodId(foodId);
                }}
                className={`relative p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300 shadow-md'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                {isFav && (
                  <span className="absolute -top-2 right-2 bg-amber-500 text-slate-900 text-[9px] font-black px-2 py-0.5 rounded-full shadow">
                    ★大好物
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-2xl">{fSpec.iconSymbol}</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{fSpec.name}</p>
                    <p className="text-[10px] text-slate-500">+{fSpec.expValue} EXP</p>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-black">
                  <span className="text-slate-400">所持:</span>
                  <span className={count > 0 ? 'text-slate-800' : 'text-red-400'}>{count} 個</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feed Button */}
        <button
          disabled={(playerState.foods[selectedFoodId] || 0) <= 0}
          onClick={handleFeed}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
        >
          {FOOD_DATABASE[selectedFoodId]?.name} を与える！
        </button>
      </div>

      {/* Select Target Creature Carousel / List */}
      <div className="space-y-2">
        <h3 className="text-base font-black text-slate-800">育成対象の魚を選択</h3>
        <div className="grid grid-cols-2 gap-2">
          {playerState.inventory.map((c) => {
            const b = CREATURE_DATABASE[c.baseId];
            if (!b) return null;
            const isSel = c.instanceId === selectedInstanceId;

            return (
              <div
                key={c.instanceId}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedInstanceId(c.instanceId);
                }}
                className={`p-2.5 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                  isSel ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-300' : 'border-slate-200 bg-white'
                }`}
              >
                <CreatureAvatar svgType={b.svgType} element={b.element} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 truncate">{b.name}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Lv.{c.level}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

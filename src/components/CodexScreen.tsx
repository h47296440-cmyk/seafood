import React, { useState } from 'react';
import { PlayerState, BaseCreature, HabitatType } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { HABITAT_CONFIG } from '../utils/habitat';
import { soundManager } from '../utils/audio';
import { BookOpen, Utensils, Award, CheckCircle, Compass, Heart, Swords, Shield, Zap, Sparkles } from 'lucide-react';

interface Props {
  playerState: PlayerState;
}

export const CodexScreen: React.FC<Props> = ({ playerState }) => {
  const [activeTab, setActiveTab] = useState<'creatures' | 'foods'>('creatures');
  const [habitatFilter, setHabitatFilter] = useState<'all' | HabitatType>('all');
  const [selectedCreature, setSelectedCreature] = useState<BaseCreature | null>(null);

  const allCreatures = Object.values(CREATURE_DATABASE);
  const discoveredCreatureIds = playerState.codexCaptured;

  const filteredCreatures = allCreatures.filter((c) => {
    if (habitatFilter === 'all') return true;
    return (c.habitat || 'sea') === habitatFilter;
  });

  const creatureCompletionRate = Math.floor(
    (discoveredCreatureIds.length / allCreatures.length) * 100
  );

  const allFoods = Object.values(FOOD_DATABASE);
  const unlockedFoodIds = playerState.unlockedFoodIds;

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4 select-none">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-700 text-white p-4 rounded-3xl shadow-lg border border-sky-300/30">
        <h2 className="text-lg font-black flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-200" /> シーフードロワイヤル大図鑑
        </h2>
        <p className="text-xs text-blue-100 mt-1">
          図鑑完成度: <b className="text-amber-300 text-sm">{creatureCompletionRate}%</b> ({discoveredCreatureIds.length} / {allCreatures.length} 種発見)
        </p>
      </div>

      {/* Sub-tabs: Creature Codex vs Food Codex */}
      <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800">
        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('creatures');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'creatures'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          全アニマル図鑑 ({discoveredCreatureIds.length}/{allCreatures.length})
        </button>
        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('foods');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'foods'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          エサ・培養図鑑 ({unlockedFoodIds.length}/{allFoods.length})
        </button>
      </div>

      {/* Habitat Filter Pills */}
      {activeTab === 'creatures' && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setHabitatFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
              habitatFilter === 'all'
                ? 'bg-slate-200 text-slate-950 shadow'
                : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            すべて ({allCreatures.length})
          </button>
          <button
            onClick={() => setHabitatFilter('sea')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all ${
              habitatFilter === 'sea'
                ? 'bg-sky-500 text-white shadow'
                : 'bg-slate-900 text-sky-400 border border-sky-900'
            }`}
          >
            🌊 海 ({allCreatures.filter((c) => (c.habitat || 'sea') === 'sea').length})
          </button>
          <button
            onClick={() => setHabitatFilter('land')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all ${
              habitatFilter === 'land'
                ? 'bg-amber-600 text-white shadow'
                : 'bg-slate-900 text-amber-400 border border-amber-900'
            }`}
          >
            🐾 陸 ({allCreatures.filter((c) => c.habitat === 'land').length})
          </button>
          <button
            onClick={() => setHabitatFilter('sky')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all ${
              habitatFilter === 'sky'
                ? 'bg-indigo-500 text-white shadow'
                : 'bg-slate-900 text-indigo-400 border border-indigo-900'
            }`}
          >
            🦅 空 ({allCreatures.filter((c) => c.habitat === 'sky').length})
          </button>
        </div>
      )}

      {/* Creature Codex Grid */}
      {activeTab === 'creatures' && (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredCreatures.map((creature) => {
            const isDiscovered = discoveredCreatureIds.includes(creature.id);
            const hab = creature.habitat || 'sea';
            const habConfig = HABITAT_CONFIG[hab];

            return (
              <div
                key={creature.id}
                onClick={() => {
                  if (isDiscovered) {
                    soundManager.playClick();
                    setSelectedCreature(creature);
                  }
                }}
                className={`p-3 rounded-2xl border flex flex-col items-center justify-between transition-all ${
                  isDiscovered
                    ? 'bg-slate-900 border-slate-800 hover:border-sky-400 shadow-md cursor-pointer'
                    : 'bg-slate-950 border-slate-900 text-slate-600 opacity-60'
                }`}
              >
                {isDiscovered ? (
                  <>
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-[10px] font-black text-sky-400 bg-sky-950 px-2 py-0.5 rounded-full border border-sky-800">
                        {creature.rarity}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-lg border ${habConfig.badgeClass}`}>
                        {habConfig.symbol} {habConfig.name}
                      </span>
                    </div>

                    <CreatureAvatar svgType={creature.svgType} element={creature.element} size={64} />
                    <h3 className="text-xs font-black text-slate-100 mt-2 text-center truncate w-full">
                      {creature.name}
                    </h3>
                  </>
                ) : (
                  <div className="py-6 flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-slate-600 font-black text-xl mb-1">
                      ?
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">未発見</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Food Codex Grid */}
      {activeTab === 'foods' && (
        <div className="grid grid-cols-2 gap-2.5">
          {allFoods.map((food) => {
            const isUnlocked = unlockedFoodIds.includes(food.id);

            return (
              <div
                key={food.id}
                className={`p-3 rounded-2xl border flex flex-col items-center transition-all ${
                  isUnlocked
                    ? 'bg-slate-900 border-slate-800 shadow-md'
                    : 'bg-slate-950 border-slate-900 text-slate-600 opacity-60'
                }`}
              >
                {isUnlocked ? (
                  <>
                    <span className="text-3xl mb-1">{food.iconSymbol}</span>
                    <h3 className="text-xs font-black text-slate-200">{food.name}</h3>
                    <p className="text-[10px] text-slate-400 mt-1">獲得経験値: +{food.expValue}</p>
                    <p className="text-[10px] text-sky-400">培養時間: {food.baseCultivateTime}秒</p>
                  </>
                ) : (
                  <div className="py-4 flex flex-col items-center">
                    <div className="text-2xl mb-1 text-slate-600">🔒</div>
                    <span className="text-[10px] font-bold text-slate-500">未解放</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Creature Detail Modal */}
      {selectedCreature && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-sky-500 rounded-3xl p-5 max-w-xs w-full text-white space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-sky-300 bg-sky-950 px-2.5 py-1 rounded-full border border-sky-800">
                {selectedCreature.rarity}
              </span>
              <span className="text-xs font-bold text-amber-300">
                生息地: {HABITAT_CONFIG[selectedCreature.habitat || 'sea'].symbol} {HABITAT_CONFIG[selectedCreature.habitat || 'sea'].name}
              </span>
            </div>

            <div className="flex justify-center my-2">
              <CreatureAvatar svgType={selectedCreature.svgType} element={selectedCreature.element} size={96} />
            </div>

            <div className="text-center">
              <h3 className="text-base font-black text-white">{selectedCreature.name}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{selectedCreature.description}</p>
            </div>

            {/* Stats list */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2.5 rounded-2xl border border-slate-800 text-xs font-bold">
              <span className="text-emerald-400 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" /> HP: {selectedCreature.baseHp}
              </span>
              <span className="text-red-400 flex items-center gap-1">
                <Swords className="w-3.5 h-3.5" /> ATK: {selectedCreature.baseAtk}
              </span>
              <span className="text-blue-400 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> DEF: {selectedCreature.baseDef}
              </span>
              <span className="text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> SPD: {selectedCreature.baseSpd}
              </span>
            </div>

            <div className="bg-amber-950/50 p-2.5 rounded-2xl border border-amber-500/40 text-xs">
              <p className="text-amber-400 font-bold">🌟 必殺技:</p>
              <p className="text-white font-extrabold">{selectedCreature.soultimateName}</p>
              <p className="text-slate-300 text-[11px] mt-0.5">{selectedCreature.soultimateDesc}</p>
            </div>

            <button
              onClick={() => setSelectedCreature(null)}
              className="w-full py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs shadow-md"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

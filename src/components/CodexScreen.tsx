import React, { useState } from 'react';
import { PlayerState, BaseCreature } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import { BookOpen, Utensils, Award, CheckCircle } from 'lucide-react';

interface Props {
  playerState: PlayerState;
}

export const CodexScreen: React.FC<Props> = ({ playerState }) => {
  const [activeTab, setActiveTab] = useState<'creatures' | 'foods'>('creatures');
  const [selectedCreature, setSelectedCreature] = useState<BaseCreature | null>(null);

  const allCreatures = Object.values(CREATURE_DATABASE);
  const discoveredCreatureIds = playerState.codexCaptured;

  const creatureCompletionRate = Math.floor(
    (discoveredCreatureIds.length / allCreatures.length) * 100
  );

  const allFoods = Object.values(FOOD_DATABASE);
  const unlockedFoodIds = playerState.unlockedFoodIds;

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-3xl shadow-md">
        <h2 className="text-lg font-black flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-200" /> 海の生き物大図鑑
        </h2>
        <p className="text-xs text-blue-100 mt-1">
          図鑑完成度: <b className="text-amber-300 text-sm">{creatureCompletionRate}%</b> ({discoveredCreatureIds.length} / {allCreatures.length} 種発見)
        </p>
      </div>

      {/* Sub-tabs: Creature Codex vs Food Codex */}
      <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('creatures');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'creatures'
              ? 'bg-white text-sky-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          海洋生物図鑑 ({discoveredCreatureIds.length}/{allCreatures.length})
        </button>
        <button
          onClick={() => {
            soundManager.playClick();
            setActiveTab('foods');
          }}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'foods'
              ? 'bg-white text-emerald-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          エサ・培養図鑑 ({unlockedFoodIds.length}/{allFoods.length})
        </button>
      </div>

      {/* Creature Codex Grid */}
      {activeTab === 'creatures' && (
        <div className="grid grid-cols-2 gap-2.5">
          {allCreatures.map((creature) => {
            const isDiscovered = discoveredCreatureIds.includes(creature.id);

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
                    ? 'bg-white border-slate-200 hover:border-sky-300 shadow-sm cursor-pointer'
                    : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                {isDiscovered ? (
                  <>
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-[10px] font-black text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                        {creature.rarity}
                      </span>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    </div>

                    <CreatureAvatar svgType={creature.svgType} element={creature.element} size={64} />
                    <h3 className="text-xs font-black text-slate-800 mt-2 text-center truncate w-full">
                      {creature.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 text-center">{creature.title}</p>
                  </>
                ) : (
                  <div className="py-6 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl text-slate-300 mb-1">❓</span>
                    <span className="text-xs font-bold text-slate-400">??? 未発見</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Food Codex Grid */}
      {activeTab === 'foods' && (
        <div className="space-y-2">
          {allFoods.map((food) => {
            const isUnlocked = unlockedFoodIds.includes(food.id);

            return (
              <div
                key={food.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  isUnlocked ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{isUnlocked ? food.iconSymbol : '🔒'}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        {food.rarity}
                      </span>
                      <h3 className="text-xs font-bold text-slate-800">{isUnlocked ? food.name : '??? (未解禁エサ)'}</h3>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {isUnlocked ? food.description : 'ガチャやクエスト、特定のステージで獲得して培養所で増やそう'}
                    </p>
                  </div>
                </div>

                {isUnlocked && (
                  <div className="text-right text-xs font-black text-emerald-600">
                    <span>+{food.expValue} EXP</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Creature Lore Modal */}
      {selectedCreature && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-center space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedCreature(null)}
                className="text-slate-400 font-black text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center">
              <CreatureAvatar svgType={selectedCreature.svgType} element={selectedCreature.element} size={90} />
              <span className="text-xs font-bold text-sky-600 mt-2">{selectedCreature.title}</span>
              <h3 className="text-lg font-black text-slate-800">{selectedCreature.name}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-3 rounded-2xl border">
                {selectedCreature.description}
              </p>
            </div>

            <div className="text-xs text-left bg-sky-50 p-3 rounded-2xl space-y-1 font-bold text-slate-700">
              <p>⚡ 必殺技: <span className="text-sky-700">{selectedCreature.skillName}</span></p>
              <p className="text-[11px] text-slate-500 font-normal">{selectedCreature.skillDesc}</p>
              <p className="pt-1 border-t text-amber-800">
                ★ 大好物のエサ: {FOOD_DATABASE[selectedCreature.favoriteFoodId]?.name}
              </p>
            </div>

            <button
              onClick={() => setSelectedCreature(null)}
              className="w-full py-2.5 bg-sky-600 text-white font-black text-xs rounded-2xl"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

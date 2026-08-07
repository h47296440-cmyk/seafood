import React, { useState } from 'react';
import { PlayerState, PlayerCreature, BaseCreature, SpecialTrait } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { getRandomSpecialTrait } from '../data/traits';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Dna, Sparkles, ArrowDown, HelpCircle, Plus, Zap } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onFuseCreatures: (
    parentAInstanceId: string,
    parentBInstanceId: string,
    newEvolvedBaseId: string,
    bonusLevel: number,
    specialTrait?: SpecialTrait
  ) => void;
}

export const FusionScreen: React.FC<Props> = ({ playerState, onFuseCreatures }) => {
  const [selectedParentA, setSelectedParentA] = useState<string | null>(null);
  const [selectedParentB, setSelectedParentB] = useState<string | null>(null);
  const [isFusingAnimation, setIsFusingAnimation] = useState(false);
  const [fusionResultModal, setFusionResultModal] = useState<{
    creature: BaseCreature;
    trait: SpecialTrait;
  } | null>(null);

  const parentACreature = playerState.inventory.find((c) => c.instanceId === selectedParentA);
  const parentBCreature = playerState.inventory.find((c) => c.instanceId === selectedParentB);

  const parentABase = parentACreature ? CREATURE_DATABASE[parentACreature.baseId] : null;
  const parentBBase = parentBCreature ? CREATURE_DATABASE[parentBCreature.baseId] : null;

  // Determine fusion outcome
  const getFusionMatch = (): { creature: BaseCreature; isSameSpecies: boolean } | null => {
    if (!parentABase || !parentBBase) return null;

    const baseA = parentABase.id;
    const baseB = parentBBase.id;

    // 1. Same species synthesis
    if (baseA === baseB) {
      return { creature: parentABase, isSameSpecies: true };
    }

    // 2. Recipe match
    for (const key of Object.keys(CREATURE_DATABASE)) {
      const target = CREATURE_DATABASE[key];
      if (target.evolutionFrom) {
        const [req1, req2] = target.evolutionFrom;
        if (
          (baseA === req1 && baseB === req2) ||
          (baseA === req2 && baseB === req1)
        ) {
          return { creature: target, isSameSpecies: false };
        }
      }
    }

    // 3. Fallback: Mutation Hybrid Fusion using higher rarity base
    return { creature: parentABase, isSameSpecies: false };
  };

  const matchedResult = getFusionMatch();

  const handleExecuteFusion = () => {
    if (!selectedParentA || !selectedParentB || !matchedResult) return;
    if (selectedParentA === selectedParentB) return;

    soundManager.playFusionWarp();
    setIsFusingAnimation(true);

    setTimeout(() => {
      setIsFusingAnimation(false);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });

      const grantedTrait = getRandomSpecialTrait();

      const avgLevel = Math.max(
        1,
        Math.floor(((parentACreature?.level || 1) + (parentBCreature?.level || 1)) / 2) + (matchedResult.isSameSpecies ? 2 : 1)
      );

      setFusionResultModal({
        creature: matchedResult.creature,
        trait: grantedTrait,
      });

      onFuseCreatures(selectedParentA, selectedParentB, matchedResult.creature.id, avgLevel, grantedTrait);

      setSelectedParentA(null);
      setSelectedParentB(null);
    }, 1800);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-4 rounded-3xl shadow-md">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Dna className="w-5 h-5 text-purple-200" /> 交配・掛け合わせ合体進化
        </h2>
        <p className="text-xs text-purple-100 mt-1">
          捕獲した魚同士を掛け合わせて、高レアリティの特異個体や新たなモンスターへ進化させよう！
        </p>
      </div>

      {/* Fusion Chamber Setup */}
      <div className="relative bg-slate-900 text-white rounded-3xl p-4 border border-purple-800 shadow-xl space-y-4 overflow-hidden">
        {isFusingAnimation && (
          <div className="absolute inset-0 z-30 bg-purple-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 space-y-3 animate-pulse">
            <Dna className="w-16 h-16 text-purple-400 animate-spin" />
            <h3 className="text-xl font-black text-amber-300">遺伝子交配中...</h3>
            <p className="text-xs text-purple-200">2体のDNAが融合し、新たな進化種が誕生します！</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 items-center">
          {/* Parent A Slot */}
          <div
            onClick={() => {
              if (selectedParentA) setSelectedParentA(null);
            }}
            className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center min-h-[110px] cursor-pointer transition-all ${
              parentABase
                ? 'bg-purple-950/60 border-purple-500'
                : 'bg-slate-950 border-dashed border-slate-700 text-slate-500'
            }`}
          >
            {parentABase ? (
              <>
                <CreatureAvatar svgType={parentABase.svgType} element={parentABase.element} size={50} />
                <span className="text-xs font-bold text-slate-200 mt-1 truncate max-w-full">
                  {parentABase.name}
                </span>
                <span className="text-[10px] text-purple-300">Lv.{parentACreature?.level}</span>
              </>
            ) : (
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Plus className="w-4 h-4" /> 魚Aを選択
              </span>
            )}
          </div>

          {/* Parent B Slot */}
          <div
            onClick={() => {
              if (selectedParentB) setSelectedParentB(null);
            }}
            className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center min-h-[110px] cursor-pointer transition-all ${
              parentBBase
                ? 'bg-purple-950/60 border-purple-500'
                : 'bg-slate-950 border-dashed border-slate-700 text-slate-500'
            }`}
          >
            {parentBBase ? (
              <>
                <CreatureAvatar svgType={parentBBase.svgType} element={parentBBase.element} size={50} />
                <span className="text-xs font-bold text-slate-200 mt-1 truncate max-w-full">
                  {parentBBase.name}
                </span>
                <span className="text-[10px] text-purple-300">Lv.{parentBCreature?.level}</span>
              </>
            ) : (
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                <Plus className="w-4 h-4" /> 魚Bを選択
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-center my-1">
          <ArrowDown className="w-6 h-6 text-purple-400 animate-bounce" />
        </div>

        {/* Fusion Prediction Outcome */}
        <div className="p-3 bg-slate-950 rounded-2xl border border-purple-900 text-center space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            進化予想フォーム
          </span>
          {matchedResult ? (
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs font-extrabold text-amber-300 bg-purple-900 px-2.5 py-0.5 rounded-full border border-purple-700">
                ✨ {matchedResult.creature.rarity} 【{matchedResult.creature.name}】 へ進化可能！
              </span>
              <p className="text-[11px] text-purple-200">{matchedResult.creature.title} - {matchedResult.creature.skillName}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-500 font-bold">
              {parentABase && parentBBase
                ? '❌ この組み合わせでは進化できません（レシピ未発見）'
                : '2体の魚を選択してください'}
            </p>
          )}
        </div>

        <button
          disabled={!matchedResult}
          onClick={handleExecuteFusion}
          className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-black text-sm rounded-2xl shadow-lg transition-transform active:scale-95 disabled:opacity-40"
        >
          🧬 掛け合わせ合体進化を実行！
        </button>
      </div>

      {/* Fusion Recipe Hints */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-2">
        <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-purple-600" /> おすすめ交配進化レシピのヒント
        </h3>
        <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200 font-medium">
          <p>• 🐟 ツナボーイ + 🐚 ホタテシェル ➔ <b>マグロナイト (SR)</b></p>
          <p>• 🦐 エビボクサー + ⚡ サンダーウナギ ➔ <b>雷神エビナックル (SR)</b></p>
          <p>• 🦑 イカサマシノビ + 🐡 ハリセンボンボン ➔ <b>ヴェノムクラーケン (SR)</b></p>
          <p>• 🦀 ズワイグラディエーター + 🐟 アンコウマジシャン ➔ <b>マグマズワイガニ (SR)</b></p>
          <p>• ⚔️ マグロナイト + ⚡ 雷神エビナックル ➔ <b>メカメガロドン (UR)</b></p>
          <p>• 👑 メカメガロドン + 🐉 リュウグウノツカイ神 ➔ <b>海神ポセイドンホエール (SSR)</b></p>
        </div>
      </div>

      {/* Select Fish Grid */}
      <div className="space-y-2">
        <h3 className="text-base font-black text-slate-800">所持魚リストから選択</h3>
        <div className="grid grid-cols-2 gap-2">
          {playerState.inventory.map((c) => {
            const b = CREATURE_DATABASE[c.baseId];
            if (!b) return null;
            const isSelectedA = selectedParentA === c.instanceId;
            const isSelectedB = selectedParentB === c.instanceId;

            return (
              <div
                key={c.instanceId}
                onClick={() => {
                  soundManager.playClick();
                  if (isSelectedA) {
                    setSelectedParentA(null);
                  } else if (isSelectedB) {
                    setSelectedParentB(null);
                  } else if (!selectedParentA) {
                    setSelectedParentA(c.instanceId);
                  } else if (!selectedParentB && c.instanceId !== selectedParentA) {
                    setSelectedParentB(c.instanceId);
                  }
                }}
                className={`p-2.5 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                  isSelectedA
                    ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-300'
                    : isSelectedB
                    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300'
                    : 'border-slate-200 bg-white hover:border-purple-300'
                }`}
              >
                <CreatureAvatar svgType={b.svgType} element={b.element} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 truncate">{b.name}</p>
                  <p className="text-[10px] text-purple-600 font-bold">
                    Lv.{c.level} {isSelectedA ? '(親A)' : isSelectedB ? '(親B)' : ''}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Result Modal */}
      {fusionResultModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-purple-500 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            <span className="text-xs font-black text-amber-300 uppercase tracking-widest">
              GENETIC SYNTHESIS COMPLETE!
            </span>
            <h2 className="text-2xl font-black text-purple-300">合体進化成功！！</h2>

            <div className="flex flex-col items-center justify-center bg-slate-950 p-4 rounded-2xl border border-purple-900">
              <CreatureAvatar
                svgType={fusionResultModal.creature.svgType}
                element={fusionResultModal.creature.element}
                size={100}
                isAnimated
              />
              <span className="text-xs font-bold text-purple-400 mt-2">{fusionResultModal.creature.title}</span>
              <h3 className="text-lg font-black text-white">{fusionResultModal.creature.name}</h3>
              
              <div className="mt-3 p-2 rounded-xl bg-purple-950/80 border border-purple-700 w-full">
                <p className="text-[10px] text-amber-300 font-bold uppercase">獲得した特殊特徴</p>
                <p className="text-xs font-black text-white flex items-center justify-center gap-1 mt-0.5">
                  {fusionResultModal.trait.iconSymbol} 【{fusionResultModal.trait.name}】
                </p>
                <p className="text-[10px] text-purple-200 mt-0.5">{fusionResultModal.trait.description}</p>
              </div>
            </div>

            <button
              onClick={() => {
                soundManager.playClick();
                setFusionResultModal(null);
              }}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 font-black text-sm rounded-2xl shadow-md transition-colors"
            >
              受け取る
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { PlayerState, GachaResult } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Gift, Sparkles, HelpCircle } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onExecuteGacha: (count: number) => { results: GachaResult[]; cost: number } | null;
}

export const GachaScreen: React.FC<Props> = ({ playerState, onExecuteGacha }) => {
  const [isPullingAnimation, setIsPullingAnimation] = useState(false);
  const [pullResultsModal, setPullResultsModal] = useState<GachaResult[] | null>(null);
  const [showRatesModal, setShowRatesModal] = useState(false);

  const handlePullGacha = (count: number) => {
    soundManager.playClick();
    const outcome = onExecuteGacha(count);
    if (!outcome) return;

    soundManager.playGachaChime();
    setIsPullingAnimation(true);

    setTimeout(() => {
      setIsPullingAnimation(false);
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
      setPullResultsModal(outcome.results);
    }, 2000);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white p-4 rounded-3xl shadow-md">
        <h2 className="text-lg font-black flex items-center gap-2">
          <Gift className="w-5 h-5 text-pink-200" /> 秘宝・シーフードガチャ
        </h2>
        <p className="text-xs text-pink-100 mt-1">
          伝説のUR/SSR魚や限定海洋生物、培養所で増やせる激レアなエサを獲得しよう！
        </p>
      </div>

      {/* Main Gacha Banner / Chamber */}
      <div className="relative bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 border border-pink-500/40 shadow-2xl space-y-4 text-center overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col items-center justify-center py-4">
          {/* Animated Pearl Egg */}
          <div
            className={`w-32 h-32 rounded-full bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400 p-1 shadow-2xl flex items-center justify-center transition-transform ${
              isPullingAnimation ? 'animate-bounce scale-110' : 'hover:scale-105'
            }`}
          >
            <div className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center border-4 border-pink-400/60">
              <span className="text-5xl animate-pulse">🔮</span>
              <span className="text-[10px] font-black text-pink-300 uppercase mt-1">Gacha Pearl</span>
            </div>
          </div>

          <h3 className="text-lg font-black text-white mt-3">深海の神秘パールガチャ</h3>
          <p className="text-xs text-pink-200 mt-0.5">
            たまに培養所で増やせる新種のエサが出現！
          </p>
        </div>

        {/* Pull Buttons */}
        <div className="grid grid-cols-2 gap-3 relative z-10">
          <button
            disabled={playerState.pearls < 300 || isPullingAnimation}
            onClick={() => handlePullGacha(1)}
            className="py-3 px-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-xs shadow-lg transition-transform active:scale-95 disabled:opacity-40"
          >
            単発ガチャ (300 🔮)
          </button>

          <button
            disabled={playerState.pearls < 3000 || isPullingAnimation}
            onClick={() => handlePullGacha(10)}
            className="py-3 px-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-black text-xs shadow-lg transition-transform active:scale-95 disabled:opacity-40"
          >
            10連ガチャ (3000 🔮)
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800 relative z-10">
          <span>所持パール: 🔮{playerState.pearls.toLocaleString()}</span>
          <button
            onClick={() => setShowRatesModal(true)}
            className="text-pink-400 font-bold hover:underline flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" /> 提供割合・排出率
          </button>
        </div>
      </div>

      {/* Featured Drop Lineup Highlights */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-sm font-black text-slate-800 flex items-center gap-1">
          <Sparkles className="w-4 h-4 text-pink-500" /> 目玉の限定生物 & 特殊エサ
        </h3>

        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2">
            <CreatureAvatar svgType="god_whale" element="cosmic" size={42} />
            <div>
              <span className="text-[9px] bg-gradient-to-r from-pink-500 to-purple-500 text-white px-1.5 py-0.5 rounded-full font-extrabold">
                SSR
              </span>
              <p className="text-slate-800 font-bold truncate">ポセイドンホエール</p>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2">
            <CreatureAvatar svgType="mecha_shark" element="electric" size={42} />
            <div>
              <span className="text-[9px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full font-extrabold">
                UR
              </span>
              <p className="text-slate-800 font-bold truncate">メカメガロドン</p>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2">
            <span className="text-2xl">🟡</span>
            <div>
              <span className="text-[9px] bg-amber-500 text-slate-900 px-1.5 py-0.5 rounded-full font-extrabold">
                URエサ
              </span>
              <p className="text-slate-800 font-bold truncate">黄金キャビア (培養可能)</p>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2">
            <span className="text-2xl">🌌</span>
            <div>
              <span className="text-[9px] bg-purple-600 text-white px-1.5 py-0.5 rounded-full font-extrabold">
                SSRエサ
              </span>
              <p className="text-slate-800 font-bold truncate">宇宙クラゲゼリー</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pull Results Modal */}
      {pullResultsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border-2 border-pink-500 rounded-3xl p-5 max-w-sm w-full text-white text-center space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <h2 className="text-xl font-black text-pink-400">🎉 ガチャ獲得結果！</h2>

            <div className="grid grid-cols-2 gap-2 text-left">
              {pullResultsModal.map((res, i) => {
                if (res.type === 'creature' && res.creature) {
                  return (
                    <div
                      key={i}
                      className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-2"
                    >
                      <CreatureAvatar svgType={res.creature.svgType} element={res.creature.element} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-black text-amber-400">{res.creature.rarity}</span>
                          {res.isNew && <span className="text-[8px] bg-red-500 text-white px-1 rounded">NEW</span>}
                        </div>
                        <p className="text-xs font-bold text-white truncate">{res.creature.name}</p>
                      </div>
                    </div>
                  );
                } else if (res.type === 'food' && res.food) {
                  return (
                    <div
                      key={i}
                      className="p-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-800 flex items-center gap-2"
                    >
                      <span className="text-2xl">{res.food.iconSymbol}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-black text-emerald-300">エサ</span>
                          {res.isNew && <span className="text-[8px] bg-emerald-500 text-white px-1 rounded">新培養種!</span>}
                        </div>
                        <p className="text-xs font-bold text-emerald-200 truncate">{res.food.name}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </div>

            <button
              onClick={() => setPullResultsModal(null)}
              className="w-full py-3 bg-pink-500 hover:bg-pink-600 font-black text-sm rounded-2xl shadow-md transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Rates Modal */}
      {showRatesModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl p-5 max-w-xs w-full text-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-base font-black">ガチャ提供割合</h3>
              <button onClick={() => setShowRatesModal(false)} className="text-slate-400 font-black">
                ✕
              </button>
            </div>

            <div className="text-xs space-y-1.5 font-bold text-slate-600">
              <p className="text-pink-600">✨ SSR (Legendary): 3%</p>
              <p className="text-amber-600">🌟 UR (Ultra Rare): 7%</p>
              <p className="text-purple-600">💎 SR (Super Rare): 20%</p>
              <p className="text-blue-600">🌊 R (Rare): 35%</p>
              <p className="text-slate-600">🐟 C (Common): 35%</p>
              <p className="text-emerald-600 pt-2 border-t">
                ※ 各引き出し時、30%の確率で特殊エサ/新培養種が獲得できます。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

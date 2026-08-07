import React, { useState } from 'react';
import { PlayerState, GachaResult } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Gift, Sparkles, HelpCircle } from 'lucide-react';

export type GachaBannerType = 'normal' | 'ex_legend' | 'food_spec' | 'ticket_sr' | 'ticket_ex' | 'ticket_normal';

interface Props {
  playerState: PlayerState;
  onExecuteGacha: (count: number, bannerType?: GachaBannerType) => { results: GachaResult[]; cost: number } | null;
}

export const GachaScreen: React.FC<Props> = ({ playerState, onExecuteGacha }) => {
  const [selectedBanner, setSelectedBanner] = useState<GachaBannerType>('normal');
  const [isPullingAnimation, setIsPullingAnimation] = useState(false);
  const [pullResultsModal, setPullResultsModal] = useState<GachaResult[] | null>(null);
  const [showRatesModal, setShowRatesModal] = useState(false);

  const tickets = playerState.tickets || { normalTicket: 0, srTicket: 0, exTicket: 0 };

  const getBannerDetails = () => {
    switch (selectedBanner) {
      case 'normal':
        return {
          title: '深海ノーマルガチャ',
          subtitle: '定番の魚類・エサが手に入る標準ガチャ！',
          costSingle: 300,
          costMulti: 3000,
          bgGradient: 'from-sky-900 via-indigo-950 to-slate-900 border-sky-500/40',
          icon: '🔮',
        };
      case 'ex_legend':
        return {
          title: 'EX・伝説神獣召喚ガチャ',
          subtitle: 'EXレア・SSR高確率！伝説の超巨大海洋生物を召喚！',
          costSingle: 600,
          costMulti: 6000,
          bgGradient: 'from-amber-950 via-purple-950 to-slate-900 border-amber-500/60',
          icon: '👑',
        };
      case 'food_spec':
        return {
          title: 'バイオエサ＆培養種特化ガチャ',
          subtitle: '培養所で増やせる高級エサ＆種を高確率獲得！',
          costSingle: 200,
          costMulti: 2000,
          bgGradient: 'from-emerald-950 via-teal-950 to-slate-900 border-emerald-500/50',
          icon: '🧪',
        };
      default:
        return {
          title: '深海ノーマルガチャ',
          subtitle: '定番の魚類・エサが手に入る標準ガチャ！',
          costSingle: 300,
          costMulti: 3000,
          bgGradient: 'from-sky-900 via-indigo-950 to-slate-900 border-sky-500/40',
          icon: '🔮',
        };
    }
  };

  const details = getBannerDetails();

  const handlePullGacha = (count: number, ticketType?: GachaBannerType) => {
    soundManager.playClick();
    const outcome = onExecuteGacha(count, ticketType || selectedBanner);
    if (!outcome) return;

    soundManager.playGachaChime();
    setIsPullingAnimation(true);

    setTimeout(() => {
      setIsPullingAnimation(false);
      confetti({ particleCount: 140, spread: 100, origin: { y: 0.5 } });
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
          伝説のEX/SSR/UR魚や限定海洋生物、培養所で増やせる激レアなエサを獲得しよう！
        </p>
      </div>

      {/* Banner Selection Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-2xl border border-slate-800 text-xs font-black">
        <button
          onClick={() => setSelectedBanner('normal')}
          className={`py-2 px-1 rounded-xl transition-all ${
            selectedBanner === 'normal'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          🔮 ノーマル
        </button>
        <button
          onClick={() => setSelectedBanner('ex_legend')}
          className={`py-2 px-1 rounded-xl transition-all ${
            selectedBanner === 'ex_legend'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          👑 EX伝説特撰
        </button>
        <button
          onClick={() => setSelectedBanner('food_spec')}
          className={`py-2 px-1 rounded-xl transition-all ${
            selectedBanner === 'food_spec'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          🧪 培養特化
        </button>
      </div>

      {/* Main Gacha Banner / Chamber */}
      <div className={`relative bg-gradient-to-b ${details.bgGradient} text-white rounded-3xl p-5 border shadow-2xl space-y-4 text-center overflow-hidden transition-all duration-300`}>
        {/* Glow Effects */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col items-center justify-center py-3">
          {/* Animated Egg */}
          <div
            className={`w-28 h-28 rounded-full bg-gradient-to-br from-amber-300 via-pink-400 to-indigo-500 p-1 shadow-2xl flex items-center justify-center transition-transform ${
              isPullingAnimation ? 'animate-bounce scale-110' : 'hover:scale-105'
            }`}
          >
            <div className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center border-4 border-amber-400/60">
              <span className="text-4xl animate-pulse">{details.icon}</span>
              <span className="text-[9px] font-black text-amber-300 uppercase mt-0.5">Pearl Shrine</span>
            </div>
          </div>

          <h3 className="text-base font-black text-white mt-3">{details.title}</h3>
          <p className="text-xs text-pink-200 mt-0.5 max-w-xs">{details.subtitle}</p>
        </div>

        {/* Pull Buttons */}
        <div className="grid grid-cols-2 gap-3 relative z-10">
          <button
            disabled={playerState.pearls < details.costSingle || isPullingAnimation}
            onClick={() => handlePullGacha(1)}
            className="py-3 px-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-xs shadow-lg transition-transform active:scale-95 disabled:opacity-40"
          >
            1回 ({details.costSingle} 🔮)
          </button>

          <button
            disabled={playerState.pearls < details.costMulti || isPullingAnimation}
            onClick={() => handlePullGacha(10)}
            className="py-3 px-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 hover:brightness-110 text-slate-950 font-black text-xs shadow-lg transition-transform active:scale-95 disabled:opacity-40"
          >
            10連 ({details.costMulti} 🔮)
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

      {/* Special Ticket Summon Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 text-white space-y-3">
        <h3 className="text-sm font-black text-amber-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5">🎟️ ガチャチケット専用召喚</span>
        </h3>

        <div className="grid grid-cols-1 gap-2 text-xs font-bold">
          {/* SR+ Guaranteed Ticket */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-950/80 to-indigo-950/80 border border-purple-500/40 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-purple-300 flex items-center gap-1">
                🎟️ SR以上確定ガチャチケット
              </p>
              <p className="text-[10px] text-slate-300 mt-0.5">所持数: <span className="text-amber-400 font-extrabold">{tickets.srTicket} 枚</span> (SR・UR・SSR・EXのみ出現)</p>
            </div>
            <button
              disabled={tickets.srTicket <= 0 || isPullingAnimation}
              onClick={() => handlePullGacha(1, 'ticket_sr')}
              className="px-3 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-black text-xs shadow transition-all active:scale-95 disabled:opacity-30 shrink-0"
            >
              1枚消費して引く
            </button>
          </div>

          {/* EX Guaranteed Ticket */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/80 to-rose-950/80 border border-amber-500/50 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-amber-300 flex items-center gap-1">
                👑 EX確定プレミアムチケット
              </p>
              <p className="text-[10px] text-slate-300 mt-0.5">所持数: <span className="text-amber-400 font-extrabold">{tickets.exTicket} 枚</span> (最高峰EX神獣確定！)</p>
            </div>
            <button
              disabled={tickets.exTicket <= 0 || isPullingAnimation}
              onClick={() => handlePullGacha(1, 'ticket_ex')}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow transition-all active:scale-95 disabled:opacity-30 shrink-0"
            >
              1枚消費して引く
            </button>
          </div>

          {/* Normal Ticket */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-sky-300 flex items-center gap-1">
                🎫 通常ガチャチケット
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">所持数: <span className="text-sky-300 font-extrabold">{tickets.normalTicket} 枚</span></p>
            </div>
            <button
              disabled={tickets.normalTicket <= 0 || isPullingAnimation}
              onClick={() => handlePullGacha(1, 'ticket_normal')}
              className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs shadow transition-all active:scale-95 disabled:opacity-30 shrink-0"
            >
              1枚消費して引く
            </button>
          </div>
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

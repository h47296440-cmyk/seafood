import React, { useState } from 'react';
import { PlayerState, GachaResult } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { HABITAT_CONFIG } from '../utils/habitat';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Gift, Sparkles, HelpCircle, Compass, Award } from 'lucide-react';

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
          title: 'シーフードロワイヤル召喚ガチャ',
          subtitle: '海・陸・空の生物やエサが手に入る標準ガチャ！',
          costSingle: 300,
          costMulti: 3000,
          bgGradient: 'from-sky-900 via-indigo-950 to-slate-900 border-sky-500/40',
          icon: '🐟',
        };
      case 'ex_legend':
        return {
          title: 'EX・三界神獣召喚ガチャ',
          subtitle: 'EXレア・SSR高確率！海龍・百獣王・不死鳥など超強力アニマルを召喚！',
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
          title: 'シーフードロワイヤル召喚ガチャ',
          subtitle: '海・陸・空の生物やエサが手に入る標準ガチャ！',
          costSingle: 300,
          costMulti: 3000,
          bgGradient: 'from-sky-900 via-indigo-950 to-slate-900 border-sky-500/40',
          icon: '🐟',
        };
    }
  };

  const currentBannerInfo = getBannerDetails();

  const handlePull = (count: number, bannerTypeOverride?: GachaBannerType) => {
    const bannerToUse = bannerTypeOverride || selectedBanner;
    soundManager.playGachaPull();
    setIsPullingAnimation(true);

    setTimeout(() => {
      setIsPullingAnimation(false);
      const res = onExecuteGacha(count, bannerToUse);
      if (res && res.results.length > 0) {
        setPullResultsModal(res.results);

        const hasExOrSsr = res.results.some((r) => {
          if (r.type === 'creature') {
            const rarity = r.creature?.rarity || (r.itemId ? CREATURE_DATABASE[r.itemId]?.rarity : undefined);
            return rarity === 'EX' || rarity === 'SSR';
          }
          return false;
        });

        if (hasExOrSsr) {
          soundManager.playFanfare();
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        } else {
          soundManager.playVictory();
        }
      }
    }, 900);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4 select-none">
      {/* Habitat Tri-Triangle Reminder Bar */}
      <div className="bg-slate-900 border border-sky-500/30 rounded-2xl px-3 py-2 flex items-center justify-between text-xs">
        <span className="font-black text-amber-300 flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-amber-400" /> 三すくみ生物召喚中:
        </span>
        <div className="flex items-center gap-1 font-bold text-[11px]">
          <span className="text-amber-300">🦅空</span>
          <span className="text-slate-500">➜</span>
          <span className="text-emerald-300">🐾陸</span>
          <span className="text-slate-500">➜</span>
          <span className="text-sky-300">🌊海</span>
          <span className="text-slate-500">➜</span>
          <span className="text-amber-300">🦅空</span>
        </div>
      </div>

      {/* Banner Selector Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
        <button
          onClick={() => setSelectedBanner('normal')}
          className={`py-2 rounded-xl text-xs font-black transition-all ${
            selectedBanner === 'normal'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          通常召喚
        </button>
        <button
          onClick={() => setSelectedBanner('ex_legend')}
          className={`py-2 rounded-xl text-xs font-black transition-all ${
            selectedBanner === 'ex_legend'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          👑 EX神獣特化
        </button>
        <button
          onClick={() => setSelectedBanner('food_spec')}
          className={`py-2 rounded-xl text-xs font-black transition-all ${
            selectedBanner === 'food_spec'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          🧪 エサ・種特化
        </button>
      </div>

      {/* Main Banner Card */}
      <div className={`p-5 rounded-3xl bg-gradient-to-b ${currentBannerInfo.bgGradient} border-2 text-white space-y-4 shadow-xl relative overflow-hidden`}>
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-950/70 border border-white/20">
              PICKUP GACHA
            </span>
            <h2 className="text-lg font-black mt-1 flex items-center gap-1.5 text-white">
              <span>{currentBannerInfo.icon}</span> {currentBannerInfo.title}
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{currentBannerInfo.subtitle}</p>
          </div>

          <button
            onClick={() => setShowRatesModal(true)}
            className="text-slate-300 hover:text-white p-1"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Featured Showcase Icons */}
        <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 flex items-center justify-around">
          {selectedBanner === 'ex_legend' ? (
            <>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="sky_phoenix_solar" size={48} />
                <span className="text-[9px] font-black text-amber-300 mt-1">🦅 フェニックス</span>
              </div>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="land_chimera_apex" size={48} />
                <span className="text-[9px] font-black text-amber-300 mt-1">🐾 キマイラ</span>
              </div>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="sea_leviathan_abyss" size={48} />
                <span className="text-[9px] font-black text-amber-300 mt-1">🌊 リヴァイアサン</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="land_lion_king" size={44} />
                <span className="text-[9px] font-black text-amber-300 mt-1">🐾 ライオンキング</span>
              </div>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="sky_eagle_emperor" size={44} />
                <span className="text-[9px] font-black text-sky-300 mt-1">🦅 イーグル</span>
              </div>
              <div className="flex flex-col items-center">
                <CreatureAvatar baseId="tuna_emperor" size={44} />
                <span className="text-[9px] font-black text-blue-300 mt-1">🌊 ツナエンペラー</span>
              </div>
            </>
          )}
        </div>

        {/* Pull Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            disabled={isPullingAnimation || playerState.pearls < currentBannerInfo.costSingle}
            onClick={() => handlePull(1)}
            className="py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 disabled:bg-slate-800 font-black text-xs shadow-lg active:scale-95 transition-all text-white flex flex-col items-center cursor-pointer hover:opacity-90"
          >
            <span>1回召喚</span>
            <span className="text-[10px] text-sky-200">💎 {currentBannerInfo.costSingle} 真珠</span>
          </button>

          <button
            disabled={isPullingAnimation || playerState.pearls < currentBannerInfo.costMulti}
            onClick={() => handlePull(10)}
            className="py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 disabled:bg-slate-800 font-black text-xs shadow-lg active:scale-95 transition-all text-slate-950 flex flex-col items-center cursor-pointer hover:opacity-90"
          >
            <span className="flex items-center gap-1 font-black">
              <Sparkles className="w-3.5 h-3.5" /> 10連召喚 (SR確定!)
            </span>
            <span className="text-[10px] text-slate-900 font-bold">💎 {currentBannerInfo.costMulti} 真珠</span>
          </button>
        </div>
      </div>

      {/* Ticket Gacha Section */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-200 flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-pink-400" /> 所持チケット召喚
          </h3>
          <span className="text-[10px] text-slate-400 font-bold">真珠不要で召喚可能！</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Normal Ticket */}
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800 flex flex-col justify-between text-center gap-2">
            <div>
              <span className="text-[10px] text-slate-400">通常召喚券</span>
              <p className="text-sm font-black text-white">{tickets.normalTicket || 0} <span className="text-[10px] font-normal">枚</span></p>
            </div>
            <div className="flex flex-col gap-1">
              <button
                disabled={isPullingAnimation || (tickets.normalTicket || 0) < 1}
                onClick={() => handlePull(1, 'ticket_normal')}
                className="w-full py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 text-white text-[10px] font-black transition-all cursor-pointer"
              >
                1回引く
              </button>
              {(tickets.normalTicket || 0) >= 10 && (
                <button
                  disabled={isPullingAnimation}
                  onClick={() => handlePull(10, 'ticket_normal')}
                  className="w-full py-1 rounded-xl bg-sky-700 hover:bg-sky-600 text-white text-[9px] font-black transition-all cursor-pointer"
                >
                  10連引く
                </button>
              )}
            </div>
          </div>

          {/* SR Ticket */}
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-purple-500/40 flex flex-col justify-between text-center gap-2">
            <div>
              <span className="text-[10px] text-purple-300">SR確定券</span>
              <p className="text-sm font-black text-purple-300">{tickets.srTicket || 0} <span className="text-[10px] font-normal">枚</span></p>
            </div>
            <button
              disabled={isPullingAnimation || (tickets.srTicket || 0) < 1}
              onClick={() => handlePull(1, 'ticket_sr')}
              className="w-full py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white text-[10px] font-black transition-all cursor-pointer shadow-md"
            >
              1回引く
            </button>
          </div>

          {/* EX Ticket */}
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-amber-500/40 flex flex-col justify-between text-center gap-2">
            <div>
              <span className="text-[10px] text-amber-300">EX確定券</span>
              <p className="text-sm font-black text-amber-300">{tickets.exTicket || 0} <span className="text-[10px] font-normal">枚</span></p>
            </div>
            <button
              disabled={isPullingAnimation || (tickets.exTicket || 0) < 1}
              onClick={() => handlePull(1, 'ticket_ex')}
              className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 disabled:bg-slate-800 text-slate-950 text-[10px] font-black transition-all cursor-pointer shadow-md"
            >
              1回引く
            </button>
          </div>
        </div>
      </div>

      {/* Pull Results Modal */}
      {pullResultsModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-5 max-w-sm w-full text-white space-y-3 shadow-2xl">
            <div className="text-center">
              <span className="text-xs font-black text-amber-300 uppercase">Gacha Result</span>
              <h3 className="text-base font-black mt-0.5">召喚結果</h3>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto p-1">
              {pullResultsModal.map((item, idx) => {
                if (item.type === 'creature') {
                  const base = item.creature || (item.itemId ? CREATURE_DATABASE[item.itemId] : null);
                  const baseId = item.creature?.id || item.itemId || 'tuna_recruit';
                  const hab = base?.habitat || 'sea';
                  const habConfig = HABITAT_CONFIG[hab];

                  return (
                    <div
                      key={idx}
                      className="bg-slate-950 border border-slate-800 p-2.5 rounded-2xl flex flex-col items-center text-center relative"
                    >
                      <span className="absolute top-1 left-1 text-[8px] px-1 rounded bg-slate-900 border border-slate-700">
                        {habConfig.symbol}
                      </span>
                      <span className="absolute top-1 right-1 text-[9px] font-black text-amber-400">
                        {base?.rarity || 'C'}
                      </span>
                      <CreatureAvatar baseId={baseId} size={48} />
                      <span className="text-xs font-bold text-slate-200 mt-1 truncate w-full">
                        {base?.name || '新生物'}
                      </span>
                      {item.isNew && (
                        <span className="text-[9px] font-black text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded-full mt-0.5">
                          NEW!
                        </span>
                      )}
                    </div>
                  );
                } else {
                  const food = item.food || (item.itemId ? FOOD_DATABASE[item.itemId] : null);
                  return (
                    <div
                      key={idx}
                      className="bg-slate-950 border border-slate-800 p-2.5 rounded-2xl flex flex-col items-center text-center"
                    >
                      <span className="text-2xl">{food?.iconSymbol || '🍖'}</span>
                      <span className="text-xs font-bold text-slate-200 mt-1 truncate w-full">
                        {food?.name || 'エサ'} ×{item.foodAmount || 1}
                      </span>
                      {item.isNew && (
                        <span className="text-[9px] font-black text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded-full mt-0.5">
                          NEW!
                        </span>
                      )}
                    </div>
                  );
                }
              })}
            </div>

            <button
              onClick={() => setPullResultsModal(null)}
              className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs shadow-md cursor-pointer"
            >
              確認して閉じる
            </button>
          </div>
        </div>
      )}

      {/* Rates Modal */}
      {showRatesModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-xs w-full text-white space-y-3">
            <h3 className="text-sm font-black text-amber-300">排出確率</h3>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>EX (神域獣):</span> <span className="font-bold text-amber-400">3%</span>
              </div>
              <div className="flex justify-between">
                <span>SSR (幻獣・王):</span> <span className="font-bold text-amber-400">7%</span>
              </div>
              <div className="flex justify-between">
                <span>SR (猛獣・巨獣):</span> <span className="font-bold text-purple-400">25%</span>
              </div>
              <div className="flex justify-between">
                <span>R / C (一般生物):</span> <span className="font-bold text-sky-400">65%</span>
              </div>
            </div>
            <button
              onClick={() => setShowRatesModal(false)}
              className="w-full py-2 rounded-2xl bg-slate-800 text-white font-bold text-xs cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

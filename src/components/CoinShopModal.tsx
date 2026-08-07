import React, { useState } from 'react';
import { PlayerState, PlayerCreature, BaseCreature } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { ShoppingBag, Coins, Sparkles, Check } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onBuyCreature: (baseId: string, coinCost: number) => void;
  onClose: () => void;
}

export const CoinShopModal: React.FC<Props> = ({ playerState, onBuyCreature, onClose }) => {
  const [purchasedId, setPurchasedId] = useState<string | null>(null);

  // Shop items list focusing on EX and rare creatures
  const shopItems = [
    { baseId: 'ex_dragon_king_seahorse', cost: 50000, title: 'EX 龍神タツノオトシゴ' },
    { baseId: 'ex_ancient_kraken_god', cost: 65000, title: 'EX 太古魔神クラーケン' },
    { baseId: 'ex_golden_ebifry_god', cost: 80000, title: 'EX 黄金エビフライ神' },
    { baseId: 'god_poseidon_whale', cost: 35000, title: 'SSR 海神ポセイドン' },
    { baseId: 'abyssal_leviathan', cost: 40000, title: 'SSR 冥王レヴィアタン' },
    { baseId: 'mecha_megalodon', cost: 20000, title: 'UR メカメガロドン' },
  ];

  const handleBuy = (baseId: string, cost: number) => {
    if (playerState.coins < cost) return;
    soundManager.playClick();
    onBuyCreature(baseId, cost);
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    setPurchasedId(baseId);
    setTimeout(() => setPurchasedId(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border-2 border-amber-500 rounded-3xl p-5 max-w-sm w-full text-white space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-amber-300">コイン闇市 & EX魚介類ショップ</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-black text-sm">
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between text-xs font-bold bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
          <span className="text-slate-400">所持コイン:</span>
          <span className="text-amber-400 font-black text-sm">💰 {playerState.coins.toLocaleString()}</span>
        </div>

        <div className="space-y-2.5">
          {shopItems.map((item) => {
            const base = CREATURE_DATABASE[item.baseId];
            if (!base) return null;
            const canAfford = playerState.coins >= item.cost;
            const isJustPurchased = purchasedId === item.baseId;

            return (
              <div
                key={item.baseId}
                className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CreatureAvatar svgType={base.svgType} element={base.element} size={48} />
                  <div className="min-w-0">
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                      {base.rarity}
                    </span>
                    <h4 className="text-xs font-black text-white truncate mt-0.5">{base.name}</h4>
                    <p className="text-[10px] text-slate-400">💰 {item.cost.toLocaleString()} コイン</p>
                  </div>
                </div>

                <button
                  disabled={!canAfford}
                  onClick={() => handleBuy(item.baseId, item.cost)}
                  className={`px-3 py-2 rounded-xl text-xs font-black shadow transition-all shrink-0 ${
                    isJustPurchased
                      ? 'bg-emerald-500 text-white'
                      : canAfford
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 active:scale-95'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {isJustPurchased ? (
                    <span className="flex items-center gap-0.5"><Check className="w-3.5 h-3.5" /> 購入完了</span>
                  ) : (
                    '買い取る'
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { PlayerState, PlayerCreature, Rarity } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import { Coins, Sparkles, Trash2, CheckCircle2 } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onSellCreatures: (
    instanceIds: string[],
    totalCoinsGained: number,
    totalPearlsGained: number
  ) => void;
  onClose: () => void;
}

export const SellCreaturesModal: React.FC<Props> = ({
  playerState,
  onSellCreatures,
  onClose,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Calculate earnings for a creature based on rarity and level
  const getSellingPrice = (creature: PlayerCreature) => {
    const base = CREATURE_DATABASE[creature.baseId];
    if (!base) return { coins: 50, pearls: 0 };

    let baseCoins = 100;
    let basePearls = 0;

    switch (base.rarity) {
      case 'C':
        baseCoins = 150;
        basePearls = 0;
        break;
      case 'R':
        baseCoins = 400;
        basePearls = 5;
        break;
      case 'SR':
        baseCoins = 1200;
        basePearls = 20;
        break;
      case 'UR':
        baseCoins = 3500;
        basePearls = 50;
        break;
      case 'SSR':
        baseCoins = 10000;
        basePearls = 150;
        break;
      case 'EX':
        baseCoins = 25000;
        basePearls = 300;
        break;
    }

    // Add level bonus
    const coins = Math.floor(baseCoins * (1 + (creature.level - 1) * 0.1));
    return { coins, pearls: basePearls };
  };

  const handleToggleSelect = (instanceId: string) => {
    soundManager.playClick();
    setSelectedIds((prev) =>
      prev.includes(instanceId) ? prev.filter((id) => id !== instanceId) : [...prev, instanceId]
    );
  };

  // Bulk select filter
  const handleSelectByRarity = (rarities: Rarity[]) => {
    soundManager.playClick();
    // Exclude creatures assigned in team
    const eligible = playerState.inventory.filter((c) => {
      const base = CREATURE_DATABASE[c.baseId];
      if (!base) return false;
      const isTeamMember = playerState.team.includes(c.instanceId);
      return rarities.includes(base.rarity) && !isTeamMember;
    });
    setSelectedIds(eligible.map((c) => c.instanceId));
  };

  // Calculate Total Earnings
  let totalCoins = 0;
  let totalPearls = 0;
  selectedIds.forEach((id) => {
    const c = playerState.inventory.find((item) => item.instanceId === id);
    if (c) {
      const price = getSellingPrice(c);
      totalCoins += price.coins;
      totalPearls += price.pearls;
    }
  });

  const handleExecuteSell = () => {
    if (selectedIds.length === 0) return;
    soundManager.playClick();
    onSellCreatures(selectedIds, totalCoins, totalPearls);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 max-w-sm w-full text-white space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            <h2 className="text-base font-black text-white">所持海洋生物の売却</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-black text-sm">
            ✕
          </button>
        </div>

        {/* Quick Select Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSelectByRarity(['C'])}
            className="py-1 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300"
          >
            C一括選択
          </button>
          <button
            onClick={() => handleSelectByRarity(['C', 'R'])}
            className="py-1 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-blue-300"
          >
            C・R一括選択
          </button>
          <button
            onClick={() => setSelectedIds([])}
            className="py-1 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-400"
          >
            クリア
          </button>
        </div>

        {/* Total Summary */}
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center justify-between text-xs font-bold">
          <div>
            <span className="text-slate-400">選択中: {selectedIds.length}体</span>
          </div>
          <div className="text-right">
            <p className="text-amber-400">💰 +{totalCoins.toLocaleString()}</p>
            {totalPearls > 0 && <p className="text-pink-400">🔮 +{totalPearls.toLocaleString()}</p>}
          </div>
        </div>

        {/* Inventory List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {playerState.inventory.map((c) => {
            const base = CREATURE_DATABASE[c.baseId];
            if (!base) return null;
            const isSelected = selectedIds.includes(c.instanceId);
            const isTeam = playerState.team.includes(c.instanceId);
            const price = getSellingPrice(c);

            return (
              <div
                key={c.instanceId}
                onClick={() => {
                  if (!isTeam) handleToggleSelect(c.instanceId);
                }}
                className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-all ${
                  isTeam
                    ? 'opacity-40 bg-slate-950 border-slate-800 cursor-not-allowed'
                    : isSelected
                    ? 'bg-red-950/60 border-red-500 ring-1 ring-red-400 cursor-pointer'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CreatureAvatar svgType={base.svgType} element={base.element} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-extrabold text-amber-300">{base.rarity}</span>
                      {isTeam && <span className="text-[8px] bg-sky-600 text-white px-1 rounded font-bold">出撃中</span>}
                    </div>
                    <p className="text-xs font-bold text-white truncate">{base.name}</p>
                  </div>
                </div>

                <div className="text-right text-[11px] font-bold">
                  <p className="text-amber-300">+{price.coins}💰</p>
                  {price.pearls > 0 && <p className="text-pink-300">+{price.pearls}🔮</p>}
                </div>
              </div>
            );
          })}
        </div>

        <button
          disabled={selectedIds.length === 0}
          onClick={handleExecuteSell}
          className="w-full py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-black text-xs rounded-2xl shadow-lg transition-transform active:scale-95 disabled:opacity-40"
        >
          売却を実行して換金する ({selectedIds.length}体)
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { UtensilsCrossed, Flame, Sparkles, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onCookRecipe: (expAmount: number) => void;
  onClose: () => void;
}

const RECIPES = [
  { id: 'curry', name: '🍛 伝説の極上シーフードカレー', desc: '全手持ち魚に +10,000 EXP 爆発加算！', cost: 15000, exp: 10000 },
  { id: 'dark_stew', name: '🍲 闇鍋クラーケン味噌汁', desc: '全手持ち魚に +25,000 EXP 爆発加算！', cost: 30000, exp: 25000 },
  { id: 'caviar', name: '🍱 黄金の神秘キャビア丼', desc: '全手持ち魚に +60,000 EXP 超絶爆進！', cost: 60000, exp: 60000 },
];

export const GourmetKitchenModal: React.FC<Props> = ({ playerState, onCookRecipe, onClose }) => {
  const [cookingResult, setCookingResult] = useState<string | null>(null);

  const handleCook = (rec: typeof RECIPES[0]) => {
    if (playerState.coins < rec.cost) {
      alert('コインが不足しています！');
      return;
    }

    soundManager.playClick();
    soundManager.playLevelUp();
    onCookRecipe(rec.exp);
    setCookingResult(`✨ 【${rec.name}】 の調理が大成功！ 手持ち全魚の経験値が +${rec.exp.toLocaleString()} 上昇！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-orange-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orange-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-950 border border-orange-500/50 rounded-2xl text-xl animate-pulse">🍳</span>
            <div>
              <h2 className="text-lg font-black text-orange-300">海鮮調理＆闇鍋レシピキッチン</h2>
              <p className="text-[11px] text-slate-300 font-bold">特製シーフード料理を調理して全魚一気にレベルアップ！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {cookingResult && (
          <div className="mb-3 p-3 bg-emerald-950/80 border border-emerald-500 rounded-2xl text-emerald-300 text-xs font-black animate-bounce">
            {cookingResult}
          </div>
        )}

        {/* Recipes list */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {RECIPES.map((rec) => (
            <div
              key={rec.id}
              className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-black text-orange-300">{rec.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{rec.desc}</p>
              </div>
              <button
                disabled={playerState.coins < rec.cost}
                onClick={() => handleCook(rec)}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-xs shadow transition-all active:scale-95 disabled:opacity-40 shrink-0"
              >
                調理 ({rec.cost.toLocaleString()} G)
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { soundManager } from '../utils/audio';
import { Dna, Sparkles, Flame, Shield, Heart, Zap, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onUpdateCreatureMutations: (instanceId: string, mutation: string, coinCost: number) => void;
  onClose: () => void;
}

const MUTAGEN_SERUMS = [
  { id: 'frenzy', name: '狂乱の血清', desc: '攻撃力を永久に +30% 増加！凶暴なオーラを纏う。', icon: '🔥', cost: 15000, type: 'stat' },
  { id: 'gigant', name: '巨大化遺伝子', desc: '最大HPを永久に +40% 増加！巨躯へと変貌。', icon: '🦖', cost: 15000, type: 'stat' },
  { id: 'vampire', name: '吸血因子', desc: '通常攻撃時、与えたダメージの15%を自分HPとして吸収！', icon: '🩸', cost: 30000, type: 'trait' },
  { id: 'poison_body', name: '即死カウンター毒', desc: '攻撃を受けた際、25%の確率で敵に強烈な毒ダメージ反撃！', icon: '☣️', cost: 30000, type: 'trait' },
  { id: 'godspeed', name: '超光速粒子', desc: '素早さを +50% 増加！敵より圧倒的に早く行動！', icon: '⚡', cost: 20000, type: 'stat' },
];

export const GeneLabModal: React.FC<Props> = ({ playerState, onUpdateCreatureMutations, onClose }) => {
  const [selectedCreatureId, setSelectedCreatureId] = useState<string | null>(
    playerState.inventory[0]?.instanceId || null
  );
  const [isInjecting, setIsInjecting] = useState(false);
  const [injectionResult, setInjectionResult] = useState<string | null>(null);

  const selectedCreature = playerState.inventory.find((c) => c.instanceId === selectedCreatureId);

  const handleInjectSerum = (serum: typeof MUTAGEN_SERUMS[0]) => {
    if (!selectedCreature) return;
    if (playerState.coins < serum.cost) {
      alert('コインが不足しています！');
      return;
    }

    soundManager.playClick();
    setIsInjecting(true);

    setTimeout(() => {
      setIsInjecting(false);
      soundManager.playLevelUp();
      onUpdateCreatureMutations(selectedCreature.instanceId, serum.id, serum.cost);
      setInjectionResult(`✨ 【${selectedCreature.nickname || selectedCreature.baseId}】に「${serum.name}」の注入が成功しました！`);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-purple-500/40 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-purple-950 border border-purple-500/50 rounded-2xl text-xl">🧬</span>
            <div>
              <h2 className="text-lg font-black bg-gradient-to-r from-purple-300 via-pink-400 to-amber-300 bg-clip-text text-transparent">
                禁断の遺伝子改造実験室
              </h2>
              <p className="text-[11px] text-purple-300 font-bold">狂乱血清・吸血因子で対象の生命体を凶悪強化！</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scroll */}
        <div className="overflow-y-auto space-y-4 pr-1 flex-1">
          {/* Target Creature Selection */}
          <div>
            <label className="text-xs font-black text-purple-300 block mb-2">① 実験対象の海洋生物を選択</label>
            <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1 bg-slate-950 rounded-2xl border border-slate-800">
              {playerState.inventory.map((c) => {
                const isSelected = c.instanceId === selectedCreatureId;
                const mutationCount = c.mutations?.length || 0;
                return (
                  <button
                    key={c.instanceId}
                    onClick={() => {
                      setSelectedCreatureId(c.instanceId);
                      setInjectionResult(null);
                    }}
                    className={`p-2 rounded-xl text-left border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                      isSelected
                        ? 'bg-purple-900/80 border-purple-400 text-white shadow-lg scale-102'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-purple-800'
                    }`}
                  >
                    <span className="text-xl">🧬</span>
                    <span className="truncate max-w-full font-black text-[11px]">{c.nickname || c.baseId}</span>
                    <span className="text-[9px] text-purple-400">変異: {mutationCount}種</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Creature State */}
          {selectedCreature && (
            <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold text-amber-300">対象: Lv.{selectedCreature.level} {selectedCreature.baseId}</p>
                <div className="flex gap-2 text-[10px] text-purple-200 mt-1 font-bold">
                  <span>ATK: {selectedCreature.stats.atk}</span>
                  <span>HP: {selectedCreature.stats.hp}</span>
                  <span>SPD: {selectedCreature.stats.spd}</span>
                </div>
                {selectedCreature.mutations && selectedCreature.mutations.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {selectedCreature.mutations.map((m) => (
                      <span key={m} className="px-1.5 py-0.5 bg-purple-900 text-purple-300 text-[9px] font-extrabold rounded-md border border-purple-700">
                        ⚡ {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Result Alert */}
          {injectionResult && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500 rounded-2xl text-emerald-300 text-xs font-black animate-bounce">
              {injectionResult}
            </div>
          )}

          {/* Serum Inject List */}
          <div>
            <label className="text-xs font-black text-purple-300 block mb-2">② 注入する変異血清を選択</label>
            <div className="space-y-2">
              {MUTAGEN_SERUMS.map((serum) => {
                const hasMutation = selectedCreature?.mutations?.includes(serum.id);
                return (
                  <div
                    key={serum.id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{serum.icon}</span>
                      <div>
                        <p className="text-xs font-black text-purple-200">{serum.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{serum.desc}</p>
                      </div>
                    </div>
                    <button
                      disabled={hasMutation || isInjecting || !selectedCreature || playerState.coins < serum.cost}
                      onClick={() => handleInjectSerum(serum)}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-md transition-all active:scale-95 disabled:opacity-30 shrink-0"
                    >
                      {hasMutation ? '注入済み' : `${serum.cost.toLocaleString()} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

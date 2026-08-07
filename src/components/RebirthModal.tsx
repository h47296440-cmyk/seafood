import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { soundManager } from '../utils/audio';
import { Sparkles, RefreshCw, Trophy, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onRebirthCreature: (instanceId: string) => void;
  onClose: () => void;
}

export const RebirthModal: React.FC<Props> = ({ playerState, onRebirthCreature, onClose }) => {
  const eligibleCreatures = playerState.inventory.filter((c) => c.level >= 50);
  const [selectedId, setSelectedId] = useState<string | null>(eligibleCreatures[0]?.instanceId || null);

  const selectedCreature = playerState.inventory.find((c) => c.instanceId === selectedId);

  const handleExecuteRebirth = () => {
    if (!selectedCreature) return;
    soundManager.playClick();
    soundManager.playLevelUp();
    onRebirthCreature(selectedCreature.instanceId);
    alert(`🎉 【${selectedCreature.nickname || selectedCreature.baseId}】 が転生成功！ ★${(selectedCreature.rebirthCount || 0) + 1} の覚醒オーラを獲得！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-sky-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sky-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-sky-950 border border-sky-500/50 rounded-2xl text-xl animate-spin">♻️</span>
            <div>
              <h2 className="text-lg font-black text-sky-300">限界突破・転生進化「オーバーリバース」</h2>
              <p className="text-[11px] text-slate-300 font-bold">Lv.50以上の魚を転生させて永久ステータス倍増！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of eligible creatures */}
        <div className="overflow-y-auto space-y-3 flex-1 pr-1">
          {eligibleCreatures.length === 0 ? (
            <div className="p-6 bg-slate-950 rounded-2xl text-center text-slate-400 text-xs font-bold border border-slate-800">
              <p>転生可能な魚（Lv.50以上）がいません。</p>
              <p className="text-[10px] text-slate-500 mt-1">バトルやエサやりでLv.50まで育てましょう！</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {eligibleCreatures.map((c) => {
                const isSelected = c.instanceId === selectedId;
                const stars = '★'.repeat((c.rebirthCount || 0) + 1);
                return (
                  <button
                    key={c.instanceId}
                    onClick={() => setSelectedId(c.instanceId)}
                    className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      isSelected ? 'bg-sky-950 border-sky-400 text-white shadow-md' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-black text-sky-300">{c.nickname || c.baseId} <span className="text-amber-300 font-bold">{stars}</span></p>
                      <p className="text-[10px] text-slate-400">現在: Lv.{c.level} / ATK {c.stats.atk}</p>
                    </div>
                    <span className="text-xs font-black text-amber-400 bg-amber-950 px-2 py-1 rounded-lg border border-amber-800">
                      転生可能！
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Button */}
        {selectedCreature && (
          <div className="mt-4 pt-2 border-t border-slate-800">
            <button
              onClick={handleExecuteRebirth}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-sky-500 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95"
            >
              転生を実行して基礎成長率 +50% 突破させる！
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

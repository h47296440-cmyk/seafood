import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { soundManager } from '../utils/audio';
import { Recycle, Sparkles, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onDisassembleCreature: (instanceId: string) => void;
  onClose: () => void;
}

export const DisassemblerModal: React.FC<Props> = ({ playerState, onDisassembleCreature, onClose }) => {
  const [selectedId, setSelectedId] = useState<string | null>(playerState.inventory[1]?.instanceId || null);

  const selectedCreature = playerState.inventory.find((c) => c.instanceId === selectedId);

  const handleDisassemble = () => {
    if (!selectedCreature) return;
    if (playerState.inventory.length <= 1) {
      alert('手持ちの魚が1体のみのため分解できません！');
      return;
    }

    soundManager.playClick();
    soundManager.playLevelUp();
    onDisassembleCreature(selectedCreature.instanceId);
    alert(`♻️ 【${selectedCreature.nickname || selectedCreature.baseId}】 を遺伝子リサイクルマシーンで分解し、遺伝子シャード & ガチャチケット破片に変換しました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-emerald-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-950 border border-emerald-500/50 rounded-2xl text-xl animate-spin">♻️</span>
            <div>
              <h2 className="text-lg font-black text-emerald-300">魚類分解・リサイクル錬金機</h2>
              <p className="text-[11px] text-slate-300 font-bold">被り魚・不要な魚を分解して「ガチャチケ破片」「遺伝子素材」に！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Creature selector */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          <label className="text-xs font-black text-emerald-300 block">分解対象の魚を選択</label>
          <div className="grid grid-cols-1 gap-2">
            {playerState.inventory.map((c) => (
              <button
                key={c.instanceId}
                onClick={() => setSelectedId(c.instanceId)}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  c.instanceId === selectedId ? 'bg-emerald-950 border-emerald-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <p className="text-xs font-black text-emerald-300">{c.nickname || c.baseId} (Lv.{c.level})</p>
                  <p className="text-[10px] text-slate-400">分解抽出物: 遺伝子シャード x20, ガチャチケ破片 x1</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-2 border-t border-slate-800">
          <button
            disabled={!selectedCreature}
            onClick={handleDisassemble}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-40"
          >
            選択した魚を分解・リサイクル還元する！
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Shield, Sparkles, Wrench, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onEquipItem: (creatureInstanceId: string, slotIndex: number, equipId: string) => void;
  onClose: () => void;
}

const EQUIPMENT_CATALOG = [
  { id: 'titan_blade', name: '超振動チタンブレード', desc: '攻撃力 +250 / 会心率 +15%', icon: '⚔️', cost: 10000 },
  { id: 'abyss_armor', name: '深海チタン装甲', desc: '最大HP +800 / 防御力 +150', icon: '🛡️', cost: 10000 },
  { id: 'luminous_lure', name: '発光深海ルアー', desc: '素早さ +120 / 先制攻撃確率UP', icon: '💡', cost: 12000 },
  { id: 'vampire_fang', name: '吸血魔王の牙', desc: '通常攻撃時10%回復 / 攻撃力 +180', icon: '🧛', cost: 20000 },
];

export const EquipmentModal: React.FC<Props> = ({ playerState, onEquipItem, onClose }) => {
  const [selectedCreatureId, setSelectedCreatureId] = useState<string>(playerState.inventory[0]?.instanceId || '');
  const [selectedEquip, setSelectedEquip] = useState(EQUIPMENT_CATALOG[0]);

  const selectedCreature = playerState.inventory.find((c) => c.instanceId === selectedCreatureId);

  const handleEquip = () => {
    if (!selectedCreature) return;
    if (playerState.coins < selectedEquip.cost) {
      alert('コインが不足しています！');
      return;
    }

    soundManager.playClick();
    soundManager.playLevelUp();
    onEquipItem(selectedCreature.instanceId, 0, selectedEquip.id);
    alert(`✨ 【${selectedCreature.nickname || selectedCreature.baseId}】に「${selectedEquip.name}」を装着しました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-teal-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-teal-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-teal-950 border border-teal-500/50 rounded-2xl text-xl animate-bounce">🛡️</span>
            <div>
              <h2 className="text-lg font-black text-teal-300">深海装備アタッチメント＆錬金</h2>
              <p className="text-[11px] text-slate-300 font-bold">魚類にハイパー武具を装着してステータス極限強化！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Creature Selector */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          <label className="text-xs font-black text-teal-300 block">① 装着対象の魚を選択</label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {playerState.inventory.map((c) => (
              <button
                key={c.instanceId}
                onClick={() => setSelectedCreatureId(c.instanceId)}
                className={`p-2 rounded-xl text-xs font-bold shrink-0 border transition-all ${
                  c.instanceId === selectedCreatureId ? 'bg-teal-950 border-teal-400 text-teal-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {c.nickname || c.baseId} (Lv.{c.level})
              </button>
            ))}
          </div>

          <label className="text-xs font-black text-teal-300 block mt-3">② 購入・装着する装備品を選択</label>
          <div className="space-y-2">
            {EQUIPMENT_CATALOG.map((eq) => (
              <div
                key={eq.id}
                onClick={() => setSelectedEquip(eq)}
                className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-all ${
                  selectedEquip.id === eq.id ? 'bg-teal-950/80 border-teal-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{eq.icon}</span>
                  <div>
                    <p className="font-black text-teal-300">{eq.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{eq.desc}</p>
                  </div>
                </div>
                <span className="text-xs font-black text-amber-400">{eq.cost.toLocaleString()} G</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-2 border-t border-slate-800">
          <button
            onClick={handleEquip}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-500 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95"
          >
            【{selectedEquip.name}】を購入して装着する！ ({selectedEquip.cost.toLocaleString()} G)
          </button>
        </div>
      </div>
    </div>
  );
};

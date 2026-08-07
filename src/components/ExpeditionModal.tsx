import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Compass, Ship, Clock, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onStartExpedition: (expeditionName: string) => void;
  onClose: () => void;
}

const EXPEDITIONS = [
  { id: 'mariana', name: '🗺️ マリアナ深海溝調査 (15分)', desc: '報酬: 20,000 G & EXガチャチケ破片', cost: 0 },
  { id: 'shipwreck', name: '🏴‍☠️ 幽霊沈没船の金貨発掘 (1時間)', desc: '報酬: 50,000 G & 深海アタッチメント装備', cost: 0 },
  { id: 'bermuda', name: '🌌 バミューダ魔の三角海域 (4時間)', desc: '報酬: 150,000 G & EX確定召喚チケット', cost: 0 },
];

export const ExpeditionModal: React.FC<Props> = ({ playerState, onStartExpedition, onClose }) => {
  const [activeExp, setActiveExp] = useState<string | null>(null);

  const handleDispatch = (expName: string) => {
    soundManager.playClick();
    soundManager.playLevelUp();
    setActiveExp(expName);
    onStartExpedition(expName);
    alert(`🚢 【${expName}】 へ控えの海洋生物部隊を派遣完了しました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-emerald-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-950 border border-emerald-500/50 rounded-2xl text-xl animate-bounce">🧭</span>
            <div>
              <h2 className="text-lg font-black text-emerald-300">海洋調査・遠征派遣隊</h2>
              <p className="text-[11px] text-slate-300 font-bold">控えの魚たちを派遣探検させて超豪華秘宝を獲得！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Expedition List */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {EXPEDITIONS.map((e) => (
            <div key={e.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-black text-emerald-300">{e.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{e.desc}</p>
              </div>
              <button
                onClick={() => handleDispatch(e.name)}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow transition-all active:scale-95 shrink-0"
              >
                遠征派遣！
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

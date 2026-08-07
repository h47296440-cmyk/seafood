import React from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Skull, Flame, ShieldAlert, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onSetDevilPact: (pact: 'blood' | 'phoenix' | 'tyrant' | null) => void;
  onClose: () => void;
}

const PACTS = [
  { id: 'blood', name: '😈 血の契約', desc: 'チーム全魚の最大HPが半減する代わりに、攻撃力が 3.0倍 に爆増！！', icon: '🩸' },
  { id: 'phoenix', name: '😈 不死鳥の祝福', desc: '全滅時、1戦闘につき1度だけ全メンバーがHP100%で奇跡の全快復活！', icon: '🔥' },
  { id: 'tyrant', name: '😈 暴君の誓い', desc: '会心率が 100% に固定化！ただし毎ターン最大HPの10%自傷ダメージ。', icon: '👑' },
];

export const DevilPactModal: React.FC<Props> = ({ playerState, onSetDevilPact, onClose }) => {
  const currentPact = playerState.devilPact;

  const handleSelectPact = (pactId: 'blood' | 'phoenix' | 'tyrant' | null) => {
    soundManager.playClick();
    soundManager.playLevelUp();
    onSetDevilPact(pactId);
    alert(`😈 悪魔との契約を結びました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-rose-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-rose-950 border border-rose-500/50 rounded-2xl text-xl animate-pulse">😈</span>
            <div>
              <h2 className="text-lg font-black text-rose-300">禁忌の深海悪魔・デビル契約</h2>
              <p className="text-[11px] text-slate-300 font-bold">代償を払って狂気の破壊力を手に入れよ！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pact list */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {PACTS.map((p) => {
            const isActive = currentPact === p.id;
            return (
              <div
                key={p.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-2 transition-all ${
                  isActive ? 'bg-rose-950/80 border-rose-400 text-white shadow-lg' : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{p.icon}</span>
                  <div>
                    <p className="text-sm font-black text-rose-300">{p.name}</p>
                    <p className="text-xs text-slate-300 mt-0.5">{p.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSelectPact(p.id as any)}
                  className={`px-3 py-2 rounded-xl text-xs font-black shadow transition-all active:scale-95 shrink-0 ${
                    isActive ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'
                  }`}
                >
                  {isActive ? '契約中 ✨' : '契りを交わす'}
                </button>
              </div>
            );
          })}

          {currentPact && (
            <button
              onClick={() => handleSelectPact(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 border border-slate-700 mt-2"
            >
              悪魔との契約を解除する
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

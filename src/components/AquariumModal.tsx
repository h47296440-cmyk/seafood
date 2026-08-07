import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Waves, Coins, Sparkles, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onCollectIdleCoins: (amount: number) => void;
  onClose: () => void;
}

export const AquariumModal: React.FC<Props> = ({ playerState, onCollectIdleCoins, onClose }) => {
  const [lastCollect, setLastCollect] = useState(Date.now());
  const idleCoins = Math.floor((Date.now() - (playerState.aquariumLastCollected || Date.now())) / 1000) * 15 + 500;

  const handleCollect = () => {
    soundManager.playClick();
    soundManager.playLevelUp();
    onCollectIdleCoins(idleCoins);
    setLastCollect(Date.now());
    alert(`🎉 水槽から放置放置収益 +${idleCoins.toLocaleString()} G を回収しました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-cyan-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-cyan-950 border border-cyan-500/50 rounded-2xl text-xl animate-pulse">🐠</span>
            <div>
              <h2 className="text-lg font-black text-cyan-300">マイ・アクアリウム鑑賞水槽</h2>
              <p className="text-[11px] text-slate-300 font-bold">手持ちの魚たちが可愛く泳ぐ！放置コイン全自動生成！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Aquarium Tank Display */}
        <div className="p-6 bg-gradient-to-b from-sky-950 via-cyan-950 to-slate-950 rounded-2xl border border-cyan-500/40 relative overflow-hidden h-48 flex items-center justify-center">
          {/* Animated fish icons swimming */}
          <div className="absolute inset-0 flex items-center justify-around p-4 animate-pulse">
            <span className="text-4xl animate-bounce">🐟</span>
            <span className="text-5xl animate-bounce delay-100">🦐</span>
            <span className="text-4xl animate-bounce delay-200">🦀</span>
            <span className="text-5xl animate-bounce delay-300">🦈</span>
          </div>

          <div className="z-10 bg-slate-950/80 p-3 rounded-2xl border border-cyan-400 text-center shadow-lg">
            <p className="text-[10px] text-cyan-300 font-bold">水槽蓄積 放置収入</p>
            <p className="text-2xl font-black text-amber-300">{idleCoins.toLocaleString()} G</p>
          </div>
        </div>

        {/* Collect Button */}
        <div className="mt-4 pt-2 border-t border-slate-800">
          <button
            onClick={handleCollect}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-teal-500 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Coins className="w-5 h-5" />
            放置コイン (+{idleCoins.toLocaleString()} G) を回収する！
          </button>
        </div>
      </div>
    </div>
  );
};

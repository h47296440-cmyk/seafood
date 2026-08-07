import React from 'react';
import { PlayerState } from '../types';
import { Volume2, VolumeX, RotateCcw, Award } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface Props {
  playerState: PlayerState;
  onOpenQuests: () => void;
  onResetData: () => void;
}

export const HeaderBar: React.FC<Props> = ({ playerState, onOpenQuests, onResetData }) => {
  const [isMuted, setIsMuted] = React.useState(soundManager.getIsMuted());

  const handleToggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const unclaimedQuests = playerState.quests.filter((q) => q.currentCount >= q.targetCount && !q.isClaimed).length;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md text-white border-b border-slate-800 shadow-md">
      <div className="max-w-md mx-auto px-3 py-2 flex items-center justify-between gap-2">
        {/* Title & Level */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] tracking-wider text-sky-400 font-black uppercase">Seafood Royale</span>
            <span className="text-sm font-black text-white leading-tight">シーフードロワイヤル</span>
          </div>
          <div className="bg-sky-950/80 border border-sky-800 text-sky-300 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
            <span>Lv.{playerState.level}</span>
          </div>
        </div>

        {/* Resources */}
        <div className="flex items-center gap-2 text-xs font-bold">
          {/* Coins */}
          <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-xl border border-slate-700">
            <span className="text-amber-400">💰</span>
            <span>{playerState.coins.toLocaleString()}</span>
          </div>

          {/* Pearls */}
          <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-xl border border-slate-700">
            <span className="text-cyan-300">🔮</span>
            <span>{playerState.pearls.toLocaleString()}</span>
          </div>

          {/* Quests Badge */}
          <button
            onClick={onOpenQuests}
            className="relative p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
            title="ミッション"
          >
            <Award className="w-4 h-4 text-amber-400" />
            {unclaimedQuests > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                {unclaimedQuests}
              </span>
            )}
          </button>

          {/* Mute button */}
          <button
            onClick={handleToggleSound}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors text-slate-300"
            title="音量切り替え"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
          </button>

          {/* Reset button */}
          <button
            onClick={onResetData}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors text-slate-400 hover:text-red-400"
            title="リセット"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};

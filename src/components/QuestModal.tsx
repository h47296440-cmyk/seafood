import React from 'react';
import { PlayerState, Quest } from '../types';
import { soundManager } from '../utils/audio';
import { Award, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  playerState: PlayerState;
  onClaimQuest: (questId: string) => void;
  onClose: () => void;
}

export const QuestModal: React.FC<Props> = ({ playerState, onClaimQuest, onClose }) => {
  const handleClaim = (quest: Quest) => {
    soundManager.playVictory();
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    onClaimQuest(quest.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-white rounded-3xl p-5 max-w-xs w-full space-y-3">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-base font-black text-slate-800 flex items-center gap-1.5">
            <Award className="w-5 h-5 text-amber-500" /> 海洋ミッション
          </h2>
          <button onClick={onClose} className="text-slate-400 font-black">
            ✕
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {playerState.quests.map((quest) => {
            const isReady = quest.currentCount >= quest.targetCount && !quest.isClaimed;

            return (
              <div
                key={quest.id}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  quest.isClaimed
                    ? 'bg-slate-50 border-slate-200 opacity-60'
                    : isReady
                    ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <h3 className="text-xs font-bold text-slate-800">{quest.title}</h3>
                  <p className="text-[10px] text-slate-500">{quest.description}</p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold mt-1">
                    <span>進捗: {quest.currentCount} / {quest.targetCount}</span>
                    <span className="text-amber-600 font-black">
                      報酬: {quest.rewardType === 'coins' ? `💰${quest.rewardAmount}` : `🔮${quest.rewardAmount}`}
                    </span>
                  </div>
                </div>

                <div>
                  {quest.isClaimed ? (
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> 達成済
                    </span>
                  ) : (
                    <button
                      disabled={!isReady}
                      onClick={() => handleClaim(quest)}
                      className={`py-1.5 px-3 rounded-xl text-xs font-black shadow-sm transition-transform active:scale-95 ${
                        isReady
                          ? 'bg-amber-500 text-slate-900 hover:bg-amber-600 animate-bounce'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      受取
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

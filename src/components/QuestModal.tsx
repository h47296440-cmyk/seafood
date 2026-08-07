import React, { useState } from 'react';
import { PlayerState, Quest } from '../types';
import { soundManager } from '../utils/audio';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  playerState: PlayerState;
  onClaimQuest: (questId: string) => void;
  onClose: () => void;
}

export const QuestModal: React.FC<Props> = ({ playerState, onClaimQuest, onClose }) => {
  const [activeTab, setActiveTab] = useState<'beginner' | 'all'>('beginner');

  const handleClaim = (quest: Quest) => {
    soundManager.playVictory();
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    onClaimQuest(quest.id);
  };

  const renderRewardLabel = (quest: Quest) => {
    switch (quest.rewardType) {
      case 'coins':
        return `💰 ${quest.rewardAmount.toLocaleString()} コイン`;
      case 'pearls':
        return `🔮 ${quest.rewardAmount.toLocaleString()} パール`;
      case 'ticket_sr':
        return `🎟️ SR以上確定ガチャチケット x${quest.rewardAmount}`;
      case 'ticket_ex':
        return `👑 EX確定ガチャチケット x${quest.rewardAmount}`;
      case 'ticket_normal':
        return `🎫 ガチャチケット x${quest.rewardAmount}`;
      default:
        return `🎁 報酬 x${quest.rewardAmount}`;
    }
  };

  const filteredQuests = playerState.quests.filter((q) => {
    if (activeTab === 'beginner') return q.category === 'beginner';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border-2 border-amber-500/80 rounded-3xl p-5 max-w-sm w-full text-white space-y-3.5 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black text-amber-300">海洋ミッション & 初心者イベント</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-black text-sm">
            ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-black">
          <button
            onClick={() => setActiveTab('beginner')}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'beginner'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🔰 初心者応援イベント
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
              activeTab === 'all'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            📜 すべてのミッション
          </button>
        </div>

        {activeTab === 'beginner' && (
          <div className="p-3 bg-gradient-to-r from-amber-950/80 to-purple-950/80 border border-amber-500/40 rounded-2xl text-center space-y-1">
            <p className="text-xs font-black text-amber-300 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4" /> 初心者応援キャンペーン開催中！
            </p>
            <p className="text-[10px] text-amber-100">
              ミッションクリアで<span className="text-amber-300 font-bold">「SR以上確定チケット」</span>や<span className="text-pink-300 font-bold">「EX確定チケット」</span>をGET！
            </p>
          </div>
        )}

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {filteredQuests.map((quest) => {
            const isReady = quest.currentCount >= quest.targetCount && !quest.isClaimed;

            return (
              <div
                key={quest.id}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-all ${
                  quest.isClaimed
                    ? 'bg-slate-950/60 border-slate-800/60 opacity-50'
                    : isReady
                    ? 'bg-amber-950/70 border-amber-400 ring-2 ring-amber-400/40'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-white truncate">{quest.title}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">{quest.description}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] mt-1.5 font-bold">
                    <span className="text-slate-400">進捗: {quest.currentCount} / {quest.targetCount}</span>
                    <span className="text-amber-300 font-black">
                      {renderRewardLabel(quest)}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {quest.isClaimed ? (
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 完了
                    </span>
                  ) : (
                    <button
                      disabled={!isReady}
                      onClick={() => handleClaim(quest)}
                      className={`py-1.5 px-3 rounded-xl text-xs font-black shadow transition-transform active:scale-95 ${
                        isReady
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110 animate-bounce'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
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

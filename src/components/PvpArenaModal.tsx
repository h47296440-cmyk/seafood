import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Swords, Crown, Trophy, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onWinPvpBattle: (pointsEarned: number) => void;
  onClose: () => void;
}

const PVP_OPPONENTS = [
  { id: 'rank_1', name: '👑 覇王カイザー', title: '【海神ランク1位】', power: 85000, points: 50 },
  { id: 'rank_2', name: '⚔️ 深海の剣聖', title: '【マスターランク】', power: 42000, points: 30 },
  { id: 'rank_3', name: '🛡️ 鉄壁のクラーケン', title: '【プラチナランク】', power: 22000, points: 20 },
];

export const PvpArenaModal: React.FC<Props> = ({ playerState, onWinPvpBattle, onClose }) => {
  const pvpPts = playerState.pvpPoints ?? 1000;
  const pvpWins = playerState.pvpWins ?? 0;
  const [battleLog, setBattleLog] = useState<string | null>(null);

  const handleFightPvp = (opp: typeof PVP_OPPONENTS[0]) => {
    soundManager.playClick();
    soundManager.playLevelUp();
    onWinPvpBattle(opp.points);
    setBattleLog(`🎉 【${opp.name}】とのランキングバトルに見事勝利！ レート +${opp.points} Pt 獲得！！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-yellow-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-yellow-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-yellow-950 border border-yellow-500/50 rounded-2xl text-xl animate-bounce">👑</span>
            <div>
              <h2 className="text-lg font-black text-yellow-300">リアルタイムPVPアリーナ「海原の王座試練」</h2>
              <p className="text-[11px] text-slate-300 font-bold">全プレイヤーの最強デッキと激突！覇者の座を競え！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Stats Bar */}
        <div className="p-4 bg-slate-950 rounded-2xl border border-yellow-500/30 flex justify-around text-center mb-3">
          <div>
            <p className="text-[10px] text-slate-400 font-bold">現在PVPレート</p>
            <p className="text-xl font-black text-yellow-300">{pvpPts} Pt</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold">通算勝利数</p>
            <p className="text-xl font-black text-sky-300">{pvpWins} 勝</p>
          </div>
        </div>

        {battleLog && (
          <div className="mb-3 p-3 bg-emerald-950/80 border border-emerald-500 rounded-2xl text-emerald-300 text-xs font-black animate-pulse">
            {battleLog}
          </div>
        )}

        {/* Opponent list */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {PVP_OPPONENTS.map((opp) => (
            <div key={opp.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-amber-400">{opp.title}</p>
                <p className="text-sm font-black text-white">{opp.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">推定戦闘力: {opp.power.toLocaleString()}</p>
              </div>
              <button
                onClick={() => handleFightPvp(opp)}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-slate-950 font-black text-xs shadow transition-all active:scale-95 shrink-0"
              >
                挑戦デュエル！
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

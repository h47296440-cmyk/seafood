import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Castle, Trophy, Swords, Shield, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onClearTowerFloor: (floor: number) => void;
  onClose: () => void;
}

export const EndlessTowerModal: React.FC<Props> = ({ playerState, onClearTowerFloor, onClose }) => {
  const currentFloor = playerState.towerFloor ?? 1;
  const highFloor = playerState.towerHighFloor ?? 1;

  const [isClimbing, setIsClimbing] = useState(false);
  const [battleLog, setBattleLog] = useState<string | null>(null);

  const handleClimbTower = () => {
    soundManager.playClick();
    setIsClimbing(true);
    setBattleLog(null);

    setTimeout(() => {
      setIsClimbing(false);
      soundManager.playLevelUp();
      onClearTowerFloor(currentFloor);
      setBattleLog(`✨ 【アビスロード ${currentFloor}階】 踏破成功！ 特別報酬を獲得しました！`);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-indigo-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-950 border border-indigo-500/50 rounded-2xl text-xl animate-pulse">🏰</span>
            <div>
              <h2 className="text-lg font-black text-indigo-300">狂乱の深海無限タワー「アビスロード」</h2>
              <p className="text-[11px] text-slate-300 font-bold">階層無限！どこまで登れるか極限踏破せよ！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tower Info Card */}
        <div className="p-5 bg-gradient-to-b from-indigo-950/80 via-slate-950 to-slate-950 rounded-2xl border border-indigo-500/40 text-center space-y-3">
          <div className="text-5xl animate-bounce">🗝️</div>
          <p className="text-2xl font-black text-indigo-300">現在挑戦中: 第 {currentFloor} 階</p>
          <p className="text-xs text-slate-400">最高到達階数: 第 {highFloor} 階</p>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
            <p className="font-bold text-amber-300">⚡ 階層バフ制限: 敵のHP・攻撃力が階層毎に +10% 強化！</p>
            <p className="text-[10px] text-slate-400">10階層ごとに「EX確定ガチャチケット」がドロップ！</p>
          </div>
        </div>

        {battleLog && (
          <div className="mt-3 p-3 bg-emerald-950/80 border border-emerald-500 rounded-2xl text-emerald-300 text-xs font-black text-center animate-bounce">
            {battleLog}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-4 pt-2 border-t border-slate-800">
          <button
            disabled={isClimbing}
            onClick={handleClimbTower}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:brightness-110 text-white font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Swords className="w-5 h-5" />
            {isClimbing ? 'タワー攻略バトル中...' : `第 ${currentFloor} 階 の深海魔獣に挑む！`}
          </button>
        </div>
      </div>
    </div>
  );
};

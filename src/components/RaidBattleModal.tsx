import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Swords, ShieldAlert, Award, X, Sparkles } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onFinishRaidAttack: (damageDealt: number) => void;
  onClose: () => void;
}

export const RaidBattleModal: React.FC<Props> = ({ playerState, onFinishRaidAttack, onClose }) => {
  const [isFighting, setIsFighting] = useState(false);
  const [lastDamage, setLastDamage] = useState<number | null>(null);

  const raidMaxHp = 2000000;
  const currentRaidHp = playerState.raidBossHp ?? 2000000;
  const totalDamage = playerState.raidTotalDamage ?? 0;

  const handleStartRaid = () => {
    soundManager.playClick();
    setIsFighting(true);

    // Calculate total attack of ALL inventory creatures (18 creatures max deployed!)
    setTimeout(() => {
      let teamAtkSum = playerState.inventory.reduce((sum, c) => sum + (c.stats.atk || 50), 0);
      // Random multiplier for critical strikes in raid
      const totalDealt = Math.floor(teamAtkSum * (Math.random() * 5 + 8));

      setIsFighting(false);
      setLastDamage(totalDealt);
      soundManager.playLevelUp();
      onFinishRaidAttack(totalDealt);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-rose-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-rose-950 border border-rose-500/50 rounded-2xl text-xl animate-pulse">🐉</span>
            <div>
              <h2 className="text-lg font-black text-rose-300">超巨大魔獣総力レイド討伐戦</h2>
              <p className="text-[11px] text-slate-300 font-bold">手持ち全魚総動員で超巨大ポセイドン龍神を撃破せよ！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Boss Banner Card */}
        <div className="p-5 bg-gradient-to-b from-rose-950/80 via-slate-950 to-slate-950 rounded-2xl border border-rose-500/40 text-center space-y-3 relative overflow-hidden">
          <div className="text-6xl animate-bounce">🐲</div>
          <h3 className="text-lg font-black text-rose-300">極限魔獣: 終焉破滅ポセイドン龍</h3>
          <p className="text-xs text-slate-400">参加可能数: 手持ちの全海洋生物 ({playerState.inventory.length} 体総撃破出撃!)</p>

          {/* Boss HP Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-black">
              <span className="text-rose-400">魔獣残りHP</span>
              <span className="text-amber-300">{currentRaidHp.toLocaleString()} / {raidMaxHp.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-900 h-4 rounded-full border border-rose-800 p-0.5">
              <div
                className="bg-gradient-to-r from-rose-600 to-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(0, (currentRaidHp / raidMaxHp) * 100)}%` }}
              />
            </div>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex justify-around text-xs font-black">
            <div>
              <p className="text-[10px] text-slate-400">通算累積ダメージ</p>
              <p className="text-base text-amber-300">{totalDamage.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">全出撃攻撃力</p>
              <p className="text-base text-sky-300">
                {playerState.inventory.reduce((sum, c) => sum + (c.stats.atk || 50), 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Damage Result Alert */}
        {lastDamage !== null && (
          <div className="mt-3 p-3 bg-amber-950/80 border border-amber-500 rounded-2xl text-amber-300 text-xs font-black text-center animate-pulse">
            💥 全軍攻撃発動！ 魔獣に <span className="text-lg text-white font-black">{lastDamage.toLocaleString()}</span> の絶望的超爆発ダメージ！！
          </div>
        )}

        {/* Action Button */}
        <div className="mt-4 pt-2 border-t border-slate-800">
          <button
            disabled={isFighting || currentRaidHp <= 0}
            onClick={handleStartRaid}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 hover:brightness-110 text-white font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            <Swords className="w-5 h-5" />
            {isFighting ? '全軍突撃中... (ド派手爆撃!!)' : currentRaidHp <= 0 ? '🏆 レイド魔獣討伐完了！' : '全海洋生物を出撃させて総力攻撃！'}
          </button>
        </div>
      </div>
    </div>
  );
};

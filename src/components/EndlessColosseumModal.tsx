import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import { Trophy, Swords, Zap, Heart, Shield, Award, Sparkles, X, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  playerState: PlayerState;
  onClose: () => void;
  onColosseumReward: (waveCleared: number, rewardEggBaseId: string) => void;
}

export const EndlessColosseumModal: React.FC<Props> = ({
  playerState,
  onClose,
  onColosseumReward,
}) => {
  const [currentWave, setCurrentWave] = useState(1);
  const [defeatedCount, setDefeatedCount] = useState(0);
  const [inBattle, setInBattle] = useState(false);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [claimedWaves, setClaimedWaves] = useState<number[]>([]);

  // Battle State
  const [enemyHp, setEnemyHp] = useState(100);
  const [maxEnemyHp, setMaxEnemyHp] = useState(100);
  const [enemyAtk, setEnemyAtk] = useState(20);
  const [enemyBaseId, setEnemyBaseId] = useState('tuna_recruit');

  const [teamHpList, setTeamHpList] = useState<number[]>([]);
  const [turn, setTurn] = useState(1);
  const [battleFinished, setBattleFinished] = useState(false);
  const [isVictory, setIsVictory] = useState(false);

  // Active front-line team
  const activeTeam = playerState.team
    .slice(0, 3)
    .map((id) => playerState.inventory.find((c) => c.instanceId === id))
    .filter((c): c is PlayerCreature => c !== undefined);

  // Start Wave
  const startNextWave = () => {
    soundManager.playClick();
    setInBattle(true);
    setBattleFinished(false);
    setTurn(1);

    // Pick dynamic enemy
    const enemyKeys = Object.keys(CREATURE_DATABASE);
    const randomEnemyKey = enemyKeys[Math.floor(Math.random() * enemyKeys.length)];
    const enemyBase = CREATURE_DATABASE[randomEnemyKey];

    // Scale stats with Wave
    const hp = Math.floor(enemyBase.baseHp * (1 + currentWave * 0.35));
    const atk = Math.floor(enemyBase.baseAtk * (1 + currentWave * 0.3));

    setEnemyBaseId(randomEnemyKey);
    setEnemyHp(hp);
    setMaxEnemyHp(hp);
    setEnemyAtk(atk);

    // Reset team HP
    setTeamHpList(activeTeam.map((c) => c.stats.hp));
    setBattleLog([`⚔️ コロシアム WAVE ${currentWave} 開幕！ 【${enemyBase.name}】が立ち塞がる！`]);
  };

  // Perform Turn Attack
  const handlePlayerAttack = () => {
    if (battleFinished || enemyHp <= 0) return;

    soundManager.playAttackHit();

    // Total player damage
    const totalAtk = activeTeam.reduce((sum, c, idx) => {
      if ((teamHpList[idx] || 0) > 0) return sum + c.stats.atk;
      return sum;
    }, 0);

    const dmg = Math.floor(totalAtk * (1 + Math.random() * 0.3));
    const nextEnemyHp = Math.max(0, enemyHp - dmg);
    setEnemyHp(nextEnemyHp);

    let newLog = [`🗡️ チーム一斉攻撃！ 敵に ${dmg} ダメージを与えた！`];

    if (nextEnemyHp <= 0) {
      soundManager.playFanfare();
      confetti({ particleCount: 50, spread: 60 });
      setIsVictory(true);
      setBattleFinished(true);
      setDefeatedCount((prev) => prev + 1);

      newLog.unshift(`🎉 WAVE ${currentWave} 突破！ 撃破数: ${defeatedCount + 1}`);

      // Check Milestone Egg rewards
      checkMilestones(currentWave);
      return;
    }

    // Enemy Counter Attack
    soundManager.playEnemyAttack();
    let currentHpCopy = [...teamHpList];
    let aliveIndices = currentHpCopy.map((hp, idx) => (hp > 0 ? idx : -1)).filter((i) => i !== -1);

    if (aliveIndices.length > 0) {
      const targetIdx = aliveIndices[Math.floor(Math.random() * aliveIndices.length)];
      const eDmg = Math.max(1, enemyAtk - Math.floor(activeTeam[targetIdx].stats.def * 0.3));
      currentHpCopy[targetIdx] = Math.max(0, currentHpCopy[targetIdx] - eDmg);
      setTeamHpList(currentHpCopy);

      newLog.unshift(
        `💥 【${CREATURE_DATABASE[enemyBaseId].name}】の反撃！ 【${
          CREATURE_DATABASE[activeTeam[targetIdx].baseId].name
        }】に ${eDmg} ダメージ！`
      );

      // Check Team wiped out
      if (currentHpCopy.every((hp) => hp <= 0)) {
        setIsVictory(false);
        setBattleFinished(true);
        newLog.unshift(`💀 チームが全滅した... コロシアム挑戦終了！ 最高到達: WAVE ${currentWave}`);
      }
    }

    setBattleLog(newLog);
    setTurn((prev) => prev + 1);
  };

  // Milestone egg triggers
  const checkMilestones = (wave: number) => {
    const milestones: Record<number, string> = {
      5: 'egg_golden',
      10: 'egg_ancient',
      15: 'egg_demon',
      20: 'egg_rainbow',
      25: 'egg_holy',
    };

    if (milestones[wave] && !claimedWaves.includes(wave)) {
      setClaimedWaves((prev) => [...prev, wave]);
      onColosseumReward(wave, milestones[wave]);
    }
  };

  const enemyBase = CREATURE_DATABASE[enemyBaseId];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 rounded-3xl p-4 w-full max-w-md border border-sky-500/40 text-white shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sky-500/30 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/20 rounded-2xl text-amber-300 border border-amber-400/30">
              <Trophy className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-lg font-black text-white">エンドレスコロシアム</h2>
              <p className="text-xs text-sky-200">無限ウェーブ生還戦 & 5大タマゴ獲得</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-3 rounded-2xl border border-sky-800/40 text-xs">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-slate-400 block text-[10px]">現在のウェーブ</span>
              <span className="font-extrabold text-amber-300 text-sm">WAVE {currentWave}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-sky-400" />
            <div>
              <span className="text-slate-400 block text-[10px]">累計倒した魚</span>
              <span className="font-extrabold text-sky-300 text-sm">{defeatedCount} 体</span>
            </div>
          </div>
        </div>

        {/* Milestone Rewards Display */}
        <div className="bg-slate-900/60 p-3 rounded-2xl border border-sky-800/30 space-y-2 text-xs">
          <h3 className="font-black text-sky-300 flex items-center gap-1">
            <Award className="w-4 h-4" /> 確定獲得タマゴ（マイルストーン）
          </h3>
          <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
            {[
              { wave: 5, name: '黄金卵', id: 'egg_golden' },
              { wave: 10, name: '古代卵', id: 'egg_ancient' },
              { wave: 15, name: '魔界卵', id: 'egg_demon' },
              { wave: 20, name: '虹色卵', id: 'egg_rainbow' },
              { wave: 25, name: '聖なる卵', id: 'egg_holy' },
            ].map((m) => {
              const reached = currentWave >= m.wave || claimedWaves.includes(m.wave);
              return (
                <div
                  key={m.wave}
                  className={`p-1.5 rounded-xl border flex flex-col items-center justify-center ${
                    reached
                      ? 'bg-amber-950/80 border-amber-400/60 text-amber-200'
                      : 'bg-slate-900/40 border-slate-700/50 text-slate-500'
                  }`}
                >
                  <span className="font-black text-[9px]">W{m.wave}</span>
                  <span className="text-[10px] my-0.5">🥚</span>
                  <span className="font-bold truncate w-full">{m.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Battle Arena */}
        {!inBattle ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-20 h-20 mx-auto bg-sky-500/10 rounded-full flex items-center justify-center border border-sky-400/30">
              <Swords className="w-10 h-10 text-sky-300" />
            </div>
            <h3 className="text-base font-black text-white">次なる挑戦権を保持中</h3>
            <p className="text-xs text-sky-200">
              ウェーブが進むごとに敵が強大化！全滅するまで無限バトル！
            </p>
            <button
              onClick={startNextWave}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Swords className="w-5 h-5" /> WAVE {currentWave} へ出撃開始！
            </button>
          </div>
        ) : (
          <div className="space-y-3 bg-slate-950/60 p-3 rounded-2xl border border-sky-800/40">
            {/* Enemy Display */}
            <div className="text-center space-y-1.5">
              <CreatureAvatar svgType={enemyBase.svgType} element={enemyBase.element} size={85} />
              <h4 className="font-black text-amber-300 text-sm">{enemyBase.name}</h4>

              {/* Enemy HP Bar */}
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
                <div
                  className="bg-red-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(enemyHp / maxEnemyHp) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400 font-bold">
                敵HP: {enemyHp} / {maxEnemyHp}
              </span>
            </div>

            {/* Log */}
            <div className="bg-slate-900 p-2.5 rounded-xl border border-sky-900 text-xs space-y-1 max-h-24 overflow-y-auto font-mono text-sky-200">
              {battleLog.map((log, idx) => (
                <p key={idx}>{log}</p>
              ))}
            </div>

            {/* Team HP Indicators */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {activeTeam.map((c, idx) => {
                const b = CREATURE_DATABASE[c.baseId];
                const hp = teamHpList[idx] || 0;
                const isAlive = hp > 0;
                return (
                  <div
                    key={c.instanceId}
                    className={`p-1.5 rounded-xl border text-center text-[10px] ${
                      isAlive ? 'bg-sky-950/60 border-sky-500/40' : 'bg-slate-900 border-rose-900 opacity-50'
                    }`}
                  >
                    <p className="font-bold truncate text-white">{b.name}</p>
                    <p className={isAlive ? 'text-emerald-400 font-black' : 'text-rose-500'}>
                      {isAlive ? `HP ${hp}` : '戦闘不能'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Battle Controls */}
            {!battleFinished ? (
              <button
                onClick={handlePlayerAttack}
                className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Swords className="w-4 h-4" /> チーム一斉攻撃！ (Turn {turn})
              </button>
            ) : isVictory ? (
              <button
                onClick={() => {
                  setCurrentWave((prev) => prev + 1);
                  setInBattle(false);
                }}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95"
              >
                🎉 WAVE {currentWave + 1} へ進む！
              </button>
            ) : (
              <button
                onClick={() => {
                  setInBattle(false);
                }}
                className="w-full py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95"
              >
                🔄 コロシアムロビーに戻る
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

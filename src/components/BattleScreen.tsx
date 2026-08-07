import React, { useState, useEffect, useRef } from 'react';
import { PlayerState, PlayerCreature, Stage, ElementType } from '../types';
import { STAGES_DATABASE } from '../data/stages';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import { RotateCw, Swords, Shield, Heart, Zap, Sparkles, Cookie, Crosshair, Award } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onBattleWin: (stage: Stage, capturedCreatureBaseId?: string) => void;
  onBattleLose: () => void;
  onConsumeFood: (foodId: string) => void;
}

interface BattleCreatureState extends PlayerCreature {
  currentHp: number;
  maxHp: number;
  attackTimer: number; // 0 to 100
  isTargeted?: boolean;
}

export const BattleScreen: React.FC<Props> = ({
  playerState,
  onBattleWin,
  onBattleLose,
  onConsumeFood,
}) => {
  const [selectedStage, setSelectedStage] = useState<Stage>(
    STAGES_DATABASE.find((s) => s.id === playerState.currentStageId) || STAGES_DATABASE[0]
  );
  const [isInBattle, setIsInBattle] = useState(false);

  // Wheel state: 6 slots array of team member instanceIds
  const [wheelSlots, setWheelSlots] = useState<(string | null)[]>([...playerState.team]);
  const [wheelRotationOffset, setWheelRotationOffset] = useState(0); // 0, 1, 2... index shifts

  // Active battle entities state
  const [teamState, setTeamState] = useState<Record<string, BattleCreatureState>>({});
  const [enemies, setEnemies] = useState<BattleCreatureState[]>([]);
  const [targetEnemyIndex, setTargetEnemyIndex] = useState<number>(0);

  // Battle log & effects
  const [battleLogs, setBattleLogs] = useState<string[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<
    { id: string; text: string; x: number; y: number; color: string }[]
  >([]);

  // Mini-game Soultimate Trigger State
  const [activeMiniGame, setActiveMiniGame] = useState<{
    creatureInstanceId: string;
    type: 'tap' | 'trace' | 'spin';
    progress: number;
    maxProgress: number;
    timeLeft: number;
  } | null>(null);

  // Feeding treats during battle modal
  const [showFeedModal, setShowFeedModal] = useState(false);
  const [battleResult, setBattleResult] = useState<'win' | 'lose' | null>(null);
  const [capturedFish, setCapturedFish] = useState<string | null>(null);

  // Character-Specific Soultimate Visual Effect Overlay
  const [activeSkillEffect, setActiveSkillEffect] = useState<{
    element: ElementType;
    creatureName: string;
    skillName: string;
  } | null>(null);

  const battleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get current front 3 team instance IDs
  const getFrontThreeInstanceIds = () => {
    // 0, 1, 2 are front line based on current rotation offset
    const active: (string | null)[] = [];
    for (let i = 0; i < 3; i++) {
      const actualIdx = (i + wheelRotationOffset) % 6;
      active.push(wheelSlots[actualIdx]);
    }
    return active;
  };

  const logMessage = (msg: string) => {
    setBattleLogs((prev) => [msg, ...prev.slice(0, 8)]);
  };

  const addFloatingText = (text: string, color: string) => {
    const id = Math.random().toString();
    setFloatingTexts((prev) => [
      ...prev,
      { id, text, x: Math.random() * 40 - 20, y: Math.random() * 20 - 10, color },
    ]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 1000);
  };

  // Start Battle Function
  const handleStartBattle = (stage: Stage) => {
    soundManager.playClick();
    setSelectedStage(stage);

    // Initialize team state
    const tState: Record<string, BattleCreatureState> = {};
    playerState.inventory.forEach((c) => {
      if (playerState.team.includes(c.instanceId)) {
        tState[c.instanceId] = {
          ...c,
          currentHp: c.stats.hp,
          maxHp: c.stats.hp,
          attackTimer: Math.random() * 30,
          soulGauge: 0,
        };
      }
    });
    setTeamState(tState);

    // Spawn enemies from Stage
    const spawnedEnemies: BattleCreatureState[] = stage.enemies.map((eSpec, idx) => {
      const base = CREATURE_DATABASE[eSpec.baseId];
      const stats = {
        hp: Math.floor(base.baseHp * (1 + (eSpec.level - 1) * 0.15)),
        atk: Math.floor(base.baseAtk * (1 + (eSpec.level - 1) * 0.15)),
        def: Math.floor(base.baseDef * (1 + (eSpec.level - 1) * 0.15)),
        spd: Math.floor(base.baseSpd * (1 + (eSpec.level - 1) * 0.15)),
      };
      return {
        instanceId: `enemy_${idx}_${Date.now()}`,
        baseId: eSpec.baseId,
        level: eSpec.level,
        exp: 0,
        maxExp: 100,
        currentHp: stats.hp,
        maxHp: stats.hp,
        stats,
        soulGauge: 0,
        friendship: 10, // Base capture friendship
        acquiredAt: Date.now(),
        attackTimer: Math.random() * 40,
      };
    });

    if (stage.boss) {
      const bossBase = CREATURE_DATABASE[stage.boss.baseId];
      const bossStats = {
        hp: Math.floor(bossBase.baseHp * 2.5 * (1 + (stage.boss.level - 1) * 0.15)),
        atk: Math.floor(bossBase.baseAtk * 1.3 * (1 + (stage.boss.level - 1) * 0.15)),
        def: Math.floor(bossBase.baseDef * 1.3 * (1 + (stage.boss.level - 1) * 0.15)),
        spd: Math.floor(bossBase.baseSpd * (1 + (stage.boss.level - 1) * 0.15)),
      };
      spawnedEnemies.push({
        instanceId: `boss_${Date.now()}`,
        baseId: stage.boss.baseId,
        level: stage.boss.level,
        exp: 0,
        maxExp: 100,
        currentHp: bossStats.hp,
        maxHp: bossStats.hp,
        stats: bossStats,
        soulGauge: 0,
        friendship: 5,
        acquiredAt: Date.now(),
        attackTimer: 0,
      });
    }

    setEnemies(spawnedEnemies);
    setTargetEnemyIndex(0);
    setBattleLogs([`⚔️ ${stage.name} でバトル開始！`]);
    setBattleResult(null);
    setCapturedFish(null);
    setIsInBattle(true);
  };

  // Rotate Wheel Left / Right
  const handleRotateWheel = (dir: 'left' | 'right') => {
    soundManager.playWheelRotate();
    setWheelRotationOffset((prev) => {
      if (dir === 'left') return (prev + 1) % 6;
      return (prev + 5) % 6;
    });
    logMessage('🔄 バトルホイールを回転！陣形を変更しました');
  };

  // Battle Main Loop Effect
  useEffect(() => {
    if (!isInBattle || battleResult !== null) return;

    battleIntervalRef.current = setInterval(() => {
      setTeamState((prevTeam) => {
        const nextTeam = { ...prevTeam };
        const activeFrontIds = getFrontThreeInstanceIds().filter(Boolean) as string[];

        // 1. Front line attack timer charge & Rest line HP recovery
        Object.keys(nextTeam).forEach((instId) => {
          const creature = nextTeam[instId];
          if (creature.currentHp <= 0) return;

          const isFront = activeFrontIds.includes(instId);
          if (isFront) {
            // Front creature charges attack
            creature.attackTimer += creature.stats.spd * 0.35;
          } else {
            // Back creature rests and slowly heals HP
            if (creature.currentHp < creature.maxHp) {
              creature.currentHp = Math.min(creature.maxHp, creature.currentHp + Math.floor(creature.maxHp * 0.02));
            }
          }
        });

        return nextTeam;
      });

      // Enemy timers charge
      setEnemies((prevEnemies) => {
        return prevEnemies.map((enemy) => {
          if (enemy.currentHp <= 0) return enemy;
          return {
            ...enemy,
            attackTimer: enemy.attackTimer + enemy.stats.spd * 0.3,
          };
        });
      });

      // Process attacks
      // Player Front Attacks
      setTeamState((currentTeam) => {
        const activeFrontIds = getFrontThreeInstanceIds().filter(Boolean) as string[];
        activeFrontIds.forEach((instId) => {
          const creature = currentTeam[instId];
          if (creature && creature.currentHp > 0 && creature.attackTimer >= 100) {
            creature.attackTimer = 0;
            // Attack target enemy
            setEnemies((currEnemies) => {
              if (currEnemies.length === 0) return currEnemies;
              const validIndex = currEnemies[targetEnemyIndex]?.currentHp > 0
                ? targetEnemyIndex
                : currEnemies.findIndex((e) => e.currentHp > 0);

              if (validIndex === -1) return currEnemies;

              const target = currEnemies[validIndex];
              const base = CREATURE_DATABASE[creature.baseId];
              const tBase = CREATURE_DATABASE[target.baseId];

              // Giant Killing multiplier for low rarity creatures!
              let giantKillingMult = 1.0;
              let giantKillingText = '';
              if (base?.rarity === 'C') {
                giantKillingMult = 2.5;
                giantKillingText = ' ⚡【下剋上ブースト!】';
              } else if (base?.rarity === 'R') {
                giantKillingMult = 1.8;
                giantKillingText = ' ✨【ジャイアントキリング!】';
              }

              const dmg = Math.max(5, Math.floor(creature.stats.atk * giantKillingMult * (100 / (100 + target.stats.def))));
              soundManager.playAttackHit();

              // Fill Soul Gauge faster for low rarities
              const soulGain = base?.rarity === 'C' ? 35 : base?.rarity === 'R' ? 25 : 20;
              creature.soulGauge = Math.min(100, creature.soulGauge + soulGain);

              const updatedHp = Math.max(0, target.currentHp - dmg);
              logMessage(`💥 ${base?.name}${giantKillingText} の攻撃！ ${tBase?.name} に ${dmg} のダメージ！`);
              addFloatingText(`-${dmg}`, base?.rarity === 'C' ? '#f59e0b' : '#f87171');

              const nextEnemies = [...currEnemies];
              nextEnemies[validIndex] = { ...target, currentHp: updatedHp };
              return nextEnemies;
            });
          }
        });
        return { ...currentTeam };
      });

      // Enemy Attacks
      setEnemies((currEnemies) => {
        currEnemies.forEach((enemy) => {
          if (enemy.currentHp > 0 && enemy.attackTimer >= 100) {
            enemy.attackTimer = 0;

            // Pick random alive front creature
            setTeamState((currTeam) => {
              const activeFrontIds = getFrontThreeInstanceIds().filter(
                (id) => id && currTeam[id] && currTeam[id].currentHp > 0
              ) as string[];

              if (activeFrontIds.length === 0) return currTeam;

              const randomTargetId = activeFrontIds[Math.floor(Math.random() * activeFrontIds.length)];
              const target = currTeam[randomTargetId];
              const dmg = Math.max(5, Math.floor(enemy.stats.atk * (100 / (100 + target.stats.def))));

              target.currentHp = Math.max(0, target.currentHp - dmg);
              target.soulGauge = Math.min(100, target.soulGauge + 10); // Take damage charges gauge

              const eBase = CREATURE_DATABASE[enemy.baseId];
              const tBase = CREATURE_DATABASE[target.baseId];
              logMessage(`⚠️ Enemy ${eBase?.name} の反撃！ ${tBase?.name} に ${dmg} ダメージ！`);

              return { ...currTeam };
            });
          }
        });
        return currEnemies;
      });

      // Check Front-line status for Auto-Rotation
      setTeamState((currTeam) => {
        const activeFrontIds = getFrontThreeInstanceIds();
        const frontLiving = activeFrontIds.filter(
          (id) => id && currTeam[id] && currTeam[id].currentHp > 0
        );
        const totalLiving = Object.values(currTeam).filter((c) => (c as BattleCreatureState).currentHp > 0).length;

        if (frontLiving.length === 0 && totalLiving > 0) {
          // Auto-rotate wheel forward to bring next living member to front!
          setWheelRotationOffset((prev) => (prev + 1) % 6);
          soundManager.playWheelRotate();
          logMessage('🔄 前衛3体が全滅！控えメンバーが自動で前衛へ回りました！');
        }

        if (totalLiving === 0 && battleResult === null) {
          handleTriggerBattleLose();
        }
        return currTeam;
      });

      // Check Battle Win/Loss
      setEnemies((currEnemies) => {
        const allEnemiesDefeated = currEnemies.every((e) => e.currentHp <= 0);
        if (allEnemiesDefeated && currEnemies.length > 0 && battleResult === null) {
          handleTriggerBattleWin(currEnemies);
        }
        return currEnemies;
      });

    }, 250);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [isInBattle, wheelRotationOffset, targetEnemyIndex, battleResult]);

  // Handle Win
  const handleTriggerBattleWin = (finalEnemies: BattleCreatureState[]) => {
    setIsInBattle(false);
    setBattleResult('win');
    soundManager.playVictory();
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });

    // Check Capture Chance based on Friendship
    let capturedId: string | undefined = undefined;
    const highestFriendshipEnemy = [...finalEnemies].sort((a, b) => b.friendship - a.friendship)[0];
    if (highestFriendshipEnemy) {
      const chance = Math.min(0.9, highestFriendshipEnemy.friendship / 100);
      if (Math.random() < chance) {
        capturedId = highestFriendshipEnemy.baseId;
        setCapturedFish(capturedId);
        const cBase = CREATURE_DATABASE[capturedId];
        logMessage(`✨🎉 なつき度が上昇していた ${cBase?.name} を捕獲成功！！`);
      }
    }

    onBattleWin(selectedStage, capturedId);
  };

  // Handle Lose
  const handleTriggerBattleLose = () => {
    setIsInBattle(false);
    setBattleResult('lose');
    onBattleLose();
  };

  // Throw Food Treat to Enemy during Battle
  const handleThrowTreatToEnemy = (foodId: string) => {
    if (playerState.foods[foodId] <= 0) return;
    const foodSpec = FOOD_DATABASE[foodId];
    if (!foodSpec) return;

    soundManager.playFeedBite();
    onConsumeFood(foodId);

    setEnemies((prevEnemies) => {
      const target = prevEnemies[targetEnemyIndex];
      if (!target || target.currentHp <= 0) return prevEnemies;

      const boost = foodSpec.expValue > 500 ? 40 : 20;
      const updatedFriendship = Math.min(100, target.friendship + boost);

      const tBase = CREATURE_DATABASE[target.baseId];
      logMessage(`🍖 ${tBase?.name} に ${foodSpec.name} を投げた！ なつき度 +${boost}% (現在: ${updatedFriendship}%)`);
      addFloatingText(`♥ なつき度UP!`, '#ec4899');

      const nextEnemies = [...prevEnemies];
      nextEnemies[targetEnemyIndex] = { ...target, friendship: updatedFriendship };
      return nextEnemies;
    });

    setShowFeedModal(false);
  };

  // Trigger Soultimate Mini-Game
  const handleStartSoultimateMiniGame = (instanceId: string) => {
    const creature = teamState[instanceId];
    if (!creature || creature.soulGauge < 100) return;

    const base = CREATURE_DATABASE[creature.baseId];
    if (!base) return;

    soundManager.playClick();
    setActiveMiniGame({
      creatureInstanceId: instanceId,
      type: base.miniGameType,
      progress: 0,
      maxProgress: base.miniGameType === 'tap' ? 10 : base.miniGameType === 'trace' ? 5 : 3,
      timeLeft: 4.0,
    });
  };

  // Execute Mini-Game Interaction
  const handleMiniGameStep = () => {
    soundManager.playClick();
    if (!activeMiniGame) return;

    const nextProgress = activeMiniGame.progress + 1;
    if (nextProgress >= activeMiniGame.maxProgress) {
      // Mini-game completed successfully! Execute Soultimate Move!
      soundManager.playSoultimateRelease();
      const instanceId = activeMiniGame.creatureInstanceId;
      setActiveMiniGame(null);

      // Execute attack / heal with 200% power
      setTeamState((currTeam) => {
        const c = currTeam[instanceId];
        if (!c) return currTeam;
        c.soulGauge = 0; // Reset soul gauge

        const base = CREATURE_DATABASE[c.baseId];

        // Trigger Character-Specific Visual Effect Overlay
        setActiveSkillEffect({
          element: base.element,
          creatureName: base.name,
          skillName: base.skillName,
        });
        setTimeout(() => {
          setActiveSkillEffect(null);
        }, 2200);

        if (base.skillType === 'heal') {
          // Heal all allies
          let healMult = 2;
          if (base.rarity === 'C') healMult = 5;
          else if (base.rarity === 'R') healMult = 3.5;

          Object.keys(currTeam).forEach((id) => {
            currTeam[id].currentHp = Math.min(currTeam[id].maxHp, currTeam[id].currentHp + c.stats.atk * healMult);
          });
          logMessage(`✨ 必殺技発動！ 【${base.skillName}】 味方全体のHPが大回復！`);
          addFloatingText('全快!', '#34d399');
        } else {
          // Attack enemies with Giant Killing multiplier for C/R rarities
          let skillMult = 2.5;
          if (base.rarity === 'C') skillMult = 6.0; // Huge 6x damage for C rarity Soultimate!
          else if (base.rarity === 'R') skillMult = 4.0; // 4x damage for R rarity Soultimate!

          setEnemies((prevEnemies) => {
            const nextEnemies = prevEnemies.map((e) => {
              if (e.currentHp <= 0) return e;
              const skillDmg = Math.floor(c.stats.atk * skillMult);
              addFloatingText(`🔥 必殺技 -${skillDmg}`, '#f43f5e');
              return { ...e, currentHp: Math.max(0, e.currentHp - skillDmg) };
            });
            return nextEnemies;
          });
          logMessage(`⚡ 必殺技発動！ 【${base.skillName}】 (${base.rarity}レア下剋上パワー!) 敵全体に超絶爆発ダメージ！！`);
        }

        return { ...currTeam };
      });
    } else {
      setActiveMiniGame({ ...activeMiniGame, progress: nextProgress });
    }
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Stage Selection View if not in active battle */}
      {!isInBattle && battleResult === null && (
        <div className="space-y-3">
          <div className="bg-slate-900 text-white p-4 rounded-3xl border border-slate-800 shadow-md">
            <h2 className="text-lg font-black text-sky-400 flex items-center gap-2">
              <Swords className="w-5 h-5 text-sky-400" />
              海洋クエスト & レイドボス出撃
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              妖怪ウォッチ風ホイール陣形（前衛3体・後衛3体）で大暴れしよう！
            </p>
          </div>

          <div className="space-y-2.5">
            {STAGES_DATABASE.map((stage) => {
              const isRaid = stage.id === 'stage_raid';
              return (
                <div
                  key={stage.id}
                  className={`p-3.5 rounded-3xl border transition-all ${
                    isRaid
                      ? 'bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 border-purple-500/50 text-white shadow-lg'
                      : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isRaid ? 'bg-purple-500 text-white' : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {stage.area}
                      </span>
                      <h3 className={`text-base font-black mt-1 ${isRaid ? 'text-amber-300' : 'text-slate-800'}`}>
                        {stage.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">推奨Lv.{stage.recommendedLevel}</p>
                    </div>

                    <button
                      onClick={() => handleStartBattle(stage)}
                      className="py-2 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1"
                    >
                      <Swords className="w-4 h-4" /> 出撃
                    </button>
                  </div>

                  {/* Stage Rewards */}
                  <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600 font-bold">
                    <span>報酬: 💰{stage.rewards.coins}</span>
                    <span>🔮{stage.rewards.pearls}</span>
                    {stage.rewards.foodId && (
                      <span>エサ: {FOOD_DATABASE[stage.rewards.foodId]?.iconSymbol}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Battle Scene */}
      {isInBattle && (
        <div className="relative rounded-3xl bg-slate-900 text-white p-3 border border-sky-900 shadow-2xl space-y-3 overflow-hidden">
          {/* Floating Damage Text overlay */}
          <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center">
            {floatingTexts.map((ft) => (
              <span
                key={ft.id}
                className="absolute text-lg font-black animate-bounce"
                style={{
                  color: ft.color,
                  transform: `translate(${ft.x}px, ${ft.y}px)`,
                }}
              >
                {ft.text}
              </span>
            ))}
          </div>

          {/* Enemy Stage Header & Enemy Line */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-sky-300">
              <span>{selectedStage.name}</span>
              <span>ターゲット敵をタップで固定可能</span>
            </div>

            {/* Enemies Row */}
            <div className="flex items-center justify-around gap-2 bg-slate-950/80 p-3 rounded-2xl border border-sky-950">
              {enemies.map((enemy, idx) => {
                const eBase = CREATURE_DATABASE[enemy.baseId];
                const isTargeted = idx === targetEnemyIndex;
                const isDead = enemy.currentHp <= 0;

                return (
                  <div
                    key={enemy.instanceId}
                    onClick={() => {
                      if (!isDead) {
                        soundManager.playClick();
                        setTargetEnemyIndex(idx);
                      }
                    }}
                    className={`relative flex flex-col items-center p-2 rounded-2xl transition-all cursor-pointer ${
                      isTargeted
                        ? 'bg-red-950/70 border-2 border-red-500 ring-2 ring-red-400 scale-105'
                        : 'bg-slate-900 border border-slate-800'
                    } ${isDead ? 'opacity-30 grayscale' : ''}`}
                  >
                    {isTargeted && (
                      <span className="absolute -top-2.5 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <Crosshair className="w-2.5 h-2.5" /> LOCK
                      </span>
                    )}

                    <CreatureAvatar svgType={eBase.svgType} element={eBase.element} size={58} />
                    <span className="text-[11px] font-black truncate max-w-[80px] text-center mt-1">
                      {eBase.name}
                    </span>

                    {/* Enemy HP Bar */}
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mt-1 border border-slate-700">
                      <div
                        className="bg-red-500 h-full rounded-full transition-all duration-200"
                        style={{ width: `${Math.max(0, (enemy.currentHp / enemy.maxHp) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-red-300 font-bold mt-0.5">
                      {enemy.currentHp}/{enemy.maxHp}
                    </span>

                    {/* Friendship indicator */}
                    <div className="text-[9px] text-pink-400 font-bold mt-0.5">
                      ♥ {enemy.friendship}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Tools: Feed Treat Button */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setShowFeedModal(true)}
              className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-black text-xs shadow flex items-center gap-1 active:scale-95"
            >
              <Cookie className="w-4 h-4" /> 好物エサを投げる (なつき度UP)
            </button>

            <div className="flex items-center gap-1 text-xs text-sky-300 font-bold">
              <span>ホイール手動回転:</span>
              <button
                onClick={() => handleRotateWheel('left')}
                className="p-1.5 rounded-xl bg-sky-800 hover:bg-sky-700 text-white active:scale-90"
              >
                ◀️
              </button>
              <button
                onClick={() => handleRotateWheel('right')}
                className="p-1.5 rounded-xl bg-sky-800 hover:bg-sky-700 text-white active:scale-90"
              >
                ▶️
              </button>
            </div>
          </div>

          {/* Front Active Battlers (3 Slots) */}
          <div className="space-y-1">
            <span className="text-xs font-black text-sky-400 flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" /> 前衛アタッカー (メイン戦闘中)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {getFrontThreeInstanceIds().map((instId, idx) => {
                const creature = instId ? teamState[instId] : null;
                const base = creature ? CREATURE_DATABASE[creature.baseId] : null;

                if (!creature || !base) {
                  return (
                    <div key={idx} className="p-3 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
                      空き枠
                    </div>
                  );
                }

                const isReadySoultimate = creature.soulGauge >= 100;

                return (
                  <div
                    key={creature.instanceId}
                    className={`relative flex flex-col items-center p-2 rounded-2xl border transition-all ${
                      isReadySoultimate
                        ? 'bg-amber-950/80 border-amber-400 ring-2 ring-amber-300 animate-pulse'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <CreatureAvatar svgType={base.svgType} element={base.element} size={54} />
                    <span className="text-[11px] font-bold text-slate-200 truncate w-full text-center mt-1">
                      {base.name}
                    </span>

                    {/* Attack Timer Charge Gauge */}
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-1">
                      <div
                        className="bg-sky-400 h-full rounded-full transition-all duration-100"
                        style={{ width: `${Math.min(100, creature.attackTimer)}%` }}
                      />
                    </div>

                    {/* HP Bar */}
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mt-1 border border-slate-700">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-200"
                        style={{ width: `${Math.max(0, (creature.currentHp / creature.maxHp) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-emerald-300 font-bold mt-0.5">
                      {creature.currentHp}/{creature.maxHp}
                    </span>

                    {/* Soultimate Button */}
                    <button
                      disabled={!isReadySoultimate}
                      onClick={() => handleStartSoultimateMiniGame(creature.instanceId)}
                      className={`w-full mt-1.5 py-1 px-1 rounded-xl text-[10px] font-black transition-transform ${
                        isReadySoultimate
                          ? 'bg-amber-400 text-slate-900 shadow-lg active:scale-95 animate-bounce'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {isReadySoultimate ? '⚡ 必殺技!' : `霊気 ${creature.soulGauge}%`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Battle Logs */}
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800 text-[11px] space-y-1 max-h-24 overflow-y-auto font-mono text-slate-300">
            {battleLogs.map((log, i) => (
              <p key={i} className="leading-tight">{log}</p>
            ))}
          </div>
        </div>
      )}

      {/* Mini-Game Soultimate Trigger Modal */}
      {activeMiniGame && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4 text-white">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 text-center max-w-xs w-full space-y-4 shadow-2xl">
            <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
              妖怪ウォッチ風 必殺技発動！
            </span>
            <h2 className="text-xl font-black text-white">
              {activeMiniGame.type === 'tap' && '🔥 連打してパワーをためろ！'}
              {activeMiniGame.type === 'trace' && '✨ 画面をタップしてなぞれ！'}
              {activeMiniGame.type === 'spin' && '🌀 ホイールを回せ！'}
            </h2>

            <div className="w-full bg-slate-800 rounded-full h-4 overflow-hidden border border-slate-700">
              <div
                className="bg-gradient-to-r from-amber-400 to-orange-500 h-full rounded-full transition-all"
                style={{
                  width: `${(activeMiniGame.progress / activeMiniGame.maxProgress) * 100}%`,
                }}
              />
            </div>

            <button
              onClick={handleMiniGameStep}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-black text-lg rounded-2xl shadow-lg active:scale-90 transition-transform"
            >
              PUSH / TAP ! ({activeMiniGame.progress} / {activeMiniGame.maxProgress})
            </button>
          </div>
        </div>
      )}

      {/* Feed Treat Modal during battle */}
      {showFeedModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl p-4 max-w-xs w-full space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-black text-slate-800">好物エサを投げる</h3>
              <button onClick={() => setShowFeedModal(false)} className="text-slate-400 font-black">
                ✕
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {Object.keys(playerState.foods).map((foodId) => {
                const count = playerState.foods[foodId] || 0;
                const fSpec = FOOD_DATABASE[foodId];
                if (!fSpec || count <= 0) return null;

                return (
                  <div
                    key={foodId}
                    onClick={() => handleThrowTreatToEnemy(foodId)}
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-pink-300 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{fSpec.iconSymbol}</span>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{fSpec.name}</p>
                        <p className="text-[10px] text-slate-500">所持数: {count}</p>
                      </div>
                    </div>
                    <button className="py-1 px-3 bg-pink-500 text-white rounded-xl text-xs font-bold">
                      投げる
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Character-Specific Soultimate Visual Effect Overlay */}
      {activeSkillEffect && (
        <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center p-4 overflow-hidden animate-fade-in">
          {activeSkillEffect.element === 'water' && (
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-600/90 via-sky-900/90 to-blue-950/90 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-bounce">🌊</div>
              <p className="text-2xl font-black text-cyan-200 mt-2 tracking-widest animate-pulse">大津波ヒドロブラスト！！</p>
            </div>
          )}
          {activeSkillEffect.element === 'electric' && (
            <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/90 via-amber-800/90 to-slate-950/90 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-ping">⚡</div>
              <p className="text-2xl font-black text-amber-300 mt-2 tracking-widest animate-pulse">雷撃ギガボルト放電！！</p>
            </div>
          )}
          {activeSkillEffect.element === 'flame' && (
            <div className="absolute inset-0 bg-gradient-to-t from-red-600/90 via-orange-900/90 to-slate-950/90 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-bounce">🔥</div>
              <p className="text-2xl font-black text-orange-200 mt-2 tracking-widest animate-pulse">紅蓮インフェルノバースト！！</p>
            </div>
          )}
          {activeSkillEffect.element === 'poison' && (
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-800/90 via-fuchsia-950/90 to-emerald-950/90 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-bounce">🧪</div>
              <p className="text-2xl font-black text-fuchsia-300 mt-2 tracking-widest animate-pulse">劇毒ヴェノムスプラッシュ！！</p>
            </div>
          )}
          {activeSkillEffect.element === 'dark' && (
            <div className="absolute inset-0 bg-gradient-to-b from-black/95 via-purple-950/95 to-slate-950/95 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-pulse">🌌</div>
              <p className="text-2xl font-black text-purple-300 mt-2 tracking-widest animate-pulse">ヴォイドダークホール！！</p>
            </div>
          )}
          {activeSkillEffect.element === 'cosmic' && (
            <div className="absolute inset-0 bg-gradient-to-tr from-pink-600/90 via-purple-900/90 to-indigo-950/90 backdrop-blur-sm animate-pulse flex flex-col items-center justify-center">
              <div className="text-7xl animate-spin">✨</div>
              <p className="text-2xl font-black text-pink-200 mt-2 tracking-widest animate-pulse">銀河スターライトカノン！！</p>
            </div>
          )}

          {/* Skill Name Banner */}
          <div className="relative z-10 bg-slate-950/90 border-2 border-amber-400 p-4 rounded-3xl text-center shadow-2xl scale-110">
            <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
              必殺技発動 — {activeSkillEffect.creatureName}
            </span>
            <h2 className="text-2xl font-black text-white mt-1">【{activeSkillEffect.skillName}】</h2>
          </div>
        </div>
      )}

      {/* Battle Win / Loss Modal */}
      {battleResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-sky-800 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            <div className="text-4xl">{battleResult === 'win' ? '🎉' : '💀'}</div>
            <h2 className="text-2xl font-black text-sky-400">
              {battleResult === 'win' ? 'VICTORY!' : 'DEFEAT...'}
            </h2>

            {battleResult === 'win' && (
              <div className="space-y-2 text-xs bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <p className="text-emerald-400 font-bold">💰 コイン: +{selectedStage.rewards.coins}</p>
                <p className="text-cyan-300 font-bold">🔮 パール: +{selectedStage.rewards.pearls}</p>
                {capturedFish && (
                  <div className="mt-2 pt-2 border-t border-slate-800 text-amber-300 font-black flex flex-col items-center gap-1">
                    <span>✨【捕獲成功】仲間になった！</span>
                    <CreatureAvatar
                      svgType={CREATURE_DATABASE[capturedFish]?.svgType || 'tuna'}
                      element={CREATURE_DATABASE[capturedFish]?.element || 'water'}
                      size={60}
                    />
                    <span>{CREATURE_DATABASE[capturedFish]?.name}</span>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => {
                soundManager.playClick();
                setBattleResult(null);
              }}
              className="w-full py-3 bg-sky-500 hover:bg-sky-600 font-black text-sm rounded-2xl transition-colors shadow-md"
            >
              拠点に戻る
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { PlayerState, PlayerCreature, Stage, ElementType, StarConditionType } from '../types';
import { STAGES_DATABASE } from '../data/stages';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';
import {
  RotateCw,
  Swords,
  Shield,
  Heart,
  Zap,
  Sparkles,
  Cookie,
  Crosshair,
  Award,
  Star,
  Lock,
  Trophy,
  Flame,
  CheckCircle2,
  XCircle,
  Coins,
  Gift,
} from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onBattleWin: (stage: Stage, capturedCreatureBaseId?: string, newStars?: [boolean, boolean, boolean]) => void;
  onBattleLose: () => void;
  onConsumeFood: (foodId: string) => void;
  onFinishColosseum?: (wavesCleared: number) => void;
  initialMode?: 'story' | 'star' | 'colosseum';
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
  onFinishColosseum,
  initialMode = 'story',
}) => {
  const [activeTabMode, setActiveTabMode] = useState<'story' | 'star' | 'colosseum'>(initialMode);

  const [selectedStage, setSelectedStage] = useState<Stage>(
    STAGES_DATABASE.find((s) => s.id === playerState.currentStageId) || STAGES_DATABASE[0]
  );
  const [isInBattle, setIsInBattle] = useState(false);
  const [isColosseumBattle, setIsColosseumBattle] = useState(false);

  // Wheel state: 6 slots array of team member instanceIds
  const [wheelSlots, setWheelSlots] = useState<(string | null)[]>([...playerState.team]);
  const [wheelRotationOffset, setWheelRotationOffset] = useState(0); // 0, 1, 2... index shifts

  // Active battle entities state
  const [teamState, setTeamState] = useState<Record<string, BattleCreatureState>>({});
  const [enemies, setEnemies] = useState<BattleCreatureState[]>([]);
  const [targetEnemyIndex, setTargetEnemyIndex] = useState<number>(0);

  // Colosseum Wave Counter
  const [colosseumWave, setColosseumWave] = useState(1);
  const [colosseumKills, setColosseumKills] = useState(0);

  // Battle metrics for Star Missions
  const battleStartTimeRef = useRef<number>(0);
  const soultimateCountRef = useRef<number>(0);
  const faintedCountRef = useRef<number>(0);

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
  const [battleResult, setBattleResult] = useState<'win' | 'lose' | 'colosseum_end' | null>(null);
  const [capturedFish, setCapturedFish] = useState<string | null>(null);
  const [achievedStars, setAchievedStars] = useState<[boolean, boolean, boolean]>([false, false, false]);

  // Character-Specific Soultimate Visual Effect Overlay
  const [activeSkillEffect, setActiveSkillEffect] = useState<{
    element: ElementType;
    creatureName: string;
    skillName: string;
  } | null>(null);

  const battleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate total stars collected across all stages
  const totalStarsCount: number = Object.values(playerState.stageStars || {}).reduce<number>((sum, stars) => {
    const list = Array.isArray(stars) ? stars : [];
    return sum + list.filter(Boolean).length;
  }, 0);

  // Get total stars collected in Star Chapter stages specifically
  const starChapterStarsCount: number = STAGES_DATABASE.filter((s) => s.isStarChapter).reduce<number>((sum, s) => {
    const stars = playerState.stageStars?.[s.id] || [false, false, false];
    return sum + (Array.isArray(stars) ? stars.filter(Boolean).length : 0);
  }, 0);

  // Star Boss Debuff Percentage (10% per Star Chapter star)
  const bossDebuffPercent = Math.min(80, starChapterStarsCount * 10);

  // Get current front 3 team instance IDs
  const getFrontThreeInstanceIds = () => {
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

  // Start Normal Stage or Star Chapter Battle
  const handleStartStageBattle = (stage: Stage) => {
    soundManager.playClick();
    setSelectedStage(stage);
    setIsColosseumBattle(false);
    battleStartTimeRef.current = Date.now();
    soultimateCountRef.current = 0;
    faintedCountRef.current = 0;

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

    // Spawn enemies
    const spawnedEnemies: BattleCreatureState[] = stage.enemies.map((eSpec, idx) => {
      const base = CREATURE_DATABASE[eSpec.baseId] || CREATURE_DATABASE['tuna_recruit'];
      const baseHp = base?.baseHp || 100;
      const baseAtk = base?.baseAtk || 20;
      const baseDef = base?.baseDef || 10;
      const baseSpd = base?.baseSpd || 15;

      const stats = {
        hp: Math.floor(baseHp * (1 + (eSpec.level - 1) * 0.15)),
        atk: Math.floor(baseAtk * (1 + (eSpec.level - 1) * 0.15)),
        def: Math.floor(baseDef * (1 + (eSpec.level - 1) * 0.15)),
        spd: Math.floor(baseSpd * (1 + (eSpec.level - 1) * 0.15)),
      };
      return {
        instanceId: `enemy_${idx}_${Date.now()}`,
        baseId: base ? eSpec.baseId : 'tuna_recruit',
        level: eSpec.level,
        exp: 0,
        maxExp: 100,
        currentHp: stats.hp,
        maxHp: stats.hp,
        stats,
        soulGauge: 0,
        friendship: 10,
        acquiredAt: Date.now(),
        attackTimer: Math.random() * 40,
      };
    });

    if (stage.boss) {
      const bossBase = CREATURE_DATABASE[stage.boss.baseId] || CREATURE_DATABASE['tuna_emperor'];
      const baseHp = bossBase?.baseHp || 200;
      const baseAtk = bossBase?.baseAtk || 50;
      const baseDef = bossBase?.baseDef || 30;
      const baseSpd = bossBase?.baseSpd || 20;

      let bossHp = Math.floor(baseHp * 2.5 * (1 + (stage.boss.level - 1) * 0.15));
      let bossAtk = Math.floor(baseAtk * 1.3 * (1 + (stage.boss.level - 1) * 0.15));

      // Apply Star Chapter Boss Debuff if applicable
      if (stage.boss.isStarBoss && bossDebuffPercent > 0) {
        const mult = (100 - bossDebuffPercent) / 100;
        bossHp = Math.max(1000, Math.floor(bossHp * mult));
        bossAtk = Math.max(100, Math.floor(bossAtk * mult));
      }

      const bossStats = {
        hp: bossHp,
        atk: bossAtk,
        def: Math.floor(baseDef * 1.3 * (1 + (stage.boss.level - 1) * 0.15)),
        spd: Math.floor(baseSpd * (1 + (stage.boss.level - 1) * 0.15)),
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

  const colosseumWaveRef = useRef<number>(1);
  useEffect(() => {
    colosseumWaveRef.current = colosseumWave;
  }, [colosseumWave]);

  // Helper to generate a single Colosseum enemy with escalating stats
  const createColosseumEnemySpec = (waveNum: number, slotIdx: number): BattleCreatureState => {
    const allBaseKeys = Object.keys(CREATURE_DATABASE);
    const randomKey = allBaseKeys[Math.floor(Math.random() * allBaseKeys.length)];
    const base = CREATURE_DATABASE[randomKey] || CREATURE_DATABASE['tuna_recruit'];

    // Steep power scaling per wave
    const growthFactor = Math.pow(1.28, Math.min(waveNum, 80)) + waveNum * 0.75;
    const level = Math.min(999, 3 + waveNum * 4 + slotIdx);

    const hp = Math.floor((base.baseHp || 100) * growthFactor * 2.2);
    const atk = Math.floor((base.baseAtk || 20) * growthFactor * 1.5);
    const def = Math.floor((base.baseDef || 10) * growthFactor * 1.2);
    const spd = Math.floor((base.baseSpd || 15) * (1 + waveNum * 0.12));

    return {
      instanceId: `colosseum_${waveNum}_${slotIdx}_${Date.now()}_${Math.random()}`,
      baseId: randomKey,
      level,
      exp: 0,
      maxExp: 100,
      currentHp: hp,
      maxHp: hp,
      stats: { hp, atk, def, spd },
      soulGauge: 0,
      friendship: 0,
      acquiredAt: Date.now(),
      attackTimer: Math.random() * 30,
    };
  };

  // Start Endless Colosseum Battle (3 enemies simultaneously)
  const handleStartColosseumBattle = () => {
    soundManager.playClick();
    setIsColosseumBattle(true);
    setColosseumWave(1);
    setColosseumKills(0);
    colosseumWaveRef.current = 1;
    battleStartTimeRef.current = Date.now();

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

    // Spawn 3 Colosseum enemies initially
    const initialEnemies = [
      createColosseumEnemySpec(1, 0),
      createColosseumEnemySpec(1, 1),
      createColosseumEnemySpec(1, 2),
    ];

    setEnemies(initialEnemies);
    setTargetEnemyIndex(0);
    setBattleLogs([`🔥 エンドレスコロシアム WAVE 1 開幕！ (強敵3体並立)`]);
    setBattleResult(null);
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
      // 1. Team Action Timer Charge & Backline HP Rest
      setTeamState((prevTeam) => {
        const nextTeam = { ...prevTeam };
        const activeFrontIds = getFrontThreeInstanceIds().filter(Boolean) as string[];

        Object.keys(nextTeam).forEach((instId) => {
          const creature = nextTeam[instId];
          if (creature.currentHp <= 0) return;

          const isFront = activeFrontIds.includes(instId);
          if (isFront) {
            creature.attackTimer += creature.stats.spd * 0.35;
          } else {
            // Heal backline
            if (creature.currentHp < creature.maxHp) {
              creature.currentHp = Math.min(
                creature.maxHp,
                creature.currentHp + Math.floor(creature.maxHp * 0.02)
              );
            }
          }
        });

        return nextTeam;
      });

      // 2. Enemy Timers Charge
      setEnemies((prevEnemies) => {
        return prevEnemies.map((enemy) => {
          if (enemy.currentHp <= 0) return enemy;
          return {
            ...enemy,
            attackTimer: enemy.attackTimer + enemy.stats.spd * 0.3,
          };
        });
      });

      // 3. Player Front Attacks
      setTeamState((currentTeam) => {
        const activeFrontIds = getFrontThreeInstanceIds().filter(Boolean) as string[];
        activeFrontIds.forEach((instId) => {
          const creature = currentTeam[instId];
          if (creature && creature.currentHp > 0 && creature.attackTimer >= 100) {
            creature.attackTimer = 0;

            setEnemies((currEnemies) => {
              if (currEnemies.length === 0) return currEnemies;
              const validIndex =
                currEnemies[targetEnemyIndex]?.currentHp > 0
                  ? targetEnemyIndex
                  : currEnemies.findIndex((e) => e.currentHp > 0);

              if (validIndex === -1) return currEnemies;

              const target = currEnemies[validIndex];
              const base = CREATURE_DATABASE[creature.baseId];
              const tBase = CREATURE_DATABASE[target.baseId];

              let giantKillingMult = 1.0;
              let giantKillingText = '';
              if (base?.rarity === 'C') {
                giantKillingMult = 2.5;
                giantKillingText = ' ⚡【下剋上ブースト!】';
              } else if (base?.rarity === 'R') {
                giantKillingMult = 1.8;
                giantKillingText = ' ✨【ジャイアントキリング!】';
              }

              const dmg = Math.max(
                5,
                Math.floor(creature.stats.atk * giantKillingMult * (100 / (100 + target.stats.def)))
              );
              soundManager.playAttackHit();

              const soulGain = base?.rarity === 'C' ? 35 : base?.rarity === 'R' ? 25 : 20;
              creature.soulGauge = Math.min(100, creature.soulGauge + soulGain);

              const updatedHp = Math.max(0, target.currentHp - dmg);
              logMessage(`💥 ${base?.name}${giantKillingText} の攻撃！ ${tBase?.name} に ${dmg} のダメージ！`);
              addFloatingText(`-${dmg}`, base?.rarity === 'C' ? '#f59e0b' : '#f87171');

              const nextEnemies = [...currEnemies];
              nextEnemies[validIndex] = { ...target, currentHp: updatedHp };

              // Check if enemy defeated
              if (updatedHp <= 0) {
                if (isColosseumBattle) {
                  soundManager.playFanfare();
                  confetti({ particleCount: 30, spread: 50 });
                  const currentW = colosseumWaveRef.current;
                  const nextW = currentW + 1;

                  setColosseumKills((k) => k + 1);
                  setColosseumWave(nextW);
                  logMessage(`🎉 敵突破！ 新しい強敵が連続参戦！ (通算撃破数を更新)`);

                  nextEnemies[validIndex] = createColosseumEnemySpec(nextW, validIndex);
                }
              }

              return nextEnemies;
            });
          }
        });
        return { ...currentTeam };
      });

      // 4. Enemy Attacks
      setEnemies((currEnemies) => {
        currEnemies.forEach((enemy) => {
          if (enemy.currentHp > 0 && enemy.attackTimer >= 100) {
            enemy.attackTimer = 0;

            setTeamState((currTeam) => {
              const activeFrontIds = getFrontThreeInstanceIds().filter(
                (id) => id && currTeam[id] && currTeam[id].currentHp > 0
              ) as string[];

              if (activeFrontIds.length === 0) return currTeam;

              const randomTargetId = activeFrontIds[Math.floor(Math.random() * activeFrontIds.length)];
              const target = currTeam[randomTargetId];
              const dmg = Math.max(5, Math.floor(enemy.stats.atk * (100 / (100 + target.stats.def))));

              target.currentHp = Math.max(0, target.currentHp - dmg);
              target.soulGauge = Math.min(100, target.soulGauge + 10);

              if (target.currentHp <= 0) {
                faintedCountRef.current += 1;
              }

              const eBase = CREATURE_DATABASE[enemy.baseId];
              const tBase = CREATURE_DATABASE[target.baseId];
              logMessage(`⚠️ Enemy ${eBase?.name} の反撃！ ${tBase?.name} に ${dmg} ダメージ！`);

              return { ...currTeam };
            });
          }
        });
        return currEnemies;
      });

      // 5. Check Team Status for Auto-Rotation / Total Wipeout
      setTeamState((currTeam) => {
        const activeFrontIds = getFrontThreeInstanceIds();
        const frontLiving = activeFrontIds.filter(
          (id) => id && currTeam[id] && currTeam[id].currentHp > 0
        );
        const totalLiving = Object.values(currTeam).filter((c) => (c as BattleCreatureState).currentHp > 0).length;

        if (frontLiving.length === 0 && totalLiving > 0) {
          setWheelRotationOffset((prev) => (prev + 1) % 6);
          soundManager.playWheelRotate();
          logMessage('🔄 前衛3体が全滅！控えメンバーが自動で前衛へ交代！');
        }

        if (totalLiving === 0 && battleResult === null) {
          if (isColosseumBattle) {
            handleTriggerColosseumEnd();
          } else {
            handleTriggerBattleLose();
          }
        }
        return currTeam;
      });

      // 6. Check Battle Win (Non-colosseum mode)
      if (!isColosseumBattle) {
        setEnemies((currEnemies) => {
          const allEnemiesDefeated = currEnemies.every((e) => e.currentHp <= 0);
          if (allEnemiesDefeated && currEnemies.length > 0 && battleResult === null) {
            handleTriggerBattleWin(currEnemies);
          }
          return currEnemies;
        });
      }
    }, 250);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [isInBattle, wheelRotationOffset, targetEnemyIndex, battleResult, isColosseumBattle, colosseumKills]);

  // Handle Stage Win
  const handleTriggerBattleWin = (finalEnemies: BattleCreatureState[]) => {
    setIsInBattle(false);
    setBattleResult('win');
    soundManager.playVictory();
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });

    // Capture check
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

    // Evaluate Star Missions
    const elapsedSecs = Math.floor((Date.now() - battleStartTimeRef.current) / 1000);
    const teamMembers = playerState.team
      .map((id) => playerState.inventory.find((c) => c.instanceId === id))
      .filter((c): c is PlayerCreature => c !== undefined);

    const stars = evaluateStarMissions(
      selectedStage,
      elapsedSecs,
      teamMembers,
      soultimateCountRef.current,
      faintedCountRef.current > 0
    );
    setAchievedStars(stars);

    onBattleWin(selectedStage, capturedId, stars);
  };

  // Evaluate Star Missions Helper
  const evaluateStarMissions = (
    stage: Stage,
    elapsedSeconds: number,
    teamMembers: PlayerCreature[],
    soultimateCount: number,
    anyFainted: boolean
  ): [boolean, boolean, boolean] => {
    if (!stage.starMissions || stage.starMissions.length < 1) {
      return [true, false, false];
    }

    const res: [boolean, boolean, boolean] = [false, false, false];

    stage.starMissions.forEach((m, idx) => {
      if (idx >= 3) return;
      let met = false;
      switch (m.type) {
        case 'clear':
          met = true;
          break;
        case 'under_time':
          met = elapsedSeconds <= (m.targetValue || 30);
          break;
        case 'r_or_lower_only':
          met = teamMembers.every((c) => {
            const base = CREATURE_DATABASE[c.baseId];
            return base && (base.rarity === 'C' || base.rarity === 'R');
          });
          break;
        case 'no_soultimate':
          met = soultimateCount === 0;
          break;
        case 'soultimate_count':
          met = soultimateCount >= (m.targetValue || 1);
          break;
        case 'mono_element':
          met = teamMembers.every((c) => {
            const base = CREATURE_DATABASE[c.baseId];
            return base && base.element === m.targetElement;
          });
          break;
        case 'no_faint':
          met = !anyFainted;
          break;
      }
      res[idx] = met;
    });

    return res;
  };

  // Handle Stage Lose
  const handleTriggerBattleLose = () => {
    setIsInBattle(false);
    setBattleResult('lose');
    onBattleLose();
  };

  // Handle Colosseum End
  const handleTriggerColosseumEnd = () => {
    setIsInBattle(false);
    setBattleResult('colosseum_end');
    soundManager.playFanfare();
    confetti({ particleCount: 100, spread: 70 });
    if (onFinishColosseum) {
      onFinishColosseum(colosseumKills);
    }
  };

  // Throw Food Treat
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

  // Mini-Game Step
  const handleMiniGameStep = () => {
    soundManager.playClick();
    if (!activeMiniGame) return;

    const nextProgress = activeMiniGame.progress + 1;
    if (nextProgress >= activeMiniGame.maxProgress) {
      soundManager.playSoultimateRelease();
      const instanceId = activeMiniGame.creatureInstanceId;
      setActiveMiniGame(null);
      soultimateCountRef.current += 1;

      setTeamState((currTeam) => {
        const c = currTeam[instanceId];
        if (!c) return currTeam;
        c.soulGauge = 0;

        const base = CREATURE_DATABASE[c.baseId];

        setActiveSkillEffect({
          element: base.element,
          creatureName: base.name,
          skillName: base.skillName,
        });
        setTimeout(() => {
          setActiveSkillEffect(null);
        }, 2200);

        if (base.skillType === 'heal') {
          let healMult = 2;
          if (base.rarity === 'C') healMult = 5;
          else if (base.rarity === 'R') healMult = 3.5;

          Object.keys(currTeam).forEach((id) => {
            currTeam[id].currentHp = Math.min(
              currTeam[id].maxHp,
              currTeam[id].currentHp + c.stats.atk * healMult
            );
          });
          logMessage(`✨ 必殺技発動！ 【${base.skillName}】 味方全体のHPが大回復！`);
          addFloatingText('全快!', '#34d399');
        } else {
          let skillMult = 2.5;
          if (base.rarity === 'C') skillMult = 6.0;
          else if (base.rarity === 'R') skillMult = 4.0;

          setEnemies((prevEnemies) => {
            let defeatedCount = 0;
            const nextEnemies = prevEnemies.map((e) => {
              if (e.currentHp <= 0) return e;
              const skillDmg = Math.floor(c.stats.atk * skillMult);
              addFloatingText(`🔥 必殺技 -${skillDmg}`, '#f43f5e');
              const updatedHp = Math.max(0, e.currentHp - skillDmg);
              if (updatedHp <= 0) {
                defeatedCount++;
              }
              return { ...e, currentHp: updatedHp };
            });

            if (isColosseumBattle && defeatedCount > 0) {
              soundManager.playFanfare();
              confetti({ particleCount: 50, spread: 70 });
              let currentW = colosseumWaveRef.current;

              const replacedEnemies = nextEnemies.map((e, idx) => {
                if (e.currentHp <= 0) {
                  currentW += 1;
                  return createColosseumEnemySpec(currentW, idx);
                }
                return e;
              });

              setColosseumKills((k) => k + defeatedCount);
              setColosseumWave(currentW);
              logMessage(`⚡ 必殺技で ${defeatedCount} 体撃破！ 新たなWAVEの強敵が乱入！`);
              return replacedEnemies;
            }

            return nextEnemies;
          });
          logMessage(`⚡ 必殺技発動！ 【${base.skillName}】 敵全体に超絶爆発ダメージ！！`);
        }

        return { ...currTeam };
      });
    } else {
      setActiveMiniGame({ ...activeMiniGame, progress: nextProgress });
    }
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-3.5">
      {/* Mode Navigation Tabs (When not in active battle) */}
      {!isInBattle && battleResult === null && (
        <div className="space-y-3">
          {/* Level Cap Indicator Header */}
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl p-2.5 flex items-center justify-between text-xs text-amber-200">
            <span className="font-extrabold flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" />
              現在の最大レベル上限: <span className="text-amber-400 font-black text-sm">Lv.{playerState.maxLevelCap || 10}</span>
            </span>
            <span className="text-[10px] text-slate-400">各章クリアで上限開放</span>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs font-black">
            <button
              onClick={() => setActiveTabMode('story')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                activeTabMode === 'story'
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🌊 クエスト
            </button>
            <button
              onClick={() => setActiveTabMode('star')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                activeTabMode === 'star'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ⭐ ★章 (裏)
            </button>
            <button
              onClick={() => setActiveTabMode('colosseum')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                activeTabMode === 'colosseum'
                  ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🔥 コロシアム
            </button>
          </div>

          {/* STORY STAGES TAB */}
          {activeTabMode === 'story' && (
            <div className="space-y-2.5">
              <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-black text-sky-400 flex items-center gap-1.5">
                    <Swords className="w-4 h-4" /> 海洋ノーマルステージ
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    ★(星)ミッションをクリアして報酬と★章挑戦権をゲット！
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {totalStarsCount}
                  </span>
                </div>
              </div>

              {STAGES_DATABASE.filter((s) => !s.isStarChapter).map((stage) => {
                const isRaid = stage.id.includes('raid');
                const isReleaseMemorial = stage.id.includes('release_memorial');
                const stars = playerState.stageStars?.[stage.id] || [false, false, false];

                return (
                  <div
                    key={stage.id}
                    className={`p-3.5 rounded-3xl border transition-all ${
                      isReleaseMemorial
                        ? 'bg-gradient-to-r from-amber-950 via-slate-900 to-red-950 border-amber-400 text-white shadow-lg animate-pulse-subtle'
                        : isRaid
                        ? 'bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 border-purple-500/50 text-white'
                        : 'bg-slate-900 border-slate-800 text-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isReleaseMemorial
                            ? 'bg-amber-500 text-slate-950 border-amber-300 font-extrabold'
                            : 'bg-sky-950 text-sky-300 border-sky-800'
                        }`}>
                          {stage.area}
                        </span>
                        <h3 className={`text-sm font-black mt-1 ${isReleaseMemorial ? 'text-amber-300 text-base' : 'text-sky-200'}`}>
                          {stage.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">推奨Lv.{stage.recommendedLevel}</p>
                      </div>

                      <button
                        onClick={() => handleStartStageBattle(stage)}
                        className={`py-2 px-3.5 rounded-2xl active:scale-95 text-white font-black text-xs shadow-md transition-all flex items-center gap-1 ${
                          isReleaseMemorial
                            ? 'bg-gradient-to-r from-amber-500 to-red-500 text-slate-950 hover:brightness-110 shadow-amber-500/30 font-black'
                            : 'bg-sky-600 hover:bg-sky-500'
                        }`}
                      >
                        <Swords className="w-4 h-4" /> 出撃
                      </button>
                    </div>

                    {/* Star Missions Progress */}
                    {stage.starMissions && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1">
                        <div className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400" /> ステージ★ミッション:
                        </div>
                        <div className="grid grid-cols-1 gap-1 text-[11px]">
                          {stage.starMissions.map((m, idx) => {
                            const isAchieved = stars[idx];
                            return (
                              <div
                                key={idx}
                                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg ${
                                  isAchieved ? 'text-amber-300 bg-amber-950/40 font-bold' : 'text-slate-400'
                                }`}
                              >
                                {isAchieved ? (
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                                ) : (
                                  <Star className="w-3 h-3 text-slate-600 shrink-0" />
                                )}
                                <span className="truncate">{m.description}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* STAR CHAPTER TAB */}
          {activeTabMode === 'star' && (
            <div className="space-y-2.5">
              <div className="bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 p-4 rounded-3xl border border-purple-500/60 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-amber-300 flex items-center gap-1.5">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    【★章】超極ムズ秘境
                  </h2>
                  <span className="text-xs font-black bg-purple-900/80 px-2.5 py-1 rounded-xl text-purple-200 border border-purple-500/40">
                    要 ★12個 ({totalStarsCount}/12)
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ★を集めて挑む超難関ダンジョン！ 最終ボス「魔海皇オメガクラーケン」は最初は超絶強大ですが、<span className="text-amber-300 font-bold">★章で★を集めるほどステータスが弱体化(-10%/個)</span>します！
                </p>
                <div className="p-2 bg-amber-950/60 border border-amber-500/40 rounded-xl text-xs font-bold text-amber-300 flex items-center justify-between">
                  <span>ボス弱体化デバフ効果:</span>
                  <span className="text-sm font-black text-amber-400">-{bossDebuffPercent}% 弱体化中！</span>
                </div>
              </div>

              {totalStarsCount < 12 ? (
                <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-2 text-slate-400">
                  <Lock className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-300">★章はロックされています</p>
                  <p className="text-xs">
                    ノーマルステージのミッション★をあと <span className="text-amber-400 font-bold">{12 - totalStarsCount}個</span> 集めると解放されます！
                  </p>
                </div>
              ) : (
                STAGES_DATABASE.filter((s) => s.isStarChapter).map((stage) => {
                  const stars = playerState.stageStars?.[stage.id] || [false, false, false];

                  return (
                    <div
                      key={stage.id}
                      className="p-3.5 rounded-3xl bg-slate-900 border-2 border-purple-500/40 text-white space-y-2 shadow-lg"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                            {stage.area}
                          </span>
                          <h3 className="text-sm font-black mt-1 text-amber-300">{stage.name}</h3>
                          <p className="text-[11px] text-slate-400">推奨Lv.{stage.recommendedLevel}</p>
                        </div>

                        <button
                          onClick={() => handleStartStageBattle(stage)}
                          className="py-2 px-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white font-black text-xs shadow-md transition-all flex items-center gap-1"
                        >
                          <Swords className="w-4 h-4" /> 挑戦
                        </button>
                      </div>

                      {stage.starMissions && (
                        <div className="pt-2 border-t border-slate-800 text-[11px] space-y-1">
                          {stage.starMissions.map((m, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg ${
                                stars[idx] ? 'text-amber-300 bg-amber-950/40 font-bold' : 'text-slate-400'
                              }`}
                            >
                              {stars[idx] ? (
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                              ) : (
                                <Star className="w-3 h-3 text-slate-600 shrink-0" />
                              )}
                              <span className="truncate">{m.description}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ENDLESS COLOSSEUM TAB */}
          {activeTabMode === 'colosseum' && (
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 p-4 rounded-3xl border border-red-500/60 text-white space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-amber-300 flex items-center gap-1.5">
                    <Flame className="w-5 h-5 text-red-500" />
                    エンドレスコロシアム (WAVE生還戦)
                  </h2>
                  <span className="text-xs font-black bg-red-950 px-2.5 py-1 rounded-xl text-amber-300 border border-red-500/40">
                    最高: {playerState.maxColosseumWave || 0} WAVE
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  敵を倒すと<span className="text-amber-300 font-bold">即座に次の敵が代わりに補充参戦！</span> 自チームが全滅するまでに何体倒せるかを競う無限サバイバルバトル！
                </p>

                <button
                  onClick={handleStartColosseumBattle}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-orange-600 to-amber-500 hover:from-red-500 hover:to-amber-400 active:scale-98 text-slate-950 font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-all"
                >
                  <Swords className="w-5 h-5" /> コロシアン無制限生還戦に突入！
                </button>
              </div>
            </div>
          )}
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

          {/* Enemy Stage Header */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-sky-300">
              {isColosseumBattle ? (
                <span className="text-amber-300 font-black flex items-center gap-1">
                  <Flame className="w-4 h-4 text-red-500" /> コロシアム WAVE {colosseumWave} (撃破数: {colosseumKills})
                </span>
              ) : (
                <span>{selectedStage.name}</span>
              )}
              <span className="text-[10px] text-slate-400">タップで敵をターゲット</span>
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
                      <Crosshair className="w-4 h-4 text-red-500 absolute -top-2 animate-ping" />
                    )}

                    <CreatureAvatar baseId={enemy.baseId} size="md" />

                    <span className="text-[10px] font-black mt-1 text-slate-200 truncate max-w-[80px]">
                      {eBase?.name}
                    </span>

                    {/* HP Bar */}
                    <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden mt-1 border border-slate-700">
                      <div
                        className="bg-red-500 h-full transition-all"
                        style={{ width: `${Math.max(0, (enemy.currentHp / enemy.maxHp) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-extrabold text-red-300 mt-0.5">
                      {enemy.currentHp}/{enemy.maxHp}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Log Bar */}
          <div className="bg-slate-950 p-2 rounded-xl text-[10px] text-slate-300 font-mono h-12 overflow-y-auto border border-slate-800">
            {battleLogs.map((log, index) => (
              <p key={index} className="truncate">
                {log}
              </p>
            ))}
          </div>

          {/* Active Front-line Team Row */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1 text-amber-300 font-extrabold">
                <Shield className="w-3.5 h-3.5" /> 出撃中前衛メンバー (3体)
              </span>
              <button
                onClick={() => setShowFeedModal(true)}
                className="py-1 px-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-[10px] flex items-center gap-1 shadow"
              >
                <Cookie className="w-3 h-3" /> エサでなつき度UP
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {getFrontThreeInstanceIds().map((instId, fIdx) => {
                if (!instId || !teamState[instId]) {
                  return (
                    <div
                      key={fIdx}
                      className="bg-slate-950 border border-dashed border-slate-800 rounded-2xl p-2 flex flex-col items-center justify-center text-slate-600 text-xs"
                    >
                      空きスロット
                    </div>
                  );
                }

                const cState = teamState[instId];
                const base = CREATURE_DATABASE[cState.baseId];
                const isReadySkill = cState.soulGauge >= 100;

                return (
                  <div
                    key={instId}
                    className={`p-2 rounded-2xl border flex flex-col items-center relative transition-all ${
                      cState.currentHp <= 0
                        ? 'bg-slate-950 border-slate-800 opacity-40 grayscale'
                        : isReadySkill
                        ? 'bg-gradient-to-b from-amber-950 to-slate-900 border-2 border-amber-400 ring-2 ring-amber-400/50'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <CreatureAvatar baseId={cState.baseId} size="md" />

                    <span className="text-[10px] font-black mt-1 text-slate-100 truncate max-w-[80px]">
                      {base?.name}
                    </span>

                    {/* HP Bar */}
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-1 border border-slate-700">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${Math.max(0, (cState.currentHp / cState.maxHp) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-emerald-400 font-extrabold">
                      {cState.currentHp}/{cState.maxHp}
                    </span>

                    {/* Soultimate Button */}
                    {cState.currentHp > 0 && (
                      <button
                        disabled={!isReadySkill}
                        onClick={() => handleStartSoultimateMiniGame(instId)}
                        className={`w-full mt-1.5 py-1 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition-all ${
                          isReadySkill
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 animate-pulse shadow-md hover:scale-105'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        <Zap className="w-3 h-3" /> 必殺技
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Yokai Watch Style Rotating Wheel Controls */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
            <button
              onClick={() => handleRotateWheel('left')}
              className="py-2.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-black text-xs shadow-lg flex items-center gap-1.5 flex-1 justify-center"
            >
              <RotateCw className="w-4 h-4 transform -scale-x-100" /> ホイール左回転
            </button>
            <button
              onClick={() => handleRotateWheel('right')}
              className="py-2.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-black text-xs shadow-lg flex items-center gap-1.5 flex-1 justify-center"
            >
              <RotateCw className="w-4 h-4" /> ホイール右回転
            </button>
          </div>
        </div>
      )}

      {/* Mini-Game Soultimate Trigger Overlay Modal */}
      {activeMiniGame && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-amber-300 flex items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-amber-400 animate-bounce" /> 必殺技チャージ！
            </h3>
            <p className="text-xs text-slate-300">画面を連続タップして妖気を解放せよ！</p>

            <div className="w-full bg-slate-800 h-4 rounded-full overflow-hidden border border-amber-500/50">
              <div
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all"
                style={{
                  width: `${(activeMiniGame.progress / activeMiniGame.maxProgress) * 100}%`,
                }}
              />
            </div>

            <button
              onClick={handleMiniGameStep}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-slate-950 font-black text-lg shadow-xl active:scale-95 transition-all"
            >
              🔥 連打せよ！！ ({activeMiniGame.progress}/{activeMiniGame.maxProgress})
            </button>
          </div>
        </div>
      )}

      {/* Feed Treat Modal during battle */}
      {showFeedModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-xs w-full text-white space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-black text-pink-400 flex items-center gap-1.5">
                <Cookie className="w-4 h-4" /> エサを投げてなつき度アップ
              </h3>
              <button
                onClick={() => setShowFeedModal(false)}
                className="text-slate-400 hover:text-white font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {Object.keys(FOOD_DATABASE).map((fId) => {
                const count = playerState.foods[fId] || 0;
                const fSpec = FOOD_DATABASE[fId];
                return (
                  <div
                    key={fId}
                    className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{fSpec.iconSymbol}</span>
                      <div>
                        <p className="text-xs font-bold text-slate-200">{fSpec.name}</p>
                        <p className="text-[10px] text-slate-400">所持: {count}個</p>
                      </div>
                    </div>

                    <button
                      disabled={count <= 0}
                      onClick={() => handleThrowTreatToEnemy(fId)}
                      className="py-1.5 px-3 rounded-xl bg-pink-600 disabled:bg-slate-800 text-white font-black text-xs"
                    >
                      投げる
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Battle Result Overlay Modal */}
      {battleResult && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            {battleResult === 'win' ? (
              <>
                <Award className="w-14 h-14 text-amber-400 mx-auto animate-bounce" />
                <h3 className="text-xl font-black text-amber-300">VICTORY！ 勝利達成！</h3>

                {/* Stage Clear Rewards Card */}
                {selectedStage?.rewards && (
                  <div className="bg-slate-950 p-3 rounded-2xl border border-sky-500/40 text-left space-y-1.5">
                    <p className="text-xs font-black text-sky-300 flex items-center gap-1">
                      <Gift className="w-4 h-4 text-sky-400" /> ステージ獲得報酬:
                    </p>
                    <div className="flex items-center gap-3 text-xs font-bold text-slate-200 pt-0.5">
                      <span className="flex items-center gap-1 text-amber-300">
                        <Coins className="w-3.5 h-3.5 text-amber-400" /> +{selectedStage.rewards.coins}
                      </span>
                      <span className="flex items-center gap-1 text-sky-300">
                        <Sparkles className="w-3.5 h-3.5 text-sky-400" /> +{selectedStage.rewards.pearls}
                      </span>
                      {selectedStage.rewards.foodId && FOOD_DATABASE[selectedStage.rewards.foodId] && (
                        <span className="flex items-center gap-1 text-pink-300">
                          <span>{FOOD_DATABASE[selectedStage.rewards.foodId].iconSymbol}</span>
                          +{FOOD_DATABASE[selectedStage.rewards.foodId].name} ×2
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Achieved Stars Display */}
                {selectedStage.starMissions && (
                  <div className="bg-slate-950 p-3 rounded-2xl border border-amber-500/40 space-y-1.5 text-left">
                    <p className="text-xs font-black text-amber-300 flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> ステージ★ミッション判定:
                    </p>
                    {selectedStage.starMissions.map((m, idx) => {
                      const achieved = achievedStars[idx];
                      return (
                        <div
                          key={idx}
                          className={`text-xs flex items-center gap-1.5 ${
                            achieved ? 'text-amber-300 font-bold' : 'text-slate-500'
                          }`}
                        >
                          {achieved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                          <span className="truncate">{m.description}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {capturedFish && (
                  <div className="bg-gradient-to-r from-pink-950 to-purple-950 p-3 rounded-2xl border border-pink-500/50">
                    <p className="text-xs font-black text-pink-300">
                      ✨【仲間ゲット！】 {CREATURE_DATABASE[capturedFish]?.name} の捕獲に成功！
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setBattleResult(null)}
                  className="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-sm shadow-md"
                >
                  拠点へ帰還
                </button>
              </>
            ) : battleResult === 'colosseum_end' ? (
              <>
                <Flame className="w-14 h-14 text-red-500 mx-auto animate-bounce" />
                <h3 className="text-xl font-black text-red-400">コロシアム結果発表</h3>
                <div className="p-3 bg-slate-950 rounded-2xl border border-red-500/40">
                  <p className="text-xs text-slate-400">最終到達記録</p>
                  <p className="text-2xl font-black text-amber-300 mt-1">{colosseumKills} 体撃破突破！</p>
                </div>
                <button
                  onClick={() => setBattleResult(null)}
                  className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-sm shadow-md"
                >
                  結果を確定して戻る
                </button>
              </>
            ) : (
              <>
                <XCircle className="w-14 h-14 text-red-500 mx-auto" />
                <h3 className="text-xl font-black text-red-400">DEFEAT... 敗北</h3>
                <p className="text-xs text-slate-300">陣形回転やエサやりで体制を整え再挑戦しよう！</p>
                <button
                  onClick={() => setBattleResult(null)}
                  className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-black text-sm shadow-md"
                >
                  閉じる
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { PlayerState, PlayerCreature, Stage, ElementType, StarConditionType } from '../types';
import { STAGES_DATABASE } from '../data/stages';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { CreatureAvatar } from './CreatureAvatar';
import { WorldStageMap } from './WorldStageMap';
import { soundManager } from '../utils/audio';
import { getHabitatEffectiveness, HABITAT_CONFIG } from '../utils/habitat';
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
  Compass,
  Map as MapIcon,
  List,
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
  const [stageViewMode, setStageViewMode] = useState<'map' | 'list'>('map');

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
  const teamStateRef = useRef<Record<string, BattleCreatureState>>({});
  const enemiesRef = useRef<BattleCreatureState[]>([]);

  useEffect(() => {
    teamStateRef.current = teamState;
  }, [teamState]);

  useEffect(() => {
    enemiesRef.current = enemies;
  }, [enemies]);

  // Reactive all-faint / defeat checker to guarantee immediate battle end
  useEffect(() => {
    if (!isInBattle) return;
    const assignedTeamIds = wheelSlots.filter((id): id is string => Boolean(id));
    if (assignedTeamIds.length === 0) return;

    const hasAlive = assignedTeamIds.some((id) => (teamState[id]?.currentHp ?? 0) > 0);
    if (!hasAlive) {
      setIsInBattle(false);
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
      soundManager.playDefeat();
      if (isColosseumBattle) {
        setBattleResult('colosseum_end');
        if (onFinishColosseum) onFinishColosseum(colosseumKills);
      } else {
        setBattleResult('lose');
        onBattleLose();
      }
    }
  }, [teamState, isInBattle, wheelSlots, isColosseumBattle, colosseumKills, onFinishColosseum, onBattleLose]);

  // Calculate total stars collected across all stages
  const totalStarsCount: number = Object.values(playerState.stageStars || {}).reduce<number>((sum, stars) => {
    const list = Array.isArray(stars) ? stars : [];
    return sum + list.filter(Boolean).length;
  }, 0);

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

  // Start Normal Stage Battle
  const handleStartStageBattle = (stage: Stage) => {
    soundManager.playBattleStart();
    setSelectedStage(stage);
    setIsColosseumBattle(false);
    battleStartTimeRef.current = Date.now();
    soultimateCountRef.current = 0;
    faintedCountRef.current = 0;

    // Initialize team state
    const initialTeam: Record<string, BattleCreatureState> = {};
    playerState.inventory.forEach((c) => {
      initialTeam[c.instanceId] = {
        ...c,
        currentHp: c.stats.hp,
        maxHp: c.stats.hp,
        attackTimer: Math.floor(Math.random() * 30),
      };
    });
    setTeamState(initialTeam);

    // Initialize regular enemies
    const stageEnemies: BattleCreatureState[] = stage.enemies.map((e, idx) => {
      const base = CREATURE_DATABASE[e.baseId] || CREATURE_DATABASE['tuna_recruit'];
      const maxHp = Math.floor(base.baseHp * (1 + (e.level - 1) * 0.15));
      const atk = Math.floor(base.baseAtk * (1 + (e.level - 1) * 0.15));
      const def = Math.floor(base.baseDef * (1 + (e.level - 1) * 0.15));
      const spd = base.baseSpd;

      return {
        instanceId: `enemy_${idx}_${Date.now()}`,
        baseId: e.baseId,
        level: e.level,
        exp: 0,
        maxExp: 100,
        friendship: 0,
        acquiredAt: Date.now(),
        stats: { hp: maxHp, atk, def, spd },
        currentHp: maxHp,
        maxHp,
        attackTimer: Math.floor(Math.random() * 40),
        soulGauge: 0,
      };
    });

    // Add Boss enemy
    if (stage.boss) {
      const base = CREATURE_DATABASE[stage.boss.baseId] || CREATURE_DATABASE['tuna_recruit'];
      const maxHp = Math.floor(base.baseHp * (1 + (stage.boss.level - 1) * 0.18) * 1.8);
      const atk = Math.floor(base.baseAtk * (1 + (stage.boss.level - 1) * 0.15));
      const def = Math.floor(base.baseDef * (1 + (stage.boss.level - 1) * 0.15));
      const spd = base.baseSpd;

      stageEnemies.push({
        instanceId: `boss_${Date.now()}`,
        baseId: stage.boss.baseId,
        level: stage.boss.level,
        exp: 0,
        maxExp: 100,
        friendship: 0,
        acquiredAt: Date.now(),
        stats: { hp: maxHp, atk, def, spd },
        currentHp: maxHp,
        maxHp,
        attackTimer: 20,
        soulGauge: 0,
      });
    }

    setEnemies(stageEnemies);
    setTargetEnemyIndex(0);
    setIsInBattle(true);
    setBattleLogs([`⚔️ ${stage.name} のバトルが開始された！`]);
  };

  // Helper: Colosseum Enemy generator
  const createColosseumEnemySpec = (wave: number, slotIndex: number): BattleCreatureState => {
    const allBaseKeys = Object.keys(CREATURE_DATABASE);
    const randomBaseId = allBaseKeys[Math.floor(Math.random() * allBaseKeys.length)];
    const base = CREATURE_DATABASE[randomBaseId];

    const enemyLevel = Math.max(1, wave + slotIndex * 2);
    const scalingFactor = 1 + (enemyLevel - 1) * 0.18;
    const maxHp = Math.floor(base.baseHp * scalingFactor * 1.2);
    const atk = Math.floor(base.baseAtk * scalingFactor);
    const def = Math.floor(base.baseDef * scalingFactor);
    const spd = base.baseSpd;

    return {
      instanceId: `colosseum_e_${wave}_${slotIndex}_${Date.now()}`,
      baseId: randomBaseId,
      level: enemyLevel,
      exp: 0,
      maxExp: 500,
      friendship: 0,
      acquiredAt: Date.now(),
      stats: { hp: maxHp, atk, def, spd },
      currentHp: maxHp,
      maxHp,
      attackTimer: Math.floor(Math.random() * 40),
      soulGauge: 0,
    };
  };

  // Start Endless Colosseum Battle
  const handleStartColosseum = () => {
    soundManager.playBattleStart();
    setIsColosseumBattle(true);
    setColosseumWave(1);
    setColosseumKills(0);
    battleStartTimeRef.current = Date.now();
    soultimateCountRef.current = 0;
    faintedCountRef.current = 0;

    const initialTeam: Record<string, BattleCreatureState> = {};
    playerState.inventory.forEach((c) => {
      initialTeam[c.instanceId] = {
        ...c,
        currentHp: c.stats.hp,
        maxHp: c.stats.hp,
        attackTimer: Math.floor(Math.random() * 30),
      };
    });
    setTeamState(initialTeam);

    const initialEnemies: BattleCreatureState[] = [
      createColosseumEnemySpec(1, 0),
      createColosseumEnemySpec(1, 1),
      createColosseumEnemySpec(1, 2),
    ];

    setEnemies(initialEnemies);
    setTargetEnemyIndex(0);
    setIsInBattle(true);
    setBattleLogs([`🔥 エンドレスコロシアム開幕！ WAVE 1 の3体が出現！`]);
  };

  // Rotate wheel clockwise
  const handleRotateWheel = () => {
    soundManager.playWheelSpin();
    setWheelRotationOffset((prev) => (prev + 1) % 6);
    logMessage('🔄 ルーレット回転！ 出撃メンバーを入れ替えた！');
  };

  const colosseumWaveRef = useRef(colosseumWave);
  useEffect(() => {
    colosseumWaveRef.current = colosseumWave;
  }, [colosseumWave]);

  // Main Real-Time Battle Loop
  useEffect(() => {
    if (!isInBattle || activeMiniGame || activeSkillEffect) return;

    battleIntervalRef.current = setInterval(() => {
      const currentTeam = teamStateRef.current;
      const currentEnemies = enemiesRef.current;
      const frontIds = getFrontThreeInstanceIds();

      // 1. Check Team All Defeated (Check all assigned slots in player's team)
      const assignedTeamIds = wheelSlots.filter((id): id is string => Boolean(id));
      const hasAliveTeamMember = assignedTeamIds.some(
        (instId) => (currentTeam[instId]?.currentHp ?? 0) > 0
      );

      if (!hasAliveTeamMember && assignedTeamIds.length > 0) {
        setIsInBattle(false);
        if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
        soundManager.playDefeat();
        if (isColosseumBattle) {
          setBattleResult('colosseum_end');
          if (onFinishColosseum) onFinishColosseum(colosseumKills);
        } else {
          setBattleResult('lose');
          onBattleLose();
        }
        return;
      }

      // 2. Check Enemies Defeated
      if (!isColosseumBattle && currentEnemies.length > 0 && currentEnemies.every((e) => e.currentHp <= 0)) {
        setIsInBattle(false);
        if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
        handleBattleWinProcess();
        return;
      }

      // 3. Increment Team Attack Timers & Execute Attacks
      setTeamState((prevTeam) => {
        const nextTeam = { ...prevTeam };
        frontIds.forEach((instId) => {
          if (!instId || !nextTeam[instId]) return;
          const creature = nextTeam[instId];
          if (creature.currentHp > 0) {
            const spdBonus = Math.max(1, creature.stats.spd / 12);
            creature.attackTimer = Math.min(100, creature.attackTimer + 3 * spdBonus);
          }
        });

        // Team Members Attack
        frontIds.forEach((instId) => {
          if (!instId || !nextTeam[instId]) return;
          const creature = nextTeam[instId];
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

              // Habitat 3-Way Advantage Multiplier (Sky > Land > Sea > Sky)
              const habEffect = getHabitatEffectiveness(base?.habitat || 'sea', tBase?.habitat || 'sea');

              let giantKillingMult = 1.0;
              let giantKillingText = '';
              if (base?.rarity === 'C') {
                giantKillingMult = 2.5;
                giantKillingText = ' ⚡【下剋上ブースト!】';
              } else if (base?.rarity === 'R') {
                giantKillingMult = 1.8;
                giantKillingText = ' ✨【ジャイアントキリング!】';
              }

              const rawDmg = Math.max(
                5,
                Math.floor(creature.stats.atk * giantKillingMult * habEffect.multiplier * (100 / (100 + target.stats.def)))
              );
              soundManager.playAttackHit();

              const soulGain = base?.rarity === 'C' ? 35 : base?.rarity === 'R' ? 25 : 20;
              creature.soulGauge = Math.min(100, creature.soulGauge + soulGain);

              const updatedHp = Math.max(0, target.currentHp - rawDmg);
              logMessage(`💥 ${base?.name || '仲間'}${giantKillingText}の攻撃！ ${tBase?.name || '敵'} に ${rawDmg}ダメージ！ ${habEffect.message}`);
              addFloatingText(
                `-${rawDmg} ${habEffect.relation === 'advantage' ? '💥効果抜群' : ''}`,
                habEffect.relation === 'advantage' ? '#38bdf8' : base?.rarity === 'C' ? '#f59e0b' : '#f87171'
              );

              const nextEnemies = [...currEnemies];
              nextEnemies[validIndex] = { ...target, currentHp: updatedHp };

              // Check if enemy defeated in Colosseum
              if (updatedHp <= 0 && isColosseumBattle) {
                soundManager.playFanfare();
                confetti({ particleCount: 30, spread: 50 });
                const currentW = colosseumWaveRef.current;
                const nextW = currentW + 1;

                setColosseumKills((k) => k + 1);
                setColosseumWave(nextW);
                logMessage(`🎉 敵突破！ 新しい強敵が連続参戦！ (通算撃破数を更新)`);
                nextEnemies[validIndex] = createColosseumEnemySpec(nextW, validIndex);
              }

              return nextEnemies;
            });
          }
        });
        teamStateRef.current = nextTeam;
        return nextTeam;
      });

      // 4. Increment Enemy Timers & Enemy Attacks
      setEnemies((currEnemies) => {
        const nextEnemies = [...currEnemies];
        nextEnemies.forEach((enemy) => {
          if (enemy.currentHp > 0 && enemy.attackTimer >= 100) {
            enemy.attackTimer = 0;

            const aliveFrontMembers = frontIds.filter(
              (id): id is string => id !== null && (teamStateRef.current[id]?.currentHp ?? 0) > 0
            );

            if (aliveFrontMembers.length > 0) {
              const targetId = aliveFrontMembers[Math.floor(Math.random() * aliveFrontMembers.length)];
              const targetCreature = teamStateRef.current[targetId];
              if (!targetCreature) return;

              const eBase = CREATURE_DATABASE[enemy.baseId];
              const tBase = CREATURE_DATABASE[targetCreature.baseId];

              // Habitat multiplier for enemy attack
              const habEffect = getHabitatEffectiveness(eBase?.habitat || 'sea', tBase?.habitat || 'sea');

              const dmg = Math.max(
                4,
                Math.floor(enemy.stats.atk * habEffect.multiplier * (100 / (100 + targetCreature.stats.def * 1.2)))
              );

              soundManager.playHitDamage();
              logMessage(`💢 ${eBase?.name || '敵'} の反撃！ ${tBase?.name || '仲間'} が ${dmg} 被弾！ ${habEffect.message}`);
              addFloatingText(`-${dmg}`, '#ef4444');

              setTeamState((prev) => {
                const updatedTarget = prev[targetId];
                if (!updatedTarget) return prev;
                const nextHp = Math.max(0, updatedTarget.currentHp - dmg);
                if (nextHp <= 0 && updatedTarget.currentHp > 0) {
                  faintedCountRef.current += 1;
                  logMessage(`💀 ${tBase?.name || '仲間'} は力尽きてしまった！`);
                }
                const updatedState = {
                  ...prev,
                  [targetId]: { ...updatedTarget, currentHp: nextHp },
                };
                teamStateRef.current = updatedState;
                return updatedState;
              });
            }
          } else if (enemy.currentHp > 0) {
            const spdBonus = Math.max(1, enemy.stats.spd / 12);
            enemy.attackTimer = Math.min(100, enemy.attackTimer + 2.5 * spdBonus);
          }
        });
        enemiesRef.current = nextEnemies;
        return nextEnemies;
      });
    }, 150);

    return () => {
      if (battleIntervalRef.current) clearInterval(battleIntervalRef.current);
    };
  }, [isInBattle, wheelRotationOffset, targetEnemyIndex, activeMiniGame, activeSkillEffect, isColosseumBattle]);

  // Handle Win Logic & Star Evaluations
  const handleBattleWinProcess = () => {
    soundManager.playVictory();
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });

    const battleDuration = (Date.now() - battleStartTimeRef.current) / 1000;
    const currentStars: [boolean, boolean, boolean] = [false, false, false];

    if (selectedStage.starMissions) {
      selectedStage.starMissions.forEach((m, idx) => {
        let achieved = false;
        switch (m.type) {
          case 'clear':
            achieved = true;
            break;
          case 'under_time':
            achieved = battleDuration <= (m.targetValue || 45);
            break;
          case 'no_soultimate':
            achieved = soultimateCountRef.current === 0;
            break;
          case 'soultimate_count':
            achieved = soultimateCountRef.current >= (m.targetValue || 2);
            break;
          case 'no_faint':
            achieved = faintedCountRef.current === 0;
            break;
          case 'mono_element':
            achieved = playerState.team.every((instId) => {
              if (!instId) return true;
              const c = playerState.inventory.find((inv) => inv.instanceId === instId);
              if (!c) return true;
              return CREATURE_DATABASE[c.baseId]?.element === (m.targetElement || 'water');
            });
            break;
          case 'r_or_lower_only':
            achieved = playerState.team.every((instId) => {
              if (!instId) return true;
              const c = playerState.inventory.find((inv) => inv.instanceId === instId);
              if (!c) return true;
              const rarity = CREATURE_DATABASE[c.baseId]?.rarity;
              return rarity === 'C' || rarity === 'R';
            });
            break;
          default:
            achieved = true;
        }
        currentStars[idx] = achieved;
      });
    } else {
      currentStars[0] = true;
    }

    setAchievedStars(currentStars);

    // Enemy capture chance
    let capturedId: string | null = null;
    for (const e of selectedStage.enemies) {
      if (Math.random() < (e.captureChance || 0.3)) {
        capturedId = e.baseId;
        break;
      }
    }
    setCapturedFish(capturedId);
    setBattleResult('win');

    onBattleWin(selectedStage, capturedId || undefined, currentStars);
  };

  // Trigger Mini-game for Soultimate Move
  const handleTriggerSoultimate = (instanceId: string) => {
    const c = teamState[instanceId];
    if (!c || c.soulGauge < 100 || c.currentHp <= 0) return;

    soundManager.playSkillReady();
    const miniTypes: ('tap' | 'trace' | 'spin')[] = ['tap', 'trace', 'spin'];
    const chosenType = miniTypes[Math.floor(Math.random() * miniTypes.length)];

    setActiveMiniGame({
      creatureInstanceId: instanceId,
      type: chosenType,
      progress: 0,
      maxProgress: chosenType === 'tap' ? 8 : 100,
      timeLeft: 5,
    });
  };

  // Mini-game action input
  const handleMiniGameAction = (amount: number) => {
    if (!activeMiniGame) return;
    soundManager.playClick();

    const nextProg = activeMiniGame.progress + amount;
    if (nextProg >= activeMiniGame.maxProgress) {
      executeSoultimateAttack(activeMiniGame.creatureInstanceId);
      setActiveMiniGame(null);
    } else {
      setActiveMiniGame((prev) => (prev ? { ...prev, progress: nextProg } : null));
    }
  };

  // Execute Soultimate Attack with Visuals & Damage
  const executeSoultimateAttack = (instanceId: string) => {
    const creature = teamState[instanceId];
    if (!creature) return;

    soultimateCountRef.current += 1;
    const base = CREATURE_DATABASE[creature.baseId];
    soundManager.playSoultimate();

    // Show Character Visual Banner
    setActiveSkillEffect({
      element: base?.element || 'water',
      creatureName: base?.name || 'アニマル',
      skillName: base?.skillName || '必殺技',
    });

    setTimeout(() => {
      setActiveSkillEffect(null);

      // Apply damage to all enemies
      setEnemies((currEnemies) => {
        return currEnemies.map((e) => {
          if (e.currentHp <= 0) return e;
          const eBase = CREATURE_DATABASE[e.baseId];
          const habEffect = getHabitatEffectiveness(base?.habitat || 'sea', eBase?.habitat || 'sea');

          const dmg = Math.floor(creature.stats.atk * 3.5 * habEffect.multiplier);
          const newHp = Math.max(0, e.currentHp - dmg);

          addFloatingText(`💥${dmg}`, '#f59e0b');

          if (newHp <= 0 && isColosseumBattle) {
            setColosseumKills((k) => k + 1);
            setColosseumWave((w) => w + 1);
          }

          return { ...e, currentHp: newHp };
        });
      });

      // Reset soul gauge
      setTeamState((prev) => ({
        ...prev,
        [instanceId]: { ...prev[instanceId], soulGauge: 0 },
      }));

      logMessage(`🌟【超必殺技発動!!】 ${base?.name} の「${base?.skillName}」が全敵に炸裂！`);
    }, 1200);
  };

  // Feed treat to enemy in battle
  const handleThrowTreatToEnemy = (foodId: string) => {
    const food = FOOD_DATABASE[foodId];
    if (!food || (playerState.foods[foodId] || 0) <= 0) return;

    soundManager.playFeed();
    onConsumeFood(foodId);
    setShowFeedModal(false);
    logMessage(`🍖 敵に「${food.name}」を投げた！ 好感度が大幅に上昇！`);
    addFloatingText(`❤️ 友好度UP!`, '#ec4899');
  };

  return (
    <div className="flex flex-col gap-3 max-w-lg mx-auto w-full pb-20 select-none">
      {/* View Mode Switching Header (When not in active battle) */}
      {!isInBattle && (
        <div className="space-y-2">
          {/* Main Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTabMode('story')}
              className={`py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTabMode === 'story'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" /> ストーリー
            </button>
            <button
              onClick={() => setActiveTabMode('star')}
              className={`py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTabMode === 'star'
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> ★章ダンジョン
            </button>
            <button
              onClick={() => setActiveTabMode('colosseum')}
              className={`py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                activeTabMode === 'colosseum'
                  ? 'bg-gradient-to-r from-red-500 to-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-red-400" /> コロシアム
            </button>
          </div>

          {/* Map vs List View Switcher (Only for Story mode) */}
          {activeTabMode === 'story' && (
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-slate-300 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-sky-400" /> ステージ選択
              </span>
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
                <button
                  onClick={() => setStageViewMode('map')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-all ${
                    stageViewMode === 'map'
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <MapIcon className="w-3 h-3" /> マップ
                </button>
                <button
                  onClick={() => setStageViewMode('list')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center gap-1 transition-all ${
                    stageViewMode === 'list'
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <List className="w-3 h-3" /> リスト
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. OUT-OF-BATTLE STAGE SELECTION VIEW */}
      {/* ============================================================ */}
      {!isInBattle && (
        <div className="space-y-3">
          {/* STORY MODE */}
          {activeTabMode === 'story' && (
            <>
              {stageViewMode === 'map' ? (
                /* Super Mario Bros U Style Stage Map Component */
                <WorldStageMap
                  playerState={playerState}
                  onSelectStage={(stage) => handleStartStageBattle(stage)}
                />
              ) : (
                /* Traditional List View */
                <div className="space-y-2.5">
                  {STAGES_DATABASE.filter((s) => !s.isStarChapter).map((stage) => {
                    const stars = playerState.stageStars?.[stage.id] || [false, false, false];
                    const isUnlocked =
                      stage.id === 'stage_1_1' ||
                      stage.id === 'stage_release_memorial' ||
                      playerState.clearedStages?.includes(stage.id) ||
                      STAGES_DATABASE.some(
                        (s) => s.connections?.includes(stage.id) && playerState.clearedStages?.includes(s.id)
                      );

                    return (
                      <div
                        key={stage.id}
                        className={`p-3.5 rounded-3xl border transition-all text-white space-y-2 shadow-md ${
                          isUnlocked
                            ? 'bg-slate-900 border-sky-500/40 hover:border-sky-400'
                            : 'bg-slate-950 border-slate-800 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
                              {stage.area}
                            </span>
                            <h3 className="text-sm font-black mt-1 text-slate-100">{stage.name}</h3>
                            <p className="text-[11px] text-slate-400">推奨Lv.{stage.recommendedLevel}</p>
                          </div>

                          <button
                            disabled={!isUnlocked}
                            onClick={() => handleStartStageBattle(stage)}
                            className="py-2 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 disabled:bg-slate-800 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
                          >
                            {isUnlocked ? (
                              <>
                                <Swords className="w-4 h-4" /> 出撃
                              </>
                            ) : (
                              <>
                                <Lock className="w-4 h-4" /> 未解放
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* STAR CHAPTER MODE */}
          {activeTabMode === 'star' && (
            <div className="space-y-3">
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
                  ★を集めて挑む超難関ダンジョン！ 最終ボス「神域オメガドラゴン」に挑もう！
                </p>
              </div>

              {STAGES_DATABASE.filter((s) => s.isStarChapter).map((stage) => {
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
                  </div>
                );
              })}
            </div>
          )}

          {/* COLOSSEUM MODE */}
          {activeTabMode === 'colosseum' && (
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-red-950 via-slate-900 to-amber-950 p-4 rounded-3xl border border-red-500/60 text-white space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black text-amber-300 flex items-center gap-1.5">
                    <Flame className="w-5 h-5 text-red-500" />
                    エンドレスコロシアム (同時3体出現)
                  </h2>
                  <span className="text-xs font-black bg-red-900 px-2.5 py-1 rounded-xl text-red-200 border border-red-500">
                    エンドレス
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  次々と現れる敵が同時に3体出現！ 倒すごとにレベルと強さが上がり続けるサバイバル決戦！
                </p>
                <div className="flex items-center justify-between p-2.5 bg-slate-950/80 rounded-2xl border border-slate-800">
                  <span className="text-xs text-slate-400">最高撃破記録:</span>
                  <span className="text-sm font-black text-amber-400">{playerState.colosseumHighWave || 0} 体撃破</span>
                </div>
                <button
                  onClick={handleStartColosseum}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Flame className="w-5 h-5" /> コロシアムに挑戦する！
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. IN-BATTLE SCREEN */}
      {/* ============================================================ */}
      {isInBattle && (
        <div className="space-y-3 relative">
          {/* Floating Damage & Healing text indicators */}
          {floatingTexts.map((item) => (
            <div
              key={item.id}
              style={{
                top: `35%`,
                left: `50%`,
                transform: `translate(${item.x * 3}px, ${item.y * 3}px)`,
                color: item.color,
              }}
              className="absolute pointer-events-none z-30 font-black text-base drop-shadow-md animate-bounce-gentle"
            >
              {item.text}
            </div>
          ))}

          {/* Soultimate Anime Cut-in Overlay */}
          {activeSkillEffect && (
            <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-3xl animate-scale-up p-4 text-center">
              <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-xs px-3 py-1 rounded-full shadow-lg border border-white uppercase mb-2">
                SOULTIMATE MOVE
              </div>
              <h2 className="text-2xl font-black text-white drop-shadow-md animate-pulse">
                {activeSkillEffect.skillName}
              </h2>
              <p className="text-sm font-bold text-amber-300 mt-1">
                {activeSkillEffect.creatureName} の奥義が全敵を直撃！
              </p>
            </div>
          )}

          {/* Habitat 3-Way Tri-Triangle Indicator in Battle */}
          <div className="bg-slate-950 border border-sky-500/30 rounded-2xl px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-300">
            <span className="font-black text-amber-300 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-400" /> 相性有利: 1.5倍
            </span>
            <div className="flex items-center gap-1 font-bold">
              <span className="text-amber-300">🦅空</span>
              <span className="text-slate-500">➜</span>
              <span className="text-emerald-300">🐾陸</span>
              <span className="text-slate-500">➜</span>
              <span className="text-sky-300">🌊海</span>
              <span className="text-slate-500">➜</span>
              <span className="text-amber-300">🦅空</span>
            </div>
          </div>

          {/* Enemy Arena Box */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              {isColosseumBattle ? (
                <span className="text-red-400 font-black flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-red-500 animate-bounce" />
                  コロシアム 撃破数: {colosseumKills} 体 (WAVE {colosseumWave})
                </span>
              ) : (
                <span className="text-sky-300 font-extrabold">{selectedStage.name}</span>
              )}
              <span className="text-[10px] text-slate-400">タップでターゲット変更</span>
            </div>

            {/* Enemies Row */}
            <div className="flex items-center justify-around gap-2 bg-slate-950/90 p-3 rounded-3xl border border-sky-950">
              {enemies.map((enemy, idx) => {
                const eBase = CREATURE_DATABASE[enemy.baseId] || CREATURE_DATABASE['tuna_recruit'];
                const isTargeted = idx === targetEnemyIndex;
                const isDead = enemy.currentHp <= 0;
                const hab = eBase.habitat || 'sea';
                const habConfig = HABITAT_CONFIG[hab];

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
                        ? 'bg-red-950/70 border-2 border-red-500 ring-2 ring-red-400 scale-105 shadow-xl'
                        : 'bg-slate-900 border border-slate-800'
                    } ${isDead ? 'opacity-30 grayscale' : ''}`}
                  >
                    {isTargeted && (
                      <Crosshair className="w-4 h-4 text-red-500 absolute -top-2 animate-ping" />
                    )}

                    {/* Habitat Badge */}
                    <span className="absolute -top-1.5 -right-1 text-[9px] px-1 rounded-full bg-slate-950 border border-white/20">
                      {habConfig.symbol}
                    </span>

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

          {/* Frontline Active 3 Members */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1 text-amber-300 font-extrabold">
                <Shield className="w-3.5 h-3.5" /> 出撃前衛 (3体)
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
                const hab = base?.habitat || 'sea';
                const habConfig = HABITAT_CONFIG[hab];

                return (
                  <div
                    key={instId}
                    className={`p-2 rounded-2xl border flex flex-col items-center relative transition-all ${
                      cState.currentHp <= 0
                        ? 'bg-slate-950 border-slate-800 opacity-40 grayscale'
                        : isReadySkill
                        ? 'bg-gradient-to-b from-amber-950 to-slate-900 border-2 border-amber-400 ring-2 ring-amber-400/50 shadow-lg'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    {/* Habitat Badge */}
                    <span className="absolute top-1 left-1 text-[9px] px-1 rounded bg-slate-900 border border-slate-700">
                      {habConfig.symbol}
                    </span>

                    <CreatureAvatar baseId={cState.baseId} size="sm" isAnimated={cState.currentHp > 0} />
                    <span className="text-[10px] font-black text-slate-200 mt-1 truncate max-w-[80px]">
                      {base?.name}
                    </span>

                    {/* HP Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1 border border-slate-700">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${Math.max(0, (cState.currentHp / cState.maxHp) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[8px] font-bold text-emerald-300">
                      {cState.currentHp}/{cState.maxHp}
                    </span>

                    {/* Soul Gauge Button */}
                    <button
                      disabled={!isReadySkill || cState.currentHp <= 0}
                      onClick={() => handleTriggerSoultimate(instId)}
                      className={`w-full mt-1.5 py-1 rounded-xl font-black text-[9px] transition-all flex items-center justify-center gap-0.5 ${
                        isReadySkill && cState.currentHp > 0
                          ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow-md animate-pulse active:scale-95'
                          : 'bg-slate-900 text-slate-500'
                      }`}
                    >
                      <Zap className="w-2.5 h-2.5" />
                      {isReadySkill ? '必殺技発動!' : `${cState.soulGauge}%`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Yo-kai Watch Style 6-Slot Rotation Wheel */}
          <div className="bg-slate-950 p-3 rounded-3xl border border-sky-500/30 flex items-center justify-between shadow-xl">
            <div className="flex items-center gap-2">
              <RotateCw className="w-5 h-5 text-sky-400" />
              <div>
                <p className="text-xs font-black text-white">陣形ルーレット</p>
                <p className="text-[9px] text-slate-400">回転して前衛3体を入れ替え！</p>
              </div>
            </div>

            {/* Circular Preview Dots */}
            <div className="flex items-center gap-1">
              {wheelSlots.map((instId, idx) => {
                const isActive = (idx - wheelRotationOffset + 6) % 6 < 3;
                return (
                  <div
                    key={idx}
                    className={`w-4 h-4 rounded-full border transition-all flex items-center justify-center text-[8px] font-black ${
                      isActive
                        ? 'bg-amber-400 border-white text-slate-950 scale-110'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleRotateWheel}
              className="py-2 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 active:scale-95 text-white font-black text-xs shadow-md transition-all flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 回転する
            </button>
          </div>
        </div>
      )}

      {/* Mini-Game Modal for Soultimate Move */}
      {activeMiniGame && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-amber-300">⚡ 必殺技パワー注入！</h3>
            <p className="text-xs text-slate-300">
              {activeMiniGame.type === 'tap'
                ? '連打してパワーをためろ！'
                : '画面を素早くタップしてチャージ！'}
            </p>

            <div className="w-full bg-slate-950 h-4 rounded-full overflow-hidden border border-amber-400">
              <div
                className="bg-amber-400 h-full transition-all"
                style={{
                  width: `${(activeMiniGame.progress / activeMiniGame.maxProgress) * 100}%`,
                }}
              />
            </div>

            <button
              onClick={() => handleMiniGameAction(activeMiniGame.type === 'tap' ? 1 : 25)}
              className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black text-base shadow-xl active:scale-90 mx-auto flex items-center justify-center border-4 border-white"
            >
              PUSH!
            </button>
          </div>
        </div>
      )}

      {/* Treat Feeding Modal in Battle */}
      {showFeedModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-pink-500 rounded-3xl p-5 max-w-xs w-full text-white space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-pink-300 flex items-center gap-1">
                <Cookie className="w-4 h-4" /> エサを投げてなつき度UP
              </h3>
              <button onClick={() => setShowFeedModal(false)} className="text-slate-400 text-xs">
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

      {/* Battle Result Modal */}
      {battleResult && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-400 rounded-3xl p-6 max-w-xs w-full text-center text-white space-y-4 shadow-2xl">
            {battleResult === 'win' ? (
              <>
                <Award className="w-14 h-14 text-amber-400 mx-auto animate-bounce" />
                <h3 className="text-xl font-black text-amber-300">VICTORY！ 勝利達成！</h3>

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
                          +{FOOD_DATABASE[selectedStage.rewards.foodId].name}
                        </span>
                      )}
                    </div>
                  </div>
                )}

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
                  <p className="text-2xl font-black text-amber-300 mt-1">{colosseumKills} 体撃破！</p>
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
                <p className="text-xs text-slate-300">陣形回転や三すくみ相性を活用して再挑戦しよう！</p>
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

import React, { useState, useEffect } from 'react';
import {
  loadPlayerState,
  savePlayerState,
  resetPlayerSaveData,
  createPlayerCreatureInstance,
  calculateCreatureStats,
  calculateMaxExp,
} from './utils/storage';
import { PlayerState, Stage, GachaResult, SpecialTrait } from './types';
import { CREATURE_DATABASE } from './data/creatures';
import { FOOD_DATABASE } from './data/foods';
import { STAGES_DATABASE } from './data/stages';

import { HeaderBar } from './components/HeaderBar';
import { NavigationBar, TabType } from './components/NavigationBar';
import { HomeScreen } from './components/HomeScreen';
import { BattleScreen } from './components/BattleScreen';
import { FeedingScreen } from './components/FeedingScreen';
import { FusionScreen } from './components/FusionScreen';
import { CultivationScreen } from './components/CultivationScreen';
import { GachaScreen, GachaBannerType } from './components/GachaScreen';
import { CodexScreen } from './components/CodexScreen';
import { QuestModal } from './components/QuestModal';
import { VersionModal } from './components/VersionModal';
import { CoinShopModal } from './components/CoinShopModal';
import { SellCreaturesModal } from './components/SellCreaturesModal';
import { EndlessColosseumModal } from './components/EndlessColosseumModal';

// 20 Feature Modals
import { GeneLabModal } from './components/GeneLabModal';
import { DarkAuctionModal } from './components/DarkAuctionModal';
import { RaidBattleModal } from './components/RaidBattleModal';
import { CasinoModal } from './components/CasinoModal';
import { EndlessTowerModal } from './components/EndlessTowerModal';
import { RebirthModal } from './components/RebirthModal';
import { EquipmentModal } from './components/EquipmentModal';
import { GourmetKitchenModal } from './components/GourmetKitchenModal';
import { AquariumModal } from './components/AquariumModal';
import { ExpeditionModal } from './components/ExpeditionModal';
import { PvpArenaModal } from './components/PvpArenaModal';
import { DisassemblerModal } from './components/DisassemblerModal';
import { ArtifactsModal } from './components/ArtifactsModal';
import { DevilPactModal } from './components/DevilPactModal';
import { P2pBattleModal } from './components/P2pBattleModal';

export default function App() {
  const [playerState, setPlayerState] = useState<PlayerState>(() => loadPlayerState());
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showQuestModal, setShowQuestModal] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState<boolean>(
    () => playerState.lastVersionSeen !== '2.0'
  );
  const [showCoinShopModal, setShowCoinShopModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Feature Callbacks for 20 Features
  const handleUpdateCreatureMutations = (instanceId: string, mutation: string, coinCost: number) => {
    updateState((prev) => ({
      ...prev,
      coins: prev.coins - coinCost,
      inventory: prev.inventory.map((c) => {
        if (c.instanceId === instanceId) {
          const muts = c.mutations || [];
          return {
            ...c,
            mutations: muts.includes(mutation) ? muts : [...muts, mutation],
          };
        }
        return c;
      }),
    }));
  };

  const handleWinAuction = (itemType: string, rewardValue: any, cost: number) => {
    updateState((prev) => {
      let nextCoins = prev.coins - cost;
      let nextTickets = { ...prev.tickets! };
      let nextInventory = [...prev.inventory];

      if (rewardValue.rewardType === 'ex_tickets') {
        nextTickets.exTicket += rewardValue.rewardAmount || 1;
      } else if (rewardValue.rewardType === 'coins') {
        nextCoins += rewardValue.rewardAmount || 500000;
      } else if (rewardValue.rewardType === 'creature') {
        nextInventory.push(createPlayerCreatureInstance(rewardValue.baseId, 10));
      }

      return {
        ...prev,
        coins: nextCoins,
        tickets: nextTickets,
        inventory: nextInventory,
      };
    });
  };

  const handleFinishRaidAttack = (damageDealt: number) => {
    updateState((prev) => {
      const currentHp = prev.raidBossHp ?? 2000000;
      const nextHp = Math.max(0, currentHp - damageDealt);
      const nextDamage = (prev.raidTotalDamage ?? 0) + damageDealt;
      return {
        ...prev,
        raidBossHp: nextHp,
        raidTotalDamage: nextDamage,
        coins: prev.coins + Math.floor(damageDealt / 2),
      };
    });
  };

  const handleUpdateCoins = (amount: number) => {
    updateState((prev) => ({
      ...prev,
      coins: Math.max(0, prev.coins + amount),
    }));
  };

  const handleClearTowerFloor = (floorCleared: number) => {
    updateState((prev) => ({
      ...prev,
      towerFloor: floorCleared + 1,
      towerHighFloor: Math.max(prev.towerHighFloor || 1, floorCleared + 1),
      coins: prev.coins + floorCleared * 5000,
      pearls: prev.pearls + floorCleared * 200,
    }));
  };

  const handleRebirthCreature = (instanceId: string) => {
    updateState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((c) => {
        if (c.instanceId === instanceId) {
          const currentRebirth = c.rebirthCount || 0;
          return {
            ...c,
            level: 1,
            exp: 0,
            rebirthCount: currentRebirth + 1,
          };
        }
        return c;
      }),
    }));
  };

  const handleEquipItem = (creatureInstanceId: string, slotIndex: number, equipId: string) => {
    updateState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((c) => {
        if (c.instanceId === creatureInstanceId) {
          const eq = c.equipments ? [...c.equipments] : [null, null, null];
          eq[slotIndex] = equipId;
          return { ...c, equipments: eq };
        }
        return c;
      }),
    }));
  };

  const handleCookRecipe = (expAmount: number) => {
    updateState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((c) => ({
        ...c,
        exp: c.exp + expAmount,
      })),
    }));
  };

  const handleCollectIdleCoins = (amount: number) => {
    updateState((prev) => ({
      ...prev,
      coins: prev.coins + amount,
      aquariumLastCollected: Date.now(),
    }));
  };

  const handleStartExpedition = (expName: string) => {
    updateState((prev) => ({
      ...prev,
      coins: prev.coins + 20000,
    }));
  };

  const handleWinPvpBattle = (pointsEarned: number) => {
    updateState((prev) => ({
      ...prev,
      pvpPoints: (prev.pvpPoints || 1000) + pointsEarned,
      pvpWins: (prev.pvpWins || 0) + 1,
      coins: prev.coins + 15000,
    }));
  };

  const handleDisassembleCreature = (instanceId: string) => {
    updateState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((c) => c.instanceId !== instanceId),
      tickets: {
        ...prev.tickets!,
        srTicket: (prev.tickets?.srTicket || 0) + 1,
      },
    }));
  };

  const handleUnlockArtifact = (artId: string) => {
    updateState((prev) => ({
      ...prev,
      artifactsUnlocked: [...(prev.artifactsUnlocked || []), artId],
    }));
  };

  const handleSetDevilPact = (pact: 'blood' | 'phoenix' | 'tyrant' | null) => {
    updateState((prev) => ({
      ...prev,
      devilPact: pact,
    }));
  };

  // Auto-save player state on state updates
  useEffect(() => {
    savePlayerState(playerState);
  }, [playerState]);

  // Helper to update player state smoothly
  const updateState = (updater: (prev: PlayerState) => PlayerState) => {
    setPlayerState((prev) => {
      const next = updater(prev);
      savePlayerState(next);
      return next;
    });
  };

  // Close Version Modal
  const handleCloseVersionModal = () => {
    setShowVersionModal(false);
    updateState((prev) => ({
      ...prev,
      lastVersionSeen: '2.0',
    }));
  };

  // Helper to progress quest progress
  const triggerQuestProgress = (questId: string, count = 1) => {
    updateState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => {
        if (q.id === questId) {
          return {
            ...q,
            currentCount: Math.min(q.targetCount, q.currentCount + count),
          };
        }
        return q;
      }),
    }));
  };

  // Update Team configuration
  const handleUpdateTeam = (newTeam: (string | null)[]) => {
    updateState((prev) => ({
      ...prev,
      team: newTeam,
    }));
  };

  // Battle Win Handler
  const handleBattleWin = (
    stage: Stage,
    capturedCreatureBaseId?: string,
    newStars?: [boolean, boolean, boolean]
  ) => {
    updateState((prev) => {
      let nextInventory = [...prev.inventory];
      let nextCodex = [...prev.codexCaptured];

      if (capturedCreatureBaseId) {
        const newCreature = createPlayerCreatureInstance(capturedCreatureBaseId, 1);
        nextInventory.push(newCreature);
        if (!nextCodex.includes(capturedCreatureBaseId)) {
          nextCodex.push(capturedCreatureBaseId);
        }
      }

      // Add stage rewards
      const nextCoins = prev.coins + stage.rewards.coins;
      const nextPearls = prev.pearls + stage.rewards.pearls;

      let nextFoods = { ...prev.foods };
      let nextUnlockedFoods = [...prev.unlockedFoodIds];
      let nextCodexFoods = [...prev.codexFoods];

      if (stage.rewards.foodId) {
        const fId = stage.rewards.foodId;
        nextFoods[fId] = (nextFoods[fId] || 0) + 2;
        if (!nextUnlockedFoods.includes(fId)) nextUnlockedFoods.push(fId);
        if (!nextCodexFoods.includes(fId)) nextCodexFoods.push(fId);
      }

      // Update cleared stages
      const nextClearedStages = prev.clearedStages.includes(stage.id)
        ? prev.clearedStages
        : [...prev.clearedStages, stage.id];

      // Update Stage Stars (Keep existing stars, add new ones)
      const existingStars = prev.stageStars?.[stage.id] || [false, false, false];
      const mergedStars: [boolean, boolean, boolean] = [
        existingStars[0] || (newStars ? newStars[0] : true),
        existingStars[1] || (newStars ? newStars[1] : false),
        existingStars[2] || (newStars ? newStars[2] : false),
      ];

      const nextStageStars = {
        ...prev.stageStars,
        [stage.id]: mergedStars,
      };

      // Calculate total stars collected
      const totalStarsCount = Object.values(nextStageStars).reduce((sum, s) => {
        return sum + (s ? s.filter(Boolean).length : 0);
      }, 0);

      return {
        ...prev,
        coins: nextCoins,
        pearls: nextPearls,
        inventory: nextInventory,
        codexCaptured: nextCodex,
        foods: nextFoods,
        unlockedFoodIds: nextUnlockedFoods,
        codexFoods: nextCodexFoods,
        clearedStages: nextClearedStages,
        stageStars: nextStageStars,
      };
    });

    triggerQuestProgress('q_battle_win');
    triggerQuestProgress('q_beginner_win');
    triggerQuestProgress('q_battle_win_5');

    if (stage.id === 'stage_1_3') {
      triggerQuestProgress('q_beginner_area1');
    }

    // Trigger star quest count
    updateState((prev) => {
      const totalStars = Object.values(prev.stageStars || {}).reduce((sum, s) => {
        return sum + (s ? s.filter(Boolean).length : 0);
      }, 0);

      return {
        ...prev,
        quests: prev.quests.map((q) => {
          if (q.id === 'q_beginner_stars') {
            return {
              ...q,
              currentCount: Math.min(q.targetCount, totalStars),
            };
          }
          return q;
        }),
      };
    });
  };

  // Colosseum Finish Handler
  const handleFinishColosseum = (wavesCleared: number) => {
    updateState((prev) => {
      const newMax = Math.max(prev.maxColosseumWave || 0, wavesCleared);
      const earnedCoins = wavesCleared * 3000;
      const earnedPearls = wavesCleared * 100;

      return {
        ...prev,
        maxColosseumWave: newMax,
        coins: prev.coins + earnedCoins,
        pearls: prev.pearls + earnedPearls,
      };
    });

    triggerQuestProgress('q_beginner_colosseum', wavesCleared);
  };

  // Consume food item in battle treat throw
  const handleConsumeFood = (foodId: string) => {
    updateState((prev) => ({
      ...prev,
      foods: {
        ...prev.foods,
        [foodId]: Math.max(0, (prev.foods[foodId] || 0) - 1),
      },
    }));
  };

  // Feed Creature Handler
  const handleFeedCreature = (
    instanceId: string,
    foodId: string,
    newExp: number,
    newLevel: number
  ) => {
    updateState((prev) => ({
      ...prev,
      foods: {
        ...prev.foods,
        [foodId]: Math.max(0, (prev.foods[foodId] || 0) - 1),
      },
      inventory: prev.inventory.map((c) => {
        if (c.instanceId === instanceId) {
          const base = CREATURE_DATABASE[c.baseId];
          const stats = calculateCreatureStats(c.baseId, newLevel, c.rebirthCount, c.personality, c.mutations);
          const maxExp = calculateMaxExp(newLevel, base ? base.rarity : 'C');
          return {
            ...c,
            exp: newExp,
            level: newLevel,
            maxExp,
            stats,
          };
        }
        return c;
      }),
    }));

    triggerQuestProgress('q_feed');
    triggerQuestProgress('q_beginner_feed');
    triggerQuestProgress('q_feed_10');
  };

  // Evolution Handler (第二形態覚醒)
  const handleEvolveCreature = (instanceId: string, targetBaseId: string) => {
    updateState((prev) => {
      const targetBase = CREATURE_DATABASE[targetBaseId];
      if (!targetBase) return prev;

      const sourceCreature = prev.inventory.find((c) => c.instanceId === instanceId);
      if (!sourceCreature) return prev;

      const sourceBase = CREATURE_DATABASE[sourceCreature.baseId];
      const evoReq = sourceBase?.evolutionTo;

      let nextMaterials = { ...(prev.materials || { evolutionPearl: 0, abyssStone: 0, dragonTear: 0 }) };
      if (evoReq?.reqMaterials) {
        if (evoReq.reqMaterials.evolutionPearl) {
          nextMaterials.evolutionPearl = Math.max(0, (nextMaterials.evolutionPearl || 0) - evoReq.reqMaterials.evolutionPearl);
        }
        if (evoReq.reqMaterials.abyssStone) {
          nextMaterials.abyssStone = Math.max(0, (nextMaterials.abyssStone || 0) - evoReq.reqMaterials.abyssStone);
        }
        if (evoReq.reqMaterials.dragonTear) {
          nextMaterials.dragonTear = Math.max(0, (nextMaterials.dragonTear || 0) - evoReq.reqMaterials.dragonTear);
        }
      }

      const nextInventory = prev.inventory.map((c) => {
        if (c.instanceId === instanceId) {
          const stats = calculateCreatureStats(targetBaseId, c.level, c.rebirthCount, c.personality, c.mutations);
          const maxExp = calculateMaxExp(c.level, targetBase.rarity);
          return {
            ...c,
            baseId: targetBaseId,
            stats,
            maxExp,
          };
        }
        return c;
      });

      const nextCodex = prev.codexCaptured.includes(targetBaseId)
        ? prev.codexCaptured
        : [...prev.codexCaptured, targetBaseId];

      return {
        ...prev,
        materials: nextMaterials,
        inventory: nextInventory,
        codexCaptured: nextCodex,
      };
    });
  };

  // Colosseum Milestone Rewards
  const handleColosseumReward = (waveCleared: number, rewardEggBaseId: string) => {
    updateState((prev) => {
      const newEgg = createPlayerCreatureInstance(rewardEggBaseId, 1);
      const nextCodex = prev.codexCaptured.includes(rewardEggBaseId)
        ? prev.codexCaptured
        : [...prev.codexCaptured, rewardEggBaseId];

      return {
        ...prev,
        maxColosseumWave: Math.max(prev.maxColosseumWave || 0, waveCleared),
        inventory: [...prev.inventory, newEgg],
        codexCaptured: nextCodex,
        materials: {
          evolutionPearl: (prev.materials?.evolutionPearl || 0) + 2,
          abyssStone: (prev.materials?.abyssStone || 0) + 2,
          dragonTear: (prev.materials?.dragonTear || 0) + 2,
        },
      };
    });
  };

  // Fuse / Cross-breed Evolution Handler
  const handleFuseCreatures = (
    parentAInstanceId: string,
    parentBInstanceId: string,
    newEvolvedBaseId: string,
    bonusLevel: number,
    specialTrait?: SpecialTrait
  ) => {
    updateState((prev) => {
      // Remove ingredients
      const nextInventory = prev.inventory.filter(
        (c) => c.instanceId !== parentAInstanceId && c.instanceId !== parentBInstanceId
      );

      // Create new evolved creature
      const newCreature = createPlayerCreatureInstance(newEvolvedBaseId, bonusLevel);
      if (specialTrait) {
        newCreature.specialTrait = specialTrait;
      }
      nextInventory.push(newCreature);

      // Remove from team if they were assigned
      const nextTeam = prev.team.map((id) => {
        if (id === parentAInstanceId || id === parentBInstanceId) {
          return newCreature.instanceId;
        }
        return id;
      });

      const nextCodex = [...prev.codexCaptured];
      if (!nextCodex.includes(newEvolvedBaseId)) {
        nextCodex.push(newEvolvedBaseId);
      }

      return {
        ...prev,
        inventory: nextInventory,
        team: nextTeam,
        codexCaptured: nextCodex,
      };
    });

    triggerQuestProgress('q_fusion');
    triggerQuestProgress('q_beginner_fusion');
    triggerQuestProgress('q_fusion_3');
  };

  // Sell Creatures Handler
  const handleSellCreatures = (
    instanceIds: string[],
    totalCoinsGained: number,
    totalPearlsGained: number
  ) => {
    updateState((prev) => {
      const nextInventory = prev.inventory.filter((c) => !instanceIds.includes(c.instanceId));
      const nextTeam = prev.team.map((id) => (id && instanceIds.includes(id) ? null : id));

      return {
        ...prev,
        coins: prev.coins + totalCoinsGained,
        pearls: prev.pearls + totalPearlsGained,
        inventory: nextInventory,
        team: nextTeam,
      };
    });

    triggerQuestProgress('q_sell_fish', instanceIds.length);
  };

  // Buy Creature Handler (Coin Shop)
  const handleBuyCreature = (baseId: string, coinCost: number) => {
    updateState((prev) => {
      if (prev.coins < coinCost) return prev;
      const newCreature = createPlayerCreatureInstance(baseId, 1);
      const nextCodex = prev.codexCaptured.includes(baseId)
        ? prev.codexCaptured
        : [...prev.codexCaptured, baseId];

      return {
        ...prev,
        coins: prev.coins - coinCost,
        inventory: [...prev.inventory, newCreature],
        codexCaptured: nextCodex,
      };
    });
  };

  // Cultivation Tank Start & Harvest
  const handleStartCultivation = (slotId: number, foodId: string) => {
    const foodSpec = FOOD_DATABASE[foodId];
    if (!foodSpec) return;

    updateState((prev) => ({
      ...prev,
      cultivationSlots: prev.cultivationSlots.map((slot) => {
        if (slot.id === slotId) {
          return {
            ...slot,
            foodId,
            startTime: Date.now(),
            duration: foodSpec.baseCultivateTime,
            isComplete: false,
          };
        }
        return slot;
      }),
    }));
  };

  const handleHarvestCultivation = (slotId: number) => {
    updateState((prev) => {
      const slot = prev.cultivationSlots.find((s) => s.id === slotId);
      if (!slot || !slot.foodId) return prev;

      const fId = slot.foodId;
      const foodSpec = FOOD_DATABASE[fId];
      const yieldAmt = foodSpec ? foodSpec.yieldCount : 3;

      const nextFoods = { ...prev.foods };
      nextFoods[fId] = (nextFoods[fId] || 0) + yieldAmt;

      return {
        ...prev,
        foods: nextFoods,
        cultivationSlots: prev.cultivationSlots.map((s) => {
          if (s.id === slotId) {
            return {
              ...s,
              foodId: null,
              startTime: null,
              duration: 0,
              isComplete: false,
            };
          }
          return s;
        }),
      };
    });

    triggerQuestProgress('q_cultivate');
    triggerQuestProgress('q_beginner_cultivate');
    triggerQuestProgress('q_cultivate_5');
  };

  const handleUnlockSlot = (slotId: number) => {
    if (playerState.coins < 500) return;
    updateState((prev) => ({
      ...prev,
      coins: prev.coins - 500,
      cultivationSlots: prev.cultivationSlots.map((slot) => {
        if (slot.id === slotId) {
          return { ...slot, unlocked: true };
        }
        return slot;
      }),
    }));
  };

  // Gacha Handler with Ticket Support
  const handleExecuteGacha = (count: number, bannerType: GachaBannerType = 'normal') => {
    let singleCost = 300;
    let foodThreshold = 0.3; // 30% food, 70% creature
    const isTicketPull = bannerType.startsWith('ticket_');

    let currentTickets = {
      normalTicket: playerState.tickets?.normalTicket || 0,
      srTicket: playerState.tickets?.srTicket || 0,
      exTicket: playerState.tickets?.exTicket || 0,
    };

    if (isTicketPull) {
      if (bannerType === 'ticket_sr' && currentTickets.srTicket < count) return null;
      if (bannerType === 'ticket_ex' && currentTickets.exTicket < count) return null;
      if (bannerType === 'ticket_normal' && currentTickets.normalTicket < count) return null;
    } else {
      if (bannerType === 'ex_legend') {
        singleCost = 600;
        foodThreshold = 0.1;
      } else if (bannerType === 'food_spec') {
        singleCost = 200;
        foodThreshold = 0.7;
      }
      const cost = count * singleCost;
      if (playerState.pearls < cost) return null;
    }

    const results: GachaResult[] = [];
    const allCreatureKeys = Object.keys(CREATURE_DATABASE);
    const allFoodKeys = Object.keys(FOOD_DATABASE);

    let nextInventory = [...playerState.inventory];
    let nextCodex = [...playerState.codexCaptured];
    let nextFoods = { ...playerState.foods };
    let nextUnlockedFoods = [...playerState.unlockedFoodIds];
    let nextCodexFoods = [...playerState.codexFoods];

    for (let i = 0; i < count; i++) {
      let isCreatureRoll = Math.random() > foodThreshold;
      if (bannerType === 'ticket_sr' || bannerType === 'ticket_ex') {
        isCreatureRoll = true; // 100% creature
      }

      if (isCreatureRoll) {
        let targetRarity: string = 'C';

        if (bannerType === 'ticket_ex') {
          targetRarity = 'EX';
        } else if (bannerType === 'ticket_sr') {
          const srRoll = Math.random();
          if (srRoll < 0.15) targetRarity = 'EX';
          else if (srRoll < 0.40) targetRarity = 'SSR';
          else if (srRoll < 0.70) targetRarity = 'UR';
          else targetRarity = 'SR';
        } else if (bannerType === 'ex_legend') {
          const rarityRoll = Math.random();
          if (rarityRoll < 0.08) targetRarity = 'EX';
          else if (rarityRoll < 0.20) targetRarity = 'SSR';
          else if (rarityRoll < 0.45) targetRarity = 'UR';
          else if (rarityRoll < 0.80) targetRarity = 'SR';
          else targetRarity = 'R';
        } else {
          const rarityRoll = Math.random();
          if (rarityRoll < 0.02) targetRarity = 'SSR';
          else if (rarityRoll < 0.08) targetRarity = 'UR';
          else if (rarityRoll < 0.25) targetRarity = 'SR';
          else if (rarityRoll < 0.60) targetRarity = 'R';
        }

        const matchingCreatures = allCreatureKeys.filter(
          (k) => CREATURE_DATABASE[k].rarity === targetRarity
        );
        const selectedBaseId =
          matchingCreatures[Math.floor(Math.random() * matchingCreatures.length)] ||
          allCreatureKeys[0];

        const baseSpec = CREATURE_DATABASE[selectedBaseId];
        const isNew = !nextCodex.includes(selectedBaseId);

        const instance = createPlayerCreatureInstance(selectedBaseId, 1);
        nextInventory.push(instance);
        if (isNew) nextCodex.push(selectedBaseId);

        results.push({
          type: 'creature',
          creature: baseSpec,
          isNew,
        });
      } else {
        const randomFoodId = allFoodKeys[Math.floor(Math.random() * allFoodKeys.length)];
        const foodSpec = FOOD_DATABASE[randomFoodId];
        const isNew = !nextUnlockedFoods.includes(randomFoodId);

        const amount = bannerType === 'food_spec' ? 5 : 3;
        nextFoods[randomFoodId] = (nextFoods[randomFoodId] || 0) + amount;
        if (!nextUnlockedFoods.includes(randomFoodId)) nextUnlockedFoods.push(randomFoodId);
        if (!nextCodexFoods.includes(randomFoodId)) nextCodexFoods.push(randomFoodId);

        results.push({
          type: 'food',
          food: foodSpec,
          foodAmount: amount,
          isNew,
        });
      }
    }

    updateState((prev) => {
      let nextPearls = prev.pearls;
      let nextTickets = { ...currentTickets };

      if (isTicketPull) {
        if (bannerType === 'ticket_sr') nextTickets.srTicket -= count;
        if (bannerType === 'ticket_ex') nextTickets.exTicket -= count;
        if (bannerType === 'ticket_normal') nextTickets.normalTicket -= count;
      } else {
        nextPearls -= count * singleCost;
      }

      return {
        ...prev,
        pearls: nextPearls,
        tickets: nextTickets,
        inventory: nextInventory,
        codexCaptured: nextCodex,
        foods: nextFoods,
        unlockedFoodIds: nextUnlockedFoods,
        codexFoods: nextCodexFoods,
      };
    });

    triggerQuestProgress('q_gacha');
    triggerQuestProgress('q_beginner_gacha');
    triggerQuestProgress('q_gacha_5');

    return { results, cost: isTicketPull ? 0 : count * singleCost };
  };

  // Claim Quest Reward
  const handleClaimQuest = (questId: string) => {
    updateState((prev) => {
      const quest = prev.quests.find((q) => q.id === questId);
      if (!quest || quest.isClaimed) return prev;

      let nextCoins = prev.coins;
      let nextPearls = prev.pearls;
      let nextTickets = {
        normalTicket: prev.tickets?.normalTicket || 0,
        srTicket: prev.tickets?.srTicket || 0,
        exTicket: prev.tickets?.exTicket || 0,
      };

      if (quest.rewardType === 'coins') nextCoins += quest.rewardAmount;
      if (quest.rewardType === 'pearls') nextPearls += quest.rewardAmount;
      if (quest.rewardType === 'ticket_sr') nextTickets.srTicket += quest.rewardAmount;
      if (quest.rewardType === 'ticket_ex') nextTickets.exTicket += quest.rewardAmount;
      if (quest.rewardType === 'ticket_normal') nextTickets.normalTicket += quest.rewardAmount;

      return {
        ...prev,
        coins: nextCoins,
        pearls: nextPearls,
        tickets: nextTickets,
        quests: prev.quests.map((q) => {
          if (q.id === questId) return { ...q, isClaimed: true };
          return q;
        }),
      };
    });
  };

  // Reset Save Data
  const handleResetData = () => {
    if (window.confirm('ゲームデータを最初からリセットしますか？')) {
      const fresh = resetPlayerSaveData();
      setPlayerState(fresh);
    }
  };

  // Check if any cultivation slot is complete
  const hasCultivationReady = playerState.cultivationSlots.some((slot) => {
    if (!slot.startTime || !slot.duration) return false;
    return (Date.now() - slot.startTime) / 1000 >= slot.duration;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900 font-sans antialiased selection:bg-sky-500 selection:text-white">
      {/* Top Header Bar */}
      <HeaderBar
        playerState={playerState}
        onOpenQuests={() => setShowQuestModal(true)}
        onOpenCoinShop={() => setShowCoinShopModal(true)}
        onOpenSell={() => setShowSellModal(true)}
        onResetData={handleResetData}
      />

      {/* Screen Views based on Active Tab */}
      <main className="max-w-md mx-auto">
        {activeTab === 'home' && (
          <HomeScreen
            playerState={playerState}
            onUpdateTeam={handleUpdateTeam}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenModal={(m) => setActiveModal(m)}
          />
        )}

        {activeTab === 'battle' && (
          <BattleScreen
            playerState={playerState}
            onBattleWin={handleBattleWin}
            onBattleLose={() => {}}
            onConsumeFood={handleConsumeFood}
            onFinishColosseum={handleFinishColosseum}
          />
        )}

        {activeTab === 'feed' && (
          <FeedingScreen
            playerState={playerState}
            onFeedCreature={handleFeedCreature}
            onEvolveCreature={handleEvolveCreature}
          />
        )}

        {activeTab === 'fusion' && (
          <FusionScreen
            playerState={playerState}
            onFuseCreatures={handleFuseCreatures}
          />
        )}

        {activeTab === 'cultivate' && (
          <CultivationScreen
            playerState={playerState}
            onStartCultivation={handleStartCultivation}
            onHarvestCultivation={handleHarvestCultivation}
            onUnlockSlot={handleUnlockSlot}
          />
        )}

        {activeTab === 'gacha' && (
          <GachaScreen
            playerState={playerState}
            onExecuteGacha={handleExecuteGacha}
          />
        )}

        {activeTab === 'codex' && (
          <CodexScreen playerState={playerState} />
        )}
      </main>

      {/* Version Popup Modal */}
      {showVersionModal && (
        <VersionModal onClose={handleCloseVersionModal} />
      )}

      {/* Coin Shop Modal */}
      {showCoinShopModal && (
        <CoinShopModal
          playerState={playerState}
          onBuyCreature={handleBuyCreature}
          onClose={() => setShowCoinShopModal(false)}
        />
      )}

      {/* Sell Modal */}
      {showSellModal && (
        <SellCreaturesModal
          playerState={playerState}
          onSellCreatures={handleSellCreatures}
          onClose={() => setShowSellModal(false)}
        />
      )}

      {/* Quest Modal */}
      {showQuestModal && (
        <QuestModal
          playerState={playerState}
          onClaimQuest={handleClaimQuest}
          onClose={() => setShowQuestModal(false)}
        />
      )}

      {/* 20 Feature Modals */}
      {activeModal === 'gene_lab' && (
        <GeneLabModal
          playerState={playerState}
          onUpdateMutations={handleUpdateCreatureMutations}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'dark_auction' && (
        <DarkAuctionModal
          playerState={playerState}
          onWinAuction={handleWinAuction}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'raid' && (
        <RaidBattleModal
          playerState={playerState}
          onFinishRaidAttack={handleFinishRaidAttack}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'casino' && (
        <CasinoModal
          playerState={playerState}
          onUpdateCoins={handleUpdateCoins}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'tower' && (
        <EndlessTowerModal
          playerState={playerState}
          onClearFloor={handleClearTowerFloor}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'colosseum' && (
        <EndlessColosseumModal
          playerState={playerState}
          onColosseumReward={handleColosseumReward}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'rebirth' && (
        <RebirthModal
          playerState={playerState}
          onRebirthCreature={handleRebirthCreature}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'equipment' && (
        <EquipmentModal
          playerState={playerState}
          onEquipItem={handleEquipItem}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'kitchen' && (
        <GourmetKitchenModal
          playerState={playerState}
          onCookRecipe={handleCookRecipe}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'aquarium' && (
        <AquariumModal
          playerState={playerState}
          onCollectIdleCoins={handleCollectIdleCoins}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'expedition' && (
        <ExpeditionModal
          playerState={playerState}
          onStartExpedition={handleStartExpedition}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pvp' && (
        <PvpArenaModal
          playerState={playerState}
          onWinPvpBattle={handleWinPvpBattle}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'disassembler' && (
        <DisassemblerModal
          playerState={playerState}
          onDisassembleCreature={handleDisassembleCreature}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'artifacts' && (
        <ArtifactsModal
          playerState={playerState}
          onUnlockArtifact={handleUnlockArtifact}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'devil_pact' && (
        <DevilPactModal
          playerState={playerState}
          onSetDevilPact={handleSetDevilPact}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'p2p_battle' && (
        <P2pBattleModal
          playerState={playerState}
          onRewardCoins={(amount) =>
            updateState((prev) => ({ ...prev, coins: prev.coins + amount }))
          }
          onRewardPearls={(amount) =>
            updateState((prev) => ({ ...prev, pearls: prev.pearls + amount }))
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Bottom Navigation Bar */}
      <NavigationBar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        hasCultivationReady={hasCultivationReady}
      />
    </div>
  );
}

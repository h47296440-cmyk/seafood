import React, { useState, useEffect } from 'react';
import {
  loadPlayerState,
  savePlayerState,
  resetPlayerSaveData,
  createPlayerCreatureInstance,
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
import { GachaScreen } from './components/GachaScreen';
import { CodexScreen } from './components/CodexScreen';
import { QuestModal } from './components/QuestModal';

export default function App() {
  const [playerState, setPlayerState] = useState<PlayerState>(() => loadPlayerState());
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showQuestModal, setShowQuestModal] = useState(false);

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
  const handleBattleWin = (stage: Stage, capturedCreatureBaseId?: string) => {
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

      return {
        ...prev,
        coins: nextCoins,
        pearls: nextPearls,
        inventory: nextInventory,
        codexCaptured: nextCodex,
        foods: nextFoods,
        unlockedFoodIds: nextUnlockedFoods,
        codexFoods: nextCodexFoods,
      };
    });

    triggerQuestProgress('q_battle_win');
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
          const stats = {
            hp: Math.floor(base.baseHp * (1 + (newLevel - 1) * 0.15)),
            atk: Math.floor(base.baseAtk * (1 + (newLevel - 1) * 0.15)),
            def: Math.floor(base.baseDef * (1 + (newLevel - 1) * 0.15)),
            spd: Math.floor(base.baseSpd * (1 + (newLevel - 1) * 0.15)),
          };
          return {
            ...c,
            exp: newExp,
            level: newLevel,
            stats,
          };
        }
        return c;
      }),
    }));

    triggerQuestProgress('q_feed');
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

  // Gacha Handler
  const handleExecuteGacha = (count: number, bannerType = 'normal') => {
    let singleCost = 300;
    let foodThreshold = 0.3; // 30% food, 70% creature

    if (bannerType === 'ex_legend') {
      singleCost = 600;
      foodThreshold = 0.1; // 10% food, 90% creature
    } else if (bannerType === 'food_spec') {
      singleCost = 200;
      foodThreshold = 0.7; // 70% food, 30% creature
    }

    const cost = count * singleCost;
    if (playerState.pearls < cost) return null;

    const results: GachaResult[] = [];
    const allCreatureKeys = Object.keys(CREATURE_DATABASE);
    const allFoodKeys = Object.keys(FOOD_DATABASE);

    let nextInventory = [...playerState.inventory];
    let nextCodex = [...playerState.codexCaptured];
    let nextFoods = { ...playerState.foods };
    let nextUnlockedFoods = [...playerState.unlockedFoodIds];
    let nextCodexFoods = [...playerState.codexFoods];

    for (let i = 0; i < count; i++) {
      const rollType = Math.random();
      if (rollType > foodThreshold) {
        // Creature Gacha Roll
        const rarityRoll = Math.random();
        let targetRarity: string = 'C';

        if (bannerType === 'ex_legend') {
          if (rarityRoll < 0.08) targetRarity = 'EX';
          else if (rarityRoll < 0.20) targetRarity = 'SSR';
          else if (rarityRoll < 0.45) targetRarity = 'UR';
          else if (rarityRoll < 0.80) targetRarity = 'SR';
          else targetRarity = 'R';
        } else {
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
        // Food Gacha Roll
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

    updateState((prev) => ({
      ...prev,
      pearls: prev.pearls - cost,
      inventory: nextInventory,
      codexCaptured: nextCodex,
      foods: nextFoods,
      unlockedFoodIds: nextUnlockedFoods,
      codexFoods: nextCodexFoods,
    }));

    triggerQuestProgress('q_gacha');

    return { results, cost };
  };

  // Claim Quest Reward
  const handleClaimQuest = (questId: string) => {
    updateState((prev) => {
      const quest = prev.quests.find((q) => q.id === questId);
      if (!quest || quest.isClaimed) return prev;

      let nextCoins = prev.coins;
      let nextPearls = prev.pearls;

      if (quest.rewardType === 'coins') nextCoins += quest.rewardAmount;
      if (quest.rewardType === 'pearls') nextPearls += quest.rewardAmount;

      return {
        ...prev,
        coins: nextCoins,
        pearls: nextPearls,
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
        onResetData={handleResetData}
      />

      {/* Screen Views based on Active Tab */}
      <main className="max-w-md mx-auto">
        {activeTab === 'home' && (
          <HomeScreen
            playerState={playerState}
            onUpdateTeam={handleUpdateTeam}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'battle' && (
          <BattleScreen
            playerState={playerState}
            onBattleWin={handleBattleWin}
            onBattleLose={() => {}}
            onConsumeFood={handleConsumeFood}
          />
        )}

        {activeTab === 'feed' && (
          <FeedingScreen
            playerState={playerState}
            onFeedCreature={handleFeedCreature}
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

      {/* Quest Modal */}
      {showQuestModal && (
        <QuestModal
          playerState={playerState}
          onClaimQuest={handleClaimQuest}
          onClose={() => setShowQuestModal(false)}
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

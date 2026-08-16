import React, { useState } from 'react';
import { Stage, PlayerState } from '../types';
import { STAGES_DATABASE, WORLDS_CONFIG } from '../data/stages';
import { CREATURE_DATABASE } from '../data/creatures';
import { FOOD_DATABASE } from '../data/foods';
import { HABITAT_CONFIG, getHabitatEffectiveness } from '../utils/habitat';
import { CreatureAvatar } from './CreatureAvatar';
import {
  Swords,
  Star,
  Lock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Castle,
  Flame,
  Award,
  Sparkles,
  Coins,
  Gift,
  HelpCircle,
  Compass,
} from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onSelectStage: (stage: Stage) => void;
  onViewDetails?: (stage: Stage) => void;
}

export const WorldStageMap: React.FC<Props> = ({
  playerState,
  onSelectStage,
}) => {
  const [selectedWorldId, setSelectedWorldId] = useState<string>('world_1');
  const [activeStage, setActiveStage] = useState<Stage | null>(null);
  const [showHabitatGuide, setShowHabitatGuide] = useState<boolean>(false);

  // Determine which stages are unlocked
  const isStageUnlocked = (stageId: string): boolean => {
    // 1-1, Memorial, and Pac-Man Collab 8-1 are always unlocked
    if (
      stageId === 'stage_1_1' ||
      stageId === 'stage_release_memorial' ||
      stageId === 'stage_pacman_1'
    )
      return true;

    // Find the stage
    const currentStage = STAGES_DATABASE.find((s) => s.id === stageId);
    if (!currentStage) return false;

    // If already cleared, it's unlocked
    if (playerState.clearedStages?.includes(stageId)) return true;

    // Check if any incoming stage is cleared
    const incomingStages = STAGES_DATABASE.filter((s) =>
      s.connections?.includes(stageId)
    );

    if (incomingStages.length === 0) {
      // If first stage in a world (like 2-1), check if previous world boss is cleared
      if (stageId === 'stage_2_1') return playerState.clearedStages?.includes('stage_1_4') ?? false;
      if (stageId === 'stage_3_1') return playerState.clearedStages?.includes('stage_2_4') ?? false;
      if (stageId === 'stage_4_1') return playerState.clearedStages?.includes('stage_3_4') ?? false;
      if (stageId === 'stage_5_1') return playerState.clearedStages?.includes('stage_4_4') ?? false;
      if (stageId === 'stage_6_1') return playerState.clearedStages?.includes('stage_5_3') ?? false;
      if (stageId === 'stage_7_1') return playerState.clearedStages?.includes('stage_6_3') ?? false;
      if (stageId === 'stage_pacman_1') return true;
      return false;
    }

    return incomingStages.some((inc) => playerState.clearedStages?.includes(inc.id));
  };

  const currentWorld = WORLDS_CONFIG.find((w) => w.id === selectedWorldId) || WORLDS_CONFIG[0];
  const worldStages = STAGES_DATABASE.filter((s) => s.worldId === selectedWorldId);

  // Leader creature for avatar pin on map
  const leaderInstanceId = playerState.team[0];
  const leaderCreature = playerState.inventory.find((c) => c.instanceId === leaderInstanceId);

  return (
    <div className="space-y-3 select-none">
      {/* 3-Way Habitat Tri-Triangle Header Banner */}
      <div className="bg-slate-900 border border-sky-500/30 rounded-2xl p-2.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-amber-300 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-400" /> 三すくみ相性:
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold">
              <span className="px-1.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-0.5">
                🦅空
              </span>
              <span className="text-slate-400 text-[10px]">➜</span>
              <span className="px-1.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-0.5">
                🐾陸
              </span>
              <span className="text-slate-400 text-[10px]">➜</span>
              <span className="px-1.5 py-0.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 flex items-center gap-0.5">
                🌊海
              </span>
              <span className="text-slate-400 text-[10px]">➜</span>
              <span className="px-1.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                🦅
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowHabitatGuide(!showHabitatGuide)}
            className="text-[10px] text-sky-400 hover:text-sky-300 bg-sky-950 px-2 py-1 rounded-xl border border-sky-800 flex items-center gap-1"
          >
            <HelpCircle className="w-3 h-3" /> 倍率解説
          </button>
        </div>

        {showHabitatGuide && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-800 text-[11px] text-slate-300 space-y-1 bg-slate-950/60 p-2 rounded-xl">
            <p className="font-bold text-amber-300">💥 有利相性攻撃: ダメージ <span className="text-emerald-400 font-black">1.5倍</span> & 被ダメージ <span className="text-emerald-400 font-black">0.75倍</span></p>
            <p className="text-slate-400">不利相性は 0.75倍。敵の生息タイプに合わせてチームを入れ替えよう！</p>
          </div>
        )}
      </div>

      {/* World Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
        {WORLDS_CONFIG.map((w, idx) => {
          const isSelected = w.id === selectedWorldId;
          const isUnlocked = idx === 0 || (STAGES_DATABASE.find(s => s.worldId === WORLDS_CONFIG[idx - 1].id && s.isBossStage) ? (playerState.clearedStages?.includes(STAGES_DATABASE.find(s => s.worldId === WORLDS_CONFIG[idx - 1].id && s.isBossStage)!.id) ?? false) : false);

          return (
            <button
              key={w.id}
              onClick={() => setSelectedWorldId(w.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                isSelected
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md scale-105 border border-sky-300/40'
                  : isUnlocked
                  ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:text-white'
                  : 'bg-slate-950 text-slate-500 border border-slate-800/50 opacity-70'
              }`}
            >
              <span>{w.name.split(':')[0]}</span>
              {!isUnlocked && <Lock className="w-3 h-3 text-slate-500" />}
            </button>
          );
        })}
      </div>

      {/* Main Mario U Interactive Stage Map Board */}
      <div className={`relative w-full h-[320px] rounded-3xl overflow-hidden border-2 border-sky-500/40 shadow-2xl bg-gradient-to-b ${currentWorld.bgGradient}`}>
        {/* World Header Info inside Map */}
        <div className="absolute top-2.5 left-3 right-3 z-10 flex items-center justify-between bg-slate-950/70 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10 text-white">
          <div>
            <h3 className="text-xs font-black text-sky-300">{currentWorld.name}</h3>
            <p className="text-[10px] text-slate-300">{currentWorld.subTitle}</p>
          </div>
          <span className="text-[11px] font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-xl border border-amber-500/30 flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400" />
            {worldStages.reduce((acc, st) => {
              const stars = playerState.stageStars?.[st.id] || [false, false, false];
              return acc + stars.filter(Boolean).length;
            }, 0)} / {worldStages.length * 3}
          </span>
        </div>

        {/* Decorative Grid / Island Terrain Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Mario U Connecting Stage Paths (Connecting lines) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <defs>
            <linearGradient id="pathGradientActive" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
            <filter id="glowPath" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {worldStages.map((stage) => {
            if (!stage.pos || !stage.connections) return null;
            return stage.connections.map((targetId) => {
              const targetStage = STAGES_DATABASE.find((s) => s.id === targetId);
              if (!targetStage || !targetStage.pos) return null;

              // Only render connections within the same world
              if (targetStage.worldId !== selectedWorldId) return null;

              const isCleared = playerState.clearedStages?.includes(stage.id);

              return (
                <g key={`${stage.id}-${targetId}`}>
                  {/* Outer Shadow Path */}
                  <line
                    x1={`${stage.pos.x}%`}
                    y1={`${stage.pos.y}%`}
                    x2={`${targetStage.pos.x}%`}
                    y2={`${targetStage.pos.y}%`}
                    stroke="#020617"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  {/* Main Path Line */}
                  <line
                    x1={`${stage.pos.x}%`}
                    y1={`${stage.pos.y}%`}
                    x2={`${targetStage.pos.x}%`}
                    y2={`${targetStage.pos.y}%`}
                    stroke={isCleared ? 'url(#pathGradientActive)' : '#475569'}
                    strokeWidth={isCleared ? '5' : '3.5'}
                    strokeDasharray={isCleared ? 'none' : '6,6'}
                    strokeLinecap="round"
                    filter={isCleared ? 'url(#glowPath)' : undefined}
                  />
                  {/* Flowing Dots on Cleared Path */}
                  {isCleared && (
                    <circle
                      cx={`${(stage.pos.x + targetStage.pos.x) / 2}%`}
                      cy={`${(stage.pos.y + targetStage.pos.y) / 2}%`}
                      r="3"
                      fill="#fde047"
                      className="animate-ping"
                    />
                  )}
                </g>
              );
            });
          })}
        </svg>

        {/* Stage Nodes (Interactive Spots) */}
        <div className="absolute inset-0 w-full h-full z-10">
          {worldStages.map((stage) => {
            const unlocked = isStageUnlocked(stage.id);
            const cleared = playerState.clearedStages?.includes(stage.id);
            const stars = playerState.stageStars?.[stage.id] || [false, false, false];
            const starCount = stars.filter(Boolean).length;
            const isSelected = activeStage?.id === stage.id;
            const isBoss = stage.isBossStage;

            const posX = stage.pos?.x ?? 50;
            const posY = stage.pos?.y ?? 50;

            // Representative enemy for icon
            const enemyBase = CREATURE_DATABASE[stage.enemies[0]?.baseId || 'tuna_recruit'];
            const bossBase = stage.boss?.baseId ? CREATURE_DATABASE[stage.boss.baseId] : enemyBase;
            const habitat = bossBase?.habitat || 'sea';
            const habitatConfig = HABITAT_CONFIG[habitat];

            return (
              <div
                key={stage.id}
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute flex flex-col items-center"
              >
                {/* Active Player Pin on Selected Stage */}
                {isSelected && leaderCreature && (
                  <div className="absolute -top-12 z-20 flex flex-col items-center animate-bounce-gentle">
                    <div className="bg-amber-400 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded-full shadow-lg border border-white whitespace-nowrap">
                      出撃待機中
                    </div>
                    <div className="w-9 h-9 rounded-full bg-slate-900 border-2 border-amber-400 shadow-xl overflow-hidden flex items-center justify-center -mt-1">
                      <CreatureAvatar baseId={leaderCreature.baseId} size={32} />
                    </div>
                    <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-amber-400" />
                  </div>
                )}

                {/* Stage Node Button */}
                <button
                  onClick={() => {
                    if (unlocked) {
                      setActiveStage(stage);
                    }
                  }}
                  disabled={!unlocked}
                  className={`relative rounded-2xl p-1.5 transition-all duration-200 ${
                    !unlocked
                      ? 'bg-slate-800/80 border border-slate-700 opacity-60 cursor-not-allowed scale-90'
                      : isSelected
                      ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 scale-110 shadow-lg ring-4 ring-amber-400/50'
                      : cleared
                      ? 'bg-slate-900/90 text-white border-2 border-sky-400 shadow-md hover:scale-105'
                      : 'bg-gradient-to-tr from-sky-600 to-blue-500 text-white shadow-lg animate-pulse hover:scale-105'
                  } ${isBoss ? 'w-13 h-13' : 'w-11 h-11'} flex items-center justify-center`}
                >
                  {/* Habitat Small Badge on Node */}
                  <span className="absolute -top-1.5 -right-1.5 text-[10px] w-4 h-4 rounded-full bg-slate-950 flex items-center justify-center border border-white/30 shadow">
                    {habitatConfig.symbol}
                  </span>

                  {/* Icon content */}
                  {!unlocked ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : isBoss ? (
                    <Castle className={`w-6 h-6 ${isSelected ? 'text-slate-950' : 'text-amber-300'}`} />
                  ) : cleared ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Swords className="w-5 h-5 text-white" />
                  )}

                  {/* Star count pill under node */}
                  {cleared && (
                    <div className="absolute -bottom-2 bg-slate-950/90 border border-amber-400/50 rounded-full px-1 py-0.2 flex items-center gap-0.5 text-[8px] font-black text-amber-300">
                      <Star className="w-2.5 h-2.5 fill-amber-400" /> {starCount}
                    </div>
                  )}
                </button>

                {/* Stage Short Name Label */}
                <div className="mt-2 text-center pointer-events-none">
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.5 rounded-lg whitespace-nowrap shadow-md ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 font-extrabold'
                        : 'bg-slate-950/80 text-white border border-white/10'
                    }`}
                  >
                    {stage.name.split(' ')[0]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Detail Panel (Popup Card) */}
      {activeStage && (
        <div className="bg-slate-900 border-2 border-sky-500/50 rounded-3xl p-4 shadow-xl text-white space-y-3 animate-scale-up">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800">
                {activeStage.area}
              </span>
              <h3 className="text-base font-black text-sky-200 mt-1 flex items-center gap-1.5">
                {activeStage.isBossStage && <Castle className="w-4 h-4 text-amber-400" />}
                {activeStage.name}
              </h3>
              <p className="text-xs text-slate-400">推奨Lv: <span className="font-bold text-amber-300">Lv.{activeStage.recommendedLevel}</span></p>
            </div>

            {/* Stage Stars */}
            <div className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-2xl border border-slate-800">
              {[0, 1, 2].map((idx) => {
                const isAchieved = playerState.stageStars?.[activeStage.id]?.[idx];
                return (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      isAchieved ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Enemies & Boss Habitat Advantage Preview */}
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800 space-y-1.5">
            <p className="text-[11px] font-bold text-slate-300 flex items-center justify-between">
              <span>登場する敵生物:</span>
              <span className="text-[10px] text-slate-400">相性を突いて大ダメージ！</span>
            </p>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {activeStage.enemies.map((enemy, idx) => {
                const base = CREATURE_DATABASE[enemy.baseId] || CREATURE_DATABASE['tuna_recruit'];
                const hab = base.habitat || 'sea';
                const habConfig = HABITAT_CONFIG[hab];

                return (
                  <div key={idx} className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800 shrink-0">
                    <CreatureAvatar baseId={enemy.baseId} size={24} />
                    <div className="text-[10px]">
                      <span className="font-bold text-slate-200">{base.name}</span>
                      <span className={`ml-1 text-[9px] px-1 py-0.2 rounded border ${habConfig.badgeClass}`}>
                        {habConfig.symbol} {habConfig.name}
                      </span>
                    </div>
                  </div>
                );
              })}

              {activeStage.boss && (
                <div className="flex items-center gap-1.5 bg-red-950/50 px-2 py-1 rounded-xl border border-red-500/40 shrink-0">
                  <CreatureAvatar baseId={activeStage.boss.baseId} size={26} />
                  <div className="text-[10px]">
                    <span className="font-black text-red-300">BOSS</span>
                    <span className="text-slate-300 ml-1">Lv.{activeStage.boss.level}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Rewards info */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 bg-slate-950/60 p-2 rounded-xl">
            <span className="text-slate-400 flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 text-sky-400" /> クリア報酬:
            </span>
            <div className="flex items-center gap-2.5">
              <span className="flex items-center gap-1 text-amber-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" /> +{activeStage.rewards.coins}
              </span>
              <span className="flex items-center gap-1 text-sky-300">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" /> +{activeStage.rewards.pearls}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => onSelectStage(activeStage)}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-black text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Swords className="w-5 h-5" /> このステージに出撃！
          </button>
        </div>
      )}
    </div>
  );
};

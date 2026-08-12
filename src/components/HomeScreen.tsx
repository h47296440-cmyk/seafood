import React, { useState } from 'react';
import { PlayerState, PlayerCreature } from '../types';
import { CREATURE_DATABASE } from '../data/creatures';
import { CreatureCard } from './CreatureCard';
import { CreatureAvatar } from './CreatureAvatar';
import { Shield, Zap, Sparkles, Swords, Utensils, Dna, RotateCw, Heart } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface Props {
  playerState: PlayerState;
  onUpdateTeam: (newTeam: (string | null)[]) => void;
  onNavigateTab: (tab: 'battle' | 'feed' | 'fusion' | 'gacha') => void;
  onOpenModal: (modalName: string) => void;
}

export const HomeScreen: React.FC<Props> = ({
  playerState,
  onUpdateTeam,
  onNavigateTab,
  onOpenModal,
}) => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [activeDetailCreature, setActiveDetailCreature] = useState<PlayerCreature | null>(() => {
    const leadId = playerState.team[0];
    return playerState.inventory.find((c) => c.instanceId === leadId) || playerState.inventory[0] || null;
  });

  const getCreatureByInstanceId = (id: string | null) => {
    if (!id) return null;
    return playerState.inventory.find((c) => c.instanceId === id) || null;
  };

  const leadCreature = activeDetailCreature;
  const leadBase = leadCreature ? CREATURE_DATABASE[leadCreature.baseId] : null;

  const handleSelectSlotForSwap = (slotIdx: number) => {
    soundManager.playClick();
    setSelectedSlotIndex(slotIdx);
  };

  const handleAssignToSlot = (instanceId: string) => {
    if (selectedSlotIndex === null) return;
    soundManager.playClick();

    const newTeam = [...playerState.team];
    // Check if creature is already in another slot
    const existingIdx = newTeam.indexOf(instanceId);
    if (existingIdx !== -1) {
      // Swap slots
      newTeam[existingIdx] = newTeam[selectedSlotIndex];
    }
    newTeam[selectedSlotIndex] = instanceId;
    onUpdateTeam(newTeam);
    setSelectedSlotIndex(null);
  };

  const handleClearSlot = (slotIdx: number) => {
    soundManager.playClick();
    const newTeam = [...playerState.team];
    newTeam[slotIdx] = null;
    onUpdateTeam(newTeam);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Featured Lead Showcase */}
      {leadCreature && leadBase && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 p-4 text-white border border-sky-800/50 shadow-xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start justify-between relative z-10">
            <div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                リーダー海洋生物
              </span>
              <h2 className="text-xl font-black mt-1 text-white flex items-center gap-1.5">
                {leadBase.name}
              </h2>
              <p className="text-xs text-sky-200">{leadBase.title}</p>
            </div>
            <div className="text-right">
              <span className="text-sm font-black bg-sky-500 text-white px-2.5 py-1 rounded-2xl shadow-sm">
                Lv.{leadCreature.level}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-around my-3 relative z-10">
            <CreatureAvatar svgType={leadBase.svgType} element={leadBase.element} size={110} isAnimated />
            <div className="space-y-1.5 text-xs bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-sky-800/60 min-w-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><Heart className="w-3 h-3 text-red-400" /> HP:</span>
                <span className="font-extrabold text-red-300">{leadCreature.stats.hp}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><Zap className="w-3 h-3 text-amber-400" /> 攻撃:</span>
                <span className="font-extrabold text-amber-300">{leadCreature.stats.atk}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><Shield className="w-3 h-3 text-blue-400" /> 防御:</span>
                <span className="font-extrabold text-blue-300">{leadCreature.stats.def}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1"><Sparkles className="w-3 h-3 text-purple-400" /> 素早さ:</span>
                <span className="font-extrabold text-purple-300">{leadCreature.stats.spd}</span>
              </div>
            </div>
          </div>

          {/* Soultimate Skill Preview */}
          <div className="p-2.5 rounded-2xl bg-sky-900/40 border border-sky-700/50 text-xs">
            <span className="font-bold text-sky-300">必殺技: </span>
            <span className="font-black text-amber-300">{leadBase.skillName}</span>
            <p className="text-[11px] text-sky-100 mt-0.5">{leadBase.skillDesc}</p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onNavigateTab('battle')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md active:scale-95 transition-transform"
        >
          <Swords className="w-6 h-6 mb-1" />
          <span className="text-xs font-black">いざ出撃！</span>
        </button>
        <button
          onClick={() => onNavigateTab('feed')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md active:scale-95 transition-transform"
        >
          <Utensils className="w-6 h-6 mb-1" />
          <span className="text-xs font-black">エサやり</span>
        </button>
        <button
          onClick={() => onNavigateTab('fusion')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md active:scale-95 transition-transform"
        >
          <Dna className="w-6 h-6 mb-1" />
          <span className="text-xs font-black">掛け合わせ</span>
        </button>
      </div>

      {/* Yo-kai Style Wheel Team Setup (前衛3体 & 後衛3体) */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <RotateCw className="w-5 h-5 text-sky-600" />
            <h3 className="text-base font-black text-slate-800">バトルホイール陣形 (6体)</h3>
          </div>
          <span className="text-xs text-slate-500 font-bold">前衛:出撃 / 後衛:控機</span>
        </div>

        {/* Front Line (0, 1, 2) */}
        <div>
          <span className="text-xs font-black text-sky-600 mb-1.5 block">⚔️ 前衛アタッカー (メイン3体)</span>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((slotIdx) => {
              const creature = getCreatureByInstanceId(playerState.team[slotIdx]);
              const base = creature ? CREATURE_DATABASE[creature.baseId] : null;
              const isSelectedSlot = selectedSlotIndex === slotIdx;

              return (
                <div
                  key={slotIdx}
                  onClick={() => handleSelectSlotForSwap(slotIdx)}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all cursor-pointer min-h-[90px] ${
                    isSelectedSlot
                      ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-300'
                      : creature
                      ? 'border-sky-200 bg-sky-50/50 hover:border-sky-400'
                      : 'border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  {creature && base ? (
                    <>
                      <CreatureAvatar svgType={base.svgType} element={base.element} size={48} />
                      <span className="text-[11px] font-black text-slate-800 truncate w-full text-center mt-1">
                        {base.name}
                      </span>
                      <span className="text-[10px] font-bold text-sky-600">Lv.{creature.level}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearSlot(slotIdx);
                        }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-slate-200 hover:bg-red-500 hover:text-white text-slate-600 rounded-full text-[10px] font-black flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">+ 前衛枠</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Back Line (3, 4, 5) */}
        <div>
          <span className="text-xs font-black text-purple-600 mb-1.5 block">🛡️ 後衛サブメンバー (控え3体)</span>
          <div className="grid grid-cols-3 gap-2">
            {[3, 4, 5].map((slotIdx) => {
              const creature = getCreatureByInstanceId(playerState.team[slotIdx]);
              const base = creature ? CREATURE_DATABASE[creature.baseId] : null;
              const isSelectedSlot = selectedSlotIndex === slotIdx;

              return (
                <div
                  key={slotIdx}
                  onClick={() => handleSelectSlotForSwap(slotIdx)}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all cursor-pointer min-h-[90px] ${
                    isSelectedSlot
                      ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-300'
                      : creature
                      ? 'border-purple-200 bg-purple-50/50 hover:border-purple-400'
                      : 'border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  {creature && base ? (
                    <>
                      <CreatureAvatar svgType={base.svgType} element={base.element} size={48} />
                      <span className="text-[11px] font-black text-slate-800 truncate w-full text-center mt-1">
                        {base.name}
                      </span>
                      <span className="text-[10px] font-bold text-purple-600">Lv.{creature.level}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearSlot(slotIdx);
                        }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-slate-200 hover:bg-red-500 hover:text-white text-slate-600 rounded-full text-[10px] font-black flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">+ 後衛枠</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inventory Modal / Picker when Slot selected */}
      {selectedSlotIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white rounded-3xl p-4 w-full max-w-md max-h-[80vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-base font-black text-slate-800">
                枠 #{selectedSlotIndex + 1} に配置する海洋生物を選択
              </h3>
              <button
                onClick={() => setSelectedSlotIndex(null)}
                className="text-slate-400 hover:text-slate-600 font-black text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {playerState.inventory.map((c) => {
                const isInTeam = playerState.team.includes(c.instanceId);
                return (
                  <CreatureCard
                    key={c.instanceId}
                    creature={c}
                    compact
                    isSelected={playerState.team[selectedSlotIndex] === c.instanceId}
                    onClick={() => handleAssignToSlot(c.instanceId)}
                    actionButtonLabel={isInTeam ? '配置中 (入替)' : 'このキャラを入れる'}
                    onActionButtonClick={() => handleAssignToSlot(c.instanceId)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Special Facilities (転生 & バフ機能) */}
      <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 p-4 rounded-3xl border border-sky-500/40 text-white shadow-lg space-y-3">
        <div className="flex items-center justify-between border-b border-sky-500/30 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="p-1.5 bg-sky-900 rounded-xl text-base">✨</span>
            <h3 className="text-sm font-black text-sky-200">特殊施設 & 限界突破</h3>
          </div>
          <span className="text-[10px] font-extrabold bg-sky-900 text-sky-200 px-2 py-0.5 rounded-full border border-sky-700">
            特別強化中
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => onOpenModal('rebirth')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-900 to-indigo-900 border border-sky-400/50 hover:border-sky-300 flex flex-col items-center justify-center text-center transition-all active:scale-95 shadow-md group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">♻️</span>
            <span className="text-xs font-black text-sky-100">限界突破 転生オーバーリバース</span>
            <span className="text-[10px] text-sky-300 mt-0.5">Lv.50以上でステータス上限突破</span>
          </button>

          <button
            onClick={() => onNavigateTab('feed')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-900 to-orange-900 border border-amber-400/50 hover:border-amber-300 flex flex-col items-center justify-center text-center transition-all active:scale-95 shadow-md group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">🧪</span>
            <span className="text-xs font-black text-amber-100">バフ強化 & 覚醒進化</span>
            <span className="text-[10px] text-amber-300 mt-0.5">大好物バフ＋第二形態への覚醒</span>
          </button>
        </div>

        {/* Endless Colosseum Banner */}
        <button
          onClick={() => onNavigateTab('battle')}
          className="w-full mt-2 p-3 rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 border border-amber-300/50 hover:border-amber-200 text-white flex items-center justify-between transition-all active:scale-95 shadow-lg group"
        >
          <div className="flex items-center gap-2 text-left">
            <span className="text-2xl group-hover:scale-110 transition-transform">🏆</span>
            <div>
              <p className="text-xs font-black text-white">エンドレスコロシアム (WAVE連続生還戦)</p>
              <p className="text-[10px] text-amber-100">敵を倒すと次々代わりの敵が出現！極限生還へ挑め！</p>
            </div>
          </div>
          <span className="text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-xl shadow">
            出撃
          </span>
        </button>
      </div>

      {/* All Owned Creatures List */}
      <div className="space-y-2">
        <h3 className="text-base font-black text-slate-800 flex items-center justify-between">
          <span>所持海洋生物 ({playerState.inventory.length})</span>
          <span className="text-xs font-normal text-slate-500">タップで詳細設定</span>
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          {playerState.inventory.map((creature) => {
            const isLead = leadCreature?.instanceId === creature.instanceId;
            return (
              <CreatureCard
                key={creature.instanceId}
                creature={creature}
                isSelected={isLead}
                onClick={() => {
                  soundManager.playClick();
                  setActiveDetailCreature(creature);
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

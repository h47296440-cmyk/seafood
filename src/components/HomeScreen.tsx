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

      {/* 🌐 P2P Online Battle & 🟡 Pac-Man Collab Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* P2P WebRTC Battle */}
        <button
          onClick={() => onOpenModal('p2p_battle')}
          className="p-3.5 rounded-3xl bg-gradient-to-r from-sky-900 via-indigo-950 to-blue-900 border border-sky-400/50 text-white shadow-lg flex items-center justify-between group active:scale-95 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl p-2 bg-sky-500/20 rounded-2xl border border-sky-400/30 group-hover:scale-110 transition-transform">
              🌐
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-sky-300">P2Pオンライン対戦</span>
                <span className="text-[9px] bg-emerald-500 text-white font-extrabold px-1.5 py-0.2 rounded-full animate-pulse">
                  通信バトル
                </span>
              </div>
              <p className="text-[10px] text-slate-300">合言葉で友達とWebRTCリアルタイム勝負！</p>
            </div>
          </div>
        </button>

        {/* PAC-MAN Collab Event */}
        <button
          onClick={() => onNavigateTab('battle')}
          className="p-3.5 rounded-3xl bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 border border-amber-400/50 text-white shadow-lg flex items-center justify-between group active:scale-95 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl p-2 bg-amber-500/20 rounded-2xl border border-amber-400/30 group-hover:scale-110 transition-transform">
              🟡
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-amber-300">パックマンコラボ開催！</span>
                <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.2 rounded-full">
                  特設W8
                </span>
              </div>
              <p className="text-[10px] text-slate-300">迷宮でパックマン＆ゴーストを仲間に！</p>
            </div>
          </div>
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

      {/* Special Facilities (転生 & 遠征) */}
      <div className="bg-gradient-to-br from-slate-900 via-sky-950 to-indigo-950 p-4 rounded-3xl border border-sky-500/40 text-white shadow-lg space-y-3">
        <div className="flex items-center justify-between border-b border-sky-500/30 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="p-1.5 bg-sky-900 rounded-xl text-base">✨</span>
            <h3 className="text-sm font-black text-sky-200">特殊施設</h3>
          </div>
          <span className="text-[10px] font-extrabold bg-sky-900 text-sky-200 px-2 py-0.5 rounded-full border border-sky-700">
            限界突破 & 探索
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onOpenModal('rebirth')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/40 hover:border-indigo-400 flex flex-col items-center justify-center text-center transition-all active:scale-95 shadow-md cursor-pointer group"
          >
            <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">♻️</span>
            <span className="text-xs font-black text-indigo-100">転生突破</span>
            <span className="text-[10px] text-indigo-300 mt-0.5">Lv.50以上でステータス上限突破</span>
          </button>

          <button
            onClick={() => onOpenModal('expedition')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-900 to-teal-950 border border-emerald-500/40 hover:border-emerald-400 flex flex-col items-center justify-center text-center transition-all active:scale-95 shadow-md cursor-pointer group"
          >
            <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">⛵</span>
            <span className="text-xs font-black text-emerald-100">遠征探索</span>
            <span className="text-[10px] text-emerald-300 mt-0.5">生物を派遣して宝箱や真珠を獲得</span>
          </button>
        </div>
      </div>

      {/* All Owned Creatures List */}
      <div className="space-y-2">
        <h3 className="text-base font-black text-slate-800 flex items-center justify-between">
          <span>所持生物 (海・陸・空) ({playerState.inventory.length})</span>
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

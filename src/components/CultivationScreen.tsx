import React, { useState, useEffect } from 'react';
import { PlayerState, CultivationSlot } from '../types';
import { FOOD_DATABASE } from '../data/foods';
import { soundManager } from '../utils/audio';
import { FlaskConical, Clock, CheckCircle2, Lock, Plus, Sparkles, ArrowUpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  playerState: PlayerState;
  onStartCultivation: (slotId: number, foodId: string) => void;
  onHarvestCultivation: (slotId: number) => void;
  onUnlockSlot: (slotId: number) => void;
}

export const CultivationScreen: React.FC<Props> = ({
  playerState,
  onStartCultivation,
  onHarvestCultivation,
  onUnlockSlot,
}) => {
  const [selectedSlotForPlant, setSelectedSlotForPlant] = useState<number | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  // Real-time timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleHarvest = (slotId: number) => {
    soundManager.playFeedBite();
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    onHarvestCultivation(slotId);
  };

  const handleSelectFoodForSlot = (foodId: string) => {
    if (selectedSlotForPlant === null) return;
    soundManager.playClick();
    onStartCultivation(selectedSlotForPlant, foodId);
    setSelectedSlotForPlant(null);
  };

  return (
    <div className="pb-24 pt-3 px-3 max-w-md mx-auto space-y-4">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 rounded-3xl shadow-md">
        <h2 className="text-lg font-black flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-emerald-200" /> エサ増殖・培養所 (バイオラボ)
        </h2>
        <p className="text-xs text-emerald-100 mt-1">
          ガチャやクエストで手に入れた新しいエサを培養槽で増やして無制限に供給しよう！
        </p>
      </div>

      {/* 4 Cultivation Tanks */}
      <div className="space-y-3">
        <h3 className="text-base font-black text-slate-800">培養槽タンク一覧 (4槽)</h3>

        <div className="grid grid-cols-2 gap-3">
          {playerState.cultivationSlots.map((slot) => {
            if (!slot.unlocked) {
              return (
                <div
                  key={slot.id}
                  onClick={() => onUnlockSlot(slot.id)}
                  className="p-4 rounded-3xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-200 transition-all min-h-[140px]"
                >
                  <Lock className="w-8 h-8 text-slate-400 mb-1" />
                  <span className="text-xs font-black text-slate-700">培養槽 #{slot.id + 1}</span>
                  <span className="text-[10px] text-emerald-600 font-bold mt-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    500💰 で解放
                  </span>
                </div>
              );
            }

            const foodSpec = slot.foodId ? FOOD_DATABASE[slot.foodId] : null;

            // Calculate progress & remaining time
            let isDone = false;
            let percent = 0;
            let remainingSec = 0;

            if (slot.startTime && slot.duration) {
              const elapsedSec = (now - slot.startTime) / 1000;
              remainingSec = Math.max(0, Math.ceil(slot.duration - elapsedSec));
              percent = Math.min(100, (elapsedSec / slot.duration) * 100);
              if (elapsedSec >= slot.duration) {
                isDone = true;
              }
            }

            return (
              <div
                key={slot.id}
                className={`p-3.5 rounded-3xl border-2 flex flex-col justify-between min-h-[140px] transition-all relative ${
                  isDone
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 shadow-md'
                    : slot.foodId
                    ? 'bg-white border-teal-200 shadow-sm'
                    : 'bg-white border-slate-200 border-dashed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-500">槽 #{slot.id + 1}</span>
                  {isDone && (
                    <span className="bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-bounce">
                      完成！
                    </span>
                  )}
                </div>

                {/* Slot Content */}
                {foodSpec ? (
                  <div className="my-2 flex flex-col items-center text-center">
                    <span className="text-3xl mb-1">{foodSpec.iconSymbol}</span>
                    <h4 className="text-xs font-extrabold text-slate-800">{foodSpec.name}</h4>
                    <span className="text-[10px] text-emerald-600 font-bold">
                      収穫量: +{foodSpec.yieldCount} 個
                    </span>

                    {/* Timer progress bar */}
                    {!isDone && (
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-2 border">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onClick={() => setSelectedSlotForPlant(slot.id)}
                    className="flex flex-col items-center justify-center my-2 py-3 text-slate-400 cursor-pointer hover:text-emerald-600"
                  >
                    <Plus className="w-8 h-8 mb-1" />
                    <span className="text-xs font-bold">エサを選んで培養開始</span>
                  </div>
                )}

                {/* Action button */}
                {foodSpec && (
                  <div>
                    {isDone ? (
                      <button
                        onClick={() => handleHarvest(slot.id)}
                        className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs rounded-xl shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> 収穫する！
                      </button>
                    ) : (
                      <div className="flex items-center justify-center gap-1 text-[11px] font-mono font-bold text-slate-600 bg-slate-100 py-1 rounded-xl">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        <span>残り {remainingSec} 秒</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlocked Food Recipe List */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-base font-black text-slate-800 flex items-center justify-between">
          <span>解禁済みエサレシピ ({playerState.unlockedFoodIds.length})</span>
          <span className="text-xs font-normal text-slate-500">ガチャで新レシピ追加！</span>
        </h3>

        <div className="grid grid-cols-1 gap-2">
          {playerState.unlockedFoodIds.map((foodId) => {
            const fSpec = FOOD_DATABASE[foodId];
            if (!fSpec) return null;

            return (
              <div
                key={foodId}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{fSpec.iconSymbol}</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{fSpec.name}</h4>
                    <p className="text-[10px] text-slate-500">{fSpec.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-emerald-600 block">
                    培養時間: {fSpec.baseCultivateTime}秒
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    1回につき +{fSpec.yieldCount}個 収穫
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Select Food Modal for Cultivation */}
      {selectedSlotForPlant !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-3">
          <div className="bg-white rounded-3xl p-4 w-full max-w-md max-h-[75vh] overflow-y-auto space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-base font-black text-slate-800">
                培養槽 #{selectedSlotForPlant + 1} に入れるエサを選択
              </h3>
              <button
                onClick={() => setSelectedSlotForPlant(null)}
                className="text-slate-400 font-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {playerState.unlockedFoodIds.map((foodId) => {
                const fSpec = FOOD_DATABASE[foodId];
                if (!fSpec) return null;

                return (
                  <div
                    key={foodId}
                    onClick={() => handleSelectFoodForSlot(foodId)}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{fSpec.iconSymbol}</span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{fSpec.name}</h4>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          +{fSpec.expValue} EXP | 時間: {fSpec.baseCultivateTime}秒
                        </span>
                      </div>
                    </div>
                    <button className="py-1.5 px-3 bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-sm">
                      セット
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

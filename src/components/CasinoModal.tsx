import React, { useState } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Dices, Trophy, Sparkles, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onUpdateCoins: (amount: number) => void;
  onClose: () => void;
}

const SLOT_SYMBOLS = ['🐟', '🦈', '🦐', '🦀', '👑', '💎', '🎟️'];

export const CasinoModal: React.FC<Props> = ({ playerState, onUpdateCoins, onClose }) => {
  const [activeMode, setActiveMode] = useState<'slot' | 'derby' | 'highlow'>('slot');

  // Slot State
  const [reels, setReels] = useState<string[]>(['💎', '👑', '💎']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [slotResultMsg, setSlotResultMsg] = useState<string | null>(null);

  // Derby State
  const [derbyBetFish, setDerbyBetFish] = useState<number>(0);
  const [derbyBetAmount, setDerbyBetAmount] = useState<number>(5000);
  const [derbyPositions, setDerbyPositions] = useState<number[]>([0, 0, 0, 0]);
  const [isDerbyRunning, setIsDerbyRunning] = useState(false);
  const [derbyResult, setDerbyResult] = useState<string | null>(null);

  // Slot Spin Handler
  const handleSpinSlot = (bet = 3000) => {
    if (playerState.coins < bet) {
      alert('コインが不足しています！');
      return;
    }

    soundManager.playClick();
    onUpdateCoins(-bet);
    setIsSpinning(true);
    setSlotResultMsg(null);

    let spins = 0;
    const interval = setInterval(() => {
      setReels([
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
        SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)],
      ]);
      spins++;

      if (spins >= 12) {
        clearInterval(interval);
        setIsSpinning(false);

        // Final result calculation
        const s1 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
        const s2 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
        const s3 = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
        setReels([s1, s2, s3]);

        if (s1 === s2 && s2 === s3) {
          const winAmount = s1 === '👑' || s1 === '💎' ? bet * 20 : bet * 10;
          onUpdateCoins(winAmount);
          soundManager.playLevelUp();
          setSlotResultMsg(`🎉 大当たり！！ 【${s1}${s2}${s3}】 揃い！ +${winAmount.toLocaleString()} G 獲得！！`);
        } else if (s1 === s2 || s2 === s3 || s1 === s3) {
          const winAmount = Math.floor(bet * 2.5);
          onUpdateCoins(winAmount);
          soundManager.playGachaChime();
          setSlotResultMsg(`✨ リーチ大当たり！ +${winAmount.toLocaleString()} G 獲得！`);
        } else {
          setSlotResultMsg('残念！ハズレ...');
        }
      }
    }, 100);
  };

  // Derby Race Handler
  const handleStartDerby = () => {
    if (playerState.coins < derbyBetAmount) {
      alert('賭けコインが不足しています！');
      return;
    }

    soundManager.playClick();
    onUpdateCoins(-derbyBetAmount);
    setIsDerbyRunning(true);
    setDerbyResult(null);
    setDerbyPositions([0, 0, 0, 0]);

    let pos = [0, 0, 0, 0];
    const derbyInterval = setInterval(() => {
      pos = pos.map((p) => p + Math.floor(Math.random() * 15) + 3);
      setDerbyPositions([...pos]);

      // Check if any fish reached 100% goal
      const winnerIndex = pos.findIndex((p) => p >= 100);
      if (winnerIndex !== -1) {
        clearInterval(derbyInterval);
        setIsDerbyRunning(false);

        const fishNames = ['1号: マグロ王', '2号: 暴走エビ', '3号: 深海カニ', '4号: 神速サメ'];
        if (winnerIndex === derbyBetFish) {
          const prize = derbyBetAmount * 4;
          onUpdateCoins(prize);
          soundManager.playLevelUp();
          setDerbyResult(`🏆 見事的中！ ${fishNames[winnerIndex]} が1位ゴール！ +${prize.toLocaleString()} G 獲得！！`);
        } else {
          setDerbyResult(`❌ 1位は ${fishNames[winnerIndex]} でした... 予想的中ならず。`);
        }
      }
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-950 border border-amber-500/50 rounded-2xl text-xl animate-bounce">🎰</span>
            <div>
              <h2 className="text-lg font-black text-amber-300">シーフード・カジノ & 賭け競技場</h2>
              <p className="text-[11px] text-slate-300 font-bold">スロット & 魚類ダービーレースで一獲千金！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            onClick={() => setActiveMode('slot')}
            className={`py-2 rounded-xl text-xs font-black transition-all ${
              activeMode === 'slot' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-950 text-slate-400 border border-slate-800'
            }`}
          >
            🎰 シーフードスロット
          </button>
          <button
            onClick={() => setActiveMode('derby')}
            className={`py-2 rounded-xl text-xs font-black transition-all ${
              activeMode === 'derby' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-950 text-slate-400 border border-slate-800'
            }`}
          >
            🏁 魚類レース・ダービー
          </button>
        </div>

        {/* Slot Mode View */}
        {activeMode === 'slot' && (
          <div className="p-4 bg-slate-950 rounded-2xl border border-amber-500/30 text-center space-y-4">
            <div className="flex items-center justify-center gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-5xl shadow-inner">
              <span className="p-2 bg-slate-950 rounded-xl border border-amber-500/40">{reels[0]}</span>
              <span className="p-2 bg-slate-950 rounded-xl border border-amber-500/40">{reels[1]}</span>
              <span className="p-2 bg-slate-950 rounded-xl border border-amber-500/40">{reels[2]}</span>
            </div>

            {slotResultMsg && (
              <p className="text-xs font-black text-amber-300 animate-pulse">{slotResultMsg}</p>
            )}

            <button
              disabled={isSpinning || playerState.coins < 3000}
              onClick={() => handleSpinSlot(3000)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-40"
            >
              {isSpinning ? 'スロット回転中...' : '3,000 G を賭けてスロットを回す！'}
            </button>
          </div>
        )}

        {/* Derby Mode View */}
        {activeMode === 'derby' && (
          <div className="p-4 bg-slate-950 rounded-2xl border border-amber-500/30 space-y-3">
            <label className="text-xs font-black text-amber-300 block">① 賭ける出走魚を選択 (的中時4倍返し!)</label>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {['1号: マグロ王 🐟', '2号: 暴走エビ 🦐', '3号: 深海カニ 🦀', '4号: 神速サメ 🦈'].map((name, idx) => (
                <button
                  key={idx}
                  onClick={() => setDerbyBetFish(idx)}
                  className={`p-2 rounded-xl text-left border transition-all ${
                    derbyBetFish === idx ? 'bg-amber-950 border-amber-400 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            {/* Race Track Canvas/Progress Bars */}
            <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
              {['🐟 マグロ', '🦐 エビ', '🦀 カニ', '🦈 サメ'].map((label, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-black text-slate-300">
                    <span>{label}</span>
                    <span>{Math.min(100, derbyPositions[idx])}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-3 rounded-full border border-slate-800 p-0.5 relative">
                    <div
                      className="bg-amber-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, derbyPositions[idx])}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {derbyResult && (
              <p className="text-xs font-black text-amber-300 text-center animate-pulse">{derbyResult}</p>
            )}

            <button
              disabled={isDerbyRunning || playerState.coins < derbyBetAmount}
              onClick={handleStartDerby}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-sm shadow-xl"
            >
              {isDerbyRunning ? '白熱レース開催中...' : `${derbyBetAmount.toLocaleString()} G 賭けて出走スタート！`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

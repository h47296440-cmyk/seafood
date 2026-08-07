import React, { useState, useEffect } from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Gavel, Clock, Trophy, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onWinAuction: (itemType: string, rewardValue: any, cost: number) => void;
  onClose: () => void;
}

const AUCTION_ITEMS = [
  { id: 'ex_ticket_bundle', name: '👑 EX確定チケット 3枚セット', desc: '神獣を確実に召喚できる幻のチケット', icon: '🎟️', basePrice: 50000, rewardType: 'ex_tickets', rewardAmount: 3 },
  { id: 'god_whale_egg', name: '🐋 【神獣】海神ポセイドンクジラの因子', desc: '絶滅したと言われる伝説の深海神話生物', icon: '✨', basePrice: 120000, rewardType: 'creature', baseId: 'god_poseidon_whale' },
  { id: 'ancient_gold', name: '💰 海賊王の開かずの千両箱', desc: '開封すると500,000〜1,000,000コイン!', icon: '👑', basePrice: 80000, rewardType: 'coins', rewardAmount: 600000 },
];

export const DarkAuctionModal: React.FC<Props> = ({ playerState, onWinAuction, onClose }) => {
  const [selectedItem, setSelectedItem] = useState(AUCTION_ITEMS[0]);
  const [currentBid, setCurrentBid] = useState(selectedItem.basePrice);
  const [highestBidder, setHighestBidder] = useState<string>('競り屋 シャドウ');
  const [timeLeft, setTimeLeft] = useState(15);
  const [isEnded, setIsEnded] = useState(false);
  const [logMessages, setLogMessages] = useState<string[]>(['🚨 闇市オークションが開始されました！']);

  // Auction simulation timer
  useEffect(() => {
    if (isEnded) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsEnded(true);
          return 0;
        }

        // AI Rival auto Bidding chance (30%)
        if (Math.random() < 0.35 && prev > 2) {
          const rivalNames = ['海賊バルバロッサ', '富豪アクア男爵', '深海マフィア'];
          const randomRival = rivalNames[Math.floor(Math.random() * rivalNames.length)];
          const bidIncrement = Math.floor(Math.random() * 5000) + 3000;
          setCurrentBid((b) => b + bidIncrement);
          setHighestBidder(randomRival);
          setLogMessages((logs) => [`💸 ${randomRival} が ${(currentBid + bidIncrement).toLocaleString()} G に入札！`, ...logs]);
          soundManager.playClick();
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isEnded, currentBid]);

  const handlePlayerBid = () => {
    const bidAmount = currentBid + 10000;
    if (playerState.coins < bidAmount) {
      alert('コインが不足しています！');
      return;
    }

    soundManager.playClick();
    setCurrentBid(bidAmount);
    setHighestBidder('あなた (プレイヤー)');
    setTimeLeft((t) => Math.min(20, t + 3));
    setLogMessages((logs) => [`🔥 あなたが ${bidAmount.toLocaleString()} G に入札！最高価格更新！`, ...logs]);
  };

  const handleClaimWin = () => {
    if (highestBidder !== 'あなた (プレイヤー)') {
      alert('オークションで落札できませんでした...');
      onClose();
      return;
    }

    onWinAuction(selectedItem.rewardType, selectedItem, currentBid);
    soundManager.playLevelUp();
    alert(`🎉 落札おめでとうございます！【${selectedItem.name}】を獲得しました！`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-950 border border-amber-500/50 rounded-2xl text-xl">⚖️</span>
            <div>
              <h2 className="text-lg font-black text-amber-300">闇市＆ライブオークション</h2>
              <p className="text-[11px] text-slate-300 font-bold">競合ライバルとリアルタイム入札バトル！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item Selection Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
          {AUCTION_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedItem(item);
                setCurrentBid(item.basePrice);
                setTimeLeft(15);
                setIsEnded(false);
                setHighestBidder('競り屋 シャドウ');
                setLogMessages([`🚨 【${item.name}】 のオークションがスタート！`]);
              }}
              className={`p-2 rounded-xl text-left border text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                selectedItem.id === item.id ? 'bg-amber-950 border-amber-400 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              {item.icon} {item.name}
            </button>
          ))}
        </div>

        {/* Current Auction Card */}
        <div className="p-4 bg-slate-950 rounded-2xl border border-amber-500/30 text-center space-y-3 relative overflow-hidden">
          <div className="text-4xl animate-bounce">{selectedItem.icon}</div>
          <div>
            <h3 className="text-base font-black text-amber-300">{selectedItem.name}</h3>
            <p className="text-xs text-slate-400">{selectedItem.desc}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs font-black">
            <div>
              <p className="text-[10px] text-slate-400">現在最高価格</p>
              <p className="text-lg text-amber-400">{currentBid.toLocaleString()} G</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">最高入札者</p>
              <p className="text-sm text-sky-300 truncate">{highestBidder}</p>
            </div>
          </div>

          {/* Timer */}
          <div className="flex items-center justify-center gap-2 text-sm font-extrabold text-rose-400">
            <Clock className="w-4 h-4 animate-spin" />
            <span>競り終了まで: {timeLeft} 秒</span>
          </div>
        </div>

        {/* Live Logs */}
        <div className="mt-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] h-24 overflow-y-auto font-mono space-y-1">
          {logMessages.map((log, idx) => (
            <p key={idx} className="text-slate-300">{log}</p>
          ))}
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-2 border-t border-slate-800 flex justify-end gap-2">
          {!isEnded ? (
            <button
              onClick={handlePlayerBid}
              disabled={playerState.coins < currentBid + 10000}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-40"
            >
              +10,000 G 上乗せして入札！ (計 {(currentBid + 10000).toLocaleString()} G)
            </button>
          ) : (
            <button
              onClick={handleClaimWin}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm shadow-xl"
            >
              {highestBidder === 'あなた (プレイヤー)' ? '🎁 落札賞品を受け取る！' : '❌ オークション終了 (落札失敗)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

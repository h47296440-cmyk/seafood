import React from 'react';
import { PlayerState } from '../types';
import { soundManager } from '../utils/audio';
import { Trophy, Sparkles, Shield, X } from 'lucide-react';

interface Props {
  playerState: PlayerState;
  onUnlockArtifact: (artId: string) => void;
  onClose: () => void;
}

const ARTIFACTS = [
  { id: 'trident', name: '🔱 ポセイドンの黄金三叉槍', desc: '全手持ち魚の攻撃力 +15% 永続加算！', icon: '🔱', req: 'クリアステージ 5以上' },
  { id: 'pearl_statue', name: '🦪 伝説の大真珠神像', desc: '獲得コイン & 獲得EXP +30% 永続ブースト！', icon: '🦪', req: '魚捕獲数 10体以上' },
  { id: 'abyss_crown', name: '👑 深海魔王の覇王冠', desc: '全手持ち魚の最大HP +25% 永続加算！', icon: '👑', req: '図鑑発見数 15種以上' },
];

export const ArtifactsModal: React.FC<Props> = ({ playerState, onUnlockArtifact, onClose }) => {
  const unlocked = playerState.artifactsUnlocked || [];

  const handleUnlock = (art: typeof ARTIFACTS[0]) => {
    soundManager.playClick();
    soundManager.playLevelUp();
    onUnlockArtifact(art.id);
    alert(`🎉 【${art.name}】 を開放！ 全軍へパッシブ効果を発動しました！`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/50 w-full max-w-lg rounded-3xl p-5 text-white shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-950 border border-amber-500/50 rounded-2xl text-xl animate-pulse">🏛️</span>
            <div>
              <h2 className="text-lg font-black text-amber-300">秘宝アーティファクト＆全能アチーブメント</h2>
              <p className="text-[11px] text-slate-300 font-bold">古代の海洋秘宝を開放してチーム全体に永続パッシブバフ！</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Artifacts List */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
          {ARTIFACTS.map((art) => {
            const isUnlocked = unlocked.includes(art.id);
            return (
              <div
                key={art.id}
                className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{art.icon}</span>
                  <div>
                    <p className="text-sm font-black text-amber-300">{art.name}</p>
                    <p className="text-xs text-slate-300 mt-0.5">{art.desc}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">解放条件: {art.req}</p>
                  </div>
                </div>
                <button
                  disabled={isUnlocked}
                  onClick={() => handleUnlock(art)}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow transition-all active:scale-95 disabled:opacity-40 shrink-0"
                >
                  {isUnlocked ? '開放済み ✨' : '秘宝開放！'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

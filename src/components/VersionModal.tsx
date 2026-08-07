import React from 'react';
import { Sparkles, Swords, RotateCw, Dna, Gift, ShoppingBag, Smartphone, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  onClose: () => void;
}

export const VersionModal: React.FC<Props> = ({ onClose }) => {
  React.useEffect(() => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border-2 border-sky-400 rounded-3xl p-5 max-w-sm w-full text-white space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="text-center space-y-1">
          <span className="text-[10px] font-black uppercase px-3 py-1 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 font-extrabold tracking-widest shadow-md">
            MAJOR UPDATE RELEASE
          </span>
          <h2 className="text-2xl font-black text-amber-300 mt-2">
            🎉 v2.0 大型アップデート！
          </h2>
          <p className="text-xs text-sky-200 font-medium">
            海の冒険が圧倒的に進化！新機能が多数追加されました。
          </p>
        </div>

        <div className="space-y-2.5 text-xs text-slate-200 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
          <div className="flex items-start gap-2.5">
            <Swords className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">1. キャラ・属性別 必殺技演出エフェクト</p>
              <p className="text-[11px] text-slate-400">水・雷・炎・毒・闇・光の属性ごとのド派手なカットインエフェクトが炸裂！</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <RotateCw className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">2. 滑らかターン回転 & 自動全滅交替</p>
              <p className="text-[11px] text-slate-400">ホイール回転が滑らかアニメーション化！前衛が倒れると後衛が自動回転出撃！</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Dna className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">3. 同種交配 & 「特殊特徴」パッシブ追加</p>
              <p className="text-[11px] text-slate-400">同じ魚同士の合成が可能に！合成した魚は強力な「特殊特徴」ステータスを獲得！</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Gift className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">4. 海洋生物大量追加 & 多彩なガチャ登場</p>
              <p className="text-[11px] text-slate-400">EX最高レア魚類を含む圧倒的ラインナップ！テーマ別ガチャも完備。</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">5. 不要魚売却 & コインでEX魚購入ショップ</p>
              <p className="text-[11px] text-slate-400">所持魚をコイン・パールに換金！貯めたコインで直接EX伝説魚を交換！</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Smartphone className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">6. PWA・ファビコン対応 & メニュー1.5倍化</p>
              <p className="text-[11px] text-slate-400">下部メニューの縦幅・タップ領域を1.5倍に拡張。快適な操作感を実現！</p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3.5 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:brightness-110 font-black text-sm text-white rounded-2xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-1.5"
        >
          <CheckCircle className="w-4 h-4" /> v2.0 で冒険を始める！
        </button>
      </div>
    </div>
  );
};

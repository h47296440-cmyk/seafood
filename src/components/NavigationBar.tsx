import React from 'react';
import { Home, Swords, Utensils, Dna, FlaskConical, Gift, BookOpen } from 'lucide-react';

export type TabType = 'home' | 'battle' | 'feed' | 'fusion' | 'cultivate' | 'gacha' | 'codex';

interface Props {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  hasCultivationReady?: boolean;
}

export const NavigationBar: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  hasCultivationReady = false,
}) => {
  const tabs = [
    { id: 'home' as TabType, label: 'ホーム', icon: Home },
    { id: 'battle' as TabType, label: 'バトル', icon: Swords },
    { id: 'feed' as TabType, label: '育成', icon: Utensils },
    { id: 'fusion' as TabType, label: '合体進化', icon: Dna },
    { id: 'cultivate' as TabType, label: '培養所', icon: FlaskConical, badge: hasCultivationReady },
    { id: 'gacha' as TabType, label: 'ガチャ', icon: Gift },
    { id: 'codex' as TabType, label: '図鑑', icon: BookOpen },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 text-slate-400 pb-safe">
      <div className="max-w-md mx-auto px-1 py-1.5 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-1.5 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-sky-400 font-extrabold scale-105 bg-sky-950/60 border border-sky-800/60'
                  : 'hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
              <span className="text-[10px] leading-tight font-bold">{tab.label}</span>
              {tab.badge && (
                <span className="absolute top-1 right-2 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

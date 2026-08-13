import React from 'react';
import { Timer, Settings, Flame } from 'lucide-react';
import { AppSettings } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: AppSettings;
  completedStatsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  completedStatsCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F5F5F0]/90 dark:bg-[#121212]/90 backdrop-blur-md border-b border-[#E5E5DF] dark:border-[#2D2D2D] px-4 py-3 transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] flex items-center justify-center font-bold shadow-xs group-hover:scale-105 transition-transform">
            <Timer className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-[#1A1A1A] dark:text-white font-sans">
              TEMPO
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#A0A090] -mt-0.5">
              INTERVAL TIMER
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {completedStatsCount > 0 && (
            <div className="flex items-center gap-1.5 bg-white dark:bg-[#1E1E1E] px-3 py-1 rounded-full border border-[#E5E5DF] dark:border-[#2D2D2D] text-xs font-bold text-[#5A5A40] dark:text-[#C5C5B0] shadow-xs">
              <Flame className="w-3.5 h-3.5 fill-current text-[#5A5A40]" />
              <span>{completedStatsCount}</span>
            </div>
          )}

          <button
            onClick={() => setActiveTab('settings')}
            className={`p-2 rounded-full transition-colors border ${
              activeTab === 'settings'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] dark:bg-white dark:text-[#1A1A1A] dark:border-white'
                : 'bg-white dark:bg-[#1E1E1E] text-[#5A5A40] border-[#E5E5DF] dark:border-[#2D2D2D] hover:bg-[#E8E8E0]'
            }`}
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

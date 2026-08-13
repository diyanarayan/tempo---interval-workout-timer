import React from 'react';
import { Home, List, Settings, PlusCircle } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onQuickStart: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  onQuickStart,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#F5F5F0]/95 dark:bg-[#121212]/95 backdrop-blur-md border-t border-[#E5E5DF] dark:border-[#2D2D2D] px-4 py-2 pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-around">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'home'
              ? 'text-[#1A1A1A] dark:text-white font-black'
              : 'text-[#5A5A40] dark:text-[#A0A090] hover:text-[#1A1A1A] dark:hover:text-white font-medium'
          }`}
        >
          <Home className="w-5 h-5 stroke-[2]" />
          <span className="text-[11px] uppercase tracking-wider">Home</span>
        </button>

        <button
          onClick={onQuickStart}
          className="flex flex-col items-center justify-center -mt-5 bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] w-12 h-12 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Create or Start Workout"
        >
          <PlusCircle className="w-6 h-6 stroke-[2.2]" />
        </button>

        <button
          onClick={() => setActiveTab('workouts')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'workouts'
              ? 'text-[#1A1A1A] dark:text-white font-black'
              : 'text-[#5A5A40] dark:text-[#A0A090] hover:text-[#1A1A1A] dark:hover:text-white font-medium'
          }`}
        >
          <List className="w-5 h-5 stroke-[2]" />
          <span className="text-[11px] uppercase tracking-wider">Workouts</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'text-[#1A1A1A] dark:text-white font-black'
              : 'text-[#5A5A40] dark:text-[#A0A090] hover:text-[#1A1A1A] dark:hover:text-white font-medium'
          }`}
        >
          <Settings className="w-5 h-5 stroke-[2]" />
          <span className="text-[11px] uppercase tracking-wider">Settings</span>
        </button>
      </div>
    </nav>
  );
};

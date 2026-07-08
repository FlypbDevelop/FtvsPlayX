import React from 'react';
import { Home, Tv, Film, Clapperboard, User } from 'lucide-react';

interface BottomNavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const tabs = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'live', label: 'TV', icon: Tv },
    { id: 'movies', label: 'Filmes', icon: Film },
    { id: 'series', label: 'Séries', icon: Clapperboard },
    { id: 'account', label: 'Conta', icon: User },
  ];

  return (
    <nav id="mobile-bottom-bar" className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-bg-dark/95 border-t border-white/5 flex items-center justify-around px-2 z-20 backdrop-blur-lg">
      {tabs.map((tab) => {
        const IconComponent = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            id={`mobile-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className="flex flex-col items-center justify-center flex-1 h-full relative group"
          >
            {/* Top red border bar for active state */}
            {isActive && (
              <span className="absolute top-0 w-8 h-1 bg-accent-red rounded-full shadow-lg shadow-accent-red/50" />
            )}
            
            <IconComponent
              className={`w-5.5 h-5.5 transition-all duration-300 ${
                isActive ? 'text-accent-red scale-110' : 'text-gray-400 group-active:scale-95'
              }`}
            />
            <span
              className={`text-[10px] mt-1 font-medium tracking-wide transition-colors ${
                isActive ? 'text-white' : 'text-gray-500'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

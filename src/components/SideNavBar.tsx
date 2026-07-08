import React from 'react';
import { Home, Tv, Film, Clapperboard, LayoutDashboard, User, LogOut } from 'lucide-react';

interface SideNavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  logoText: string;
  isAdmin: boolean;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({
  activeTab,
  setActiveTab,
  onLogout,
  logoText,
  isAdmin,
}) => {
  const menuItems = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'live', label: 'TV ao Vivo', icon: Tv },
    { id: 'movies', label: 'Filmes', icon: Film },
    { id: 'series', label: 'Séries', icon: Clapperboard },
    { id: 'account', label: 'Minha Conta', icon: User },
  ];

  if (isAdmin) {
    menuItems.push({ id: 'admin', label: 'Painel Admin', icon: LayoutDashboard });
  }

  return (
    <aside id="desktop-sidebar" className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-bg-dark border-r border-white/5 p-5 z-20 justify-between">
      {/* Brand Logo */}
      <div className="flex flex-col">
        <div className="flex items-center gap-3 px-2 py-4 mb-8">
          <div className="w-10 h-10 rounded-xl bg-accent-red flex items-center justify-center font-display font-black text-xl text-white shadow-lg shadow-accent-red/20 tracking-wider">
            F
          </div>
          <span className="font-display font-bold text-2xl text-white tracking-tight">
            {logoText}
          </span>
        </div>

        {/* Menu Navigation */}
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium transition-all duration-300 relative group text-left ${
                  isActive
                    ? 'text-white glass-panel-active'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {/* Active indicator dot */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-accent-red rounded-r-full" />
                )}
                <IconComponent className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-accent-red' : 'text-gray-400 group-hover:text-white'}`} />
                <span className="text-sm tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout Button */}
      <div className="flex flex-col gap-4">
        <button
          id="sidebar-logout-btn"
          onClick={onLogout}
          className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-300 text-left group"
        >
          <LogOut className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="text-sm tracking-wide">Sair do Painel</span>
        </button>
        
        {/* Footer info */}
        <div className="px-4 text-left">
          <p className="text-[10px] text-gray-600 font-mono">FtvsPlay Engine v2.4.0</p>
          <p className="text-[9px] text-gray-700 font-mono mt-0.5">Sem Banco de Dados Local</p>
        </div>
      </div>
    </aside>
  );
};

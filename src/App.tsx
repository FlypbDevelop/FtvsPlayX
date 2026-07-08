import React, { useState, useEffect } from 'react';
import {
  Play, Tv, Film, Clapperboard, LayoutDashboard, User, Search, Star,
  Plus, SlidersHorizontal, Activity, Wifi, Layers, Settings,
  AlertTriangle, CheckCircle, RefreshCw, LogOut, Trash2, Edit, X, Check,
  ChevronDown, MonitorPlay, ShieldAlert, Cpu, Heart, Download, Globe
} from 'lucide-react';
import { DEFAULT_SERVERS, MOVIES, SERIES, EPISODES, LIVE_CHANNELS, EPG_PROGRAMS, DEFAULT_SUBSCRIPTION, DEFAULT_CONFIG } from './data';
import { IPTVServer, Movie, Series, LiveChannel, EPGProgram, UserSubscription, SystemConfig, Episode } from './types';
import { SideNavBar } from './components/SideNavBar';
import { BottomNavBar } from './components/BottomNavBar';
import { VideoPlayer } from './components/VideoPlayer';
import { DetailModal } from './components/DetailModal';

// Continue watching pre-seed state
interface ContinueWatchingItem {
  id: string;
  title: string;
  subtitle: string;
  progress: number; // percentage
  duration: string;
  backdropUrl: string;
}

const INITIAL_CONTINUE_WATCHING: ContinueWatchingItem[] = [
  {
    id: 'cw-1',
    title: 'Crônicas do Horizonte Vermelho',
    subtitle: 'T1:E1 • A Queda da Estação',
    progress: 75,
    duration: '40m / 54m',
    backdropUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHxqL7d0p_QqIewCA7YTtA0QfihBTRYKD_sgCwkF65oA8n7tlDzRRxdFkepbYLPsszLA9YRKFuyznemouAYJ0cYiBXKFW_pmwcZmzRu5iEZ3AvYhAO2mZo0R0UDmrCbgStCOISFTHfWqmsXyhJ_VD93QhcvfJVHA1EELsOKvyv4rrA78r2sadEE-dZ-dd80FgSZk3qYQo0CvmD_x6o4Wn9TmXN38j4E1qZcAeqt5ZGOP0vezflLm3dPfCdoomqDuGwf26ESRmaBak',
  },
  {
    id: 'cw-2',
    title: 'Neon Drift',
    subtitle: 'Filme Completo',
    progress: 35,
    duration: '47m / 2h 15m',
    backdropUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFvy3obzLph1ItSpHMXIKpv6kGUX6UlGaLdL-rjBlnEVB7DjASv5FdABeU_zDEsRpeCTrJpaytYLQlFtuOeVJaQy6RGwjC03zCLG1s3cBbX2UbtDEpU1ZDRPuQ6PR26u4DGGP1St0F4F72GaQKYuEA8iRj2I6wQTrzMW8P66w1TdjauTjFdHXJ1WxN2tN43pWxeHOgJOm4Ny21aPUk8GDCS2Ko5T-oSIXEDJwpGZcTnJtbjgmFdl-vzqkTRl-FhO5i3ISj_pxMgKI',
  }
];

export default function App() {
  // ---- STATE DEFINITIONS ----
  
  // App Configurations & Branding
  const [config, setConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('ftvs_config');
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });

  // IPTV Server lists
  const [servers, setServers] = useState<IPTVServer[]>(() => {
    const saved = localStorage.getItem('ftvs_servers');
    return saved ? JSON.parse(saved) : DEFAULT_SERVERS;
  });

  // User Authentication
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('ftvs_logged_in') === 'true';
  });

  const [activeUser, setActiveUser] = useState<UserSubscription | null>(() => {
    const saved = localStorage.getItem('ftvs_active_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Login Form input States
  const [selectedServerId, setSelectedServerId] = useState<string>(servers[0]?.id || '');
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Active Screen / Navigation Tab
  const [activeTab, setActiveTab] = useState<string>('home');

  // Interactive Catalogs and Modals
  const [moviesList] = useState<Movie[]>(MOVIES);
  const [seriesList] = useState<Series[]>(SERIES);
  const [episodesList] = useState<Episode[]>(EPISODES);
  const [liveChannelsList, setLiveChannelsList] = useState<LiveChannel[]>(LIVE_CHANNELS);
  const [epgProgramsList] = useState<EPGProgram[]>(EPG_PROGRAMS);
  
  // Continue watching state
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>(() => {
    const saved = localStorage.getItem('ftvs_continue_watching');
    return saved ? JSON.parse(saved) : INITIAL_CONTINUE_WATCHING;
  });

  // Active simulated streaming states
  const [activeVideo, setActiveVideo] = useState<{ title: string; subtitle: string } | null>(null);
  const [activeDetailItem, setActiveDetailItem] = useState<Movie | Series | null>(null);
  const [activeDetailType, setActiveDetailType] = useState<'movie' | 'series'>('movie');

  // Filters: Movies
  const [movieSearch, setMovieSearch] = useState('');
  const [movieCategory, setMovieCategory] = useState('all');
  const [movieSort, setMovieSort] = useState('popular'); // popular, year, name

  // Filters: Series
  const [seriesSearch, setSeriesSearch] = useState('');
  const [seriesCategory, setSeriesCategory] = useState('all');
  const [seriesSort, setSeriesSort] = useState('popular');

  // Live TV States
  const [selectedLiveCategory, setSelectedLiveCategory] = useState<string>('all');
  const [selectedLiveChannel, setSelectedLiveChannel] = useState<LiveChannel | null>(LIVE_CHANNELS[0] || null);

  // Toast Alerts State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Admin Panel States
  const [editingServer, setEditingServer] = useState<IPTVServer | null>(null);
  const [isAddingServer, setIsAddingServer] = useState(false);
  const [newServerName, setNewServerName] = useState('');
  const [newServerDns, setNewServerDns] = useState('');
  const [newServerStatus, setNewServerStatus] = useState<'online' | 'offline'>('online');
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPass, setAdminPass] = useState('admin123');

  // Brand Personalization Form
  const [brandInputName, setBrandInputName] = useState(config.systemName);
  const [brandInputLogo, setBrandInputLogo] = useState(config.logoText);
  const [brandInputVersion, setBrandInputVersion] = useState(config.version);

  // Connection & EPG Sync states (My Account page)
  const [isSyncingEPG, setIsSyncingEPG] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [isTestingPing, setIsTestingPing] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  // Simulated PWA Status
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  // ---- SYNC LOCAL STORAGE ----
  useEffect(() => {
    localStorage.setItem('ftvs_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('ftvs_servers', JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    localStorage.setItem('ftvs_continue_watching', JSON.stringify(continueWatching));
  }, [continueWatching]);

  // Pre-populate fields on load if "remember me" is used
  useEffect(() => {
    const savedUser = localStorage.getItem('ftvs_saved_user');
    if (savedUser) {
      setLoginUsername(savedUser);
      setRememberMe(true);
    }
  }, []);

  // ---- FLOATING TOAST HELPER ----
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ---- HANDLERS ----

  // Handle subscriber authentication login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!loginUsername || !loginPassword) {
      showToast('Por favor, preencha todos os campos.', 'error');
      return;
    }

    const serverObj = servers.find(s => s.id === selectedServerId);
    if (!serverObj) {
      showToast('Selecione um servidor IPTV válido.', 'error');
      return;
    }

    if (serverObj.status === 'offline') {
      showToast(`O servidor ${serverObj.name} está offline no momento. Tente outro.`, 'error');
      return;
    }

    // Support administrative direct login bypass
    if (loginUsername === 'admin' && loginPassword === 'admin') {
      const adminSub: UserSubscription = {
        username: 'Administrador_FTVS',
        expiresAt: '2029-12-31 23:59:59',
        status: 'Ativo',
        connectionsLimit: 99,
        activeConnections: 1,
        serverName: serverObj.name,
        serverDns: serverObj.dnsAddress,
        streamFormat: 'HLS/m3u8',
      };
      setIsAuthenticated(true);
      setActiveUser(adminSub);
      localStorage.setItem('ftvs_logged_in', 'true');
      localStorage.setItem('ftvs_active_user', JSON.stringify(adminSub));
      
      if (rememberMe) {
        localStorage.setItem('ftvs_saved_user', loginUsername);
      } else {
        localStorage.removeItem('ftvs_saved_user');
      }
      
      showToast('Acesso administrativo autorizado com sucesso!', 'success');
      setActiveTab('home');
      return;
    }

    // Normal mock login validation
    const mockUser: UserSubscription = {
      username: loginUsername.toLowerCase(),
      expiresAt: '2027-12-31 23:59:59',
      status: 'Ativo',
      connectionsLimit: 4,
      activeConnections: 2,
      serverName: serverObj.name,
      serverDns: serverObj.dnsAddress,
      streamFormat: 'HLS/m3u8',
    };

    setIsAuthenticated(true);
    setActiveUser(mockUser);
    localStorage.setItem('ftvs_logged_in', 'true');
    localStorage.setItem('ftvs_active_user', JSON.stringify(mockUser));

    if (rememberMe) {
      localStorage.setItem('ftvs_saved_user', loginUsername);
    } else {
      localStorage.removeItem('ftvs_saved_user');
    }

    showToast(`Conectado com sucesso ao servidor ${serverObj.name}!`, 'success');
    setActiveTab('home');
  };

  // Immediate Quick Demo Login helper
  const handleQuickDemo = () => {
    setLoginUsername('iptv_client_demo');
    setLoginPassword('demo123');
    
    const onlineServer = servers.find(s => s.status === 'online') || servers[0];
    if (onlineServer) {
      setSelectedServerId(onlineServer.id);
    }
    
    setTimeout(() => {
      const defaultUser: UserSubscription = {
        username: 'iptv_client_demo',
        expiresAt: '2027-12-31 23:59:59',
        status: 'Ativo',
        connectionsLimit: 4,
        activeConnections: 1,
        serverName: onlineServer?.name || 'BR-South 01 (Optimus)',
        serverDns: onlineServer?.dnsAddress || 'br-dns2.ftvsplay.tv',
        streamFormat: 'HLS/m3u8',
      };
      
      setIsAuthenticated(true);
      setActiveUser(defaultUser);
      localStorage.setItem('ftvs_logged_in', 'true');
      localStorage.setItem('ftvs_active_user', JSON.stringify(defaultUser));
      showToast('Demonstração iniciada de forma instantânea!', 'success');
      setActiveTab('home');
    }, 100);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveUser(null);
    localStorage.removeItem('ftvs_logged_in');
    localStorage.removeItem('ftvs_active_user');
    showToast('Conexão encerrada com o servidor IPTV.', 'info');
  };

  // Launch video streaming player
  const triggerPlay = (title: string, subtitle: string) => {
    setActiveVideo({ title, subtitle });
    
    // Add to continue watching list dynamically
    const exists = continueWatching.find(cw => cw.title === title || (cw.title === activeDetailItem?.title && title.includes(cw.title)));
    
    if (!exists) {
      const newItem: ContinueWatchingItem = {
        id: `cw-${Date.now()}`,
        title: activeDetailItem ? activeDetailItem.title : title,
        subtitle: subtitle,
        progress: Math.floor(Math.random() * 40) + 10,
        duration: '10m / 1h 45m',
        backdropUrl: activeDetailItem ? activeDetailItem.backdropUrl : 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFvy3obzLph1ItSpHMXIKpv6kGUX6UlGaLdL-rjBlnEVB7DjASv5FdABeU_zDEsRpeCTrJpaytYLQlFtuOeVJaQy6RGwjC03zCLG1s3cBbX2UbtDEpU1ZDRPuQ6PR26u4DGGP1St0F4F72GaQKYuEA8iRj2I6wQTrzMW8P66w1TdjauTjFdHXJ1WxN2tN43pWxeHOgJOm4Ny21aPUk8GDCS2Ko5T-oSIXEDJwpGZcTnJtbjgmFdl-vzqkTRl-FhO5i3ISj_pxMgKI',
      };
      setContinueWatching(prev => [newItem, ...prev.slice(0, 3)]);
    }
  };

  // Open the detail dialog overlay
  const handleOpenDetail = (item: Movie | Series, type: 'movie' | 'series') => {
    setActiveDetailItem(item);
    setActiveDetailType(type);
  };

  // Simulated PWA install action
  const handlePwaInstall = () => {
    showToast('Iniciando instalação do Web App FtvsPlay...', 'info');
    setTimeout(() => {
      setIsPwaInstalled(true);
      showToast('FtvsPlay instalado com sucesso na sua Área de Trabalho!', 'success');
    }, 1500);
  };

  // Simulated subscription renewal countdown days helper
  const getDaysRemaining = () => {
    return 541; // High pre-configured count
  };

  // Admin server management actions
  const handleAddServer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServerName || !newServerDns) {
      showToast('Preencha os campos obrigatórios do servidor.', 'error');
      return;
    }
    
    const newServer: IPTVServer = {
      id: `server-${Date.now()}`,
      name: newServerName,
      dnsAddress: newServerDns,
      status: newServerStatus,
      isDefault: false,
    };

    setServers(prev => [...prev, newServer]);
    setNewServerName('');
    setNewServerDns('');
    setIsAddingServer(false);
    showToast(`Servidor IPTV ${newServerName} adicionado!`, 'success');
  };

  const handleDeleteServer = (id: string) => {
    if (servers.length <= 1) {
      showToast('O sistema precisa de pelo menos 1 servidor cadastrado.', 'error');
      return;
    }
    const serverToDelete = servers.find(s => s.id === id);
    setServers(prev => prev.filter(s => s.id !== id));
    showToast(`Servidor ${serverToDelete?.name} excluído com sucesso.`, 'info');
  };

  const handleToggleServerStatus = (id: string) => {
    setServers(prev => prev.map(s => {
      if (s.id === id) {
        const nextStatus = s.status === 'online' ? 'offline' : 'online';
        showToast(`Servidor ${s.name} alterado para ${nextStatus.toUpperCase()}`, 'info');
        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  const handleSaveBrandConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setConfig({
      systemName: brandInputName,
      version: brandInputVersion,
      logoText: brandInputLogo,
      adminUsername: config.adminUsername,
      adminEmail: config.adminEmail,
    });
    showToast('Identidade visual da marca salva com sucesso!', 'success');
  };

  // Live Syncing Progress Simulation (EPG and Playlists)
  const handleSyncEPG = () => {
    if (isSyncingEPG) return;
    setIsSyncingEPG(true);
    setSyncProgress(0);
    showToast('Iniciando conexão SOAP/XML com o servidor IPTV remoto...', 'info');
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncingEPG(false);
          showToast('Sincronização concluída! 1204 canais e 4230 filmes atualizados.', 'success');
          return 100;
        }
        return prev + 10;
      });
    }, 250);
  };

  // Test Server Latency Ping simulation
  const handleTestLatency = () => {
    if (isTestingPing) return;
    setIsTestingPing(true);
    setPingLatency(null);
    setTerminalLogs(['pinging ' + (activeUser?.serverDns || 'br-dns2.ftvsplay.tv') + '...']);

    setTimeout(() => {
      setTerminalLogs(prev => [...prev, '64 bytes from ' + (activeUser?.serverDns || 'br-dns2.ftvsplay.tv') + ': icmp_seq=1 ttl=54 time=38.4 ms']);
    }, 400);

    setTimeout(() => {
      setTerminalLogs(prev => [...prev, '64 bytes from ' + (activeUser?.serverDns || 'br-dns2.ftvsplay.tv') + ': icmp_seq=2 ttl=54 time=41.2 ms']);
    }, 800);

    setTimeout(() => {
      setTerminalLogs(prev => [...prev, '--- ' + (activeUser?.serverDns || 'br-dns2.ftvsplay.tv') + ' ping statistics ---', '2 packets transmitted, 2 received, 0% packet loss']);
      const finalPing = Math.floor(Math.random() * 15) + 32;
      setPingLatency(finalPing);
      setIsTestingPing(false);
      showToast(`Latência do Servidor: ${finalPing}ms (Excelente)`, 'success');
    }, 1200);
  };

  // Change streaming format choice
  const handleToggleFormat = (fmt: 'HLS/m3u8' | 'TS') => {
    if (activeUser) {
      const updated = { ...activeUser, streamFormat: fmt };
      setActiveUser(updated);
      localStorage.setItem('ftvs_active_user', JSON.stringify(updated));
      showToast(`Formato de stream definido para: ${fmt}`, 'info');
    }
  };

  // ---- FILTER LOGIC ----

  // Movies filter
  const filteredMovies = moviesList.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(movieSearch.toLowerCase()) || 
                          movie.synopsis.toLowerCase().includes(movieSearch.toLowerCase());
    const matchesCategory = movieCategory === 'all' || movie.category === movieCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (movieSort === 'year') return b.year - a.year;
    if (movieSort === 'name') return a.title.localeCompare(b.title);
    return b.rating - a.rating; // default: popular
  });

  // Series filter
  const filteredSeries = seriesList.filter(series => {
    const matchesSearch = series.title.toLowerCase().includes(seriesSearch.toLowerCase()) ||
                          series.synopsis.toLowerCase().includes(seriesSearch.toLowerCase());
    const matchesCategory = seriesCategory === 'all' || series.category === seriesCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (seriesSort === 'year') return b.year - a.year;
    if (seriesSort === 'name') return a.title.localeCompare(b.title);
    return b.rating - a.rating;
  });

  // Live channels filter
  const filteredLiveChannels = liveChannelsList.filter(channel => {
    return selectedLiveCategory === 'all' || channel.category === selectedLiveCategory;
  });

  // EPG current channel filter
  const activeChannelEPG = epgProgramsList.filter(epg => {
    return selectedLiveChannel ? epg.channelId === selectedLiveChannel.id : false;
  });


  // ---- VIEW RENDERING HANDLERS ----

  return (
    <div className="min-h-screen bg-bg-dark text-white font-sans antialiased pb-20 md:pb-0 md:pl-64 flex flex-col">
      
      {/* Dynamic Floating Notification Toast */}
      {toast && (
        <div
          id="toast-alert"
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl border backdrop-blur-xl animate-fade-in ${
            toast.type === 'success'
              ? 'bg-green-500/10 border-green-500/20 text-green-400'
              : toast.type === 'error'
              ? 'bg-red-500/10 border-red-500/20 text-red-400'
              : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <RefreshCw className="w-5 h-5 flex-shrink-0 animate-spin" />
          )}
          <span className="text-xs md:text-sm font-semibold tracking-wide">{toast.message}</span>
        </div>
      )}

      {/* 1. AUTHENTICATION (LOGIN) SCREEN */}
      {!isAuthenticated ? (
        <div id="login-screen-view" className="fixed inset-0 bg-[#06070c] z-40 flex items-center justify-center p-4 overflow-y-auto">
          {/* Decorative radial background lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,9,20,0.08)_0%,transparent_70%)] pointer-events-none" />
          <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-accent-red/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-full max-w-lg flex flex-col gap-6 relative z-10 my-8">
            {/* PWA simulated Promo banner on top */}
            {!isPwaInstalled && (
              <div
                id="pwa-install-banner"
                className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-4 text-left border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-red/20 flex items-center justify-center font-display font-black text-white text-base">
                    PWA
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white tracking-wide">FtvsPlay Móvel & Desktop</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">Instale o aplicativo e assista sem travamento.</p>
                  </div>
                </div>
                <button
                  id="login-install-pwa-btn"
                  onClick={handlePwaInstall}
                  className="px-3 py-1.5 bg-white text-black font-semibold rounded-lg text-[10px] hover:bg-accent-red hover:text-white transition-all cursor-pointer flex items-center gap-1 font-mono"
                >
                  <Download className="w-3 h-3" />
                  INSTALAR
                </button>
              </div>
            )}

            {/* Main Form Block */}
            <div className="glass-panel p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-red/30 via-accent-red to-accent-red/30" />
              
              {/* Logo block */}
              <div className="flex flex-col items-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-accent-red flex items-center justify-center font-display font-black text-2xl text-white shadow-xl shadow-accent-red/20 tracking-wider mb-3">
                  F
                </div>
                <h1 className="font-display font-bold text-3xl text-white tracking-tight">
                  {config.systemName}
                </h1>
                <p className="text-xs text-gray-400 mt-1 font-mono tracking-wide uppercase">
                  Acesso ao Servidor Xtream API
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="flex flex-col gap-4 text-left">
                
                {/* Server Selection Dropdown */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Servidor IPTV</label>
                  <div className="relative">
                    <select
                      id="login-server-select"
                      value={selectedServerId}
                      onChange={(e) => setSelectedServerId(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/5 hover:border-white/10 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-accent-red focus:ring-1 focus:ring-accent-red transition-all cursor-pointer appearance-none"
                    >
                      {servers.map((srv) => (
                        <option key={srv.id} value={srv.id} className="bg-[#0e111a] text-white">
                          {srv.name} ({srv.dnsAddress}) — {srv.status === 'online' ? '🟢 ONLINE' : '🔴 OFFLINE'}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Username Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Nome de Usuário</label>
                  <input
                    id="login-username-input"
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Ex: iptv_client_premium"
                    className="w-full px-4 py-3 bg-white/5 border border-white/5 focus:border-accent-red rounded-xl text-xs font-medium text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-accent-red transition-all"
                  />
                </div>

                {/* Password Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Senha de Assinatura</label>
                  <input
                    id="login-password-input"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-3 bg-white/5 border border-white/5 focus:border-accent-red rounded-xl text-xs font-medium text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-accent-red transition-all"
                  />
                </div>

                {/* Options panel */}
                <div className="flex items-center justify-between mt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      id="login-remember-checkbox"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-accent-red rounded text-accent-red focus:ring-0"
                    />
                    <span className="text-[11px] text-gray-400 font-medium">Lembrar credenciais</span>
                  </label>
                  
                  <span className="text-[11px] text-accent-red hover:underline cursor-pointer font-medium">
                    Esqueceu os dados?
                  </span>
                </div>

                {/* Form submit button */}
                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full py-3.5 bg-accent-red hover:bg-red-700 font-bold text-xs uppercase tracking-wider text-white rounded-xl shadow-lg shadow-accent-red/20 transition-all cursor-pointer mt-3"
                >
                  Conectar ao IPTV
                </button>
              </form>

              <hr className="border-white/5 my-6" />

              {/* Guest/Demo connection row */}
              <div className="flex flex-col gap-3">
                <p className="text-[11px] text-gray-400 text-center font-medium">Não possui assinatura ou deseja testar agora?</p>
                <button
                  id="login-demo-btn"
                  onClick={handleQuickDemo}
                  className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 font-bold text-xs uppercase tracking-wider text-white rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Conectar via Teste Rápido
                </button>
              </div>
            </div>

            {/* Quick admin info */}
            <div className="text-center">
              <p className="text-[10px] text-gray-600 font-mono">
                Desenvolvido sob o protocolo Xtream v2.4 • Segurança SSL Habilitada
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* SIDE & BOTTOM NAV BAR MODULES */}
          <SideNavBar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onLogout={handleLogout}
            logoText={config.systemName}
            isAdmin={true} // Simulated all-access admin toggle for review
          />
          <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* MAIN PAGE CONTAINERS ROUTER */}
          <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 min-h-screen">
            
            {/* HEADER COMPONENT (Displays global stats, search, profiles) */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8 text-left">
              <div>
                <span className="text-xs font-mono font-bold text-accent-red uppercase tracking-widest flex items-center gap-1.5 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                  Servidor Conectado
                </span>
                <h1 className="text-2xl md:text-3xl font-display font-black text-white tracking-tight flex items-center gap-2">
                  Olá, <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-gray-400">{activeUser?.username}</span>
                </h1>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  Transmissões transmitidas via <span className="font-mono text-gray-400 font-semibold">{activeUser?.serverName}</span>
                </p>
              </div>

              {/* Status information blocks */}
              <div className="flex items-center gap-3 self-start md:self-center font-mono">
                <div className="flex flex-col items-end text-right hidden sm:flex">
                  <span className="text-[10px] font-bold text-green-400 uppercase bg-green-500/10 px-2 py-0.5 rounded tracking-wider">
                    Assinatura Ativa
                  </span>
                  <span className="text-[10px] text-gray-500 font-bold mt-1.5">
                    Expira em {getDaysRemaining()} dias
                  </span>
                </div>

                <div className="w-10 h-10 rounded-full bg-accent-red/20 border border-accent-red/30 flex items-center justify-center font-display font-black text-accent-red text-base">
                  {activeUser?.username.slice(0, 2).toUpperCase()}
                </div>
              </div>
            </header>

            {/* ---- TAB CONTENT ROUTING ---- */}

            {/* SCREEN 2: HOME TAB */}
            {activeTab === 'home' && (
              <div id="home-tab-view" className="flex flex-col gap-8 animate-fade-in text-left">
                
                {/* Spotlight Billboard Banner (Crônicas do Horizonte Vermelho) */}
                <div
                  id="spotlight-billboard"
                  className="relative h-96 md:h-[420px] rounded-3xl overflow-hidden border border-white/5 shadow-2xl flex items-end p-6 md:p-10"
                >
                  <div className="absolute inset-0">
                    <img
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAHxqL7d0p_QqIewCA7YTtA0QfihBTRYKD_sgCwkF65oA8n7tlDzRRxdFkepbYLPsszLA9YRKFuyznemouAYJ0cYiBXKFW_pmwcZmzRu5iEZ3AvYhAO2mZo0R0UDmrCbgStCOISFTHfWqmsXyhJ_VD93QhcvfJVHA1EELsOKvyv4rrA78r2sadEE-dZ-dd80FgSZk3qYQo0CvmD_x6o4Wn9TmXN38j4E1qZcAeqt5ZGOP0vezflLm3dPfCdoomqDuGwf26ESRmaBak"
                      alt="Crônicas do Horizonte Vermelho Spotlight"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center scale-105 hover:scale-100 transition-transform duration-[8s]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/40 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-bg-dark via-transparent to-transparent" />
                  </div>

                  <div className="relative z-10 max-w-2xl text-left">
                    <span className="text-[10px] font-black tracking-widest bg-accent-red text-white px-2.5 py-1 rounded font-mono uppercase">
                      ⭐ DESTAQUE DA SEMANA
                    </span>
                    <h2 className="text-3xl md:text-5xl font-display font-black text-white mt-4 tracking-tight leading-none">
                      Crônicas do Horizonte Vermelho
                    </h2>
                    <p className="text-xs md:text-sm text-gray-300 mt-3 line-clamp-3 leading-relaxed">
                      Em um futuro distópico onde Marte foi abandonado após uma guerra cataclísmica espacial, um grupo de mercenários renegados descobre um segredo tecnológico antigo enterrado sob a poeira marciana.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-6">
                      <button
                        id="billboard-play-btn"
                        onClick={() => triggerPlay('Crônicas do Horizonte Vermelho - S1E1', 'A Queda da Estação')}
                        className="flex items-center gap-2.5 px-6 py-3.5 bg-accent-red hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-accent-red/20 active:scale-95"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        Assistir S1:E1
                      </button>
                      <button
                        id="billboard-info-btn"
                        onClick={() => handleOpenDetail(seriesList[0], 'series')}
                        className="flex items-center gap-2 px-5 py-3.5 bg-white/10 hover:bg-white/15 border border-white/5 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all backdrop-blur-md active:scale-95"
                      >
                        Mais Informações
                      </button>
                    </div>
                  </div>
                </div>

                {/* ROW 1: CONTINUE WATCHING */}
                {continueWatching.length > 0 && (
                  <div id="continue-watching-row" className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg md:text-xl font-display font-bold text-white tracking-wide">Continue Assistindo</h3>
                      <button
                        id="clear-continue-btn"
                        onClick={() => {
                          setContinueWatching([]);
                          showToast('Histórico de reprodução limpo!', 'info');
                        }}
                        className="text-xs font-mono font-bold text-gray-500 hover:text-accent-red transition-colors flex items-center gap-1"
                      >
                        Limpar Histórico
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {continueWatching.map((cw) => (
                        <div
                          key={cw.id}
                          id={`cw-item-${cw.id}`}
                          onClick={() => triggerPlay(cw.title, cw.subtitle)}
                          className="group relative h-40 rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 hover:bg-white/[0.02] cursor-pointer transition-all"
                        >
                          <img
                            src={cw.backdropUrl}
                            alt={cw.title}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                          
                          {/* Play Hover Overlay */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                            <div className="w-12 h-12 rounded-full bg-accent-red flex items-center justify-center text-white shadow-xl shadow-accent-red/20 transform scale-90 group-hover:scale-100 transition-transform">
                              <Play className="w-6 h-6 fill-white translate-x-0.5" />
                            </div>
                          </div>

                          <div className="absolute bottom-3 left-4 right-4 text-left">
                            <h4 className="text-sm font-bold text-white truncate">{cw.title}</h4>
                            <p className="text-[10px] text-gray-400 mt-0.5 font-medium truncate">{cw.subtitle}</p>
                            
                            {/* Seek slider tracker indicator */}
                            <div className="mt-3 flex items-center justify-between gap-3 font-mono">
                              <div className="h-1 bg-white/20 rounded-full flex-1 overflow-hidden">
                                <div className="h-full bg-accent-red rounded-full" style={{ width: `${cw.progress}%` }} />
                              </div>
                              <span className="text-[9px] text-gray-400 font-bold">{cw.duration}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ROW 2: LIVE TV SHORTCUT HIGHLIGHTS */}
                <div id="live-highlights-row" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg md:text-xl font-display font-bold text-white tracking-wide">TV ao Vivo em Destaque</h3>
                    <button
                      id="view-all-live-btn"
                      onClick={() => setActiveTab('live')}
                      className="text-xs font-semibold text-accent-red hover:underline tracking-wide"
                    >
                      Grade de Programação →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {liveChannelsList.slice(0, 4).map((channel) => (
                      <div
                        key={channel.id}
                        id={`home-live-item-${channel.id}`}
                        onClick={() => {
                          setSelectedLiveChannel(channel);
                          setActiveTab('live');
                        }}
                        className="glass-panel p-4 rounded-2xl hover:border-white/10 hover:bg-white/[0.03] transition-all cursor-pointer text-left flex flex-col justify-between h-32 relative overflow-hidden group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-accent-red/10 border border-accent-red/20 flex items-center justify-center text-accent-red font-display font-bold text-xs">
                              {channel.logoText}
                            </div>
                            <span className="text-xs font-bold text-white truncate max-w-[120px]">{channel.name}</span>
                          </div>
                          
                          {/* Live signal indicator dot */}
                          <span className="live-indicator-glow w-2 h-2 rounded-full bg-accent-red" />
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold text-gray-400">
                            <span className="truncate max-w-[150px]">{channel.currentProgramTitle}</span>
                            <span className="text-accent-red uppercase tracking-wider text-[9px]">Ao Vivo</span>
                          </div>

                          {/* Progress slider bar */}
                          <div className="h-1 bg-white/10 rounded-full overflow-hidden mt-2 relative">
                            <div className="h-full bg-accent-red rounded-full" style={{ width: `${channel.currentProgramProgress}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ROW 3: BOMBANDO AGORA - POPULAR MOVIES */}
                <div id="home-movies-row" className="flex flex-col gap-4">
                  <h3 className="text-lg md:text-xl font-display font-bold text-white tracking-wide">Filmes de Sucesso</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {moviesList.slice(0, 6).map((movie) => (
                      <div
                        key={movie.id}
                        id={`home-movie-item-${movie.id}`}
                        onClick={() => handleOpenDetail(movie, 'movie')}
                        className="flex flex-col gap-2 cursor-pointer group"
                      >
                        <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 relative">
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          {/* Hover display play/details */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-red text-white px-3 py-1.5 rounded-xl font-mono">
                              Ver Detalhes
                            </span>
                          </div>

                          {/* Top corner rating */}
                          <div className="absolute top-2 left-2 flex items-center gap-0.5 text-[9px] font-mono font-bold text-yellow-500 bg-black/70 px-1.5 py-0.5 rounded backdrop-blur">
                            <Star className="w-2.5 h-2.5 fill-yellow-500" />
                            {movie.rating.toFixed(1)}
                          </div>
                        </div>
                        
                        <div className="text-left px-1">
                          <h4 className="text-xs font-bold text-white group-hover:text-accent-red truncate transition-colors">
                            {movie.title}
                          </h4>
                          <span className="text-[10px] text-gray-500 font-mono font-semibold">{movie.year} • VOD</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ROW 4: SERIES RECOMENDADAS */}
                <div id="home-series-row" className="flex flex-col gap-4 mb-8">
                  <h3 className="text-lg md:text-xl font-display font-bold text-white tracking-wide">Séries em Destaque</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {seriesList.slice(0, 6).map((series) => (
                      <div
                        key={series.id}
                        id={`home-series-item-${series.id}`}
                        onClick={() => handleOpenDetail(series, 'series')}
                        className="flex flex-col gap-2 cursor-pointer group"
                      >
                        <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 relative">
                          <img
                            src={series.posterUrl}
                            alt={series.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-red text-white px-3 py-1.5 rounded-xl font-mono">
                              Ver Detalhes
                            </span>
                          </div>

                          <div className="absolute top-2 left-2 flex items-center gap-0.5 text-[9px] font-mono font-bold text-yellow-500 bg-black/70 px-1.5 py-0.5 rounded backdrop-blur">
                            <Star className="w-2.5 h-2.5 fill-yellow-500" />
                            {series.rating.toFixed(1)}
                          </div>
                        </div>
                        
                        <div className="text-left px-1">
                          <h4 className="text-xs font-bold text-white group-hover:text-accent-red truncate transition-colors">
                            {series.title}
                          </h4>
                          <span className="text-[10px] text-gray-500 font-mono font-semibold">
                            {series.year} • {series.seasonsCount} Temp.
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* SCREEN 3: MOVIES CATALOG TAB */}
            {activeTab === 'movies' && (
              <div id="movies-tab-view" className="flex flex-col gap-6 animate-fade-in text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-white tracking-wide">Catálogo de Filmes (VOD)</h2>
                    <p className="text-xs text-gray-400 font-mono mt-1">{filteredMovies.length} filmes disponíveis no servidor</p>
                  </div>

                  {/* Search Bar Input */}
                  <div className="relative w-full sm:w-80">
                    <input
                      id="movie-search-input"
                      type="text"
                      placeholder="Pesquisar por título ou sinopse..."
                      value={movieSearch}
                      onChange={(e) => setMovieSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold placeholder-gray-500 text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                    />
                    <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Categories filter rail & sorting selectors */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-b border-white/5 py-4">
                  
                  {/* Horizontally scrolling tags category panel */}
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                    {[
                      { id: 'all', label: 'Todos' },
                      { id: 'scifi', label: 'Ficção Científica' },
                      { id: 'action', label: 'Ação' },
                      { id: 'thriller', label: 'Suspense' },
                      { id: 'comedy', label: 'Comédia' },
                      { id: 'drama', label: 'Drama' },
                      { id: 'fantasy', label: 'Fantasia' },
                      { id: 'documentary', label: 'Documentário' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        id={`movie-cat-btn-${cat.id}`}
                        onClick={() => setMovieCategory(cat.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                          movieCategory === cat.id
                            ? 'bg-accent-red text-white shadow-lg shadow-accent-red/20'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Sorting dropdown */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                    <select
                      id="movie-sort-select"
                      value={movieSort}
                      onChange={(e) => setMovieSort(e.target.value)}
                      className="bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-gray-300 px-3 py-2 cursor-pointer focus:outline-none focus:border-accent-red focus:ring-1 focus:ring-accent-red"
                    >
                      <option value="popular" className="bg-[#0e111a] text-white">Mais Populares</option>
                      <option value="year" className="bg-[#0e111a] text-white">Lançamentos</option>
                      <option value="name" className="bg-[#0e111a] text-white">Ordem Alfabética (A-Z)</option>
                    </select>
                  </div>
                </div>

                {/* Grid listing movies */}
                {filteredMovies.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                    {filteredMovies.map((movie) => (
                      <div
                        key={movie.id}
                        id={`movies-item-${movie.id}`}
                        onClick={() => handleOpenDetail(movie, 'movie')}
                        className="flex flex-col gap-2 cursor-pointer group"
                      >
                        <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 relative">
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-red text-white px-3 py-1.5 rounded-xl font-mono">
                              Ver Detalhes
                            </span>
                          </div>

                          <div className="absolute top-2 left-2 flex items-center gap-0.5 text-[9px] font-mono font-bold text-yellow-500 bg-black/70 px-1.5 py-0.5 rounded backdrop-blur">
                            <Star className="w-2.5 h-2.5 fill-yellow-500" />
                            {movie.rating.toFixed(1)}
                          </div>
                        </div>
                        
                        <div className="text-left px-1">
                          <h4 className="text-xs font-bold text-white group-hover:text-accent-red truncate transition-colors">
                            {movie.title}
                          </h4>
                          <span className="text-[10px] text-gray-500 font-mono font-semibold">{movie.year} • VOD</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center bg-white/[0.01] border border-white/5 rounded-3xl">
                    <p className="text-sm text-gray-500 font-semibold font-mono">Nenhum filme encontrado correspondente aos filtros.</p>
                  </div>
                )}
              </div>
            )}

            {/* SCREEN 4: SERIES CATALOG TAB */}
            {activeTab === 'series' && (
              <div id="series-tab-view" className="flex flex-col gap-6 animate-fade-in text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-white tracking-wide">Catálogo de Séries (VOD)</h2>
                    <p className="text-xs text-gray-400 font-mono mt-1">{filteredSeries.length} séries disponíveis no servidor</p>
                  </div>

                  <div className="relative w-full sm:w-80">
                    <input
                      id="series-search-input"
                      type="text"
                      placeholder="Pesquisar por título ou sinopse..."
                      value={seriesSearch}
                      onChange={(e) => setSeriesSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold placeholder-gray-500 text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                    />
                    <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Category filters & sort selectors */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-b border-white/5 py-4">
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                    {[
                      { id: 'all', label: 'Todas' },
                      { id: 'scifi', label: 'Ficção Científica' },
                      { id: 'action', label: 'Ação' },
                      { id: 'thriller', label: 'Suspense' },
                      { id: 'comedy', label: 'Comédia' },
                      { id: 'drama', label: 'Drama' },
                      { id: 'fantasy', label: 'Fantasia' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        id={`series-cat-btn-${cat.id}`}
                        onClick={() => setSeriesCategory(cat.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                          seriesCategory === cat.id
                            ? 'bg-accent-red text-white shadow-lg shadow-accent-red/20'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                    <select
                      id="series-sort-select"
                      value={seriesSort}
                      onChange={(e) => setSeriesSort(e.target.value)}
                      className="bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-gray-300 px-3 py-2 cursor-pointer focus:outline-none focus:border-accent-red focus:ring-1 focus:ring-accent-red"
                    >
                      <option value="popular" className="bg-[#0e111a] text-white">Mais Populares</option>
                      <option value="year" className="bg-[#0e111a] text-white">Lançamentos</option>
                      <option value="name" className="bg-[#0e111a] text-white">Ordem Alfabética (A-Z)</option>
                    </select>
                  </div>
                </div>

                {/* Grid listing series */}
                {filteredSeries.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                    {filteredSeries.map((series) => (
                      <div
                        key={series.id}
                        id={`series-item-${series.id}`}
                        onClick={() => handleOpenDetail(series, 'series')}
                        className="flex flex-col gap-2 cursor-pointer group"
                      >
                        <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 hover:border-white/15 relative">
                          <img
                            src={series.posterUrl}
                            alt={series.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-red text-white px-3 py-1.5 rounded-xl font-mono">
                              Ver Detalhes
                            </span>
                          </div>

                          <div className="absolute top-2 left-2 flex items-center gap-0.5 text-[9px] font-mono font-bold text-yellow-500 bg-black/70 px-1.5 py-0.5 rounded backdrop-blur">
                            <Star className="w-2.5 h-2.5 fill-yellow-500" />
                            {series.rating.toFixed(1)}
                          </div>
                        </div>
                        
                        <div className="text-left px-1">
                          <h4 className="text-xs font-bold text-white group-hover:text-accent-red truncate transition-colors">
                            {series.title}
                          </h4>
                          <span className="text-[10px] text-gray-500 font-mono font-semibold">
                            {series.year} • {series.seasonsCount} Temp.
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center bg-white/[0.01] border border-white/5 rounded-3xl">
                    <p className="text-sm text-gray-500 font-semibold font-mono">Nenhuma série encontrada correspondente aos filtros.</p>
                  </div>
                )}
              </div>
            )}

            {/* SCREEN 5: LIVE TV & SCHEDULE EPG TAB */}
            {activeTab === 'live' && (
              <div id="live-tab-view" className="flex flex-col gap-6 animate-fade-in text-left">
                
                <div>
                  <h2 className="text-2xl font-display font-bold text-white tracking-wide">TV ao Vivo & Guia de Programação (EPG)</h2>
                  <p className="text-xs text-gray-400 font-mono mt-1">Conexão direta M3U8/TS com servidores remotos de transmissão</p>
                </div>

                {/* Double Panel Layout Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* LEFT COLUMN: Categories & Channel Checklist (4 columns span) */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    
                    {/* Category Filter selector */}
                    <div className="flex gap-1.5 overflow-x-auto scrollbar-hide bg-white/[0.02] border border-white/5 p-1.5 rounded-2xl">
                      {[
                        { id: 'all', label: 'Todos' },
                        { id: 'sports', label: 'Esportes' },
                        { id: 'movies', label: 'Filmes' },
                        { id: 'news', label: 'Notícias' },
                        { id: 'docs', label: 'Docs' },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          id={`live-cat-btn-${cat.id}`}
                          onClick={() => setSelectedLiveCategory(cat.id)}
                          className={`flex-1 px-3 py-2 rounded-xl text-[10px] uppercase tracking-wider font-extrabold transition-all text-center cursor-pointer whitespace-nowrap ${
                            selectedLiveCategory === cat.id
                              ? 'bg-accent-red text-white'
                              : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Channels vertical table listing */}
                    <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto pr-1">
                      {filteredLiveChannels.map((channel) => {
                        const isSelected = selectedLiveChannel?.id === channel.id;
                        return (
                          <div
                            key={channel.id}
                            id={`live-channel-row-${channel.id}`}
                            onClick={() => setSelectedLiveChannel(channel)}
                            className={`flex items-center justify-between gap-4 p-3 rounded-2xl cursor-pointer border transition-all text-left ${
                              isSelected
                                ? 'bg-accent-red/10 border-accent-red/30'
                                : 'bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.03]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {/* Logo text circle */}
                              <div className="w-10 h-10 rounded-xl bg-accent-red/20 border border-accent-red/30 flex items-center justify-center font-display font-black text-xs text-white">
                                {channel.logoText}
                              </div>
                              <div className="flex flex-col text-left">
                                <span className="text-xs font-bold text-white">{channel.name}</span>
                                <span className="text-[10px] text-gray-400 font-medium truncate max-w-[180px] mt-1">
                                  {channel.currentProgramTitle}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1 font-mono text-right">
                              <span className="text-[9px] uppercase font-bold text-accent-red bg-accent-red/15 px-1.5 py-0.5 rounded tracking-widest">
                                Live
                              </span>
                              <span className="text-[9px] text-gray-500 font-bold mt-1">
                                Progresso: {channel.currentProgramProgress}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Active Player Frame & EPG Program schedules (7 columns span) */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    {selectedLiveChannel ? (
                      <>
                        {/* Monitor Frame & Active Video Cover Container */}
                        <div className="bg-[#0e111a] border border-white/5 rounded-3xl p-4 flex flex-col gap-4">
                          
                          {/* Simulated mini monitor display layout */}
                          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black flex flex-col justify-between p-4 border border-white/5 shadow-inner group">
                            
                            {/* Cosmic animated ripples simulating active video */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/20 via-blue-950/20 to-red-950/20" />
                            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:12px_12px]" />
                            
                            {/* Scanlines layer */}
                            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:100%_4px]" />

                            <div className="relative z-10 flex items-center justify-between">
                              <span className="text-[9px] font-mono font-black tracking-widest uppercase bg-accent-red text-white px-2 py-0.5 rounded flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                                Transmissão {activeUser?.streamFormat || 'HLS'}
                              </span>
                              <span className="text-[10px] font-bold text-gray-300 font-mono">
                                1080p @ 60 FPS
                              </span>
                            </div>

                            {/* Centered big play hover button */}
                            <button
                              id="live-play-full-screen-center"
                              onClick={() => triggerPlay(selectedLiveChannel.name, 'TV Ao Vivo')}
                              className="relative z-10 w-16 h-16 rounded-full bg-accent-red text-white mx-auto flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all"
                            >
                              <Play className="w-8 h-8 fill-white translate-x-0.5" />
                            </button>

                            <div className="relative z-10 flex items-end justify-between">
                              <div className="text-left">
                                <h3 className="text-sm font-bold text-white leading-none">{selectedLiveChannel.name}</h3>
                                <p className="text-xs text-gray-400 mt-1.5">{selectedLiveChannel.currentProgramTitle}</p>
                              </div>

                              <button
                                id="live-play-full-screen-btn"
                                onClick={() => triggerPlay(selectedLiveChannel.name, 'TV Ao Vivo')}
                                className="px-4 py-2 bg-white/15 hover:bg-white/20 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all"
                              >
                                Tela Cheia
                              </button>
                            </div>
                          </div>

                          {/* Channel program horizontal timeline overview */}
                          <div className="flex flex-col gap-1.5 text-left">
                            <span className="text-[10px] font-bold text-gray-500 uppercase font-mono tracking-widest">Programa Atual</span>
                            <div className="flex justify-between items-center text-xs font-semibold">
                              <span className="text-white">{selectedLiveChannel.currentProgramTitle}</span>
                              <span className="text-gray-400 font-mono">{selectedLiveChannel.currentProgramDuration}</span>
                            </div>
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-1 relative">
                              <div className="h-full bg-accent-red rounded-full" style={{ width: `${selectedLiveChannel.currentProgramProgress}%` }} />
                            </div>
                          </div>
                        </div>

                        {/* EPG Program schedule grid listing */}
                        <div className="flex flex-col gap-3 text-left">
                          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-mono">Guia de Programação (EPG) Próximos</h3>
                          <div className="flex flex-col gap-2">
                            {activeChannelEPG.length > 0 ? (
                              activeChannelEPG.map((epg) => (
                                <div
                                  key={epg.id}
                                  id={`epg-program-item-${epg.id}`}
                                  className={`p-4 rounded-2xl border ${
                                    epg.isCurrent
                                      ? 'bg-accent-red/5 border-accent-red/20'
                                      : 'bg-white/[0.01] border-white/5'
                                  }`}
                                >
                                  <div className="flex justify-between items-start gap-4">
                                    <div className="text-left">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-white">{epg.title}</span>
                                        {epg.isCurrent && (
                                          <span className="text-[9px] font-black uppercase tracking-wider font-mono text-accent-red bg-accent-red/10 px-1 py-0.5 rounded">
                                            No Ar Agora
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{epg.description}</p>
                                    </div>

                                    <div className="flex-shrink-0 text-right font-mono text-xs font-semibold text-gray-400 bg-white/5 px-2.5 py-1 rounded">
                                      {epg.startTime} - {epg.endTime}
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="py-8 text-center bg-white/[0.01] border border-white/5 rounded-2xl">
                                <p className="text-xs text-gray-500 font-semibold font-mono">
                                  Nenhum Guia EPG disponível para este canal no momento.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="py-24 text-center bg-white/[0.01] border border-white/5 rounded-3xl">
                        <p className="text-sm text-gray-500 font-semibold">Selecione um canal da lista ao lado para assistir.</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* SCREEN 6: ADMINISTRATION CONFIG TAB */}
            {activeTab === 'admin' && (
              <div id="admin-tab-view" className="flex flex-col gap-8 animate-fade-in text-left">
                
                <div>
                  <h2 className="text-2xl font-display font-bold text-white tracking-wide">Painel Administrativo</h2>
                  <p className="text-xs text-gray-400 font-mono mt-1">Gerenciamento de conexões, servidores IPTV e customização da marca</p>
                </div>

                {/* Key Metrics cards layout */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Conexões Ativas', val: `${activeUser?.activeConnections || 2} / ${activeUser?.connectionsLimit || 4}`, desc: 'Limite de telas simultâneas', icon: Cpu, color: 'text-indigo-400' },
                    { label: 'Canais Sincronizados', val: '1.204', desc: 'Sincronizados via Xtream Codes', icon: Tv, color: 'text-green-400' },
                    { label: 'Filmes Sincronizados', val: '4.230', desc: 'Formatos M3U8 e TS', icon: Film, color: 'text-yellow-400' },
                    { label: 'Latência do Gateway', val: '38 ms', desc: 'Excelente - Sem buffering', icon: Activity, color: 'text-accent-red' },
                  ].map((metric, idx) => {
                    const IconComp = metric.icon;
                    return (
                      <div key={idx} className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-32 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono">{metric.label}</span>
                          <IconComp className={`w-5 h-5 ${metric.color}`} />
                        </div>
                        <div>
                          <h4 className="text-2xl font-bold text-white tracking-tight mt-2">{metric.val}</h4>
                          <p className="text-[9px] text-gray-500 font-bold mt-1 font-mono tracking-wide">{metric.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* LEFT: IPTV Servers Management List Table (7 columns span) */}
                  <div className="lg:col-span-7 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white tracking-wide">Diretório de Servidores IPTV</h3>
                      <button
                        id="admin-add-server-toggle-btn"
                        onClick={() => setIsAddingServer(!isAddingServer)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-accent-red hover:bg-red-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Adicionar Novo
                      </button>
                    </div>

                    {/* Inline Server Addition Form */}
                    {isAddingServer && (
                      <form onSubmit={handleAddServer} className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col gap-4 text-left animate-fade-in">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Novo Servidor IPTV</h4>
                          <button type="button" onClick={() => setIsAddingServer(false)} className="text-gray-400 hover:text-white">
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[9px] uppercase font-bold text-gray-400 font-mono">Nome de Exibição</label>
                            <input
                              type="text"
                              required
                              value={newServerName}
                              onChange={(e) => setNewServerName(e.target.value)}
                              placeholder="Ex: BR-South 02 (Optimus VIP)"
                              className="px-3 py-2 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold text-white focus:outline-none"
                            />
                          </div>
                          
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[9px] uppercase font-bold text-gray-400 font-mono">Endereço DNS</label>
                            <input
                              type="text"
                              required
                              value={newServerDns}
                              onChange={(e) => setNewServerDns(e.target.value)}
                              placeholder="Ex: vip-dns.ftvsplay.cc"
                              className="px-3 py-2 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-1">
                          <div className="flex items-center gap-2">
                            <label className="text-[9px] uppercase font-bold text-gray-400 font-mono mr-1">Status Inicial:</label>
                            <button
                              type="button"
                              onClick={() => setNewServerStatus('online')}
                              className={`px-2.5 py-1 text-[9px] font-bold rounded ${newServerStatus === 'online' ? 'bg-green-500/10 text-green-400 border border-green-500/25' : 'bg-white/5 text-gray-400'}`}
                            >
                              ONLINE
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewServerStatus('offline')}
                              className={`px-2.5 py-1 text-[9px] font-bold rounded ${newServerStatus === 'offline' ? 'bg-red-500/10 text-red-400 border border-red-500/25' : 'bg-white/5 text-gray-400'}`}
                            >
                              OFFLINE
                            </button>
                          </div>

                          <button
                            type="submit"
                            className="px-4 py-2 bg-accent-red hover:bg-red-700 text-white font-bold text-[10px] uppercase rounded-xl shadow-lg"
                          >
                            Salvar Servidor
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Servers Listing Checklist Table */}
                    <div className="flex flex-col gap-3">
                      {servers.map((srv) => (
                        <div
                          key={srv.id}
                          id={`admin-server-item-${srv.id}`}
                          className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-white">{srv.name}</h4>
                              {srv.isDefault && (
                                <span className="text-[8px] font-black uppercase tracking-wider font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 px-1 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400 font-mono mt-1">{srv.dnsAddress}</p>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            {/* Toggleable Status marker button */}
                            <button
                              onClick={() => handleToggleServerStatus(srv.id)}
                              className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider font-mono cursor-pointer transition-colors ${
                                srv.status === 'online'
                                  ? 'bg-green-500/15 text-green-400 border border-green-500/20 hover:bg-green-500/25'
                                  : 'bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/25'
                              }`}
                            >
                              {srv.status === 'online' ? '🟢 Online' : '🔴 Offline'}
                            </button>

                            {/* Delete button */}
                            <button
                              id={`delete-server-btn-${srv.id}`}
                              onClick={() => handleDeleteServer(srv.id)}
                              className="p-1.5 bg-white/5 hover:bg-red-500/10 hover:text-red-400 text-gray-400 rounded-lg transition-colors cursor-pointer"
                              title="Excluir Servidor"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* RIGHT: Customize Branding Form (5 columns span) */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <h3 className="text-base font-bold text-white tracking-wide">Customização de Marca & Logo</h3>
                    
                    <form onSubmit={handleSaveBrandConfig} className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col gap-4 text-left">
                      
                      {/* Name change */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] uppercase font-bold text-gray-400 font-mono">Nome da Plataforma</label>
                        <input
                          id="admin-brand-name-input"
                          type="text"
                          value={brandInputName}
                          onChange={(e) => setBrandInputName(e.target.value)}
                          className="px-3.5 py-2.5 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                        />
                      </div>

                      {/* Header Logo overlay text change */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] uppercase font-bold text-gray-400 font-mono">Texto do Logo</label>
                        <input
                          id="admin-logo-text-input"
                          type="text"
                          value={brandInputLogo}
                          onChange={(e) => setBrandInputLogo(e.target.value)}
                          className="px-3.5 py-2.5 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                        />
                      </div>

                      {/* Engine Version change */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] uppercase font-bold text-gray-400 font-mono">Versão do App</label>
                        <input
                          id="admin-version-input"
                          type="text"
                          value={brandInputVersion}
                          onChange={(e) => setBrandInputVersion(e.target.value)}
                          className="px-3.5 py-2.5 bg-white/5 border border-white/5 focus:border-accent-red/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-accent-red"
                        />
                      </div>

                      <button
                        id="admin-save-config-btn"
                        type="submit"
                        className="w-full py-3 bg-accent-red hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-colors cursor-pointer mt-2"
                      >
                        Salvar Identidade
                      </button>
                    </form>

                    <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl flex items-start gap-3 text-left">
                      <ShieldAlert className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white">Segurança Sem Banco de Dados</span>
                        <p className="text-[10px] text-gray-500 leading-relaxed mt-1">
                          Todas as alterações feitas neste painel são armazenadas localmente de forma persistente no cache de sandbox (localStorage), mantendo o ecossistema livre de dependências de servidores centralizados.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* SCREEN 7: USER SETTINGS & DETAILS TAB */}
            {activeTab === 'account' && (
              <div id="account-tab-view" className="flex flex-col gap-6 animate-fade-in text-left">
                
                <div>
                  <h2 className="text-2xl font-display font-bold text-white tracking-wide">Minha Conta IPTV</h2>
                  <p className="text-xs text-gray-400 font-mono mt-1">Dados de conexões da assinatura e sincronizações de cache</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* LEFT: Subscription Details Card (7 columns span) */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col gap-5 text-left relative overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500/30 via-green-500 to-green-500/30" />
                      
                      <div className="flex items-center gap-4 border-b border-white/5 pb-4">
                        <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 font-display font-black text-lg">
                          VIP
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-400 font-mono">CONTA PREMIUM IPTV ELITE</span>
                          <h3 className="text-lg font-bold text-white leading-none mt-1">{activeUser?.username}</h3>
                        </div>
                      </div>

                      {/* Details specs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500 uppercase font-mono">Servidor de Link</span>
                          <span className="text-white truncate">{activeUser?.serverName}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500 uppercase font-mono">Endereço DNS Ativo</span>
                          <span className="text-white truncate font-mono">{activeUser?.serverDns}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500 uppercase font-mono">Limite de Telas Simultâneas</span>
                          <span className="text-white">{activeUser?.connectionsLimit} Conexões Máximas</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-gray-500 uppercase font-mono">Expiração da Chave IPTV</span>
                          <span className="text-white font-mono">{activeUser?.expiresAt} ({getDaysRemaining()} dias)</span>
                        </div>
                      </div>

                      <hr className="border-white/5" />

                      {/* Stream Format Option Selector */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase font-mono tracking-widest">
                          Formato do Stream de Transmissão (Contorna mixed content)
                        </span>
                        <div className="flex gap-2">
                          {[
                            { id: 'HLS/m3u8', label: 'HLS (m3u8) — Recomendado' },
                            { id: 'TS', label: 'TS (Transport Stream) — Legado' },
                          ].map((fmt) => (
                            <button
                              key={fmt.id}
                              id={`toggle-fmt-btn-${fmt.id === 'TS' ? 'ts' : 'hls'}`}
                              onClick={() => handleToggleFormat(fmt.id as 'HLS/m3u8' | 'TS')}
                              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                                activeUser?.streamFormat === fmt.id
                                  ? 'bg-accent-red text-white border-accent-red shadow-lg shadow-accent-red/10'
                                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {fmt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Sync EPG Guide simulation card */}
                    <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col gap-4 text-left">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-400 font-mono">SINCRONIZAÇÃO SOAP DE GRADE</span>
                          <h3 className="text-sm font-bold text-white mt-1">Carregar Canais & EPG Remotos</h3>
                        </div>
                        
                        <button
                          id="sync-epg-trigger-btn"
                          onClick={handleSyncEPG}
                          disabled={isSyncingEPG}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isSyncingEPG ? 'animate-spin' : ''}`} />
                          {isSyncingEPG ? 'Sincronizando...' : 'Sincronizar Agora'}
                        </button>
                      </div>

                      {/* Sync progress slider */}
                      {isSyncingEPG && (
                        <div className="flex flex-col gap-1 text-xs font-mono font-bold mt-2">
                          <div className="flex justify-between items-center text-gray-400">
                            <span>Sincronizando banco de dados volátil...</span>
                            <span>{syncProgress}%</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden mt-1 relative">
                            <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${syncProgress}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT: Interactive Server Connection Ping Terminal (5 columns span) */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <h3 className="text-base font-bold text-white tracking-wide">Status da Rede & Latência</h3>
                    
                    <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col gap-4 text-left">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white font-mono">Terminal Gateway Ping</span>
                        <button
                          id="ping-test-trigger-btn"
                          onClick={handleTestLatency}
                          disabled={isTestingPing}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-bold text-[10px] uppercase rounded-lg transition-all"
                        >
                          {isTestingPing ? 'Testando...' : 'Iniciar Ping'}
                        </button>
                      </div>

                      {/* Simulated shell logging lines */}
                      <div className="bg-black/85 rounded-xl p-4 h-44 font-mono text-[10px] text-green-400 leading-relaxed overflow-y-auto border border-white/5 flex flex-col">
                        {terminalLogs.length > 0 ? (
                          terminalLogs.map((log, i) => (
                            <span key={i}>{log}</span>
                          ))
                        ) : (
                          <span className="text-gray-500">Aguardando comando de ping...</span>
                        )}
                      </div>

                      {pingLatency && (
                        <div className="flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                          <Wifi className="w-5 h-5 text-green-400" />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-white">Sinal Excelente • {pingLatency} ms</span>
                            <span className="text-[10px] text-gray-500 leading-none mt-1">
                              Servidor está respondendo imediatamente sem engasgos.
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </main>
        </>
      )}

      {/* IMMERSIVE VIDEO STREAMING PLAYER */}
      {activeVideo && (
        <VideoPlayer
          title={activeVideo.title}
          subtitle={activeVideo.subtitle}
          onClose={() => setActiveVideo(null)}
        />
      )}

      {/* LISTS DETAIL OVERLAYS AND POPUPS */}
      {activeDetailItem && (
        <DetailModal
          item={activeDetailItem}
          type={activeDetailType}
          episodes={episodesList}
          onClose={() => setActiveDetailItem(null)}
          onPlay={triggerPlay}
        />
      )}

    </div>
  );
}

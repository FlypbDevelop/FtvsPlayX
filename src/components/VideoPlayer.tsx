import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, Subtitles, Settings, Maximize, X, Check, Flame } from 'lucide-react';

interface VideoPlayerProps {
  title: string;
  subtitle: string;
  onClose: () => void;
}

const CAPTIONS = [
  { time: 2, text: '[Sons de vento solar sussurrando...]' },
  { time: 5, text: 'Comandante Kael: "A conexão com a Terra caiu."' },
  { time: 10, text: 'Dra. Silva: "O transmissor quântico... foi derretido por dentro."' },
  { time: 15, text: 'Cmdt. Kael: "Isso não foi um acidente solar. Alguém sabotou."' },
  { time: 20, text: '[Música de suspense eletrônico se intensifica]' },
  { time: 25, text: 'Mercenário Flint: "Se vocês querem sobreviver ao inverno, abram as comportas."' },
  { time: 30, text: 'Dra. Silva: "Nós não podemos confiar nele, Kael!"' },
  { time: 35, text: 'Cmdt. Kael: "Preparem os escudos magnéticos. Agora!"' },
  { time: 42, text: '[Explosão distante ecoa na fuselagem]' },
  { time: 48, text: 'IA do Sistema: "Alerta: Vazamento de oxigênio no Setor 4."' },
];

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ title, subtitle, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120); // 2 minutes for interactive test loop
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [subtitleLang, setSubtitleLang] = useState('PT-BR'); // PT-BR, EN, OFF
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [quality, setQuality] = useState('1080p (FHD)');
  
  const [showSettings, setShowSettings] = useState(false);
  const [showSubMenu, setShowSubMenu] = useState(false);
  const [activeCaption, setActiveCaption] = useState('');
  
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Trigger time progression when playing
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            return 0; // Loop back
          }
          return prev + 1 * playbackSpeed;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, playbackSpeed]);

  // Track dynamic subtitle overlays based on currentTime
  useEffect(() => {
    if (!showSubtitles || subtitleLang === 'OFF') {
      setActiveCaption('');
      return;
    }
    
    const timeInt = Math.floor(currentTime);
    const foundCaption = CAPTIONS.find(c => timeInt >= c.time && timeInt < c.time + 4);
    
    if (foundCaption) {
      if (subtitleLang === 'EN') {
        // Simple English translation
        const enMap: { [key: string]: string } = {
          '[Sons de vento solar sussurrando...]': '[Solar wind whispering sounds...]',
          'Comandante Kael: "A conexão com a Terra caiu."': 'Commander Kael: "The Earth connection is down."',
          'Dra. Silva: "O transmissor quântico... foi derretido por dentro."': 'Dr. Silva: "The quantum transmitter... melted from the inside."',
          'Cmdt. Kael: "Isso não foi um acidente solar. Alguém sabotou."': 'Cmdt. Kael: "This wasn\'t a solar accident. Someone sabotaged it."',
          '[Música de suspense eletrônico se intensifica]': '[Electronic suspense music intensifies]',
          'Mercenário Flint: "Se vocês querem sobreviver ao inverno, abram as comportas."': 'Mercenary Flint: "If you want to survive the winter, open the airlocks."',
          'Dra. Silva: "Nós não podemos confiar nele, Kael!"': 'Dr. Silva: "We cannot trust him, Kael!"',
          'Cmdt. Kael: "Preparem os escudos magnéticos. Agora!"': 'Cmdt. Kael: "Prepare magnetic shields. Now!"',
          '[Explosão distante ecoa na fuselagem]': '[Distant explosion echoes in the hull]',
          'IA do Sistema: "Alerta: Vazamento de oxigênio no Setor 4."': 'System AI: "Warning: Oxygen leak in Sector 4."',
        };
        setActiveCaption(enMap[foundCaption.text] || foundCaption.text);
      } else {
        setActiveCaption(foundCaption.text);
      }
    } else {
      setActiveCaption('');
    }
  }, [currentTime, showSubtitles, subtitleLang]);

  // Handle click on timeline to seek
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const percentage = Math.max(0, Math.min(1, clickX / width));
      setCurrentTime(percentage * duration);
    }
  };

  // Skip time forward or backward
  const handleSkip = (seconds: number) => {
    setCurrentTime((prev) => Math.max(0, Math.min(duration, prev + seconds)));
  };

  const progressPercent = (currentTime / duration) * 100;

  return (
    <div id="immersive-player-fullscreen" className="fixed inset-0 bg-black z-50 flex flex-col justify-between overflow-hidden font-sans select-none">
      
      {/* Cinematic Dynamic Background Visual Simulation */}
      <div className="absolute inset-0 pointer-events-none opacity-25 mix-blend-screen flex items-center justify-center">
        {isPlaying ? (
          <div className="w-full h-full relative">
            {/* Dynamic spinning space galaxy grids & color flares */}
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/20 via-blue-950/20 to-red-950/20 animate-pulse duration-[10s]" />
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-red/10 rounded-full blur-3xl animate-bounce duration-[15s]" />
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl animate-pulse duration-[8s]" />
            
            {/* Moving grid lines indicating active stream telemetry */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px]" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-black/85 flex items-center justify-center">
            {/* Old static television scanlines */}
            <div className="w-full h-full bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:16px_16px]" />
          </div>
        )}
      </div>

      {/* Top Bar Controls */}
      <div className="relative z-10 w-full p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between">
        <div className="flex flex-col text-left">
          <span className="text-xs font-mono font-bold text-accent-red tracking-widest uppercase flex items-center gap-1.5 mb-1">
            <span className="w-2 h-2 rounded-full bg-accent-red animate-ping" />
            Stream de Simulação IPTV
          </span>
          <h2 id="player-title" className="text-xl md:text-2xl font-display font-bold text-white leading-tight">
            {title}
          </h2>
          <p id="player-subtitle" className="text-sm text-gray-400 mt-1">{subtitle}</p>
        </div>

        {/* Close Button */}
        <button
          id="player-close-btn"
          onClick={onClose}
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-accent-red hover:text-white transition-all duration-300 flex items-center justify-center text-gray-300 hover:scale-105 active:scale-95"
          title="Fechar Reprodutor"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Centered Controls Overlay (Appears on hover or static) */}
      <div className="relative z-10 flex items-center justify-center gap-8 md:gap-16 my-auto">
        {/* Skip Back 10s */}
        <button
          id="player-skip-back-btn"
          onClick={() => handleSkip(-10)}
          className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/50 border border-white/5 hover:border-white/20 text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group"
        >
          <RotateCcw className="w-6 h-6 md:w-7 md:h-7 transition-transform group-hover:rotate-12" />
        </button>

        {/* Master Play/Pause Toggle */}
        <button
          id="player-play-pause-btn"
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-red text-white flex items-center justify-center shadow-2xl shadow-accent-red/30 hover:scale-105 active:scale-95 transition-all duration-300 relative"
        >
          {isPlaying ? (
            <Pause className="w-10 h-10 md:w-12 md:h-12 fill-white" />
          ) : (
            <Play className="w-10 h-10 md:w-12 md:h-12 fill-white translate-x-1" />
          )}
        </button>

        {/* Skip Forward 10s */}
        <button
          id="player-skip-forward-btn"
          onClick={() => handleSkip(10)}
          className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/50 border border-white/5 hover:border-white/20 text-gray-300 hover:text-white flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group"
        >
          <RotateCw className="w-6 h-6 md:w-7 md:h-7 transition-transform group-hover:-rotate-12" />
        </button>
      </div>

      {/* Subtitles Overlay */}
      {activeCaption && (
        <div id="player-subtitles-overlay" className="relative z-10 w-full px-6 flex justify-center pointer-events-none mb-4 animate-fade-in">
          <p className="bg-black/85 text-white font-sans text-base md:text-xl font-medium px-4 py-2 rounded-lg border border-white/10 tracking-wide text-center max-w-xl md:max-w-2xl leading-relaxed shadow-2xl">
            {activeCaption}
          </p>
        </div>
      )}

      {/* Bottom Controls Panel */}
      <div className="relative z-10 w-full p-6 bg-gradient-to-t from-black/95 via-black/80 to-transparent flex flex-col gap-4">
        
        {/* Playback Timeline Seeker */}
        <div className="flex flex-col gap-1.5">
          <div
            id="player-timeline"
            ref={timelineRef}
            onClick={handleTimelineClick}
            className="h-2 w-full bg-white/10 rounded-full cursor-pointer relative group transition-all hover:h-3"
          >
            {/* Filled Progress Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-accent-red rounded-full flex items-center justify-end"
              style={{ width: `${progressPercent}%` }}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-white border border-accent-red scale-0 group-hover:scale-100 transition-transform duration-150 shadow" />
            </div>
          </div>
          
          {/* Timeline Counters */}
          <div className="flex justify-between items-center text-xs font-mono text-gray-400">
            <span>{formatTime(currentTime)}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded tracking-widest font-mono">
                Buffered (100%)
              </span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        {/* Toolbar buttons */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-1">
          {/* Left Toolbar Items (Play status, Volume) */}
          <div className="flex items-center gap-6">
            <button
              id="player-small-play-btn"
              onClick={() => setIsPlaying(!isPlaying)}
              className="text-gray-300 hover:text-white transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>

            {/* Volume controls */}
            <div className="flex items-center gap-2 group">
              <button
                id="player-mute-btn"
                onClick={() => setIsMuted(!isMuted)}
                className="text-gray-300 hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                id="player-volume-slider"
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setIsMuted(false);
                }}
                className="w-20 accent-accent-red h-1.5 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20"
              />
              <span className="text-xs font-mono text-gray-400 hidden group-hover:inline w-8">
                {isMuted ? 'Mudo' : `${volume}%`}
              </span>
            </div>
          </div>

          {/* Right Toolbar Items (Subtitles, Settings, Fullscreen) */}
          <div className="flex items-center gap-5 relative">
            
            {/* Subtitles Selector */}
            <button
              id="player-subtitles-btn"
              onClick={() => {
                setShowSubMenu(!showSubMenu);
                setShowSettings(false);
              }}
              className={`flex items-center gap-1.5 text-sm font-medium px-2.5 py-1.5 rounded-lg transition-all ${
                showSubtitles && subtitleLang !== 'OFF'
                  ? 'bg-accent-red/20 text-white border border-accent-red/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              title="Legendas"
            >
              <Subtitles className="w-4.5 h-4.5" />
              <span className="text-xs font-mono uppercase">{subtitleLang}</span>
            </button>

            {/* Subtitles dropdown */}
            {showSubMenu && (
              <div className="absolute bottom-14 right-24 bg-black/95 border border-white/10 rounded-xl p-2 flex flex-col gap-1 w-40 shadow-2xl z-20 text-left">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 px-2 py-1 font-mono">Legendas</span>
                {[
                  { key: 'PT-BR', label: 'Português' },
                  { key: 'EN', label: 'English' },
                  { key: 'OFF', label: 'Desativado' },
                ].map((lang) => (
                  <button
                    key={lang.key}
                    onClick={() => {
                      setSubtitleLang(lang.key);
                      setShowSubtitles(lang.key !== 'OFF');
                      setShowSubMenu(false);
                    }}
                    className="flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left"
                  >
                    <span>{lang.label}</span>
                    {subtitleLang === lang.key && <Check className="w-3.5 h-3.5 text-accent-red" />}
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Speed Settings Toggle */}
            <button
              id="player-settings-btn"
              onClick={() => {
                setShowSettings(!showSettings);
                setShowSubMenu(false);
              }}
              className={`p-2 rounded-lg transition-all ${
                showSettings ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              title="Configurações de Reprodução"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Settings dropdown card */}
            {showSettings && (
              <div className="absolute bottom-14 right-10 bg-black/95 border border-white/10 rounded-xl p-3 flex flex-col gap-3 w-56 shadow-2xl z-20 text-left">
                {/* Speed Controls */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 font-mono">Velocidade</span>
                  <div className="grid grid-cols-4 gap-1">
                    {[0.5, 1.0, 1.5, 2.0].map((speed) => (
                      <button
                        key={speed}
                        onClick={() => setPlaybackSpeed(speed)}
                        className={`py-1 text-[10px] font-mono font-bold rounded-md border transition-all ${
                          playbackSpeed === speed
                            ? 'bg-accent-red text-white border-accent-red'
                            : 'bg-transparent text-gray-400 border-white/10 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* Stream Format Quality */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500 font-mono">Qualidade IPTV</span>
                  {['1080p (FHD)', '720p (HD)', '480p (SD)', 'Automático'].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setQuality(q);
                        setShowSettings(false);
                      }}
                      className="flex items-center justify-between px-2 py-1.5 text-xs font-medium rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-left"
                    >
                      <span>{q}</span>
                      {quality === q && <Check className="w-3.5 h-3.5 text-accent-red" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Maximize Toggle */}
            <button
              id="player-fullscreen-btn"
              onClick={() => {
                // Request standard elements fullscreen or notify simulated status
                const container = document.getElementById('immersive-player-fullscreen');
                if (container) {
                  if (!document.fullscreenElement) {
                    container.requestFullscreen().catch(() => {});
                  } else {
                    document.exitFullscreen().catch(() => {});
                  }
                }
              }}
              className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-all"
              title="Tela Cheia"
            >
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

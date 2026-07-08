import React, { useState } from 'react';
import { X, Calendar, Clock, Star, Play, ChevronDown, ListStart } from 'lucide-react';
import { Movie, Series, Episode } from '../types';

interface DetailModalProps {
  item: Movie | Series | null;
  type: 'movie' | 'series';
  episodes: Episode[];
  onClose: () => void;
  onPlay: (title: string, subtitle: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  type,
  episodes,
  onClose,
  onPlay,
}) => {
  if (!item) return null;

  const [selectedSeason, setSelectedSeason] = useState(1);
  const [showSeasonDropdown, setShowSeasonDropdown] = useState(false);

  // Filter episodes belonging to the active season (only relevant if type is series)
  const filteredEpisodes = type === 'series'
    ? episodes.filter(ep => ep.seriesId === item.id && ep.seasonNumber === selectedSeason)
    : [];

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      id="detail-modal-overlay"
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-black/85 backdrop-blur-md z-40 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        id="detail-modal-container"
        className="relative bg-[#0e111a] border border-white/5 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl my-8 animate-fade-in text-left"
      >
        {/* Backdrop Header Graphic */}
        <div className="relative h-64 md:h-96 w-full">
          <div className="absolute inset-0">
            <img
              src={item.backdropUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {/* Gradients to fade to black */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e111a] via-[#0e111a]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0e111a] via-transparent to-transparent" />
          </div>

          {/* Close Button */}
          <button
            id="modal-close-btn"
            onClick={onClose}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-black/65 hover:bg-accent-red/20 hover:text-white border border-white/10 flex items-center justify-center text-gray-300 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Core Spotlight Info on Backdrop bottom */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row md:items-end gap-6">
            {/* Poster Thumbnail */}
            <img
              src={item.posterUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-32 md:w-40 rounded-xl shadow-2xl border border-white/10 hidden sm:block transform hover:scale-105 transition-transform"
            />

            <div className="flex-1">
              <span className="text-xs font-semibold tracking-wider bg-accent-red/20 border border-accent-red/35 text-white px-2.5 py-1 rounded-full uppercase">
                {item.category === 'scifi' ? 'Ficção Científica' : 
                 item.category === 'action' ? 'Ação' :
                 item.category === 'thriller' ? 'Suspense' :
                 item.category === 'comedy' ? 'Comédia' :
                 item.category === 'drama' ? 'Drama' : 'Fantasia'}
              </span>

              <h2 id="modal-title" className="text-2xl md:text-4xl font-display font-black text-white mt-3 tracking-tight">
                {item.title}
              </h2>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-300 mt-3 font-mono">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  {item.year}
                </span>

                {type === 'movie' && (item as Movie).duration && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {(item as Movie).duration}
                  </span>
                )}

                <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded">
                  <Star className="w-3.5 h-3.5 fill-yellow-500" />
                  {item.rating.toFixed(1)}
                </span>
                
                <span className="text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
                  Ultra HD 4K
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Info Grid Content */}
        <div className="p-6 md:p-8 flex flex-col gap-8">
          
          {/* Synopsis and Cast Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2.5 font-mono">Sinopse</h3>
              <p id="modal-synopsis" className="text-gray-300 leading-relaxed text-sm md:text-base">
                {item.synopsis}
              </p>

              {type === 'movie' && (
                <button
                  id="modal-play-movie-btn"
                  onClick={() => onPlay(item.title, 'Filme Completo • Ultra HD')}
                  className="mt-6 flex items-center gap-2 px-6 py-3 bg-accent-red text-white font-semibold rounded-xl hover:bg-red-700 active:scale-95 transition-all shadow-lg shadow-accent-red/25 font-sans"
                >
                  <Play className="w-5 h-5 fill-white" />
                  Assistir Filme Agora
                </button>
              )}
            </div>

            {/* Cast Grid */}
            <div className="text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3.5 font-mono">Elenco Principal</h3>
              <div className="flex flex-col gap-3">
                {item.cast.map((actor, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <img
                      src={actor.avatarUrl}
                      alt={actor.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-white leading-none">{actor.name}</span>
                      <span className="text-[10px] text-gray-500 font-medium mt-1">{actor.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Series Season and Episode Selector Section */}
          {type === 'series' && (
            <div className="border-t border-white/5 pt-6 flex flex-col gap-5">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3 text-left">
                  <ListStart className="w-5 h-5 text-accent-red" />
                  <h3 className="text-base font-bold text-white tracking-wide">Guia de Episódios</h3>
                </div>

                {/* Interactive Custom Season Dropdown */}
                <div className="relative">
                  <button
                    id="modal-season-dropdown-btn"
                    onClick={() => setShowSeasonDropdown(!showSeasonDropdown)}
                    className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition-all"
                  >
                    Temporada {selectedSeason}
                    <ChevronDown className={`w-4 h-4 transition-transform ${showSeasonDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showSeasonDropdown && (
                    <div className="absolute right-0 mt-2 bg-[#121622] border border-white/10 rounded-xl p-1 shadow-2xl z-20 w-36">
                      {Array.from({ length: (item as Series).seasonsCount }, (_, i) => i + 1).map((seasonNum) => (
                        <button
                          key={seasonNum}
                          onClick={() => {
                            setSelectedSeason(seasonNum);
                            setShowSeasonDropdown(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-bold rounded-lg transition-colors ${
                            selectedSeason === seasonNum
                              ? 'bg-accent-red text-white'
                              : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          Temporada {seasonNum}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Episode List Selection */}
              <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1">
                {filteredEpisodes.length > 0 ? (
                  filteredEpisodes.map((ep) => (
                    <div
                      key={ep.id}
                      id={`modal-ep-item-${ep.id}`}
                      onClick={() => onPlay(`${item.title} - S${selectedSeason}E${ep.episodeNumber}`, ep.title)}
                      className="flex flex-col sm:flex-row gap-4 p-3 bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] rounded-2xl cursor-pointer transition-all group"
                    >
                      {/* Image Thumbnail with Hover play state */}
                      <div className="relative w-full sm:w-40 aspect-video rounded-xl overflow-hidden flex-shrink-0">
                        <img
                          src={ep.thumbnailUrl}
                          alt={ep.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-accent-red flex items-center justify-center text-white shadow-lg">
                            <Play className="w-5.5 h-5.5 fill-white translate-x-0.5" />
                          </div>
                        </div>
                      </div>

                      {/* Episode Context Info */}
                      <div className="flex-1 flex flex-col justify-between text-left">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-white group-hover:text-accent-red transition-colors">
                              {ep.title}
                            </h4>
                            <span className="text-xs font-mono text-gray-500 font-bold">{ep.duration}</span>
                          </div>
                          <p className="text-xs text-gray-400 leading-relaxed mt-1.5 line-clamp-2 md:line-clamp-3">
                            {ep.synopsis}
                          </p>
                        </div>
                        <span className="text-[10px] text-accent-red font-bold uppercase tracking-wider font-mono mt-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                          <Play className="w-3 h-3 fill-accent-red" />
                          Reproduzir Episódio
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center bg-white/[0.01] border border-white/5 rounded-2xl">
                    <p className="text-sm text-gray-500 font-semibold">Nenhum episódio cadastrado para esta temporada.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

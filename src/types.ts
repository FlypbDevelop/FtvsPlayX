export interface IPTVServer {
  id: string;
  name: string;
  dnsAddress: string;
  username?: string;
  password?: string;
  status: 'online' | 'offline';
  isDefault: boolean;
}

export interface CastMember {
  name: string;
  role: string;
  avatarUrl: string;
}

export interface Movie {
  id: string;
  title: string;
  category: 'action' | 'scifi' | 'thriller' | 'comedy' | 'drama' | 'documentary' | 'fantasy';
  year: number;
  rating: number;
  duration: string;
  synopsis: string;
  backdropUrl: string;
  posterUrl: string;
  cast: CastMember[];
  isTrending?: boolean;
}

export interface Series {
  id: string;
  title: string;
  category: 'action' | 'scifi' | 'thriller' | 'comedy' | 'drama' | 'documentary' | 'fantasy';
  year: number;
  rating: number;
  synopsis: string;
  backdropUrl: string;
  posterUrl: string;
  cast: CastMember[];
  seasonsCount: number;
  isTrending?: boolean;
}

export interface Episode {
  id: string;
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  duration: string;
  thumbnailUrl: string;
  synopsis: string;
}

export interface LiveChannel {
  id: string;
  name: string;
  category: 'sports' | 'news' | 'movies' | 'docs' | 'kids';
  logoUrl?: string;
  logoText: string;
  iconName: string;
  streamUrl: string;
  currentProgramTitle: string;
  currentProgramDuration: string;
  currentProgramProgress: number; // percentage
}

export interface EPGProgram {
  id: string;
  channelId: string;
  title: string;
  description: string;
  startTime: string; // e.g. "19:45"
  endTime: string;   // e.g. "22:00"
  isCurrent: boolean;
}

export interface UserSubscription {
  username: string;
  expiresAt: string;
  status: 'Ativo' | 'Expirado';
  connectionsLimit: number;
  activeConnections: number;
  serverName: string;
  serverDns: string;
  streamFormat: 'HLS/m3u8' | 'TS';
}

export interface SystemConfig {
  systemName: string;
  version: string;
  logoText: string;
  adminUsername: string;
  adminEmail: string;
}

// ─── Content Domain ──────────────────────────────────────────────────────────

export type ContentType = 'movie' | 'series' | 'documentary' | 'sport';
export type ContentRating = 'U' | 'U/A 7+' | 'U/A 13+' | 'U/A 16+' | 'A';
export type Quality = '4K' | 'HD' | 'SD';
export type PlanType = 'free' | 'premium' | 'ultra';

export interface Genre {
  id: string;
  name: string;
  color: string;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  description: string;
  duration: number; // minutes
  thumbnailUrl: string;
  isWatched: boolean;
  watchProgress: number; // 0-1
}

export interface Content {
  id: string;
  title: string;
  tagline: string;
  description: string;
  type: ContentType;
  genres: string[];
  rating: number; // 0-10
  contentRating: ContentRating;
  releaseYear: number;
  duration?: number; // minutes (for movies)
  seasons?: number;
  episodes?: Episode[];
  cast: CastMember[];
  director: string;
  language: string;
  quality: Quality[];
  posterUrl: string;
  bannerUrl: string;
  trailerUrl?: string;
  isNew: boolean;
  isPremium: boolean;
  isFeatured: boolean;
  tags: string[];
  category: string;
  accentColor: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  gradientColors: readonly [string, string];
  icon: string;
  contentCount: number;
}

// ─── User Domain ─────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  plan: PlanType;
  joinedDate: string;
  watchedCount: number;
  watchlistCount: number;
  hoursWatched: number;
  level: number;
  levelProgress: number; // 0-1
  preferredLanguages: string[];
}

export interface WatchHistoryItem {
  contentId: string;
  content: Content;
  watchedAt: string;
  progress: number; // 0-1
  episodeNumber?: number;
}

// ─── Navigation Types ─────────────────────────────────────────────────────────

export type RootStackParamList = {
  Main: undefined;
  Detail: { contentId: string; title: string };
};

export type BottomTabParamList = {
  Home: undefined;
  Search: undefined;
  Downloads: undefined;
  Profile: undefined;
};

// ─── Theme Types ──────────────────────────────────────────────────────────────

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  backgroundSecondary: string;
  card: string;
  surface: string;
  primary: string;
  primaryLight: string;
  accent: string;
  gold: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  error: string;
  success: string;
  tabBar: string;
  statusBar: 'light' | 'dark';
}

export interface AppTheme {
  mode: ThemeMode;
  colors: ThemeColors;
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

import type { AppTheme } from '../types';

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#080818',
    backgroundSecondary: '#0F0F2A',
    card: '#141430',
    surface: '#1A1A40',
    primary: '#7C3AED',
    primaryLight: '#A78BFA',
    accent: '#DB2777',
    gold: '#F59E0B',
    textPrimary: '#FFFFFF',
    textSecondary: '#94A3B8',
    textMuted: '#475569',
    border: 'rgba(255,255,255,0.08)',
    error: '#EF4444',
    success: '#10B981',
    tabBar: 'rgba(8,8,24,0.95)',
    statusBar: 'light',
  },
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  colors: {
    background: '#F8FAFF',
    backgroundSecondary: '#EEF2FF',
    card: '#FFFFFF',
    surface: '#F1F5F9',
    primary: '#7C3AED',
    primaryLight: '#A78BFA',
    accent: '#DB2777',
    gold: '#F59E0B',
    textPrimary: '#0F0F2A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    border: 'rgba(0,0,0,0.08)',
    error: '#EF4444',
    success: '#10B981',
    tabBar: 'rgba(248,250,255,0.97)',
    statusBar: 'dark',
  },
};

export const GENRE_COLORS: Record<string, string> = {
  Action: '#EF4444',
  Drama: '#8B5CF6',
  Comedy: '#F59E0B',
  Thriller: '#6366F1',
  'Sci-Fi': '#06B6D4',
  Documentary: '#10B981',
  Horror: '#DC2626',
  Romance: '#EC4899',
  Animation: '#F97316',
  Crime: '#64748B',
  Fantasy: '#A855F7',
  Adventure: '#0EA5E9',
};

export const CATEGORY_GRADIENTS: Record<string, readonly [string, string]> = {
  Action: ['#EF4444', '#991B1B'],
  Drama: ['#8B5CF6', '#5B21B6'],
  Comedy: ['#F59E0B', '#B45309'],
  Thriller: ['#6366F1', '#3730A3'],
  'Sci-Fi': ['#06B6D4', '#0E7490'],
  Documentary: ['#10B981', '#065F46'],
  Horror: ['#DC2626', '#7F1D1D'],
  Romance: ['#EC4899', '#9D174D'],
  Animation: ['#F97316', '#9A3412'],
  Crime: ['#64748B', '#334155'],
  Fantasy: ['#A855F7', '#6B21A8'],
  Adventure: ['#0EA5E9', '#075985'],
};

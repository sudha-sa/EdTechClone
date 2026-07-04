import { useThemeContext } from '../store/ThemeContext';
import type { AppTheme } from '../types';

interface UseThemeResult {
  theme: AppTheme;
  isDark: boolean;
  colors: AppTheme['colors'];
  toggleTheme: () => void;
}

export function useTheme(): UseThemeResult {
  const { theme, isDark, toggleTheme } = useThemeContext();
  return {
    theme,
    isDark,
    colors: theme.colors,
    toggleTheme,
  };
}

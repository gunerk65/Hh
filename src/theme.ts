import { useColorScheme } from 'react-native';

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  danger: string;
  success: string;
  live: string;
}

const light: Palette = {
  background: '#F5F4FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEECF9',
  border: '#E2E0F0',
  text: '#1A1730',
  textMuted: '#6B6785',
  primary: '#6C4BF4',
  primaryText: '#FFFFFF',
  danger: '#E5484D',
  success: '#30A46C',
  live: '#E5484D',
};

const dark: Palette = {
  background: '#0F0D1A',
  surface: '#1B1830',
  surfaceAlt: '#262240',
  border: '#302B4D',
  text: '#F4F2FF',
  textMuted: '#A29DBF',
  primary: '#8B6BFF',
  primaryText: '#FFFFFF',
  danger: '#FF6369',
  success: '#4CC38A',
  live: '#FF6369',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
};

export function useTheme(): { colors: Palette; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return { colors: isDark ? dark : light, isDark };
}

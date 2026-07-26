export const colors = {
  bg: '#050816',
  bgDeep: '#02040C',
  panel: '#0B1228',
  panelBorder: '#1E3A5F',
  ink: '#0A0F1F',
  white: '#FFFFFF',
  muted: 'rgba(255,255,255,0.72)',
  cyan: '#22D3EE',
  cyanGlow: '#67E8F9',
  magenta: '#E879F9',
  gold: '#FBBF24',
  goldCore: '#FDE68A',
  orange: '#FB923C',
  danger: '#FF2D55',
  dangerGlow: '#FF6B35',
  green: '#34D399',
  enemy: '#F43F5E',
  enemyAlt: '#A855F7',
  shield: '#60A5FA',
  yellow: '#FACC15',
  winBg: '#052E1A',
  loseBg: '#3B0A14',
  brand: '#0EA5E9',
  brandDark: '#0B1228',
  brandCard: '#111827',
  red: '#FF2D55',
  board: '#0B1B3A',
  playerRim: '#0F172A',
  orangeRing: '#EA580C',
};

export type LevelTheme = {
  id: 'cyber' | 'toxic' | 'volcanic';
  board: string;
  grid: string;
  accent: string;
  label: string;
};

export const LEVEL_THEMES: LevelTheme[] = [
  { id: 'cyber', board: '#071A3A', grid: 'rgba(34,211,238,0.18)', accent: '#22D3EE', label: 'Cyber Blue' },
  { id: 'toxic', board: '#052E16', grid: 'rgba(74,222,128,0.2)', accent: '#4ADE80', label: 'Toxic Green' },
  { id: 'volcanic', board: '#2A0A0A', grid: 'rgba(251,146,60,0.22)', accent: '#FB923C', label: 'Deep Volcanic' },
];

export function themeForLevel(levelNumber: number): LevelTheme {
  return LEVEL_THEMES[(Math.max(1, levelNumber) - 1) % LEVEL_THEMES.length];
}

export const SKIN_COLORS: Record<string, { fill: string; rim: string }> = {
  classic: { fill: '#FACC15', rim: '#0F172A' },
  neon: { fill: '#22D3EE', rim: '#E879F9' },
  ember: { fill: '#FB923C', rim: '#7F1D1D' },
  toxic: { fill: '#4ADE80', rim: '#14532D' },
};

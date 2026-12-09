export const FitForgeColors = {
  background: '#090D0B',
  surface: '#101613',
  card: '#151C18',
  cardElevated: '#1A231E',
  glass: 'rgba(21, 28, 24, 0.78)',
  border: '#243029',
  borderStrong: '#34463C',
  accent: '#B7F36B',
  accentHover: '#C8FA88',
  accentMuted: 'rgba(183, 243, 107, 0.14)',
  accentBorder: 'rgba(183, 243, 107, 0.36)',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1AAA3',
  textMuted: '#68746D',
  textOnAccent: '#090D0B',
  success: '#4ADE80',
  successMuted: 'rgba(74, 222, 128, 0.14)',
  warning: '#FBBF24',
  warningMuted: 'rgba(251, 191, 36, 0.14)',
  info: '#38BDF8',
  infoMuted: 'rgba(56, 189, 248, 0.14)',
  overlay: 'rgba(5, 8, 7, 0.82)',
} as const;

export const FitForgeSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FitForgeRadii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const FitForgeBreakpoints = {
  tablet: 768,
  desktop: 1024,
  wideDesktop: 1280,
} as const;

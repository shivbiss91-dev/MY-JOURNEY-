export const FitForgeColors = {
  background: '#080A12',
  surface: '#0C0F1B',
  card: '#111421',
  cardElevated: '#181C2E',
  glass: 'rgba(17, 20, 33, 0.78)',
  border: '#232842',
  borderStrong: '#343C5E',
  accent: '#9366FF',
  accentSecondary: '#00E5FF',
  accentHover: '#B69AFF',
  accentMuted: 'rgba(147, 102, 255, 0.16)',
  accentBorder: 'rgba(147, 102, 255, 0.44)',
  cyanMuted: 'rgba(0, 229, 255, 0.14)',
  cyanBorder: 'rgba(0, 229, 255, 0.36)',
  textPrimary: '#FFFFFF',
  textSecondary: '#B3B9D1',
  textMuted: '#727996',
  textOnAccent: '#FFFFFF',
  success: '#32D583',
  successMuted: 'rgba(50, 213, 131, 0.14)',
  warning: '#FFB020',
  warningMuted: 'rgba(255, 176, 32, 0.14)',
  info: '#00E5FF',
  infoMuted: 'rgba(0, 229, 255, 0.14)',
  overlay: 'rgba(8, 10, 18, 0.84)',
} as const;

export const FitForgeFonts = {
  regular: 'PlusJakartaSans_400Regular',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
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

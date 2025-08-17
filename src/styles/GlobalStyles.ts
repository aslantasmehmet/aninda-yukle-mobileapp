import { StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../constants';

export const GlobalStyles = StyleSheet.create({
  // Container Styles - EFSANE GRADIENT ARKA PLANLAR! 🔥
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundSolid,
  },
  
  gradientContainer: {
    flex: 1,
    backgroundColor: Colors.backgroundSolid,
  },
  
  safeContainer: {
    flex: 1,
    backgroundColor: Colors.backgroundSolid,
    paddingHorizontal: Spacing.xl,
  },
  
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Card Styles - Daha modern glassmorphism efekti
  card: {
    backgroundColor: Colors.glassLight,
    borderRadius: BorderRadius['3xl'],
    padding: Spacing['3xl'],
    shadowColor: Colors.shadowColored,
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backdropFilter: 'blur(20px)', // Glassmorphism efekti
  },
  
  cardGlass: {
    backgroundColor: Colors.glassMedium,
    borderRadius: BorderRadius['3xl'],
    padding: Spacing['3xl'],
    shadowColor: Colors.shadowColored,
    shadowOffset: {
      width: 0,
      height: 25,
    },
    shadowOpacity: 0.3,
    shadowRadius: 35,
    elevation: 25,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  
  // Text Styles - Daha çekici
  heading1: {
    fontSize: Typography.fontSize['5xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize['5xl'] * Typography.lineHeight.tight,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  
  heading2: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize['4xl'] * Typography.lineHeight.snug,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  
  heading3: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize['3xl'] * Typography.lineHeight.normal,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  bodyLarge: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.normal,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize.lg * Typography.lineHeight.relaxed,
    opacity: 0.9,
  },
  
  body: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.normal,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
    opacity: 0.85,
  },
  
  bodyMedium: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize.base * Typography.lineHeight.normal,
    opacity: 0.9,
  },
  
  bodySmall: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.normal,
    color: Colors.textWhite,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
    opacity: 0.8,
  },
  
  caption: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textWhite,
    opacity: 0.7,
  },
  
  buttonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  buttonDisabled: {
    opacity: 0.6,
  },
  
  // Input Styles - Glassmorphism efekti
  input: {
    backgroundColor: Colors.glassLight,
    borderRadius: BorderRadius['2xl'],
    paddingVertical: Spacing.lg + 4,
    paddingHorizontal: Spacing.xl,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textWhite,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  
  inputFocused: {
    borderColor: Colors.textWhite,
    backgroundColor: Colors.glassMedium,
    shadowColor: Colors.textWhite,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  
  // Layout Styles
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  spaceBetween: {
    justifyContent: 'space-between',
  },
  
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Spacing Utilities
  mt_xs: { marginTop: Spacing.xs },
  mt_sm: { marginTop: Spacing.sm },
  mt_md: { marginTop: Spacing.md },
  mt_lg: { marginTop: Spacing.lg },
  mt_xl: { marginTop: Spacing.xl },
  mt_2xl: { marginTop: Spacing['2xl'] },
  mt_3xl: { marginTop: Spacing['3xl'] },
  
  mb_xs: { marginBottom: Spacing.xs },
  mb_sm: { marginBottom: Spacing.sm },
  mb_md: { marginBottom: Spacing.md },
  mb_lg: { marginBottom: Spacing.lg },
  mb_xl: { marginBottom: Spacing.xl },
  mb_2xl: { marginBottom: Spacing['2xl'] },
  mb_3xl: { marginBottom: Spacing['3xl'] },
});
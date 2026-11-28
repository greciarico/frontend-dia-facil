/** Original Figma primitives: docs/design-system.md is the source of truth. */
export const colors = {
  destructive: { default: '#EB5361', surface: 'rgba(255, 172, 169, 0.24)', onDefault: '#FFFFFF' },
  success: '#56AF4E', bug: '#D92A16',
  blue: { hover: '#E2EFFA', light: '#F2F8FC', default: '#498FCF', stroke: '#EAF1F9' },
  orange: { light: '#FEF6F2', hover: '#FEE8D9', default: '#E78F4C', stroke: '#FDEDE5' },
  green: { light: '#F6FAF3', hover: '#E6F2DF', default: '#71BA47', stroke: '#E5EFE0' },
  yellow: { light: '#FEFDF6', hover: '#FEF3D4', default: '#FDCA2D', stroke: '#FDF0CF' },
  purple: { default: '#6552B7', light: '#F8F3FA', hoverLight: '#EAE3F4', dark: '#4E438D', stroke: '#EAE6F4' },
  greenDark: { default: '#31B079', light: '#E4F7EC' },
  text: { primary: '#0A0B0A', secondary: '#686E7F', disabled: '#BBBDC6' },
  background: { primary: '#FFFFFF', yellow: '#FEFDF6', purple: '#EAE3F4' },
} as const;

/** Derived colors are separate from the original Figma palette. */
export const derivedColors = {
  light: { successText: '#2C6E28', readOnlySurface: '#F3F4F6' },
  dark: {
    background: '#121116', surface: '#1C1A23', elevated: '#272332',
    text: '#F6F3FB', secondaryText: '#C4BDCF', disabledText: '#908799',
    primary: '#B9A7EF', primaryPressed: '#CBBBF5', onPrimary: '#19132B',
    controlBorder: '#8B829B', decorativeBorder: '#3D3749',
    error: '#FF8F83', errorSurface: '#3A1D20', success: '#8EDC83', successSurface: '#183321',
  },
} as const;

export const typography = {
  family: { regular: 'Nunito_400Regular', medium: 'Nunito_500Medium', semibold: 'Nunito_600SemiBold', bold: 'Nunito_700Bold' },
  weight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  size: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 28, '4xl': 32 },
  lineHeight: { xs: 18, sm: 20, md: 24, lg: 26, xl: 28, '2xl': 32, '3xl': 36, '4xl': 40 },
} as const;
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24, '3xl': 32, '4xl': 40, '5xl': 48 } as const;
export const radii = { control: 16, card: 20 } as const;
export const sizes = { touchTarget: 48, icon: 24, iconSmall: 20, stroke: 2 } as const;
export const borders = { default: 1, selected: 2 } as const;
export const shadows = { card: { offsetY: 3, opacity: 0.12, radius: 3, elevation: 3 } } as const;
export const motion = { carerSuccessDuration: 700, carerTiltDuration: 175, carerTiltDegrees: 4,
  userConnectionTransitionDuration: 1200, userCelebrationDuration: 500, accessibilityTextPulseDuration: 180 } as const;
export const layout = {
  contentMaxWidth: 480,
  userAgenda: { navigationMaxWidth: 256 },
  deviceLink: { illustrationWidth: 208, illustrationHeight: 132, qrSize: 208, quietZone: 16 },
  activities: { emptyIllustrationSize: 120, iconSize: 64, iconTileSize: 88,
    sectionIconSize: 36, sectionIconRadius: 8, suggestionTileSize: 72 },
  profiles: { avatarSize: 80, detailAvatarSize: 168, confirmationAvatarSize: 200, emptyIllustrationRatio: 1536 / 1024 },
  carer: { accountHeroHeight: 314, codeHeroHeight: 396, illustrationWidth: 248,
    profileHeroHeight: 336, avatarSize: 152, avatarOptionSize: 56,
    accountIllustrationRatio: 250 / 183, codeIllustrationRatio: 240 / 190,
    curveHeight: 32, stepDot: 12, stepGap: 28, codeCellHeight: 60 },
  welcome: { heroHeight: 280, illustrationWidth: 248, illustrationRatio: 234 / 197, curveHeight: 32,
    roleIllustrationHeight: 96, roleMinHeight: 216, stackBelowWidth: 340, stackAboveFontScale: 1.35 },
  userOnboarding: { illustrationRatio: 1378 / 1141, errorIllustrationWidth: 308 },
} as const;

export type SupportGuideTone = 'green' | 'blue' | 'yellow' | 'lavender' | 'coral' | 'turquoise';
export type SemanticColors = {
  background: { primary: string; yellow: string; purple: string };
  surface: { default: string; elevated: string };
  text: { primary: string; secondary: string; disabled: string };
  action: { primary: string; pressed: string; onPrimary: string; disabled: string };
  border: { decorative: string; control: string; selected: string };
  switch: { on: string; off: string; thumb: string };
  guide: { current: string; reached: string; future: string };
  status: { error: string; errorSurface: string; success: string; successSurface: string };
  destructive: { default: string; surface: string; onDefault: string };
  profiles: { information: string; cards: readonly string[] };
  supportCards: {
    lavender: { background: string; border: string; tile: string };
    green: { background: string; border: string; tile: string };
    blue: { background: string; border: string; tile: string };
  };
  supportGuideTones: Record<SupportGuideTone, { icon: string; surface: string; border: string }>;
  onboarding: {
    activities: { icon: string; surface: string };
    accessibility: { icon: string; surface: string };
    help: { icon: string; surface: string };
  };
  welcome: { hero: string; body: string; intro: string; iconSurface: string; userAction: string; carerAction: string };
  shadow: string;
  overlay: { scrim: string };
};
export type AppTheme = { scheme: 'light' | 'dark'; colors: SemanticColors; highContrast?: boolean };
const d = derivedColors.dark;
export const themes: Record<'light' | 'dark', AppTheme> = {
  light: {
    scheme: 'light',
    colors: {
      background: colors.background,
      destructive: colors.destructive,
      surface: { default: colors.background.primary, elevated: colors.background.primary },
      text: colors.text,
      action: { primary: colors.purple.default, pressed: colors.purple.dark, onPrimary: colors.background.primary, disabled: colors.purple.stroke },
      border: { decorative: colors.purple.stroke, control: colors.purple.default, selected: colors.purple.default },
      switch: { on: colors.purple.default, off: colors.text.disabled, thumb: colors.background.primary },
      guide: { current: colors.purple.default, reached: colors.background.purple, future: colors.purple.stroke },
      status: { error: colors.bug, errorSurface: colors.orange.light, success: derivedColors.light.successText, successSurface: colors.green.hover },
      profiles: { information: colors.purple.light, cards: [colors.purple.light, colors.blue.light, colors.orange.light] },
      supportCards: {
        lavender: { background: colors.purple.light, border: colors.purple.stroke, tile: colors.purple.hoverLight },
        green: { background: colors.green.light, border: colors.green.stroke, tile: colors.green.hover },
        blue: { background: colors.blue.light, border: colors.blue.stroke, tile: colors.blue.hover },
      },
      supportGuideTones: {
        green: { icon: tint(colors.green.default, colors.text.primary, 0.35), surface: colors.green.light, border: colors.green.stroke },
        blue: { icon: tint(colors.blue.default, colors.text.primary, 0.25), surface: colors.blue.light, border: colors.blue.stroke },
        yellow: { icon: tint(colors.yellow.default, colors.text.primary, 0.45), surface: colors.yellow.light, border: colors.yellow.stroke },
        lavender: { icon: colors.purple.default, surface: colors.purple.light, border: colors.purple.stroke },
        coral: { icon: tint(colors.orange.default, colors.text.primary, 0.25), surface: colors.orange.light, border: colors.orange.stroke },
        turquoise: { icon: tint(colors.greenDark.default, colors.text.primary, 0.2), surface: colors.greenDark.light, border: colors.green.stroke },
      },
      onboarding: {
        activities: { icon: colors.purple.default, surface: colors.purple.hoverLight },
        accessibility: { icon: colors.green.default, surface: colors.green.hover },
        help: { icon: colors.yellow.default, surface: colors.yellow.hover },
      },
      welcome: { hero: colors.purple.light, body: colors.background.yellow, intro: colors.purple.light,
        iconSurface: colors.background.purple, userAction: colors.purple.light, carerAction: colors.orange.light },
      shadow: colors.text.primary,
      overlay: { scrim: 'rgba(10, 11, 10, 0.55)' },
    },
  },
  dark: {
    scheme: 'dark',
    colors: {
      background: { primary: d.background, yellow: d.surface, purple: d.elevated },
      destructive: colors.destructive,
      surface: { default: d.surface, elevated: d.elevated },
      text: { primary: d.text, secondary: d.secondaryText, disabled: d.disabledText },
      action: { primary: d.primary, pressed: d.primaryPressed, onPrimary: d.onPrimary, disabled: d.decorativeBorder },
      border: { decorative: d.decorativeBorder, control: d.controlBorder, selected: d.primary },
      switch: { on: d.primary, off: d.controlBorder, thumb: d.onPrimary },
      guide: { current: d.primary, reached: d.surface, future: d.decorativeBorder },
      status: { error: d.error, errorSurface: d.errorSurface, success: d.success, successSurface: d.successSurface },
      profiles: { information: d.elevated, cards: [d.elevated, d.surface, d.elevated] },
      supportCards: {
        lavender: { background: tint(d.surface, colors.purple.default, 0.1), border: tint(d.decorativeBorder, colors.purple.default, 0.3), tile: tint(d.elevated, colors.purple.default, 0.18) },
        green: { background: tint(d.surface, colors.green.default, 0.1), border: tint(d.decorativeBorder, colors.green.default, 0.3), tile: tint(d.elevated, colors.green.default, 0.18) },
        blue: { background: tint(d.surface, colors.blue.default, 0.1), border: tint(d.decorativeBorder, colors.blue.default, 0.3), tile: tint(d.elevated, colors.blue.default, 0.18) },
      },
      supportGuideTones: {
        green: { icon: tint(colors.green.default, colors.background.primary, 0.3), surface: tint(d.surface, colors.green.default, 0.12), border: tint(d.decorativeBorder, colors.green.default, 0.3) },
        blue: { icon: tint(colors.blue.default, colors.background.primary, 0.3), surface: tint(d.surface, colors.blue.default, 0.12), border: tint(d.decorativeBorder, colors.blue.default, 0.3) },
        yellow: { icon: tint(colors.yellow.default, colors.background.primary, 0.2), surface: tint(d.surface, colors.yellow.default, 0.1), border: tint(d.decorativeBorder, colors.yellow.default, 0.3) },
        lavender: { icon: d.primary, surface: tint(d.surface, colors.purple.default, 0.12), border: tint(d.decorativeBorder, colors.purple.default, 0.3) },
        coral: { icon: tint(colors.orange.default, colors.background.primary, 0.3), surface: tint(d.surface, colors.orange.default, 0.12), border: tint(d.decorativeBorder, colors.orange.default, 0.3) },
        turquoise: { icon: tint(colors.greenDark.default, colors.background.primary, 0.25), surface: tint(d.surface, colors.greenDark.default, 0.12), border: tint(d.decorativeBorder, colors.greenDark.default, 0.3) },
      },
      onboarding: {
        activities: { icon: d.primary, surface: d.elevated },
        accessibility: { icon: d.success, surface: d.successSurface },
        help: { icon: colors.yellow.default, surface: colors.yellow.hover },
      },
      welcome: { hero: d.surface, body: d.background, intro: d.elevated, iconSurface: d.surface,
        userAction: d.elevated, carerAction: d.elevated },
      shadow: d.background,
      overlay: { scrim: 'rgba(10, 11, 10, 0.75)' },
    },
  },
};

/** Lower-luminance, readable profile presentation. Does not change the caregiver's system theme. */
export const highContrastTheme: AppTheme = {
  ...themes.dark, highContrast: true,
  colors: { ...themes.dark.colors,
    guide: { current: d.primary, reached: d.elevated, future: d.background },
  },
};

/** Derived dark activity surfaces preserve the existing five positional families. */
function tint(base: string, foreground: string, amount: number) {
  const channels = [1, 3, 5].map(offset => Math.round(parseInt(base.slice(offset, offset + 2), 16) * (1 - amount)
    + parseInt(foreground.slice(offset, offset + 2), 16) * amount).toString(16).padStart(2, '0'));
  return `#${channels.join('')}`;
}
export const highContrastActivityFamilies = [colors.yellow, colors.green, colors.orange, colors.blue, colors.purple].map(family => ({
  light: tint(d.surface, family.default, 0.10), hover: tint(d.elevated, family.default, 0.18),
  stroke: tint(d.decorativeBorder, family.default, 0.30), default: tint(family.default, colors.background.primary, 0.30),
}));

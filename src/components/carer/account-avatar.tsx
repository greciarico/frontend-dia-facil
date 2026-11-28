import { AppText as Text } from '@/components/app-text';
import { PrivateProfilePhoto } from './private-profile-photo';
import { Image } from 'expo-image';
import { StyleSheet, Text as NativeText, View } from 'react-native';

import { carerAvatars, type CarerAvatarId } from '@/constants/carer-avatars';
import { layout, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { useEffectiveFontScale } from '@/theme/profile-appearance';
import { nameInitial } from '@/utils/carer-registration';

export function AccountAvatar({ name, avatarId, small = false, size: customSize, photoUri, photoPath, compactInitial = false }: {
  name: string; avatarId: CarerAvatarId | null; small?: boolean; size?: number; photoUri?: string; photoPath?: string; compactInitial?: boolean;
}) {
  const { colors } = useAppTheme();
  const fontScale = useEffectiveFontScale();
  const size = customSize ?? (small ? layout.carer.avatarOptionSize : layout.carer.avatarSize);
  return <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.background.purple }]}>
    {avatarId ? <Image source={carerAvatars[avatarId]} contentFit="contain" style={StyleSheet.absoluteFill} accessible={false} />
      : compactInitial ? <NativeText allowFontScaling={false} style={[styles.initial, { color: colors.action.primary,
        fontSize: Math.min(size * 0.7, typography.size.sm * fontScale), lineHeight: size * 0.9, includeFontPadding: false }]}>
        {nameInitial(name)}
      </NativeText> : <Text maxFontSizeMultiplier={size <= 32 ? 1.15 : undefined} style={[styles.initial, { color: colors.action.primary, fontSize: Math.min(small ? typography.size.xl : typography.size['4xl'], size * 0.58), lineHeight: Math.min(typography.lineHeight['4xl'], size * 0.8) }]}>
        {nameInitial(name)}
      </Text>}
    {photoUri ? <Image source={{ uri: photoUri }} cachePolicy="none" contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
      : photoPath && <PrivateProfilePhoto key={photoPath} path={photoPath} />}
  </View>;
}
const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { fontFamily: typography.family.bold },
});

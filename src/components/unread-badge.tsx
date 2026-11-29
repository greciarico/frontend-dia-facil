import { StyleSheet, View } from 'react-native';
import { AppText } from './app-text';
import { typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';

export function UnreadBadge({ count }: { count: number }) {
  const { colors } = useAppTheme();
  if (!Number.isFinite(count) || count <= 0) return null;
  return <View style={[styles.badge, { backgroundColor: colors.destructive.default }]} importantForAccessibility="no-hide-descendants" pointerEvents="none">
    <AppText style={[styles.text, { color: colors.destructive.onDefault }]}>{count > 99 ? '99+' : String(count)}</AppText>
  </View>;
}
const styles = StyleSheet.create({ badge: { position: 'absolute', top: -4, right: -4, minWidth: 22, height: 22, borderRadius: 11,
  paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
text: { fontFamily: typography.family.bold, fontSize: typography.size.xs, lineHeight: typography.lineHeight.xs } });

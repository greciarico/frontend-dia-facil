import { Pressable } from 'react-native';
import { AppText } from '@/components/app-text';
import { sizes, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { resendLabel } from '@/utils/carer-otp';
import { accountStyles } from './account-layout';

export function OtpResend({ seconds, sending, disabled, onPress }: {
  seconds: number; sending: boolean; disabled: boolean; onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const enabled = !disabled && !sending && seconds === 0;
  return <Pressable disabled={!enabled} onPress={onPress} accessibilityRole="button"
    accessibilityState={{ disabled: !enabled, busy: sending }}
    accessibilityLabel={sending ? 'Enviando otro código' : 'Enviar de nuevo'}
    accessibilityHint={seconds > 0 ? `Podrás solicitar otro código en ${seconds} segundos.` : undefined}
    style={{ alignSelf: 'center', minHeight: sizes.touchTarget, justifyContent: 'center', paddingHorizontal: spacing.lg }}>
    <AppText style={[accountStyles.small, { textAlign: 'center', color: enabled ? colors.action.primary : colors.text.secondary,
      textDecorationLine: 'underline' }]}>{sending ? 'Enviando…' : resendLabel(seconds)}</AppText>
  </Pressable>;
}
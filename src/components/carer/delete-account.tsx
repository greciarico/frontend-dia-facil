import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { useSession } from '@/context/session';
import { getAuthenticatedHttpClient, PrivateHttpError, type PrivateRequestOptions } from '@/services/private-http';
import { remainingSeconds } from '@/utils/carer-otp';
import { OtpResend } from './otp-resend';
import { borders, radii, sizes, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { accountStyles } from './account-layout';
import { ActivityDialog } from './activity-dialog';
import { AreaIcon } from './area-icon';
import { ContinueButton } from './continue-button';
import { profileFieldLabel } from './person-profile-fields';
import { OtpInput } from './otp-input';
import { StepDialogActions } from './step-dialog-actions';

const path = '/api/cuidador/eliminacion';
const empty = () => Array<string>(6).fill('');

export function DeleteAccount({ disabled }: { disabled: boolean }) {
  const { manager } = useSession();
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);
  const [challenge, setChallenge] = useState<string>();
  const [digits, setDigits] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState<string>();
  const pending = useRef(false);
  const [verification, setVerification] = useState(false);
  const [incorrect, setIncorrect] = useState(false);
  const [operation, setOperation] = useState<string>();
  const deadline = useRef(0);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!open) return;
    const update = () => setSeconds(remainingSeconds(deadline.current));
    const timer = setInterval(update, 1000);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') update(); });
    return () => { clearInterval(timer); listener.remove(); };
  }, [open]);
  function cooldown(seconds: number) {
    deadline.current = Date.now() + seconds * 1000;
    setSeconds(seconds);
  }

  function close() {
    if (pending.current) return;
    setOpen(false);
    setVerification(false);
    setIncorrect(false);
    setChallenge(undefined);
    setDigits(empty());
    setUncertain(false);
    setError(undefined);
  }

  async function run(action: 'request' | 'confirm' | 'check') {
    if (pending.current || (action === 'request' && remainingSeconds(deadline.current) > 0)
      || (action === 'confirm' && (!challenge || uncertain || !/^[0-9]{6}$/.test(digits.join(''))))) return;
    pending.current = true;
    setOperation(action);
    setIncorrect(false);
    setBusy(true);
    setError(undefined);
    const expectedRevision = manager.revision();
    const options: PrivateRequestOptions = { expectedRevision };
    const client = getAuthenticatedHttpClient();
    try {
      if (action === 'request') {
        const response = await client.post(path + '/solicitar', undefined, options);
        if (response.status !== 202 || typeof response.data?.idDesafio !== 'string') throw new Error();
        cooldown(45);
        setVerification(true);
        setChallenge(response.data.idDesafio);
        setDigits(empty());
      } else if (action === 'confirm') {
        const response = await client.post(path + '/confirmar', { idDesafio: challenge, codigo: digits.join('') }, options);
        if (response.status !== 204) throw new Error();
        await manager.finishAccountDeletion(expectedRevision);
      } else {
        await manager.check();
        setUncertain(false);
        setError('Tu cuenta sigue disponible. Puedes confirmar de nuevo.');
      }
    } catch (failure) {
      if (manager.revision() !== expectedRevision) return;
      if (failure instanceof PrivateHttpError && failure.status === 422 && action === 'confirm') {
        setDigits(empty());
        setIncorrect(failure.codigo === 'CODIGO_INCORRECTO');
        if (failure.codigo !== 'CODIGO_INCORRECTO') setChallenge(undefined);
        setError(failure.codigo === 'CODIGO_INCORRECTO' ? 'El código es incorrecto.'
          : 'El código ya no está disponible. Solicita uno nuevo.');
      } else if (action === 'request') {
        if (failure instanceof PrivateHttpError && failure.status === 429) cooldown(failure.retryAfterSeconds ?? 45);
        setError(failure instanceof PrivateHttpError && failure.status === 429
          ? 'Espera 45 segundos antes de solicitar otro código.' : 'No pudimos enviar el código. Inténtalo de nuevo.');
      } else {
        setUncertain(true);
        setError('No pudimos confirmar la eliminación. Comprueba tu sesión.');
      }
    } finally {
      pending.current = false;
      setBusy(false);
      setOperation(undefined);
    }
  }

  return <View style={{ marginTop: spacing['3xl'], paddingTop: spacing.xl, gap: spacing.xs,
    borderTopWidth: borders.default, borderColor: colors.border.decorative }}>
    <AppText accessibilityRole="header" style={[profileFieldLabel, { color: colors.text.primary, textAlign: 'left' }]}>Gestión de cuenta</AppText>
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
      onPress={() => { setSeconds(remainingSeconds(deadline.current)); setOpen(true); }}
      style={({ pressed }) => ({ minHeight: sizes.touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
        marginTop: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.control,
        backgroundColor: colors.destructive.surface, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 })}>
      <AreaIcon name="trash" color={colors.destructive.default} />
      <AppText style={[accountStyles.body, { color: colors.destructive.default, flex: 1, textAlign: 'left' }]}>Eliminar mi cuenta</AppText>

      <AreaIcon name="chevron" color={colors.destructive.default} />
    </Pressable>
    <AppText style={[accountStyles.small, { color: colors.text.secondary }]}>
      Elimina permanentemente tu cuenta y las personas a tu cargo
    </AppText>
    {open && <ActivityDialog centered compact avoidKeyboard respectSafeArea onClose={close} showClose={!busy}
      descriptionSpacing={verification ? spacing.xs : undefined}
      title={verification ? 'Verifica tu identidad' : '¿Eliminar tu cuenta?'}
      description={verification ? 'Escribe el código de seis dígitos que enviamos a tu correo.'
        : 'Se eliminará tu cuenta, todas las personas a tu cargo, sus actividades y sus datos. También se desvincularán sus dispositivos'}
      decoration={<View style={{ width: sizes.touchTarget, height: sizes.touchTarget, borderRadius: sizes.touchTarget / 2,
        alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
        backgroundColor: verification ? colors.welcome.intro : colors.destructive.surface }}>
        <AreaIcon name={verification ? 'shield' : 'trash'} color={verification ? colors.action.primary : colors.destructive.default} />
      </View>}>
      {!verification && <AppText style={[accountStyles.small, { textAlign: 'center', color: colors.text.secondary }]}>
        Esta acción es permanente y no se puede deshacer
      </AppText>}
      {verification && <OtpInput digits={digits} onChange={value => { setDigits(value); if (incorrect) setError(undefined); setIncorrect(false); }}
        disabled={busy || uncertain || !challenge} error={incorrect ? error : undefined} />}
      {error && <AppText accessibilityRole="alert" style={[accountStyles.small, { color: colors.text.secondary }]}>{error}</AppText>}
      {uncertain ? <ContinueButton label="Comprobar sesión" variant="secondary" disabled={busy} onPress={() => void run('check')} />
        : verification && <OtpResend seconds={seconds} disabled={busy} sending={operation === 'request'} onPress={() => void run('request')} />}
      {verification ? <ContinueButton label="Eliminar mi cuenta" variant="destructive" size="modal"
        loading={operation === 'confirm'} loadingLabel="Eliminando…"
        disabled={busy || uncertain || !challenge || digits.join('').length !== 6} onPress={() => void run('confirm')} />
        : <StepDialogActions label="Eliminar" destructive loading={busy} loadingLabel="Enviando…"
          disabled={busy || seconds > 0} onCancel={close} onConfirm={() => void run('request')} />}
    </ActivityDialog>}
  </View>;
}
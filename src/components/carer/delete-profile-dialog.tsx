import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/app-text';
import { useSession } from '@/context/session';
import { deleteProfile, getProfiles } from '@/services/profiles';
import { sizes, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { accountStyles } from './account-layout';
import { ActivityDialog } from './activity-dialog';
import { AreaIcon } from './area-icon';
import { ContinueButton } from './continue-button';
import { StepDialogActions } from './step-dialog-actions';

export function DeleteProfileDialog({ id, name, onClose, onRemoved }: {
  id: number; name: string; onClose: () => void; onRemoved: () => void;
}) {
  const { manager } = useSession();
  const { colors } = useAppTheme();
  const pending = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState<'delete' | 'check'>();
  const [issue, setIssue] = useState<string>();
  const [mustCheck, setMustCheck] = useState(false);

  useEffect(() => () => pending.current?.abort(), []);

  async function operate(mode: 'delete' | 'check') {
    if (pending.current || (mode === 'delete' && mustCheck)) return;
    const controller = new AbortController();
    pending.current = controller;
    const revision = manager.revision();
    const current = () => !controller.signal.aborted && revision === manager.revision();
    setBusy(mode);
    setIssue(undefined);
    try {
      if (mode === 'delete') {
        await deleteProfile(id, controller.signal);
        if (current()) onRemoved();
      } else {
        const result = await getProfiles(controller.signal);
        if (!current()) return;
        if (!result.perfiles.some(profile => profile.idPerfilUsuario === id)) onRemoved();
        else {
          setMustCheck(false);
          setIssue('El perfil sigue en la lista. Puedes confirmar la eliminación de nuevo.');
        }
      }
    } catch {
      if (!current()) return;
      setMustCheck(true);
      setIssue(mode === 'delete' ? 'No pudimos confirmar la eliminación. Comprueba el listado.'
        : 'No pudimos comprobar el listado. Inténtalo de nuevo.');
    } finally {
      pending.current = null;
      if (current()) setBusy(undefined);
    }
  }

  const close = () => { if (!pending.current) onClose(); };
  const diameter = sizes.touchTarget + spacing['3xl'];

  return <ActivityDialog centered compact showClose={!busy} onClose={close}
    title={`¿Eliminar el perfil de ${name}?`}
    description="Se eliminarán sus actividades, su historial de seguimiento y los datos de su perfil. Sus dispositivos también se desvincularán"
    decoration={<View importantForAccessibility="no-hide-descendants" style={{
      width: diameter, height: diameter, borderRadius: diameter / 2, alignSelf: 'center', alignItems: 'center',
      justifyContent: 'center', backgroundColor: colors.destructive.surface,
    }}>
      <AreaIcon name="trash" color={colors.destructive.default} size={sizes.touchTarget} />
    </View>}>
    <AppText style={[accountStyles.small, { textAlign: 'center', color: colors.text.secondary }]}>Esta acción no se puede deshacer</AppText>
    {issue && <AppText accessibilityRole="alert" style={{ color: colors.text.secondary }}>{issue}</AppText>}
    {mustCheck && <ContinueButton label="Comprobar listado" variant="secondary" disabled={!!busy}
      onPress={() => void operate('check')} />}
    <StepDialogActions label="Eliminar perfil" destructive disabled={!!busy || mustCheck}
      loading={busy === 'delete'} loadingLabel="Eliminando…" onConfirm={() => void operate('delete')} onCancel={close} />
  </ActivityDialog>;
}

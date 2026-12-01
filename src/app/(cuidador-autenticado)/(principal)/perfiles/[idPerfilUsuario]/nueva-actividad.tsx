import { ActivityDefinitionForm } from '@/components/carer/activity-definition-form';
import { carerPeopleCopy } from '@/constants/carer-people-copy';
import { AppText as Text } from '@/components/app-text';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { accountStyles } from '@/components/carer/account-layout';
import { ActivityDialog } from '@/components/carer/activity-dialog';
import { ActivityCreatedModal } from '@/components/carer/activity-created-modal';
import { StepDialogActions } from '@/components/carer/step-dialog-actions';
import { useSession } from '@/context/session';
import { ActivityEditError, getEditableActivity } from '@/services/activity-edit';
import type { EditableActivity } from '@/utils/activity-edit';
import { useCreateActivity } from '@/hooks/use-create-activity';
import { AreaHeader } from '@/components/carer/area-header';
import { ContinueButton } from '@/components/carer/continue-button';
import { ProfileAvatar } from '@/components/carer/profile-avatar';
import { useProfileActivities } from '@/hooks/use-profile-activities';
import { activeActivityLimitMessage, maximumActiveActivities, type ActivitySummary } from '@/utils/activities';
import { layout, sizes, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { activitiesHref, validProfileId } from '@/utils/profile-navigation';

export default function NewActivityScreen() {
  const params = useLocalSearchParams<{ idPerfilUsuario?: string; origen?: string }>();
  const id = validProfileId(params.idPerfilUsuario);
  const duplicate = params.origen !== undefined;
  const sourceId = validProfileId(params.origen);
  const title = duplicate ? 'Duplicar actividad' : 'Nueva actividad';
  const { manager } = useSession();
  const [source, setSource] = useState<{ profileId: number; sourceId: number; value: EditableActivity }>();
  const [sourceError, setSourceError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const initial = source && source.profileId === id && source.sourceId === sourceId ? source.value : undefined;
  const { state, reload } = useProfileActivities(id);
  const { colors } = useAppTheme();
  const profile = state.status === 'ready' ? state.profile : undefined;
  const atLimit = state.status === 'ready' && state.data.actividades.length >= maximumActiveActivities;
  useEffect(() => {
    if (!id || !sourceId || initial || atLimit || state.status !== 'ready') return;
    const controller = new AbortController();
    const revision = manager.revision();
    const current = () => !controller.signal.aborted && manager.revision() === revision;
    void getEditableActivity(id, sourceId, revision, controller.signal).then(value => {
      if (current()) setSource({ profileId: id, sourceId, value });
    }).catch(error => {
      if (current()) setSourceError(error instanceof ActivityEditError ? error.message : 'No pudimos cargar la actividad original.');
    });
    return () => controller.abort();
  }, [id, sourceId, initial, manager, atLimit, state.status, attempt]);
  const [success, setSuccess] = useState<{ id: number; name: string; leaving?: boolean } | null>(null);
  const successHandled = useRef(false);
  const confirmed = success?.id === id ? success : null;
  const [hasManualSteps, setHasManualSteps] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const leave = useCallback(() => {
    setConfirmExit(false);
    setHasManualSteps(false);
    router.dismissTo(id ? activitiesHref(id, 'rutina') : '/perfiles');
  }, [id]);
  const finishSuccess = useCallback((another: boolean) => {
    if (!confirmed || successHandled.current) return;
    successHandled.current = true;
    if (another) {
      setConfirmExit(false);
      setHasManualSteps(false);
      void reload();
      setSuccess(null);
    } else {
      setSuccess({ ...confirmed, leaving: true });
      leave();
    }
  }, [confirmed, leave, reload]);
  const returnAfterDuplicate = () => {
    if (!duplicate || !confirmed || successHandled.current) return;
    successHandled.current = true;
    router.dismissTo(activitiesHref(confirmed.id, 'rutina'));
  };
  const requestLeave = useCallback(() => {
    if (duplicate && confirmed) return;
    if (confirmExit) { setConfirmExit(false); return; }
    if (confirmed) { finishSuccess(false); return; }
    if (hasManualSteps) { setConfirmExit(true); return; }
    leave();
  }, [confirmExit, confirmed, duplicate, finishSuccess, hasManualSteps, leave]);
  useFocusEffect(useCallback(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => { requestLeave(); return true; });
    return () => listener.remove();
  }, [requestLeave]));
  return <>
    <Stack.Screen options={{ title, header: () => <AreaHeader title={title} showNotifications={false}
      onBack={requestLeave} backLabel="Volver a las actividades" rightContent={profile ? <View accessible accessibilityLabel={`Avatar de ${profile.nombre}`}>
        <ProfileAvatar name={profile.nombre} avatar={profile.avatar} photoPath={profile.tieneFoto ? `/api/perfiles/${profile.idPerfilUsuario}/foto?revision=${profile.revision ?? 1}` : undefined} size={sizes.touchTarget - spacing.sm} />
      </View> : undefined} /> }} />
    <GestureHandlerRootView style={styles.flex}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {confirmed ? <View style={styles.flex} collapsable={duplicate ? false : undefined} onLayout={duplicate ? returnAfterDuplicate : undefined} /> : state.status === 'ready' && !atLimit && (!duplicate || initial) ? <ActivityForm key={[state.profile.idPerfilUsuario, sourceId].join(':')} initial={initial} activities={state.data.actividades} id={state.profile.idPerfilUsuario}
          onManualStepsChange={setHasManualSteps} onExit={requestLeave}
          onCreated={() => { setHasManualSteps(false); setConfirmExit(false); Keyboard.dismiss(); successHandled.current = false;
            setSuccess({ id: state.profile.idPerfilUsuario, name: state.profile.nombre }); }} /> : <ScrollView contentContainerStyle={styles.content}><View style={styles.feedback}>
          {state.status === 'loading' ? <View accessible accessibilityLabel="Cargando actividades" accessibilityState={{ busy: true }}>
            <ActivityIndicator color={colors.action.primary} />
          </View> : atLimit ? <>
            <Text style={[accountStyles.body, { color: colors.text.secondary }]}>{activeActivityLimitMessage}</Text>
            <ContinueButton label="Ver actividades" onPress={requestLeave} />
          </> : duplicate && state.status === 'ready' ? <>
            {!sourceId || sourceError ? <>
              <Text accessibilityRole="alert" style={[accountStyles.body, { color: colors.text.secondary }]}>
                {sourceError || 'No pudimos encontrar la actividad original.'}
              </Text>
              {sourceId && <ContinueButton label="Reintentar" onPress={() => { setSourceError(''); setAttempt(value => value + 1); }} />}
              <ContinueButton label="Ver actividades" variant="secondary" onPress={requestLeave} />
            </> : <ActivityIndicator accessibilityLabel="Cargando actividad original" color={colors.action.primary} />}
          </> : <>
            <Text accessibilityRole="alert" style={[accountStyles.body, { color: colors.text.secondary }]}>
              {state.status === 'not-found' ? 'No pudimos encontrar los datos de esta persona.' : 'No pudimos cargar las actividades. Inténtalo de nuevo.'}
            </Text>
            {state.status === 'error' && <ContinueButton label="Reintentar" onPress={() => void reload()} />}
            <ContinueButton label={carerPeopleCopy.back} onPress={() => router.dismissTo('/perfiles')} />
          </>}
        </View></ScrollView>}
    </KeyboardAvoidingView>
    </GestureHandlerRootView>
    {confirmed && !duplicate && !confirmed.leaving && <ActivityCreatedModal profileName={confirmed.name} onCreateAnother={() => finishSuccess(true)} onViewActivities={() => finishSuccess(false)} />}
    {confirmExit && <ActivityDialog title="¿Salir sin guardar?" description="Si sales ahora, perderás los pasos que has creado y los cambios de esta actividad"
      centered compact showClose closeLabel="Seguir editando" onClose={() => setConfirmExit(false)}>
      <StepDialogActions label="Salir sin guardar" destructive secondaryLabel="Seguir editando"
        onCancel={() => setConfirmExit(false)} onConfirm={leave} />
    </ActivityDialog>}
  </>;
}


function ActivityForm({ id, initial, activities, onCreated, onManualStepsChange, onExit }: {
  id: number; initial?: EditableActivity; activities: ActivitySummary[]; onCreated: () => void; onManualStepsChange: (hasManualSteps: boolean) => void; onExit: () => void;
}) {
  const { colors } = useAppTheme();
  const creation = useCreateActivity(id, onCreated);
  const [confirmRetry, setConfirmRetry] = useState(false);
  const [submittedHour, setSubmittedHour] = useState<string>();
  const rejectedSchedule = submittedHour && creation.error?.kind === "schedule"
    ? { time: submittedHour, name: creation.error.conflictName } : undefined;
  const atLimit = creation.error?.kind === 'limit';
  return <ActivityDefinitionForm initial={initial} activities={initial && !activities.some(a => a.idActividad === initial.idActividad)
    ? [...activities, initial] : activities} rejectedSchedule={rejectedSchedule} busy={creation.sending}
    onManualStepsChange={initial ? undefined : onManualStepsChange} onDraftChange={initial ? onManualStepsChange : undefined}
    intro={<Text style={[accountStyles.body, { color: colors.text.secondary }]}>{initial ? 'Elige un nuevo horario y personaliza la actividad si lo necesitas' : 'Agrega una nueva actividad a su agenda.'}</Text>}
    actions={(input, invalid) => {
      const sourceUnavailable = creation.error?.kind === 'source';
      const submit = () => {
        if (!input || creation.sending || atLimit || sourceUnavailable) return;
        setSubmittedHour(input.hora);
        void creation.submit(initial ? { ...input, origen: { idActividad: initial.idActividad, revision: initial.revision } } : input);
      };
      return <View style={styles.feedback}>
        {invalid && <Text style={[accountStyles.small, { color: colors.text.secondary }]}>{invalid}</Text>}
        {creation.error && creation.error.kind !== "schedule" && <>
          <Text accessibilityRole="alert" style={[accountStyles.small, { color: atLimit ? colors.text.secondary : colors.status.error }]}>{creation.error.message}</Text>
          {(creation.error.kind === 'uncertain' || creation.error.kind === 'not-found' || sourceUnavailable) && <ContinueButton variant="secondary"
            label="Ver actividades" onPress={onExit} />}
        </>}
        <ContinueButton label="Crear actividad" loadingLabel="Creando actividad…" loading={creation.sending}
          disabled={!input || sourceUnavailable || atLimit || creation.error?.kind === 'not-found'}
          onPress={() => creation.error?.kind === 'uncertain' ? setConfirmRetry(true) : submit()} />
        {confirmRetry && <ActivityDialog title="¿Volver a intentar?" showClose onClose={() => setConfirmRetry(false)}>
          <Text style={[accountStyles.body, { color: colors.text.secondary }]}>La solicitud anterior podría haberse completado. Si vuelves a enviarla, podrías crear otra actividad. Revisa primero tus actividades.</Text>
          <StepDialogActions label="Volver a intentar" onCancel={() => setConfirmRetry(false)}
            onConfirm={() => { setConfirmRetry(false); submit(); }} />
        </ActivityDialog>}
      </View>;
    }} />;
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center',
    padding: spacing.xl, paddingBottom: spacing['3xl'], gap: spacing.xl },
  feedback: { flex: 1, justifyContent: 'center', gap: spacing.lg },
});

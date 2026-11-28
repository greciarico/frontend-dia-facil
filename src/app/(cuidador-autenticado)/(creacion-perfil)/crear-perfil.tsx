import { carerPeopleCopy } from '@/constants/carer-people-copy';
import { AppText as Text } from '@/components/app-text';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, StyleSheet, TextInput as NativeTextInput, View } from 'react-native';
import { PersonProfileFields } from '@/components/carer/person-profile-fields';
import { accountStyles } from '@/components/carer/account-layout';
import { ContinueButton } from '@/components/carer/continue-button';
import { ProfileFlowLayout } from '@/components/carer/profile-flow-layout';
import type { CarerAvatarId } from '@/constants/carer-avatars';
import { useProfileCreation } from '@/context/profile-creation';
import { useSession } from '@/context/session';
import { createProfile, CreateProfileError } from '@/services/profiles';
import { spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { validateProfileName } from '@/utils/create-profile';

export default function CreateProfileScreen() {
  const { colors } = useAppTheme();
  const { manager } = useSession();
  const { complete, created } = useProfileCreation();
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();
  const [avatar, setAvatar] = useState<CarerAvatarId | null>(null);
  const [fieldError, setFieldError] = useState<string>();
  const [failure, setFailure] = useState<CreateProfileError>();
  const [loading, setLoading] = useState(false);
  const input = useRef<NativeTextInput>(null);
  const active = useRef(false);
  const pending = useRef<AbortController | null>(null);
  const committed = useRef(false);
  useFocusEffect(useCallback(() => {
    active.current = true;
    return () => { active.current = false; pending.current?.abort(); pending.current = null; };
  }, []));
  useEffect(() => {
    const message = fieldError || failure?.message;
    if (message) AccessibilityInfo.announceForAccessibility(message);
  }, [fieldError, failure]);
  const blocked = loading || !!created || failure?.kind === 'limit' || failure?.kind === 'uncertain';
  function back() { router.replace('/perfiles'); }
  async function submit() {
    if (!active.current || pending.current || committed.current || blocked) return;
    const invalid = validateProfileName(name); setFieldError(invalid); setFailure(undefined);
    if (invalid) { input.current?.focus(); return; }
    const controller = new AbortController(); pending.current = controller;
    const epoch = manager.revision(); const owner = manager.getSnapshot().caregiver?.idCuidador;
    const current = () => active.current && !controller.signal.aborted && manager.revision() === epoch
      && manager.getSnapshot().status === 'authenticated' && manager.getSnapshot().caregiver?.idCuidador === owner;
    setLoading(true); Keyboard.dismiss();
    try {
      const profile = await createProfile(name, avatar, controller.signal, photo);
      if (!current()) return;
      committed.current = true; complete(profile);
    } catch (error) {
      if (!current()) return;
      const safe = error instanceof CreateProfileError ? error : new CreateProfileError('uncertain');
      if (safe.kind === 'validation' && safe.field === 'nombre') { setFieldError(safe.message); input.current?.focus(); }
      else setFailure(safe);
    } finally { if (pending.current === controller) { pending.current = null; if (active.current) setLoading(false); } }
  }
  if (created) return <Redirect href="/perfil-creado" />;
  return <ProfileFlowLayout onBack={back}>
    <PersonProfileFields title="Nueva persona" name={name} avatar={avatar} photo={photo} blocked={blocked}
      input={input} fieldError={fieldError} photoError={photoError}
      onName={value => { setName(value); setFieldError(undefined); setFailure(undefined); }}
      onAvatar={value => { setAvatar(value); setPhoto(undefined); setPhotoError(undefined); setFailure(undefined); }}
      onPhoto={value => { setPhoto(value); setAvatar(null); setPhotoError(undefined); setFailure(undefined); }}
      onPhotoError={setPhotoError} onBlur={() => setFieldError(validateProfileName(name))} onSubmit={() => void submit()} />
    <View style={styles.action}><ContinueButton label="Continuar" onPress={() => void submit()} disabled={blocked || !!validateProfileName(name)} loading={loading} loadingLabel="Guardando…" /></View>
    {failure && <Text accessibilityRole="alert" style={[accountStyles.small, styles.error, { color: colors.status.error }]}>{failure.message}</Text>}
    {(failure?.kind === 'limit' || failure?.kind === 'uncertain') && <ContinueButton label={carerPeopleCopy.review} onPress={back} />}
  </ProfileFlowLayout>;
}
const styles = StyleSheet.create({
  action: { marginTop: spacing['2xl'] }, error: { marginVertical: spacing.lg },
});

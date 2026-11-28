import { useEffect, useRef, useState } from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { AccessibilityInfo, ActivityIndicator, BackHandler, TextInput, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { accountStyles } from '@/components/carer/account-layout';
import { ContinueButton } from '@/components/carer/continue-button';
import { PersonProfileFields } from '@/components/carer/person-profile-fields';
import { ProfileFlowLayout, profileEditActions } from '@/components/carer/profile-flow-layout';
import { useProfileDetail } from '@/hooks/use-profile-detail';
import { useSession } from '@/context/session';
import { editProfile, EditProfileError, type EditProfileImage } from '@/services/profiles';
import { validateProfileName } from '@/utils/create-profile';
import { profileHref, validProfileId } from '@/utils/profile-navigation';
import { profileAvatar, type UserProfile } from '@/utils/profiles';
import { useAppTheme } from '@/theme/use-theme';

export default function EditProfileScreen() {
  const { idPerfilUsuario } = useLocalSearchParams<{ idPerfilUsuario?: string }>();
  const id = validProfileId(idPerfilUsuario);
  const { state, reload } = useProfileDetail(id);
  const { colors } = useAppTheme();
  const back = () => router.dismissTo(id ? profileHref(id) : '/perfiles');
  return <>
    <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
    {state.status === 'ready' && state.profile.revision !== undefined
      ? <Editor key={state.profile.idPerfilUsuario} profile={state.profile} back={back} reload={reload} />
      : <ProfileFlowLayout editing onBack={back}>
        {state.status === 'loading' ? <ActivityIndicator accessibilityLabel="Cargando perfil" color={colors.action.primary} /> : <>
          <AppText accessibilityRole="alert" style={[accountStyles.body, { color: colors.text.primary }]}>
            No pudimos cargar el perfil para editarlo.
          </AppText>
          <ContinueButton label="Reintentar" onPress={() => void reload()} />
        </>}
        <ContinueButton label="Cancelar" variant="secondary" onPress={back} />
      </ProfileFlowLayout>}
  </>;
}

function Editor({ profile, back, reload }: { profile: UserProfile; back: () => void; reload: () => Promise<void> }) {
  const { colors } = useAppTheme();
  const { manager } = useSession();
  const [name, setName] = useState(profile.nombre);
  const [image, setImage] = useState<EditProfileImage>({ imagen: 'CONSERVAR' });
  const [error, setError] = useState<EditProfileError>();
  const [fieldError, setFieldError] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const input = useRef<TextInput>(null);
  const pending = useRef<AbortController>(null);
  const mustReload = error?.kind === 'uncertain' || error?.kind === 'conflict';
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => pending.current !== null);
    return () => { backHandler.remove(); pending.current?.abort(); };
  }, []);
  const cancel = () => { if (!pending.current) back(); };
  async function submit() {
    if (pending.current || mustReload || profile.revision === undefined) return;
    const invalid = validateProfileName(name);
    setFieldError(invalid);
    if (invalid) { input.current?.focus(); return; }
    const controller = new AbortController();
    pending.current = controller;
    const session = manager.revision();
    setSaving(true);
    setError(undefined);
    try {
      await editProfile(profile.idPerfilUsuario, profile.revision, name.trim(), image, controller.signal);
      if (!controller.signal.aborted && session === manager.revision()) {
        AccessibilityInfo.announceForAccessibility('Perfil actualizado.');
        back();
      }
    } catch (failure) {
      if (!controller.signal.aborted && session === manager.revision())
        setError(failure instanceof EditProfileError ? failure : new EditProfileError('uncertain'));
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }
  const avatar = image.imagen === 'AVATAR' ? image.avatar : image.imagen === 'CONSERVAR' ? profileAvatar(profile.avatar).local : null;
  const photoPath = image.imagen === 'CONSERVAR' && profile.tieneFoto
    ? `/api/perfiles/${profile.idPerfilUsuario}/foto?revision=${profile.revision}` : undefined;
  return <ProfileFlowLayout editing onBack={cancel}>
    <PersonProfileFields editing title="Editar perfil" name={name} avatar={avatar} photoPath={photoPath}
      legacyPhotoUri={image.imagen === 'CONSERVAR' && !profile.tieneFoto ? profileAvatar(profile.avatar).uri ?? undefined : undefined}
      photo={image.imagen === 'FOTO' ? image.photo : undefined} blocked={saving} input={input}
      fieldError={fieldError} photoError={photoError}
      onName={value => { setName(value); setFieldError(undefined); }}
      onAvatar={value => { setImage(value ? { imagen: 'AVATAR', avatar: value } : { imagen: 'INICIAL' }); setPhotoError(undefined); }}
      onPhoto={photo => { setImage({ imagen: 'FOTO', photo }); setPhotoError(undefined); }}
      onPhotoError={setPhotoError} onBlur={() => setFieldError(validateProfileName(name))} onSubmit={() => void submit()} />
    {error && <AppText accessibilityRole="alert" style={[accountStyles.small, { color: colors.status.error }]}>{error.message}</AppText>}
    <View style={profileEditActions}>
      {mustReload && <ContinueButton label="Consultar perfil actualizado" variant="secondary" onPress={() => void reload()} />}
      <ContinueButton label="Guardar cambios" onPress={() => void submit()} disabled={saving || mustReload || !!validateProfileName(name)}
        loading={saving} loadingLabel="Guardando…" />
      <ContinueButton label="Cancelar" variant="secondary" onPress={cancel} disabled={saving} />
    </View>
  </ProfileFlowLayout>;
}

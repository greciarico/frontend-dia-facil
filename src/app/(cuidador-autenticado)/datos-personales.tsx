import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { AccessibilityInfo, ActivityIndicator, BackHandler, TextInput, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { accountStyles } from '@/components/carer/account-layout';
import { AreaIcon } from '@/components/carer/area-icon';
import { ContinueButton } from '@/components/carer/continue-button';
import { PersonProfileFields, profileFieldLabel } from '@/components/carer/person-profile-fields';
import { ProfileFlowLayout, profileEditActions } from '@/components/carer/profile-flow-layout';
import { useSession } from '@/context/session';
import { DeleteAccount } from '@/components/carer/delete-account';
import { getDatosPersonales, putDatosPersonales, type DatosPersonales } from '@/services/datos-personales';
import { EditProfileError, type EditProfileImage } from '@/services/profiles';
import { derivedColors, radii, sizes, spacing } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';

const back = () => router.dismissTo('/mi-perfil');

export default function DatosPersonalesScreen() {
  const { manager, caregiver } = useSession();
  const { colors } = useAppTheme();
  const owner = caregiver?.idCuidador;
  const [datos, setDatos] = useState<DatosPersonales>();
  const [error, setError] = useState(false);
  const request = useRef<AbortController>(null);
  const reload = useCallback(() => {
    if (!owner) return;
    request.current?.abort();
    const current = new AbortController();
    request.current = current;
    const revision = manager.revision();
    const vigente = () => !current.signal.aborted && manager.revision() === revision;
    return getDatosPersonales(current.signal).then(data => {
      if (!vigente()) return;
      if (data.cuidador.idCuidador !== owner) { setError(true); return; }
      manager.actualizarCuidador(data.cuidador, revision);
      setDatos(data);
    }).catch(() => { if (vigente()) setError(true); });
  }, [manager, owner]);
  useEffect(() => { void reload(); return () => request.current?.abort(); }, [reload]);
  const retry = () => { setDatos(undefined); setError(false); return reload(); };
  return datos && datos.cuidador.idCuidador === owner ? <Editor datos={datos} reload={retry} />
    : <ProfileFlowLayout editing onBack={back}>
      <AppText accessibilityRole="header" style={[accountStyles.title, { color: colors.text.primary }]}>Datos personales</AppText>
      {error ? <>
        <AppText accessibilityRole="alert" style={[accountStyles.body, { color: colors.text.secondary }]}>No pudimos cargar tus datos.</AppText>
        <ContinueButton label="Reintentar" onPress={() => void retry()} />
        <ContinueButton label="Cancelar" variant="secondary" onPress={back} />
      </> : <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator accessibilityLabel="Cargando datos personales" color={colors.action.primary} />
      </View>}
    </ProfileFlowLayout>;
}

function invalidName(name: string) {
  return !name.trim() ? 'Ingresa tu nombre.' : name.trim().length > 100 ? 'El nombre debe tener como máximo 100 caracteres.' : undefined;
}

function Editor({ datos, reload }: { datos: DatosPersonales; reload: () => Promise<void> | undefined }) {
  const { cuidador, correo } = datos;
  const { colors, scheme } = useAppTheme();
  const { manager } = useSession();
  const [name, setName] = useState(cuidador.nombre ?? '');
  const [image, setImage] = useState<EditProfileImage>({ imagen: 'CONSERVAR' });
  const [error, setError] = useState<EditProfileError>();
  const [fieldError, setFieldError] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const input = useRef<TextInput>(null);
  const pending = useRef<AbortController>(null);
  const mustReload = error?.kind === 'uncertain' || error?.kind === 'conflict';

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => pending.current !== null);
    return () => { listener.remove(); pending.current?.abort(); };
  }, []);
  const cancel = () => { if (!pending.current) back(); };

  async function save() {
    if (pending.current || mustReload) return;
    const invalid = invalidName(name);
    setFieldError(invalid);
    if (invalid) { input.current?.focus(); return; }
    const controller = new AbortController();
    pending.current = controller;
    const epoch = manager.revision();
    setSaving(true);
    setError(undefined);
    try {
      const result = await putDatosPersonales(cuidador.revision, name.trim(), image, controller.signal);
      if (controller.signal.aborted || epoch !== manager.revision()) return;
      if (result.cuidador.idCuidador !== cuidador.idCuidador) throw new EditProfileError('uncertain');
      manager.actualizarCuidador(result.cuidador, epoch);
      AccessibilityInfo.announceForAccessibility('Datos personales actualizados.');
      back();
    } catch (failure) {
      if (!controller.signal.aborted && epoch === manager.revision())
        setError(failure instanceof EditProfileError ? failure : new EditProfileError('uncertain'));
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  const avatar = image.imagen === 'AVATAR' ? image.avatar : image.imagen === 'CONSERVAR' ? cuidador.avatarId : null;
  const photoPath = image.imagen === 'CONSERVAR' && cuidador.tieneFoto
    ? `/api/auth/cuidadores/foto?revision=${cuidador.revision}` : undefined;
  return <ProfileFlowLayout editing onBack={cancel}>
    <PersonProfileFields editing title="Datos personales" name={name} avatar={avatar} photoPath={photoPath}
      photo={image.imagen === 'FOTO' ? image.photo : undefined} blocked={saving} input={input}
      fieldError={fieldError} photoError={photoError}
      correo={<View style={{ marginTop: spacing.lg, gap: spacing.xs }}>
        <AppText style={[profileFieldLabel, { color: colors.text.primary }]}>Correo electrónico</AppText>
        <View accessible accessibilityLabel={`Correo electrónico: ${correo}, solo lectura`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: sizes.touchTarget,
            paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderRadius: radii.control,
            backgroundColor: scheme === 'light' ? derivedColors.light.readOnlySurface : colors.surface.elevated }}>
          <AppText style={[accountStyles.small, { color: colors.text.primary, flex: 1, minWidth: 0, textAlign: 'left' }]}>{correo}</AppText>
          <AreaIcon name="lock" size={sizes.iconSmall} color={colors.text.secondary} />
        </View>
        <AppText style={[accountStyles.small, { color: colors.text.secondary }]}>Tu correo electrónico no se puede modificar.</AppText>
      </View>}
      onName={value => { setName(value); setFieldError(undefined); }}
      onAvatar={value => { setImage(value ? { imagen: 'AVATAR', avatar: value } : { imagen: 'INICIAL' }); setPhotoError(undefined); }}
      onPhoto={photo => { setImage({ imagen: 'FOTO', photo }); setPhotoError(undefined); }}
      onPhotoError={setPhotoError} onBlur={() => setFieldError(invalidName(name))} onSubmit={() => void save()} />
    {error && <AppText accessibilityRole="alert" style={[accountStyles.small, { color: colors.status.error }]}>{error.message}</AppText>}
    <View style={profileEditActions}>
      {mustReload && <ContinueButton label="Consultar datos actualizados" variant="secondary" onPress={() => void reload()} />}
      <ContinueButton label="Guardar cambios" onPress={() => void save()} disabled={saving || mustReload || !!invalidName(name)}
        loading={saving} loadingLabel="Guardando…" />
      <ContinueButton label="Cancelar" variant="secondary" onPress={cancel} disabled={saving} />
    </View>
    <DeleteAccount disabled={saving} />
  </ProfileFlowLayout>;
}

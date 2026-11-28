import type { Ref } from 'react';
import { StyleSheet, View, type TextInput as NativeTextInput } from 'react-native';
import { AppText as Text } from '@/components/app-text';
import { AppTextInput as TextInput } from '@/components/app-text-input';
import type { CarerAvatarId } from '@/constants/carer-avatars';
import { borders, radii, sizes, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { accountStyles } from './account-layout';
import { AvatarSelector } from './avatar-selector';
import { ProfilePhotoPicker } from './profile-photo-picker';

export function PersonProfileFields({ title, name, avatar, photo, photoPath, legacyPhotoUri, blocked, input, fieldError, photoError,
  onName, onAvatar, onPhoto, onPhotoError, onBlur, onSubmit, correo, editing = false }: {
  correo?: React.ReactNode;
  editing?: boolean;
  title: string; name: string; avatar: CarerAvatarId | null; photo?: string; photoPath?: string; legacyPhotoUri?: string; blocked: boolean;
  input: Ref<NativeTextInput>; fieldError?: string; photoError?: string;
  onName: (value: string) => void; onAvatar: (value: CarerAvatarId | null) => void; onPhoto: (value: string) => void;
  onPhotoError: (value: string) => void; onBlur: () => void; onSubmit: () => void;
}) {
  const { colors } = useAppTheme();
  return <>
    <View style={[styles.avatar, editing && styles.editAvatar]}><ProfilePhotoPicker name={name} avatar={avatar} photo={photo} disabled={blocked}
      onPhoto={onPhoto} photoPath={photoPath} legacyPhotoUri={legacyPhotoUri}
      onError={onPhotoError} /></View>
    <Text accessibilityRole="header" style={[accountStyles.title, { color: colors.text.primary }]}>{title}</Text>
    <Text style={[accountStyles.small, styles.description, { color: colors.text.secondary }]}>{correo ? 'Actualiza tu nombre e imagen de perfil.' : editing
      ? 'Actualiza el nombre y la imagen de su perfil' : 'Escribe el nombre de la persona que usará la agenda'}</Text>
    {editing && <Text style={[profileFieldLabel, styles.nameLabel, { color: colors.text.primary }]}>Nombre</Text>}
    <TextInput ref={input} value={name} onChangeText={onName}
      editable={!blocked} autoCapitalize="words" autoCorrect={false} autoComplete="name" textContentType="name"
      placeholder={correo ? "Escribe tu nombre" : "Escribe su nombre"} placeholderTextColor={colors.text.secondary} returnKeyType="done"
      onSubmitEditing={onSubmit} onBlur={onBlur}
      accessibilityLabel={correo ? "Tu nombre" : "Nombre de la persona"} accessibilityHint={fieldError || (correo ? 'Obligatorio. Máximo 100 caracteres.' : 'Obligatorio. Máximo 60 caracteres.')}
      style={[styles.input, { color: colors.text.primary, backgroundColor: colors.surface.default, borderColor: fieldError ? colors.status.error : colors.border.control }]} />
    {fieldError && <Text accessibilityRole="alert" style={[accountStyles.small, { color: colors.status.error }]}>{fieldError}</Text>}
    {correo}
    <Text style={[profileFieldLabel, styles.section, { color: colors.text.primary }]}>Imagen o avatar de perfil</Text>
    {!editing && <Text style={[accountStyles.small, { color: colors.text.secondary }]}>Sube una fotografía o selecciona un avatar para identificar {correo ? 'tu' : 'su'} perfil.</Text>}
    <View style={styles.selector}><AvatarSelector value={avatar} onChange={onAvatar} disabled={blocked} name={name}
      title="Elige un avatar" resetLabel={correo ? "Usar la inicial de mi nombre" : "Usar la inicial del nombre"} /></View>
    {photoError && <Text accessibilityRole="alert" style={[accountStyles.small, { color: colors.status.error }]}>{photoError}</Text>}
  </>;
}
const styles = StyleSheet.create({
  avatar: { alignSelf: 'center', marginTop: spacing.lg, marginBottom: spacing['5xl'] },
  description: { textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.xl },
  input: { minHeight: sizes.touchTarget, borderWidth: borders.default, borderRadius: radii.control,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontFamily: typography.family.regular,
    fontSize: typography.size.md, lineHeight: typography.lineHeight.md },
  fieldLabel: { fontFamily: typography.family.bold, fontSize: typography.size.md, lineHeight: typography.lineHeight.md },
  nameLabel: { marginBottom: spacing.sm },
  section: { marginTop: spacing['3xl'], marginBottom: spacing.sm },
  selector: { marginTop: spacing['2xl'] },
  editAvatar: { marginTop: spacing.md, marginBottom: spacing['4xl'] },
});

export const profileFieldLabel = styles.fieldLabel;

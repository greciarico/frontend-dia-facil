import { useState } from 'react';
import { DeleteProfileDialog } from '@/components/carer/delete-profile-dialog';
import { carerPeopleCopy } from '@/constants/carer-people-copy';
import { AppText as Text } from '@/components/app-text';
import { type Href, Stack, router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { accountStyles } from '@/components/carer/account-layout';
import { AreaIcon } from '@/components/carer/area-icon';
import { AreaHeader } from '@/components/carer/area-header';
import { ContinueButton } from '@/components/carer/continue-button';
import { ProfileActions } from '@/components/carer/profile-actions';
import { ProfileAvatar } from '@/components/carer/profile-avatar';
import { useProfileDetail } from '@/hooks/use-profile-detail';
import { layout, sizes, spacing, typography } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';
import { accessibilityHref, activitiesHref, deviceLinkHref, validProfileId } from '@/utils/profile-navigation';

export default function ProfileHomeScreen() {
  const params = useLocalSearchParams<{ idPerfilUsuario?: string }>();
  const { state, reload } = useProfileDetail(validProfileId(params.idPerfilUsuario));
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { colors } = useAppTheme();
  function back() { router.dismissTo('/perfiles'); }
  const profile = state.status === 'ready' ? state.profile : undefined;
  return <>
    <Stack.Screen options={{ title: profile ? `Perfil de ${profile.nombre}` : 'Perfil',
      header: () => <AreaHeader onBack={back} showNotifications={false}
        title={profile ? <>Perfil de <Text style={{ color: colors.action.primary }}>{profile.nombre}</Text></> : 'Perfil'} /> }} />
    {state.status === 'loading' ? <View style={styles.feedback} accessible accessibilityLabel="Cargando perfil" accessibilityState={{ busy: true }}>
      <ActivityIndicator color={colors.action.primary} /><Text style={[accountStyles.body, { color: colors.text.secondary }]}>Cargando perfil…</Text>
    </View> : state.status === 'ready' ? <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <View accessible accessibilityLabel={`Avatar de ${state.profile.nombre}`}>
        <ProfileAvatar name={state.profile.nombre} avatar={state.profile.avatar} photoPath={state.profile.tieneFoto ? `/api/perfiles/${state.profile.idPerfilUsuario}/foto?revision=${state.profile.revision ?? 1}` : undefined} size={layout.profiles.detailAvatarSize} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Editar perfil de ${state.profile.nombre}`}
          onPress={() => router.push({ pathname: '/editar-perfil/[idPerfilUsuario]',
            params: { idPerfilUsuario: String(state.profile.idPerfilUsuario) } } as Href)}
          style={[styles.edit, { backgroundColor: colors.surface.elevated }]}>
          <AreaIcon name="pencil" color={colors.action.primary} />
        </Pressable>
      </View>
      <Text style={[styles.name, { color: colors.text.primary }]}>{state.profile.nombre}</Text>
      <Text style={[styles.prompt, { color: colors.action.primary }]}>¿Qué quieres hacer ahora?</Text>
      <ProfileActions id={state.profile.idPerfilUsuario} onCreateActivities={id => router.push(activitiesHref(id))} onConfigureAccessibility={id => router.push(accessibilityHref(id))} onLinkDevice={id => router.push(deviceLinkHref(id))} onDeleteProfile={() => setDeleteOpen(true)} />
    </ScrollView> : <View style={styles.feedback}>
      <Text accessibilityRole="alert" style={[accountStyles.body, { color: colors.text.secondary }]}>
        {state.status === 'not-found' ? 'No pudimos encontrar los datos de esta persona.' : 'No pudimos cargar el perfil. Revisa tu conexión e inténtalo de nuevo.'}
      </Text>
      {state.status === 'error' && <ContinueButton label="Reintentar" onPress={() => void reload()} />}
      <ContinueButton label={carerPeopleCopy.back} onPress={back} />
    </View>}
    {deleteOpen && profile && <DeleteProfileDialog id={profile.idPerfilUsuario} name={profile.nombre}
      onClose={() => setDeleteOpen(false)} onRemoved={() => { setDeleteOpen(false); back(); }} />}
  </>;
}
const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center', paddingHorizontal: spacing['2xl'], paddingBottom: spacing['2xl'] },
  avatar: { alignSelf: 'center', alignItems: 'center', marginTop: spacing['2xl'], marginBottom: spacing.md },
  edit: { position: 'absolute', right: 0, bottom: 0, width: sizes.touchTarget, height: sizes.touchTarget,
    borderRadius: sizes.touchTarget / 2, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  name: { fontFamily: typography.family.bold, fontSize: typography.size.xl, lineHeight: typography.lineHeight.xl, textAlign: 'center' },
  prompt: { fontFamily: typography.family.semibold, fontSize: typography.size.md, lineHeight: typography.lineHeight.md,
    textAlign: 'center', marginVertical: spacing['3xl'] },
  feedback: { flex: 1, justifyContent: 'center', width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center', padding: spacing['2xl'], gap: spacing.lg },
});

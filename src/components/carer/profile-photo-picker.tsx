import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AccountAvatar } from './account-avatar';
import { AreaIcon } from './area-icon';
import type { CarerAvatarId } from '@/constants/carer-avatars';
import { sizes } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-theme';

export function ProfilePhotoPicker({ name, avatar, photo, photoPath, legacyPhotoUri, disabled, onPhoto, onError }: {
  name: string; avatar: CarerAvatarId | null; photo?: string; photoPath?: string; legacyPhotoUri?: string; disabled: boolean;
  onPhoto: (jpeg: string) => void; onError: (message: string) => void;
}) {
  const { colors } = useAppTheme();
  const pending = useRef(false);
  async function select() {
    if (pending.current) return;
    pending.current = true;
    try {
      const picker = await import('expo-image-picker');
      const result = await picker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], base64: true, quality: 0.85, exif: false,
      });
      if (result.canceled) return;
      const jpeg = result.assets[0]?.base64;
      if (!jpeg || jpeg.length > Math.floor(5 * 1024 * 1024 / 3) * 4)
        throw new Error();
      onPhoto(jpeg);
    } catch {
      onError('No pudimos abrir esa fotografía. Selecciona una imagen de hasta 5 MiB.');
    } finally {
      pending.current = false;
    }
  }
  return <View style={styles.preview}>
    <View accessible accessibilityLabel={photo || photoPath || legacyPhotoUri ? 'Fotografía seleccionada' : avatar ? 'Avatar seleccionado' : 'Inicial del nombre'}>
      <AccountAvatar name={name} avatarId={avatar} photoPath={photoPath} photoUri={photo ? `data:image/jpeg;base64,${photo}` : legacyPhotoUri} />
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Elegir fotografía de la galería" accessibilityState={{ disabled }}
      disabled={disabled} onPress={() => void select()} style={[styles.camera, { backgroundColor: colors.surface.elevated }]}>
      <AreaIcon name="camera" color={disabled ? colors.text.disabled : colors.action.primary} />
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  preview: { alignSelf: 'center' },
  camera: { position: 'absolute', right: 0, bottom: 0, width: sizes.touchTarget, height: sizes.touchTarget,
    borderRadius: sizes.touchTarget / 2, alignItems: 'center', justifyContent: 'center', elevation: 2 },
});

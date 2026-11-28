import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export async function withProfilePhoto<T>(jpeg: string, fields: Record<string, string>, send: (form: FormData) => Promise<T>) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  if (Platform.OS === 'web') {
    const bytes = Uint8Array.from(atob(jpeg), char => char.charCodeAt(0));
    form.append('foto', new Blob([bytes], { type: 'image/jpeg' }), 'perfil.jpg');
    return send(form);
  }
  const file = new File(Paths.cache, `perfil-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`);
  try {
    file.write(jpeg, { encoding: 'base64' });
    form.append('foto', { uri: file.uri, type: 'image/jpeg', name: 'perfil.jpg' } as unknown as Blob);
    return await send(form);
  } finally {
    try { if (file.exists) file.delete(); } catch { /* La limpieza local no invalida la confirmación. */ }
  }
}

import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

export function PrivateProfilePhoto({ path }: { path: string }) {
  const [uri, setUri] = useState<string>();
  useEffect(() => {
    const request = new AbortController();
    async function load() {
      const client = path.split('?')[0] === '/api/usuario/foto'
        ? (await import('@/services/device-access')).createUserHttpClient()
        : (await import('@/services/private-http')).getAuthenticatedHttpClient();
      if (request.signal.aborted) return;
      const { data } = await client.get<ArrayBuffer>(path, { signal: request.signal, responseType: 'arraybuffer' });
      if (request.signal.aborted) return;
      const bytes = new Uint8Array(data);
      if (!bytes.length || bytes.length > 5 * 1024 * 1024) return;
      let binary = '';
      for (let index = 0; index < bytes.length; index += 8192)
        binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
      setUri(`data:image/jpeg;base64,${btoa(binary)}`);
    }
    void load().catch(() => undefined);
    return () => request.abort();
  }, [path]);
  return uri ? <Image source={{ uri }} cachePolicy="none" contentFit="cover" style={StyleSheet.absoluteFill}
    accessible={false} onError={() => setUri(undefined)} /> : null;
}

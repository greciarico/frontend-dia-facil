import { getAuthenticatedHttpClient, PrivateHttpError } from './private-http';
import { EditProfileError, type EditProfileImage } from './profiles';
import { parseCaregiver } from '@/utils/session-contract';

const path = '/api/auth/cuidadores/datos-personales';

function parse(value: unknown) {
  const data = value as { correo?: unknown; cuidador?: unknown } | null;
  const cuidador = parseCaregiver(data?.cuidador);
  if (!data || typeof data.correo !== 'string' || !data.correo.trim() || cuidador.revision === undefined)
    throw new Error('Datos personales incompletos');
  return { correo: data.correo, cuidador: { ...cuidador, revision: cuidador.revision } };
}

export type DatosPersonales = ReturnType<typeof parse>;

export async function getDatosPersonales(signal: AbortSignal) {
  return parse((await getAuthenticatedHttpClient().get(path, { signal })).data);
}

export async function putDatosPersonales(revision: number, nombre: string, imagen: EditProfileImage, signal: AbortSignal) {
  const client = getAuthenticatedHttpClient();
  try {
    const response = imagen.imagen === 'FOTO'
      ? await (await import('./profile-photo-upload')).withProfilePhoto(imagen.photo,
        { nombre, revision: String(revision), imagen: 'FOTO' }, form => client.put(path, form,
          { signal, headers: { 'Content-Type': 'multipart/form-data' } }))
      : await client.put(path, { revision, nombre, ...imagen }, { signal });
    return parse(response.data);
  } catch (error) {
    if (error instanceof PrivateHttpError) {
      if (error.status === 409 && error.codigo === 'PERFIL_MODIFICADO') throw new EditProfileError('conflict');
      if (error.status === 400 || error.status === 413) throw new EditProfileError('validation');
      if (error.status === 401 || error.status === 403 || error.status === 404) throw new EditProfileError('unavailable');
    }
    throw new EditProfileError('uncertain');
  }
}

import { getAuthenticatedHttpClient, PrivateHttpError, type PrivateRequestOptions } from './private-http';
import { parseProfile, parseProfiles } from '@/utils/profiles';
import { createProfileInput } from '@/utils/create-profile';
import type { CarerAvatarId } from '@/constants/carer-avatars';

export class CreateProfileError extends Error {
  constructor(readonly kind: 'validation' | 'limit' | 'uncertain' | 'access', readonly field?: string) {
    super(kind === 'limit' ? 'Ya alcanzaste el límite de personas a tu cargo.'
      : kind === 'validation' ? field === 'foto' ? 'Selecciona otra fotografía JPEG o PNG de hasta 5 MiB.' : field === 'avatar' ? 'Selecciona un avatar del catálogo o utiliza la inicial.' : 'Revisa el nombre. Es obligatorio y admite hasta 60 caracteres.'
        : kind === 'access' ? 'No pudimos verificar tu acceso. Vuelve a intentarlo.'
          : 'No pudimos confirmar si se guardaron los datos. Revisa la lista antes de intentarlo de nuevo.');
  }
}

export async function createProfile(name: string, avatar: CarerAvatarId | null, signal?: AbortSignal, photo?: string) {
  const body = createProfileInput(name, avatar);
  // A 401 rejected before the command can be retried once; transport/5xx never replay POST.
  const config: PrivateRequestOptions = { signal, authReplaySafe: true };
  try {
    const client = getAuthenticatedHttpClient();
    const response = photo
      ? await (await import('./profile-photo-upload')).withProfilePhoto(photo, { nombre: body.nombre },
        form => client.post('/api/perfiles', form, { signal, headers: { 'Content-Type': 'multipart/form-data' } }))
      : await client.post('/api/perfiles', body, config);
    if (response.status !== 201) throw new CreateProfileError('uncertain');
    return parseProfile(response.data);
  } catch (error) {
    if (error instanceof CreateProfileError) throw error;
    if (error instanceof PrivateHttpError) {
      if (error.status === 409 && error.codigo === 'LIMITE_PERFILES_ALCANZADO') throw new CreateProfileError('limit');
      if (photo && (error.status === 413 || error.status === 400 && error.codigo !== 'SOLICITUD_INVALIDA'))
        throw new CreateProfileError('validation', 'foto');
      if (error.status === 400 && error.codigo === 'SOLICITUD_INVALIDA') throw new CreateProfileError('validation', error.fields[0]);
      if (error.status === 401 || error.status === 403) throw new CreateProfileError('access');
    }
    throw new CreateProfileError('uncertain');
  }
}

export type EditProfileImage = { imagen: 'CONSERVAR' | 'INICIAL' } | { imagen: 'AVATAR'; avatar: CarerAvatarId } | { imagen: 'FOTO'; photo: string };
export class EditProfileError extends Error {
  constructor(readonly kind: 'conflict' | 'validation' | 'unavailable' | 'uncertain') {
    super({
      conflict: 'El perfil cambió. Consulta su versión actual antes de guardar de nuevo.',
      validation: 'Revisa el nombre o selecciona otra fotografía de hasta 5 MiB.',
      unavailable: 'No pudimos guardar los cambios del perfil.',
      uncertain: 'No pudimos confirmar el guardado. Consulta el perfil actualizado antes de repetirlo.',
    }[kind]);
  }
}

export async function editProfile(id: number, revision: number, nombre: string, imagen: EditProfileImage, signal: AbortSignal) {
  const client = getAuthenticatedHttpClient();
  const path = `/api/perfiles/${id}`;
  try {
    const response = imagen.imagen === 'FOTO'
      ? await (await import('./profile-photo-upload')).withProfilePhoto(imagen.photo,
        { nombre, revision: String(revision), imagen: 'FOTO' }, form => client.put(path, form,
          { signal, headers: { 'Content-Type': 'multipart/form-data' } }))
      : await client.put(path, { revision, nombre, ...imagen }, { signal });
    const result = parseProfile(response.data);
    if (result.idPerfilUsuario !== id || result.revision === undefined) throw new EditProfileError('uncertain');
    return result;
  } catch (error) {
    if (error instanceof PrivateHttpError) {
      if (error.status === 409 && error.codigo === 'PERFIL_MODIFICADO') throw new EditProfileError('conflict');
      if (error.status === 400 || error.status === 413) throw new EditProfileError('validation');
      if (error.status === 401 || error.status === 403 || error.status === 404) throw new EditProfileError('unavailable');
    }
    throw new EditProfileError('uncertain');
  }
}

export async function deleteProfile(id: number, signal: AbortSignal) {
  const response = await getAuthenticatedHttpClient().delete(`/api/perfiles/${id}`, { signal });
  if (response.status !== 204) throw new Error('No pudimos confirmar la eliminación.');
}

export async function getProfiles(signal?: AbortSignal) {
  const response = await getAuthenticatedHttpClient().get('/api/perfiles', { signal });
  return parseProfiles(response.data);
}

export class ProfileDetailError extends Error {
  constructor(readonly kind: 'not-found' | 'network') {
    super(kind === 'not-found' ? 'No pudimos encontrar los datos de esta persona.' : 'No pudimos cargar el perfil. Revisa tu conexión e inténtalo de nuevo.');
  }
}

export async function getProfile(id: number, signal?: AbortSignal) {
  try {
    const response = await getAuthenticatedHttpClient().get(`/api/perfiles/${id}`, { signal });
    if (response.status !== 200) throw new ProfileDetailError('network');
    const profile = parseProfile(response.data);
    if (profile.idPerfilUsuario !== id) throw new ProfileDetailError('network');
    return profile;
  } catch (error) {
    if (error instanceof PrivateHttpError && error.status === 404) throw new ProfileDetailError('not-found');
    throw new ProfileDetailError('network');
  }
}

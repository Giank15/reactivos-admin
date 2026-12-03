import { config } from '@/config/env';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export type UploadFolder =
  | 'buildings'
  | 'gallery'
  | 'labs'
  | 'managers'
  | 'reagents'
  | 'shelves'
  | 'tools'
  | 'general';

export class StorageApiService {
  static async upload(file: File, folder: UploadFolder): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetchWithAuth(
      `${config.apiUrl}/storage/upload?folder=${folder}`,
      {
        method: 'POST',
        body: formData,
        // Sin 'Content-Type' manual: el navegador arma el boundary del
        // multipart/form-data automáticamente. Si fetchWithAuth agrega
        // headers por defecto (ej. 'Content-Type': 'application/json'),
        // hay que confirmar que los excluye cuando el body es FormData.
      },
    );

    if (!res.ok) {
      let message = 'Error al subir el archivo';
      try {
        const errorData = await res.json();
        message = errorData.message || message;
      } catch {
        // ignore
      }
      throw new Error(Array.isArray(message) ? message.join(', ') : message);
    }

    const data = await res.json();
    return data.url ?? data.data?.url;
  }

  static async delete(url: string): Promise<void> {
    const res = await fetchWithAuth(
      `${config.apiUrl}/storage?url=${encodeURIComponent(url)}`,
      { method: 'DELETE' },
    );
    if (!res.ok) throw new Error('Error al eliminar el archivo');
  }
}

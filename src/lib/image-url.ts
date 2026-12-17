const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '');

const STORAGE_OBJECT_PATH = /^\/storage\/v1\/(?:object\/public|render\/image\/public)\/(product-images|media)\/(.+)$/i;
const STORAGE_BUCKET_PATH = /^(product-images|media)\/(.+)$/i;
const LOCAL_PUBLIC_PATH = /^(?:\/?)(?:images|icons|hero)\/.+/i;
const ROOT_ASSET_PATH = /^\/?(?:logo|favicon)\.(?:png|jpe?g|webp|avif)$/i;

const publicStorageUrl = (bucket: string, path: string) =>
  SUPABASE_URL
    ? `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`
    : `/storage/v1/object/public/${bucket}/${path}`;

/**
 * Normalize image values stored by older admin flows before they reach an img
 * element. This also rebases Supabase Storage URLs to the current project so
 * rows copied from an older project do not keep requesting a dead host.
 */
export const normalizeImageSource = (value: string | null | undefined): string => {
  const source = value?.trim();
  if (!source) return '';

  if (source.startsWith('http://') || source.startsWith('https://')) {
    try {
      const url = new URL(source);
      const storageMatch = url.pathname.match(STORAGE_OBJECT_PATH);
      if (storageMatch) return publicStorageUrl(storageMatch[1], storageMatch[2]);
    } catch {
      return source;
    }
    return source;
  }

  const storageMatch = source.replace(/^\/+/, '').match(
    /^storage\/v1\/(?:object\/public|render\/image\/public)\/(product-images|media)\/(.+)$/i,
  );
  if (storageMatch) return publicStorageUrl(storageMatch[1], storageMatch[2]);

  const bucketMatch = source.match(STORAGE_BUCKET_PATH);
  if (bucketMatch) return publicStorageUrl(bucketMatch[1], bucketMatch[2]);

  if (LOCAL_PUBLIC_PATH.test(source) || ROOT_ASSET_PATH.test(source)) {
    return source.startsWith('/') ? source : `/${source}`;
  }

  return source;
};

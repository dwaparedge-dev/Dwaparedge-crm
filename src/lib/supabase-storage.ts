import "server-only";
import { AppError } from "@/lib/auth/errors";
import { getEnv } from "@/lib/env";

function requireStorageConfig() {
  const env = getEnv();
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(
      "Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.",
      503,
      "STORAGE_NOT_CONFIGURED",
    );
  }
  return {
    baseUrl: env.SUPABASE_URL.replace(/\/+$/, ""),
    serviceKey: env.SUPABASE_SERVICE_ROLE_KEY,
    bucket: env.SUPABASE_PURCHASE_INVOICES_BUCKET,
  };
}

export function isSupabaseStorageConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

const encodeObjectPath = (objectPath: string) =>
  objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

function authHeaders(serviceKey: string, extra?: Record<string, string>) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

/**
 * Generates a short-lived signed upload URL so the browser can upload directly to a private Supabase bucket
 * without passing heavy PDF/image bytes through the Next.js server.
 */
export async function createSignedUploadUrl(objectPath: string): Promise<{ signedUrl: string; token: string; path: string }> {
  const { baseUrl, serviceKey, bucket } = requireStorageConfig();
  const encoded = encodeObjectPath(objectPath);
  const res = await fetch(`${baseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${encoded}`, {
    method: "POST",
    headers: authHeaders(serviceKey, { "Content-Type": "application/json" }),
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AppError(`Failed to prepare file upload (${res.status})${text ? `: ${text}` : ""}`, 502, "STORAGE_ERROR");
  }
  const data = (await res.json()) as { url?: string; token?: string };
  if (!data.url || !data.token) {
    throw new AppError("Supabase Storage did not return a signed upload URL", 502, "STORAGE_ERROR");
  }
  const signedUrl = data.url.startsWith("http") ? data.url : `${baseUrl}/storage/v1${data.url.startsWith("/") ? "" : "/"}${data.url}`;
  return { signedUrl, token: data.token, path: objectPath };
}

/**
 * Generates a short-lived signed download URL for viewing or downloading a private object.
 */
export async function createSignedDownloadUrl(
  objectPath: string,
  expiresInSeconds = 60,
  downloadFileName?: string,
): Promise<string> {
  const { baseUrl, serviceKey, bucket } = requireStorageConfig();
  const encoded = encodeObjectPath(objectPath);
  const res = await fetch(`${baseUrl}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${encoded}`, {
    method: "POST",
    headers: authHeaders(serviceKey, { "Content-Type": "application/json" }),
    body: JSON.stringify({ expiresIn: expiresInSeconds }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AppError(`Failed to open file (${res.status})${text ? `: ${text}` : ""}`, 502, "STORAGE_ERROR");
  }
  const data = (await res.json()) as { signedURL?: string; signedUrl?: string };
  const raw = data.signedURL ?? data.signedUrl;
  if (!raw) {
    throw new AppError("Supabase Storage did not return a signed download URL", 502, "STORAGE_ERROR");
  }
  const url = new URL(raw.startsWith("http") ? raw : `${baseUrl}/storage/v1${raw.startsWith("/") ? "" : "/"}${raw}`);
  if (downloadFileName) url.searchParams.set("download", downloadFileName);
  return url.toString();
}

/**
 * Uploads a buffer directly from the Next.js server to a private Supabase Storage bucket.
 * Avoids browser CORS issues on signed upload URLs.
 */
export async function uploadStorageObject(objectPath: string, bytes: Buffer, mimeType: string): Promise<void> {
  const { baseUrl, serviceKey, bucket } = requireStorageConfig();
  const encoded = encodeObjectPath(objectPath);
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encoded}`, {
      method: "POST",
      headers: authHeaders(serviceKey, { "Content-Type": mimeType, "x-upsert": "true" }),
      body: new Blob([new Uint8Array(bytes)], { type: mimeType }),
    });
  } catch (err) {
    console.error("Supabase Storage upload network error:", err);
    const msg = err instanceof Error ? err.message : "Network error";
    throw new AppError(`Storage upload failed: ${msg}`, 502, "STORAGE_ERROR");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AppError(`Failed to upload file (${res.status})${text ? `: ${text}` : ""}`, 502, "STORAGE_ERROR");
  }
}

/**
 * Downloads an object from the private Supabase Storage bucket so the server can stream it to the authenticated user.
 */
export async function downloadStorageObject(objectPath: string): Promise<{ bytes: Uint8Array; contentType: string | null }> {
  const { baseUrl, serviceKey, bucket } = requireStorageConfig();
  const encoded = encodeObjectPath(objectPath);
  const res = await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encoded}`, {
    method: "GET",
    headers: authHeaders(serviceKey),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new AppError(`Failed to fetch file (${res.status})${text ? `: ${text}` : ""}`, res.status === 404 ? 404 : 502, "STORAGE_ERROR");
  }
  return {
    bytes: new Uint8Array(await res.arrayBuffer()),
    contentType: res.headers.get("content-type"),
  };
}

/**
 * Removes an object from the private bucket (best-effort cleanup on delete/replace).
 */
export async function deleteStorageObject(objectPath: string): Promise<void> {
  if (!isSupabaseStorageConfigured()) return;
  const { baseUrl, serviceKey, bucket } = requireStorageConfig();
  const encoded = encodeObjectPath(objectPath);
  const res = await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encoded}`, {
    method: "DELETE",
    headers: authHeaders(serviceKey),
  });
  if (!res.ok && res.status !== 404) {
    console.error(`Failed to delete storage object ${objectPath}: ${res.status}`);
  }
}

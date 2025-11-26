import { supabase } from "@/integrations/supabase/client";

export async function resolveImageUrl(imageUrl: any): Promise<string | null> {
  if (imageUrl == null) return null;

  // Normalize non-string shapes: objects, arrays, JSON strings
  let urlStr: string | null = null;

  if (typeof imageUrl === 'string') {
    urlStr = imageUrl.trim();
  } else if (Array.isArray(imageUrl) && imageUrl.length > 0) {
    urlStr = String(imageUrl[0]).trim();
  } else if (typeof imageUrl === 'object') {
    // common object shapes from various APIs
    const candidates = ['url', 'path', 'publicUrl', 'public_url', 'publicURL', 'signedUrl', 'signed_url', 'signedURL'];
    for (const k of candidates) {
      if ((imageUrl as any)[k]) {
        urlStr = String((imageUrl as any)[k]).trim();
        break;
      }
    }
    // fallback: maybe it's a plain object representing storage key
    if (!urlStr && (imageUrl as any).name) urlStr = String((imageUrl as any).name).trim();
  } else {
    try {
      // try to JSON-parse strings like '["uploads/abc.jpg"]'
      const parsed = JSON.parse(String(imageUrl));
      if (Array.isArray(parsed) && parsed.length > 0) urlStr = String(parsed[0]).trim();
      else urlStr = String(parsed).trim();
    } catch (e) {
      urlStr = String(imageUrl).trim();
    }
  }

  if (!urlStr) return null;

  // If it's already an absolute URL or a root-relative path, return as-is
  if (/^(https?:)?\/\//.test(urlStr) || urlStr.startsWith('/')) return urlStr;

  // Handle common case where someone pastes a domain without protocol, e.g. "www.example.com/img.jpg"
  if (/^(www\.|[^/:]+\.[^/:]+).*/.test(urlStr)) {
    return `https://${urlStr}`;
  }

  const buckets = ['services', 'service-images', 'avatars'];

  for (const bucket of buckets) {
    try {
      // Try public URL first
      // Supabase client may return different key shapes (publicUrl, publicURL)
      // getPublicUrl is synchronous in the client surface but we keep consistent handling
      // @ts-ignore
      const publicResult = supabase.storage.from(bucket).getPublicUrl(urlStr as string);
      const pdata = (publicResult && (publicResult as any).data) || publicResult;
      const publicUrl = pdata?.publicUrl || pdata?.publicURL || pdata?.public_url;
      if (publicUrl) return publicUrl as string;

      // If public URL not available, try signed URL (valid for a short period)
      const { data: signedData, error } = await supabase.storage.from(bucket).createSignedUrl(urlStr as string, 60);
      const signedUrl = (signedData as any)?.signedUrl || (signedData as any)?.signedURL || (signedData as any)?.signed_url;
      if (!error && signedUrl) return signedUrl as string;
    } catch (e) {
      // ignore and try next bucket
    }
  }

  return null;
}

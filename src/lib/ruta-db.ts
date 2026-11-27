import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getRutaDb(): SupabaseClient | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) return null;
  if (!client) {
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

export const SIN_SERVICIO =
  "No está configurada SUPABASE_SERVICE_ROLE_KEY. El calendario se lee del archivo local y los cambios no se guardan. No escribas esa llave en .env.local desde el chat: ponla solo en el entorno del servidor.";

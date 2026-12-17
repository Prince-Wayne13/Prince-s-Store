import { createClient, type SupabaseClient } from "@supabase/supabase-js"
const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env
const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_ANON_KEY
export const live = !!(url && key)
export const db: SupabaseClient | null = live ? createClient(url!, key!, { auth: { flowType: "pkce" } }) : null
// One login for everyone: admin powers come from the admin list plus the authenticator code.
export const adminDb: SupabaseClient | null = db

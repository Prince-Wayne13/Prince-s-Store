import { createClient, type SupabaseClient } from "@supabase/supabase-js"
const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env
const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_ANON_KEY
export const live = !!(url && key)
// Customers and admin keep separate sessions, so logging in as one never logs out the other.
export const db: SupabaseClient | null = live ? createClient(url!, key!) : null
export const adminDb: SupabaseClient | null = live ? createClient(url!, key!, { auth: { storageKey: "ps-admin-auth" } }) : null

import type { SupabaseClient } from "@supabase/supabase-js"
const url = (import.meta as any).env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta as any).env.VITE_SUPABASE_ANON_KEY as string | undefined
export const live = !!(url && key)
let client: Promise<SupabaseClient> | null = null
export const db = () => (client ??= import("@supabase/supabase-js").then((m) => m.createClient(url!, key!)))

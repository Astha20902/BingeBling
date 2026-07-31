import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && anonKey)

// If the .env file hasn't been filled in yet, we still export a client-shaped
// object so the app doesn't crash on load — the UI shows a friendly setup
// screen instead (see App.jsx).
export const supabase = supabaseConfigured
  ? createClient(url, anonKey)
  : null

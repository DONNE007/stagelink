import { createClient } from '@supabase/supabase-js'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://vbtocnqfkqtcqhtqlkis.supabase.co'
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZidG9jbnFma3F0Y3FodHFsa2lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MTk0NjMsImV4cCI6MjExMzI5NTQ2M30._g-oxJ5vCN9D0k26kXY6Za70PedMb1vgVyqgYm5BHMc'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

// Supabase es OPCIONAL en EmotiLab.
// Sin llaves, la app funciona 100% local. Con llaves, la cuenta de correo
// sirve solo para sincronizar; nunca bloquea el acceso y no usa Google.
// El SDK se carga de forma diferida para no pesar en la primera visita.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let clientPromise = null

export function getSupabase() {
  if (!isSupabaseConfigured) return Promise.resolve(null)
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }),
    )
  }
  return clientPromise
}

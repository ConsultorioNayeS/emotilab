// Supabase es OPCIONAL en EmotiLab v23.
// Sin llaves, supabase es null y la app funciona 100% local
// (bitácora y contacto en localStorage). Con llaves, la cuenta de
// correo sirve solo para sincronizar; nunca bloquea el acceso.
// No hay proveedor de Google: el login con Google se eliminó en v23.

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

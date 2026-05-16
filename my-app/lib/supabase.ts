import { createClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/database.types"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    lock: async (_name, _acquireTimeout, fn) => fn(),
  },
  global: {
    fetch: async (url, options) => {
      const start = Date.now()
      console.log('[Supabase] →', url.toString().split('/').pop())
      try {
        const res = await fetch(url, options)
        console.log('[Supabase] ←', url.toString().split('/').pop(), res.status, Date.now() - start + 'ms')
        return res
      } catch (err) {
        console.error('[Supabase] FAILED', url.toString().split('/').pop(), Date.now() - start + 'ms', err)
        throw err
      }
    }
  }
})
"use client"
import { createContext, useContext, useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "./supabase"
import { useRouter, usePathname } from "next/navigation"
import type { AuthContextType, AuthProfile } from "./types"
import CenteredSpin from "@/app/component/spins/CenteredSpin"

const REMEMBER_KEY      = "remember-me"
const TAB_ALIVE_KEY     = "tab-alive"
const PROFILE_CACHE_KEY = "auth-profile"

const ADMIN_ONLY_ROUTES = [
  '/dashboard/jobs/new',
  '/dashboard/jobs/edit',
  '/dashboard/registrations',
  '/dashboard/employee',
]

const saveProfileCache  = (p: AuthProfile) => localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p))
const loadProfileCache  = (): AuthProfile | null => { try { return JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY) ?? 'null') } catch { return null } }
const clearProfileCache = () => localStorage.removeItem(PROFILE_CACHE_KEY)

const getCurrentUser = async (userId: string): Promise<AuthProfile | null> => {
  const { data, error } = await supabase.from("users").select("*").eq("id", userId).single()
  if (error) throw error
  return data as AuthProfile | null
}

export const checkEmailIsAccepted = async (email: string): Promise<boolean> => {
  const ADMIN_EMAILS = ['fdadem696@gmail.com']
  if (ADMIN_EMAILS.includes(email)) return true
  const { data, error } = await supabase.from('applications').select('id').eq('candidate_email', email).eq('status', 'accepted').maybeSingle()
  if (error) return false
  return !!data
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session,   setSession]   = useState<Session | null>(null)
  const [profile,   setProfile]   = useState<AuthProfile | null>(null)
  const [role,      setRole]      = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const clearAuth = () => {
    setSession(null); setProfile(null); setRole(null); clearProfileCache()
  }

  const loadProfile = async (userId: string) => {
    const cached = loadProfileCache()
    if (cached?.id === userId) { setProfile(cached); setRole(cached.role ?? null) }
    try {
      const data = await getCurrentUser(userId)
      if (data) { setProfile(data); setRole(data.role ?? null); saveProfileCache(data) }
    } catch {
      if (!cached) { setProfile(null); setRole(null) }
    }
  }


  
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        supabase.auth.startAutoRefresh()
      } else {
        supabase.auth.stopAutoRefresh()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])





  useEffect(() => {
    const remember      = localStorage.getItem(REMEMBER_KEY) === "true"
    const tabAlive      = sessionStorage.getItem(TAB_ALIVE_KEY) === "true"
    const isRecoveryUrl = window.location.hash.includes("type=recovery")

    if (!remember && !tabAlive && !isRecoveryUrl) {
      supabase.auth.signOut()
    } else {
      sessionStorage.setItem(TAB_ALIVE_KEY, "true")
    }

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, s) => {
      console.log('[Auth] event:', event, '| user:', s?.user?.id ?? 'null')

      try {
        if (event === "PASSWORD_RECOVERY") return

        if (event === "SIGNED_OUT" || !s?.user) {
          clearAuth(); return
        }

        if (event === "TOKEN_REFRESHED") {
          setSession(s)
          await loadProfile(s.user.id)
          return
        }

        const { data: userExists } = await supabase.from("users").select("id").eq("id", s.user.id).maybeSingle()
        if (!userExists) { await supabase.auth.signOut(); return }

        setSession(s)
        await loadProfile(s.user.id)
      } catch (err) {
        console.error('[Auth] error:', err)
        clearAuth()
      } finally {
        setIsLoading(false)
      }
    })

    return () => authListener.subscription.unsubscribe()
  }, [])






  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } })
    return { data, error }
  }

  const signIn = async (email: string, password: string, remember: boolean) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (!error && data.session) {
      localStorage.setItem(REMEMBER_KEY, String(remember))
      sessionStorage.setItem(TAB_ALIVE_KEY, "true")
      if (remember) {
        await supabase.auth.setSession({ access_token: data.session.access_token, refresh_token: data.session.refresh_token })
      }
      await supabase.from('applications').update({ user_id: data.session.user.id }).eq('candidate_email', email).eq('status', 'accepted').is('user_id', null)
      router.push("/dashboard")
    }
    return { error }
  }

  const signOut = async () => {
    localStorage.removeItem(REMEMBER_KEY)
    sessionStorage.removeItem(TAB_ALIVE_KEY)
    await supabase.auth.signOut()
    router.push("/condidat/interface")
  }

  const forgotPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login/resetpassword` })
    return { error }
  }

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    return { error }
  }

const sendOtp = async (email: string) => {
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  return { error }
}

  const verifyOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "signup" })
    if (!error) await supabase.auth.signOut()
    return { error }
  }

  const signInWithGoogle = async () => {
    try {
      localStorage.setItem(REMEMBER_KEY, "true")
      sessionStorage.setItem(TAB_ALIVE_KEY, "true")
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/dashboard` } })
      if (error) throw error
    } catch (error: any) {
      console.error("Google login error:", error.message)
      router.push("/login")
    }
  }


  
  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, session, profile, role, isLoading, isAuthenticated: !!session?.user, signIn, signUp, signOut, forgotPassword, updatePassword, sendOtp, verifyOtp, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, isLoading, role } = useAuth()
  const pathname = usePathname()
  const router   = useRouter()
  const [isRecovery, setIsRecovery] = useState(false)

  const isCandidatRoute = pathname === '/' || pathname.startsWith('/condidat')
  const isAdminRoute    = ADMIN_ONLY_ROUTES.some(r => pathname.startsWith(r))
  const isAuthRoute     = ['/login', '/signup', '/signup/verify', '/login/forgetpassword', '/login/resetpassword'].includes(pathname)
  const isResetPage     = pathname === '/login/resetpassword'

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) setIsRecovery(true)
  }, [])

  useEffect(() => {
    if (isLoading || isCandidatRoute) return
    if (!session && !isAuthRoute)                            router.push('/login')
    if (session && isAuthRoute && !isResetPage)              router.replace('/dashboard')
    if (session && role && role !== 'admin' && isAdminRoute) router.push('/dashboard')
  }, [session, isLoading, role, pathname, isRecovery])

  if (isCandidatRoute)                          return <>{children}</>
  if (isLoading)                                return <CenteredSpin />
  if (!session && !isAuthRoute)                 return <CenteredSpin />
  if (session && isAuthRoute && !isResetPage)   return <CenteredSpin />
  if (isAdminRoute && role && role !== 'admin') return <CenteredSpin />

  return <>{children}</>
}
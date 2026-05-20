import type { Session, User } from "@supabase/supabase-js"
import { Database, Tables, TablesInsert, TablesUpdate } from "@/lib/database.types"
export interface AuthProfile {
  id: string
  role?: string | null
}

export type AuthContextType = {
  user: User | null
  session: Session | null
  profile: AuthProfile | null
  isLoading: boolean
  role: string | null
  isAuthenticated: boolean
  signIn: (email: string, password: string, remember: boolean) => Promise<{ error: any }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: any; data: any }>
  signOut: () => Promise<void>
  forgotPassword: (email: string) => Promise<{ error: any }>
  updatePassword: (password: string) => Promise<{ error: any }>
  verifyOtp: (email: string, token: string) => Promise<{ error: any }>
  sendOtp: (email: string) => Promise<{ error: any }>
  signInWithGoogle: () => Promise<void>
}

export interface Project {
  name: string
  description: string
  from: string
  to: string
  url: string
}


export type LeaveRow           = Database['public']['Tables']['leaves']['Row']
export type LeaveUpdate        = Database['public']['Tables']['leaves']['Update']
export type LeaveRequestInsert = Database['public']['Tables']['leave_requests']['Insert']
export type LeaveRequestUpdate = Database['public']['Tables']['leave_requests']['Update']
export type LeaveType          = 'vacation' | 'casual' | 'personal' | 'sick'
export type JobInsert = Database['public']['Tables']['jobs']['Insert']
export type JobUpdate = Database['public']['Tables']['jobs']['Update']
export type Application      = Database['public']['Tables']['applications']['Row']
export type ApplicationInsert = Database['public']['Tables']['applications']['Insert']
export type ApplicationUpdate = Database['public']['Tables']['applications']['Update']
export type Recording = Tables<'recordings'>
export type RecordingInsert = TablesInsert<'recordings'>
export type RecordingUpdate = TablesUpdate<'recordings'>
export type Application = Tables<'applications'>
export type ApplicationInsert = TablesInsert<'applications'>
export type ApplicationUpdate = TablesUpdate<'applications'>

import { supabase } from '@/lib/supabase'

export const getRecentActivity = async (userId: string) => {
  const [{ data: leaves }, { data: applications }] = await Promise.all([
    supabase
      .from('leave_requests')
      .select('*, applications(first_name, last_name, avatar_url)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),

    supabase
      .from('applications')
      .select('*')
      .eq('user_id', userId)
      .order('applied_at', { ascending: false }),
  ])

  return { leaves: leaves ?? [], applications: applications ?? [] }
}
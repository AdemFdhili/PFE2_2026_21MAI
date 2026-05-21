import { supabase } from "@/lib/supabase"
import { Application, ApplicationInsert, ApplicationUpdate } from "@/lib/types"

const ATS_API = process.env.NEXT_PUBLIC_ATS_API_URL ?? 'http://localhost:8000'

export const getAtsScore = async (
  resumeFile: File,
  jobText: string,
): Promise<number | null> => {
  try {
    const form = new FormData()
    form.append('file', resumeFile)
    form.append('job',  jobText)
    const res = await fetch(`${ATS_API}/match`, { method: 'POST', body: form })
    if (!res.ok) return null
    const data = await res.json()
    return typeof data.score === 'number' ? data.score : null
  } catch {
    return null
  }
}

export const applyToJob = async (application: ApplicationInsert) => {
  const hasAvailableSeat = await checkJobSeatAvailability(application.job_id!)
  
  if (!hasAvailableSeat) {
    await supabase.from('jobs').update({ status: 'closed' }).eq('id', application.job_id!)
    throw new Error('No seats available for this job.')
  }

  const { data, error } = await supabase
    .from('applications')
    .insert(application)
    .select()
    .single()

  if (error) throw error
  return data
}

export const checkJobSeatAvailability = async (jobId: string): Promise<boolean> => {
  const [{ data: job }, { count }] = await Promise.all([
    supabase.from('jobs')
      .select('seats_number, status')
      .eq('id', jobId)
      .single(),
    supabase.from('applications')
      .select('*', { count: 'exact', head: true })
      .eq('job_id', jobId)
      .eq('status', 'accepted'),
  ])

  if (job?.status === 'closed') return false
  if (job?.seats_number == null) return true
  return (count ?? 0) < job.seats_number
}

export const getMyApplication = async (jobId: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('job_id', jobId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) throw error
  return data
}

export const getAllApplications = async (
  page       = 1,
  limit      = 5,
  searchTerm = '',
  status?:    string,
  dateFrom?:  string,
  dateTo?:    string,
  sortOrder: 'asc' | 'desc' = 'desc',
): Promise<{ data: Application[]; total: number }> => {
  const from = (page - 1) * limit

  let query = supabase
    .from('applications')
    .select('*', { count: 'exact' })
    .order('applied_at', { ascending: sortOrder === 'asc' })
    .range(from, from + limit - 1)

  if (status)     query = query.eq('status', status)
  if (dateFrom)   query = query.gte('applied_at', dateFrom)
  if (dateTo)     query = query.lte('applied_at', dateTo)
  if (searchTerm) query = query.or(
    `first_name.ilike.%${searchTerm}%,` +
    `last_name.ilike.%${searchTerm}%,` +
    `candidate_email.ilike.%${searchTerm}%,` +
    `phone.ilike.%${searchTerm}%,` +
    `job_name.ilike.%${searchTerm}%`,
  )

  const { data, error, count } = await query
  if (error) throw error
  return { data: data ?? [], total: count ?? 0 }
}

export const getJobMembers = async (jobId: string) => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('job_id', jobId)
    .eq('status', 'accepted')
    .order('applied_at', { ascending: false })

  if (error) throw error
  return data
}

export const updateApplicationStatus = async (
  applicationId: string,
  update: Pick<ApplicationUpdate, 'status' | 'hiring_date' | 'department' | 'rate_per_month'>,
) => {
  const { data, error } = await supabase
    .from('applications')
    .update(update)
    .eq('id', applicationId)
    .select()
    .single()

  if (error) throw error

  if (update.status === 'accepted' && data.job_id) {
    const hasAvailableSeat = await checkJobSeatAvailability(data.job_id)
    if (!hasAvailableSeat) {
      await supabase.from('jobs').update({ status: 'closed' }).eq('id', data.job_id)
    }
  }

  return data
}




export const deleteApplication = async (applicationId: string) => {
  const { data: app } = await supabase
    .from('applications')
    .select('user_id')
    .eq('id', applicationId)
    .maybeSingle()

  const { error } = await supabase
    .from('applications')
    .update({ status: 'refused' })
    .eq('id', applicationId)

  if (error) throw error

  if (app?.user_id) {
    await supabase.functions.invoke('delete-user', { body: { userId: app.user_id } })
  }
}



export const getPendingApplicationsCount = async (): Promise<number> => {
  const { count, error } = await supabase
    .from('applications')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  if (error) throw error
  return count ?? 0
}



export const getApplicationById = async (id: string) => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export const getPendingLeaveRequests = async () => {
  const { data, error } = await supabase
    .from('leave_requests')
    .select(`*,applications!leave_requests_user_id_fkey (
        first_name,
        last_name,
        avatar_url,
        role,
        department,
        candidate_email
      )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export const getPendingApplications = async () => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('status', 'pending')
    .order('applied_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export const getApplicationByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export const updateApplication = async (userId: string, update: Partial<ApplicationUpdate>) => {
  const { data, error } = await supabase
    .from('applications')
    .update(update)
    .eq('user_id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}
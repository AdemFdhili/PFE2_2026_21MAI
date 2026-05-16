import { supabase } from "@/lib/supabase"
import { JobInsert, JobUpdate } from "@/lib/types"


export const createJobs = async (job: JobInsert) => {
    const { data, error } = await supabase
        .from('jobs')
        .insert(job)
        .select()
        .single()

    if (error) throw error
    return data
}



export const getJobs = async (category?: string, search?: string) => {
    let query = supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false })

    if (category && category !== 'all') {
        query = query.eq('category', category)
    }

    if (search) {
        query = query.ilike('job_name', `%${search}%`)
    }

    const { data, error } = await query
    if (error) throw error
    return data
}




export const getJobById = async (id: string) => {
    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .single()

    if (error) {
        console.error('[getJobById] Supabase error:', error.message, error.code)
        throw error
    }
    return data
}




export const updateJob = async (id: string, job: JobUpdate) => {
    const { data, error } = await supabase
        .from('jobs')
        .update(job)
        .eq('id', id)
        .select()
        .single()

    if (error) throw error
    return data
}


export const closeJob = async (id: string) => {
    const { data, error } = await supabase
        .from('jobs')
        .update({ status: 'closed' })
        .eq('id', id)
        .select()
        .single()

    if (error) throw error
    return data
}


export const deleteJob = async (id: string) => {
    const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id)

    if (error) throw error
}



export const getJobSubmissionsCount = async (): Promise<number> => {
  const { count, error } = await supabase
    .from('applications')
    .select('*', { count: 'exact', head: true })

  if (error) throw error
  return count ?? 0
}
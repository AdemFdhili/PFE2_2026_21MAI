import { supabase } from "@/lib/supabase"
import { checkJobSeatAvailability } from "./applications"



export interface DirectEmployeeInsert {
  first_name: string
  last_name: string
  candidate_email: string
  hiring_date: string   
  department: string
  rate_per_month: number
  job_id?: string       
}

export const addEmployee = async (payload: DirectEmployeeInsert) => {

  const { data, error } = await supabase
    .from('applications')
    .insert({
      ...payload,
      status: 'accepted',
      applied_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) throw error

  if (data.job_id) {
    const hasAvailableSeat = await checkJobSeatAvailability(data.job_id)
    if (!hasAvailableSeat) {
      await supabase.from('jobs').update({ status: 'closed' }).eq('id', data.job_id)
    }
  }

  return data
}
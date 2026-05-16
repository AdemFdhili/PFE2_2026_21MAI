import { supabase } from "@/lib/supabase"
import { LeaveRequestInsert, LeaveRequestUpdate, LeaveType, LeaveUpdate } from "@/lib/types"







export const getLeaveByUserId = async (userId: string) => {
    const { data, error } = await supabase
        .from('leaves')
        .select('*')
        .eq('user_id', userId)
        .single()
    if (error) throw error
    return data
}







export const updateLeave = async (userId: string, leave: LeaveUpdate) => {
    const { data, error } = await supabase
        .from('leaves')
        .update(leave)
        .eq('user_id', userId)
        .select()
        .single()
    if (error) throw error
    return data
}







export const createLeaveRequest = async (request: LeaveRequestInsert) => {
    const { data, error } = await supabase
        .from('leave_requests')
        .insert(request)
        .select()
        .single()
    if (error) throw error
    return data
}







export const getLeaveRequests = async () => {
    const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .order('created_at', { ascending: false })
    if (error) throw error
    return data
}








export const getLeaveRequestsByUserId = async (userId: string) => {
    const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
    if (error) throw error
    return data
}








export const getLeaveRequestsByUserIdPaginated = async (userId: string, from: number, to: number) => {
    const { data, count, error } = await supabase
        .from('leave_requests')
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(from, to)
    if (error) throw error
    return { rows: data ?? [], total: count ?? 0 }
}






export const getLeaveRequestById = async (id: string) => {
    const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('id', id)
        .single()
    if (error) throw error
    return data
}








export const updateLeaveRequest = async (id: string, request: LeaveRequestUpdate) => {
    const { data, error } = await supabase
        .from('leave_requests')
        .update(request)
        .eq('id', id)
        .select()
        .single()
    if (error) throw error
    return data
}







export const deleteLeaveRequest = async (id: string) => {
    const { error } = await supabase
        .from('leave_requests')
        .delete()
        .eq('id', id)
    if (error) throw error
}







export const approveLeaveRequest = async (id: string, userId: string, days: number, type: LeaveType) => {
    const leave = await getLeaveByUserId(userId)

    const { error: e1 } = await supabase
        .from('leave_requests')
        .update({ status: 'accepted' })
        .eq('id', id)
    if (e1) throw e1

    const update: LeaveUpdate = {
        balance: (leave.balance ?? 0) - days,
        [type]: (leave[type] ?? 0) + days,
    }

    const { error: e2 } = await supabase
        .from('leaves')
        .update(update)
        .eq('user_id', userId)
    if (e2) throw e2
}







export const getPendingLeaveRequests = async () => {
    const { data: requests, error: e1 } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
    if (e1) throw e1
    if (!requests?.length) return []

    const userIds = [...new Set(requests.map(r => r.user_id).filter(Boolean))] as string[]

    const { data: applicants, error: e2 } = await supabase
        .from('applications')
        .select('user_id, first_name, last_name, avatar_url, role, department, candidate_email')
        .in('user_id', userIds)
    if (e2) throw e2

    const map = Object.fromEntries(applicants?.map(a => [a.user_id, a]) ?? [])
    return requests.map(r => ({ ...r, applicant: map[r.user_id ?? ''] ?? null }))
}







export const getPendingLeaveRequestsCount = async (): Promise<number> => {
    const { count, error } = await supabase
        .from('leave_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending')
    if (error) throw error
    return count ?? 0
}








export const runMonthlyTopUp = async () => {
    const { data: leaves, error } = await supabase
        .from('leaves')
        .select('user_id, balance, last_reset_at')
    if (error) throw error

    const now = new Date()
    for (const row of leaves ?? []) {
        if (!row.user_id) continue
        const lastReset  = new Date(row.last_reset_at ?? now)
        const isNewMonth =
            now.getMonth() !== lastReset.getMonth() ||
            now.getFullYear() !== lastReset.getFullYear()
        if (!isNewMonth) continue

        const { data: app } = await supabase
            .from('applications')
            .select('rate_per_month')
            .eq('user_id', row.user_id)
            .maybeSingle()

        await supabase
            .from('leaves')
            .update({
                balance: (row.balance ?? 0) + (app?.rate_per_month ?? 0),
                last_reset_at: now.toISOString(),
            })
            .eq('user_id', row.user_id)
    }
}
import { supabase } from "@/lib/supabase"

export const getRecordings = async (search = '', filter = 'all') => {
    const [{ data: recordings, error: e1 }, { data: applications, error: e2 }] = await Promise.all([
        supabase.from('recordings').select('*').order('uploaded_at', { ascending: false }),
        supabase.from('applications').select('first_name, last_name, avatar_url, candidate_email, user_id'),
    ])

    if (e1) throw e1
    if (e2) throw e2

    let merged = (recordings ?? []).map(r => ({
        ...r,
        applications: applications?.find(a => a.user_id === r.user_id) ?? null
    }))

    if (search) {
        merged = merged.filter(r =>
            r.file_name?.toLowerCase().includes(search.toLowerCase()) ||
            r.applications?.first_name?.toLowerCase().includes(search.toLowerCase()) ||
            r.applications?.last_name?.toLowerCase().includes(search.toLowerCase())
        )
    }

    if (filter === 'mine') {
        const { data: { user } } = await supabase.auth.getUser()
        merged = merged.filter(r => r.user_id === user?.id)
    }

    return merged
}

export const insertRecording = async (recording: {
    user_id: string
    file_name: string
    file_size: number
    storage_path: string
    uploaded_by: string
    results?: any
}) => {
    const { data, error } = await supabase
        .from("recordings")
        .insert(recording)
        .select()
        .single()
    if (error) throw error
    return data
}

export const updateRecording = async (id: string, recording: {
    file_name: string
    file_size: number
    storage_path: string
    updated_at: string
    results?: any
}) => {
    const { data, error } = await supabase
        .from("recordings")
        .update(recording)
        .eq("id", id)
        .select()
        .single()
    if (error) throw error
    return data
}

export const deleteRecording = async (id: string) => {
    const { error } = await supabase
        .from("recordings")
        .delete()
        .eq("id", id)
    if (error) throw error
}
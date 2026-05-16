import { supabase } from "@/lib/supabase"




export const uploadAvatar = async (file: File, userId: string): Promise<string | null> => {
  try {
    const fileExt  = file.name.split(".").pop()
    const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`

    const { error } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { cacheControl: "3600", upsert: false })

    if (error) throw error

    return supabase.storage.from("avatars").getPublicUrl(filePath).data.publicUrl
  } catch (error) {
    console.error("uploadAvatar:", error)
    return null
  }
}




export const uploadResume = async (file: File, userId: string): Promise<string | null> => {
  try {
    const fileExt  = file.name.split(".").pop()
    const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`

    const { error } = await supabase.storage
      .from("resumes")
      .upload(filePath, file, { cacheControl: "3600", upsert: false })

    if (error) throw error

    return supabase.storage.from("resumes").getPublicUrl(filePath).data.publicUrl
  } catch (error) {
    console.error("uploadResume:", error)
    return null
  }
}



export const uploadMotivationalLetter = async (file: File, userId: string): Promise<string | null> => {
  try {
    const fileExt  = file.name.split(".").pop()
    const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`

    const { error } = await supabase.storage
      .from("letters")
      .upload(filePath, file, { cacheControl: "3600", upsert: false })

    if (error) throw error

    return supabase.storage.from("letters").getPublicUrl(filePath).data.publicUrl
  } catch (error) {
    console.error("uploadMotivationalLetter:", error)
    return null
  }
}



export const uploadCoverImage = async (file: File, userId: string): Promise<string | null> => {
  try {
    const fileExt  = file.name.split(".").pop()
    const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`

    const { error } = await supabase.storage
      .from("jobs-covers")
      .upload(filePath, file, { cacheControl: "3600", upsert: false })

    if (error) throw error

    return supabase.storage.from("jobs-covers").getPublicUrl(filePath).data.publicUrl
  } catch (error) {
    console.error("uploadCoverImage:", error)
    return null
  }
}






export const uploadRecording = async (
  file: File,
  userId: string,
  accessToken: string,       
  onProgress?: (percent: number) => void
): Promise<string | null> => {
  try {
    const fileExt = file.name.split(".").pop()
    const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`

    if (!accessToken) throw new Error('Not authenticated')

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
      }
      xhr.onload  = () => xhr.status === 200 ? resolve() : reject(xhr.responseText)
      xhr.onerror = () => reject('Upload failed')

      xhr.open('POST', `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/recordings/${filePath}`)
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`)  
      xhr.setRequestHeader('Content-Type', file.type)
      xhr.send(file)
    })

    return supabase.storage.from("recordings").getPublicUrl(filePath).data.publicUrl
  } catch (error) {
    console.error("uploadRecording:", error)
    return null
  }
}

export const deleteRecordingFromStorage = async (storagePath: string): Promise<void> => {
  await supabase.storage.from("recordings").remove([storagePath])
}
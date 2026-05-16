export const analyzeVideo = async (file: File) => {
    const formData = new FormData()
    formData.append('video_file', file)
    const response = await fetch('https://detection-2k25-1.onrender.com/api/presence/process_video', {
        method: 'POST',
        body: formData,
    })
    if (!response.ok) throw new Error('Analysis failed')
    return response.json()
}
'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { App as AntApp, Modal, Upload, Progress } from 'antd'
import { getRecordings, insertRecording, updateRecording, deleteRecording } from '@/app/api/recordings'
import { analyzeVideo } from '@/app/api/presence'
import { uploadRecording, deleteRecordingFromStorage } from '@/lib/storage'
import { useAuth } from '@/lib/auth'
import Title from 'antd/es/typography/Title'
import { Header } from 'antd/es/layout/layout'
import Image from 'next/image'
import draggerIcon from '@/app/assets/draggerIcon.jpg'
import AttachedFilesTable from '@/app/component/tables/AttachedFilesTable'
import RecordingDetailModal from '@/app/component/modal/Recordingdetailmodal'

const MAX_SIZE_MB = 150
const PAGE_SIZE = 10
const { Dragger } = Upload

const RecordingsPage = () => {
    const { user, session } = useAuth()
    const queryClient = useQueryClient()
    const { message, modal } = AntApp.useApp()

    const [pendingFile, setPendingFile]     = useState<File | null>(null)
    const [confirmOpen, setConfirmOpen]     = useState(false)
    const [editOpen, setEditOpen]           = useState(false)
    const [editRecord, setEditRecord]       = useState<any>(null)
    const [editFile, setEditFile]           = useState<File | null>(null)
    const [uploading, setUploading]         = useState(false)
    const [progress, setProgress]           = useState(0)
    const [page, setPage]                   = useState(1)
    const [search, setSearch]               = useState('')
    const [filter, setFilter]               = useState('all')
    const [detailOpen, setDetailOpen]       = useState(false)
    const [detailRecord, setDetailRecord]   = useState<any>(null)

    const { data: recordings = [], isLoading } = useQuery({
        queryKey: ['recordings', search, filter],
        queryFn: () => getRecordings(search, filter),
    })

    const recordingsArray = recordings as any[]
    const paginated = recordingsArray.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const analyzeMutation = useMutation({
    mutationFn: analyzeVideo,
    onError: (err: any) => {
        console.error('Analyze mutation error:', err)
        message.warning(`Presence analysis failed: ${err.message}`)
    },
})

    const uploadMutation = useMutation({
        mutationFn: async (file: File) => {
            if (!user) throw new Error('Not authenticated')
            setUploading(true)
            setProgress(0)

            const url = await uploadRecording(file, user.id, session?.access_token ?? '', setProgress)

            if (!url) throw new Error('Upload failed')

            const results = await analyzeMutation.mutateAsync(file).catch(() => null)

            const storagePath = `${user.id}/${url.split('/').pop()}`
            await insertRecording({
                user_id: user.id,
                file_name: file.name,
                file_size: file.size,
                storage_path: storagePath,
                uploaded_by: user.email ?? user.id,
                results,
            })
        },
        onSuccess: () => {
            message.success('Recording uploaded.')
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
            setPendingFile(null)
            setConfirmOpen(false)
            setUploading(false)
            setProgress(0)
        },
        onError: () => {
            message.error('Upload failed.')
            setUploading(false)
            setProgress(0)
        },
    })

    const editMutation = useMutation({
        mutationFn: async () => {
            if (!user || !editFile || !editRecord) throw new Error('Missing data')
            setUploading(true)
            setProgress(0)

            await deleteRecordingFromStorage(editRecord.storage_path)
            const url = await uploadRecording(editFile, user.id, session?.access_token ?? '', setProgress)

            if (!url) throw new Error('Upload failed')

            const results = await analyzeMutation.mutateAsync(editFile).catch(() => editRecord.results)

            const storagePath = `${user.id}/${url.split('/').pop()}`
            await updateRecording(editRecord.id, {
                file_name: editFile.name,
                file_size: editFile.size,
                storage_path: storagePath,
                updated_at: new Date().toISOString(),
                results,
            })
        },
        onSuccess: () => {
            message.success('Recording updated.')
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
            setEditOpen(false)
            setEditFile(null)
            setEditRecord(null)
            setUploading(false)
            setProgress(0)
        },
        onError: () => {
            message.error('Update failed.')
            setUploading(false)
            setProgress(0)
        },
    })

    const deleteMutation = useMutation({
        mutationFn: (record: any) => Promise.all([
            deleteRecordingFromStorage(record.storage_path),
            deleteRecording(record.id),
        ]),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
            message.success('Recording deleted.')
        },
        onError: () => message.error('Delete failed.'),
    })

    const handleBeforeUpload = (file: File) => {
        const isVideo = file.type.startsWith('video/')
        if (!isVideo) { message.error('Only video files are allowed.'); return Upload.LIST_IGNORE }
        const isUnder = file.size / 1024 / 1024 <= MAX_SIZE_MB
        if (!isUnder) { message.error(`Video must be under ${MAX_SIZE_MB}MB.`); return Upload.LIST_IGNORE }
        setPendingFile(file)
        setConfirmOpen(true)
        return false
    }

    const handleEditBeforeUpload = (file: File) => {
        const isVideo = file.type.startsWith('video/')
        if (!isVideo) { message.error('Only video files are allowed.'); return Upload.LIST_IGNORE }
        const isUnder = file.size / 1024 / 1024 <= MAX_SIZE_MB
        if (!isUnder) { message.error(`Video must be under ${MAX_SIZE_MB}MB.`); return Upload.LIST_IGNORE }
        setEditFile(file)
        return false
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header className="flex items-center justify-between mb-4 fd fd-1 flex-shrink-0">
                <Title level={2} className="mt-4 ml-8">Recordings</Title>
            </Header>

            <div className="px-8 py-4 flex flex-col flex-1 overflow-hidden min-h-0 gap-6">
                <div className="fd fd-2">
                    <Dragger
                        name="file"
                        multiple={false}
                        accept="video/*"
                        showUploadList={false}
                        beforeUpload={handleBeforeUpload}
                        customRequest={({ onSuccess }: any) => onSuccess("ok")}
                        className="!rounded-xl"
                        style={{ backgroundColor: '#fcfaff' }}
                    >
                        <p className="ant-upload-drag-icon flex justify-center">
                            <Image src={draggerIcon} alt="" className="w-12 -mb-2" />
                        </p>
                        <p className="ant-upload-text !text-sm !text-[#8c67dd]">
                            <span className="!text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
                        </p>
                        <p className="ant-upload-hint !text-xs !text-[#8c67dd]">
                            MP4, MOV, AVI (max. {MAX_SIZE_MB}MB)
                        </p>
                    </Dragger>
                </div>

                <AttachedFilesTable
                    data={paginated}
                    total={recordingsArray.length}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isLoading}
                    onPageChange={setPage}
                    search={search}
                    filter={filter}
                    onSearch={(v) => { setSearch(v); setPage(1) }}
                    onFilter={(v) => { setFilter(v); setPage(1) }}
                    onView={(record) => { setDetailRecord(record); setDetailOpen(true) }}
                    onEdit={(record) => { setEditRecord(record); setEditOpen(true) }}
                    onDelete={(record) => modal.confirm({
                        title: 'Delete this recording?',
                        content: 'This cannot be undone.',
                        okText: 'Delete',
                        okButtonProps: { danger: true },
                        onOk: () => deleteMutation.mutate(record),
                    })}
                />
            </div>

            <RecordingDetailModal
                open={detailOpen}
                onClose={() => { setDetailOpen(false); setDetailRecord(null) }}
                recording={detailRecord}
            />

            <Modal
                title="Confirm Upload"
                open={confirmOpen}
                onCancel={() => { if (!uploading) { setConfirmOpen(false); setPendingFile(null) } }}
                onOk={() => pendingFile && uploadMutation.mutate(pendingFile)}
                okText="Upload"
                confirmLoading={uploading}
                closable={!uploading}
                okButtonProps={{ className: '!bg-[#7f56d9] !border-0' }}
            >
                <p>Are you sure you want to upload <strong>{pendingFile?.name}</strong>?</p>
                <p className="text-[#667085] text-sm mb-4">
                    Size: {pendingFile ? (pendingFile.size / 1024 / 1024).toFixed(2) : 0} MB
                </p>
                {uploading && (
                    <div className="mt-2">
                        <p className="text-[#7f56d9] text-sm mb-2">Uploading & analysing, please wait...</p>
                        <Progress
                            percent={progress}
                            strokeColor="#7f56d9"
                            railColor="#f4f0fd"
                            showInfo={true}
                            status={progress === 100 ? 'success' : 'active'}
                        />
                    </div>
                )}
            </Modal>

            <Modal
                title="Replace Recording"
                open={editOpen}
                onCancel={() => { if (!uploading) { setEditOpen(false); setEditFile(null); setEditRecord(null) } }}
                onOk={() => editMutation.mutate()}
                okText="Replace"
                confirmLoading={uploading}
                closable={!uploading}
                okButtonProps={{ className: '!bg-[#7f56d9] !border-0', disabled: !editFile }}
            >
                <p className="text-[#667085] text-sm mb-4">
                    Current file: <strong>{editRecord?.file_name}</strong>
                </p>
                <Dragger
                    name="file"
                    multiple={false}
                    accept="video/*"
                    showUploadList={false}
                    beforeUpload={handleEditBeforeUpload}
                    customRequest={({ onSuccess }: any) => onSuccess("ok")}
                    style={{ backgroundColor: '#fcfaff' }}
                >
                    <p className="ant-upload-drag-icon flex justify-center">
                        <Image src={draggerIcon} alt="" className="w-12 -mb-2" />
                    </p>
                    <p className="ant-upload-text !text-sm !text-[#8c67dd]">
                        <span className="text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="ant-upload-hint !text-xs !text-[#8c67dd]">MP4, MOV, AVI (max. {MAX_SIZE_MB}MB)</p>
                </Dragger>
                {editFile && (
                    <p className="text-green-600 text-sm mt-3">
                        ✓ Ready: <strong>{editFile.name}</strong> ({(editFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                )}
                {uploading && (
                    <div className="mt-4">
                        <p className="text-[#7f56d9] text-sm mb-2">Uploading & analysing, please wait...</p>
                        <Progress
                            percent={progress}
                            strokeColor="#7f56d9"
                            railColor="#f4f0fd"
                            showInfo={true}
                            status={progress === 100 ? 'success' : 'active'}
                        />
                    </div>
                )}
            </Modal>
        </div>
    )
}

export default RecordingsPage
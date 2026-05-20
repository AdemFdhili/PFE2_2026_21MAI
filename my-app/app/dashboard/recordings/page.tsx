'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { App as AntApp, Modal, Upload } from 'antd'
import { getRecordings, insertRecording, updateRecording, deleteRecording } from '@/app/api/recordings'
import { uploadRecording, deleteRecordingFromStorage } from '@/lib/storage'
import { useAuth } from '@/lib/auth'
import Title from 'antd/es/typography/Title'
import { Header } from 'antd/es/layout/layout'
import Image from 'next/image'
import draggerIcon from '@/app/assets/draggerIcon.jpg'
import AttachedFilesTable from '@/app/component/tables/AttachedFilesTable'
import RecordingDetailModal from '@/app/component/modal/Recordingdetailmodal'
import { analyzeVideo } from '@/app/api/presence'


const MAX_SIZE_MB = 150
const PAGE_SIZE = 10
const { Dragger } = Upload

const RecordingsPage = () => {
    const { user, session } = useAuth()
    const queryClient = useQueryClient()
    const { message, modal } = AntApp.useApp()

    const [page, setPage]                   = useState(1)
    const [search, setSearch]               = useState('')
    const [filter, setFilter]               = useState('all')
    const [pendingFile, setPendingFile]     = useState<File | null>(null)
    const [confirmOpen, setConfirmOpen]     = useState(false)
    const [replaceRecord, setReplaceRecord] = useState<any>(null)
    const [replaceFile, setReplaceFile]     = useState<File | null>(null)
    const [replaceOpen, setReplaceOpen]     = useState(false)
    const [detailRecord, setDetailRecord]   = useState<any>(null)
    const [detailOpen, setDetailOpen]       = useState(false)

    const { data: recordings = [], isLoading } = useQuery({
        queryKey: ['recordings', search, filter],
        queryFn: () => getRecordings(search, filter),
    })

    const paginated = recordings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)




    const uploadAndStore = async (file: File) => {
        if (!user) throw new Error('Not authenticated')
        const url = await uploadRecording(file, user.id, session?.access_token ?? '')
        if (!url) throw new Error('Upload failed')
        const storagePath = `${user.id}/${url.split('/').pop()}`
        return { storagePath }
    }



    const uploadMutation = useMutation({
        mutationFn: async (file: File) => {
            const { storagePath } = await uploadAndStore(file)
            await insertRecording({
                user_id: user!.id,
                file_name: file.name,
                file_size: file.size,
                storage_path: storagePath,
                uploaded_by: user!.email ?? user!.id,
            })
        },
        onSuccess: () => {
            message.success('Recording uploaded.')
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
            setConfirmOpen(false)
            setPendingFile(null)
        },
        onError: () => message.error('Upload failed.'),
    })





    const replaceMutation = useMutation({
        mutationFn: async ({ record, file }: { record: any; file: File }) => {
            await deleteRecordingFromStorage(record.storage_path)
            const { storagePath } = await uploadAndStore(file)
            await updateRecording(record.id, {
                file_name: file.name,
                file_size: file.size,
                storage_path: storagePath,
                updated_at: new Date().toISOString(),
            })
        },
        onSuccess: () => {
            message.success('Recording replaced.')
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
            setReplaceOpen(false)
            setReplaceFile(null)
            setReplaceRecord(null)
        },
        onError: () => message.error('Replace failed.'),
    })





    const deleteMutation = useMutation({
        mutationFn: (record: any) => Promise.all([
            deleteRecordingFromStorage(record.storage_path),
            deleteRecording(record.id),
        ]),
        onSuccess: () => {
            message.success('Recording deleted.')
            queryClient.invalidateQueries({ queryKey: ['recordings'] })
        },
        onError: () => message.error('Delete failed.'),
    })





    const isValidVideo = (file: File) => {
        if (!file.type.startsWith('video/')) { message.error('Only video files are allowed.'); return false }
        if (file.size / 1024 / 1024 > MAX_SIZE_MB) { message.error(`Max size is ${MAX_SIZE_MB}MB.`); return false }
        return true
    }





    const DraggerUI = ({ onFile }: { onFile: (f: File) => void }) => (
        <Dragger
            name="file"
            multiple={false}
            accept="video/*"
            showUploadList={false}
            beforeUpload={(file) => { if (!isValidVideo(file)) return Upload.LIST_IGNORE; onFile(file); return false }}
            customRequest={({ onSuccess }: any) => onSuccess('ok')}
            style={{ backgroundColor: '#fcfaff' }}
        >
            <p className="ant-upload-drag-icon flex justify-center">
                <Image src={draggerIcon} alt="" className="w-12 -mb-2" />
            </p>
            <p className="ant-upload-text !text-sm !text-[#8c67dd]">
                <span className="font-medium text-[#7f56d9]">Click to upload</span> or drag and drop
            </p>
            <p className="ant-upload-hint !text-xs !text-[#8c67dd]">MP4, MOV, AVI (max. {MAX_SIZE_MB}MB)</p>
        </Dragger>
    )

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header className="flex items-center justify-between mb-4 fd fd-1 flex-shrink-0">
                <Title level={2} className="mt-4 ml-8">Recordings</Title>
            </Header>

            <div className="px-8 py-4 flex flex-col flex-1 overflow-hidden min-h-0 gap-6">
                <div className="fd fd-2">
                    <DraggerUI onFile={(file) => { setPendingFile(file); setConfirmOpen(true) }} />
                </div>

                <AttachedFilesTable
                    data={paginated}
                    total={recordings.length}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isLoading}
                    onPageChange={setPage}
                    search={search}
                    filter={filter}
                    onSearch={(v) => { setSearch(v); setPage(1) }}
                    onFilter={(v) => { setFilter(v); setPage(1) }}
                    onView={(record) => { setDetailRecord(record); setDetailOpen(true) }}
                    onEdit={(record) => { setReplaceRecord(record); setReplaceOpen(true) }}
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
                onCancel={() => { if (!uploadMutation.isPending) { setConfirmOpen(false); setPendingFile(null) } }}
                onOk={() => pendingFile && uploadMutation.mutate(pendingFile)}
                okText="Upload"
                confirmLoading={uploadMutation.isPending}
                closable={!uploadMutation.isPending}
                okButtonProps={{ className: '!bg-[#7f56d9] !border-0' }}
            >
                <p>Upload <strong>{pendingFile?.name}</strong>?</p>
                <p className="text-[#667085] text-sm">
                    Size: {pendingFile ? (pendingFile.size / 1024 / 1024).toFixed(2) : 0} MB
                </p>
            </Modal>

            <Modal
                title="Replace Recording"
                open={replaceOpen}
                onCancel={() => { if (!replaceMutation.isPending) { setReplaceOpen(false); setReplaceFile(null); setReplaceRecord(null) } }}
                onOk={() => replaceRecord && replaceFile && replaceMutation.mutate({ record: replaceRecord, file: replaceFile })}
                okText="Replace"
                confirmLoading={replaceMutation.isPending}
                closable={!replaceMutation.isPending}
                okButtonProps={{ className: '!bg-[#7f56d9] !border-0', disabled: !replaceFile }}
            >
                <p className="text-[#667085] text-sm mb-4">Current: <strong>{replaceRecord?.file_name}</strong></p>
                <DraggerUI onFile={setReplaceFile} />
                {replaceFile && (
                    <p className="text-green-600 text-sm mt-3">
                        ✓ {replaceFile.name} ({(replaceFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                )}
            </Modal>
        </div>
    )
}

export default RecordingsPage
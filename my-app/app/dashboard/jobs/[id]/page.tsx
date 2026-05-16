'use client'
import { useParams, useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Spin, Tabs, Tag, App as AntApp, Dropdown } from 'antd'
import { getJobById, deleteJob, closeJob } from '@/app/api/jobs'
import { applyToJob, getMyApplication, getJobMembers, deleteApplication } from '@/app/api/applications'
import { EllipsisOutlined, ArrowLeftOutlined, PlusOutlined, SendOutlined, LockOutlined, EditOutlined, DeleteOutlined, StopOutlined } from '@ant-design/icons'
import Image from 'next/image'
import { useRole } from '@/lib/useRole'
import { useState } from 'react'
import DeleteApplicationModal from '@/app/component/modal/deleteModal'
import JobMembersTable from '@/app/component/tables/Jobmemtable'

const JobDetailPage = () => {
    const { id } = useParams()
    const router = useRouter()
    const { isAdmin, isUser } = useRole()
    const queryClient = useQueryClient()
    const { message, modal } = AntApp.useApp()
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleteRecord, setDeleteRecord] = useState<any>(null)
    const [membersPage, setMembersPage] = useState(1)
    const membersPageSize = 10

    const { data: job, isLoading } = useQuery({
        queryKey: ['job', id],
        queryFn: () => getJobById(id as string),
        enabled: !!id,
    })

    const { data: myApplication, isLoading: checkingApplication } = useQuery({
        queryKey: ['my-application', id],
        queryFn: () => getMyApplication(id as string),
        enabled: !!id && isUser,
    })

    const { data: members = [] } = useQuery({
        queryKey: ['job-members', id],
        queryFn: () => getJobMembers(id as string),
        enabled: !!id,
    })

    const deleteMutation = useMutation({
        mutationFn: (applicationId: string) => deleteApplication(applicationId),
        onSuccess: () => {
            message.success('Member removed.')
            queryClient.invalidateQueries({ queryKey: ['job-members', id] })
            setDeleteOpen(false)
        },
        onError: () => message.error('Failed to remove.'),
    })

    const deleteJobMutation = useMutation({
        mutationFn: () => deleteJob(id as string),
        onSuccess: () => {
            message.success('Job deleted successfully.')
            queryClient.invalidateQueries({ queryKey: ['jobs'] })
            router.push('/dashboard/jobs')
        },
        onError: () => message.error('Failed to delete job.'),
    })

    const closeJobMutation = useMutation({
        mutationFn: () => closeJob(id as string),
        onSuccess: () => {
            message.success('Job closed successfully.')
            queryClient.invalidateQueries({ queryKey: ['job', id] })
            queryClient.invalidateQueries({ queryKey: ['jobs'] })
        },
        onError: () => message.error('Failed to close job.'),
    })

    const handleDeleteJob = () => {
        modal.confirm({
            title: 'Delete this job?',
            content: 'This action cannot be undone. All applications will also be removed.',
            okText: 'Delete',
            okButtonProps: { danger: true },
            cancelText: 'Cancel',
            onOk: () => deleteJobMutation.mutate(),
        })
    }

    const handleCloseJob = () => {
        modal.confirm({
            title: 'Close applications for this job?',
            content: 'No new applications will be accepted. You can still view existing members.',
            okText: 'Close Job',
            okButtonProps: { className: '!bg-orange-500 !border-orange-500 !text-white hover:!bg-orange-600' },
            cancelText: 'Cancel',
            onOk: () => closeJobMutation.mutate(),
        })
    }

    const jobMenuItems = [
        {
            key: 'edit',
            label: 'Edit Job',
            icon: <EditOutlined />,
            onClick: () => router.push(`/dashboard/jobs/${id}/edit`),
        },
        {
            key: 'close',
            label: 'Close Applications',
            icon: <StopOutlined />,
            disabled: job?.status === 'closed',
            onClick: handleCloseJob,
        },
        {
            type: 'divider' as const,
        },
        {
            key: 'delete',
            label: 'Delete Job',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: handleDeleteJob,
        },
    ]

    if (isLoading) return <div className="flex justify-center py-20"><Spin size="large" /></div>
    if (!job) return <div className="p-8 text-slate-500">Job not found.</div>

    const membersArray = members as any[]
    const isClosed = job.status === 'closed'
    const isFull = job.seats_number != null && membersArray.length >= job.seats_number
    const isJobUnavailable = isClosed || isFull

    const paginatedMembers = membersArray.slice(
        (membersPage - 1) * membersPageSize,
        membersPage * membersPageSize
    )

    const briefContent = (
        <>
               
                <div className="bg-purple-50 rounded-lg p-4 mb-6 fd fd-4">
                    <p className="text-[#7f56d9] text-sm leading-relaxed m-0">{job.overview}</p>
                </div>
            

                <div>
                    <h2 className="text-base font-semibold text-slate-800 mb-3 fd fd-5">Description</h2>
                    <p className="text-[#667085] !font-normal !text-[14px] mb-6 fd fd-5">{job.description}</p>
                </div>

            {job.qualification && (
                <>
                    <h2 className="text-base font-semibold text-slate-800 mb-3 fd fd-6">Qualifications</h2>
                    <div
                        className="
                            text-sm text-slate-600 leading-relaxed mb-6 fd fd-6
                            [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mt-1 [&_ul]:space-y-1
                            [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mt-1 [&_ol]:space-y-1
                            [&_li]:text-slate-600 [&_li]:leading-relaxed
                            [&_p]:mb-2 [&_p:last-child]:mb-0
                            [&_strong]:font-semibold [&_strong]:text-slate-800
                            [&_a]:text-[#8057d9] [&_a]:underline
                            [&_blockquote]:border-l-4 [&_blockquote]:border-[#ddd6fe] [&_blockquote]:pl-3 [&_blockquote]:text-slate-500
                        "
                        dangerouslySetInnerHTML={{ __html: job.qualification }}
                    />
                </>
            )}

            <p className="text-slate-700 font-medium text-sm fd fd-7">Available Seats: {job.seats_number}</p>
            {job.deadline && (
                <p className="text-slate-500 text-sm mt-1 fd fd-7">
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                </p>
            )}
        </>
    )

    return (
        <div className="px-8 py-6">
            <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => router.back()}
                className="mb-6 hover:!text-[#7f56d9] hover:!border-[#7f56d9] fd fd-1"
            >
                Go Back
            </Button>

            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4 fd fd-2">
                    <div className="w-14 h-14 rounded-full bg-[#7f56d9] shrink-0 overflow-hidden">
                        {job.cover_img && (
                            <Image
                                src={job.cover_img}
                                alt={job.job_name ?? 'job'}
                                width={56}
                                height={56}
                                className="object-cover w-full h-full"
                            />
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-semibold text-slate-800">{job.job_name}</h1>
                        {isClosed && (
                            <Tag className="!rounded-full !bg-red-100 !text-red-600 !border-none font-medium">
                                Closed
                            </Tag>
                        )}
                        {!isClosed && isFull && (
                            <Tag className="!rounded-full !bg-orange-100 !text-orange-600 !border-none font-medium">
                                Seats Full
                            </Tag>
                        )}
                        {!isClosed && !isFull && (
                            <Tag className="!rounded-full !bg-green-100 !text-green-700 !border-none font-medium">
                                Open
                            </Tag>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 fd fd-2">
                    {isAdmin && (
                        <>
                            <Button
                                icon={<PlusOutlined />}
                                className="!bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
                            >
                                View Portfolio
                            </Button>
                            <Dropdown
                                menu={{ items: jobMenuItems }}
                                trigger={['click']}
                                placement="bottomRight"
                            >
                                <Button
                                    icon={<EllipsisOutlined />}
                                    loading={deleteJobMutation.isPending || closeJobMutation.isPending}
                                />
                            </Dropdown>
                        </>
                    )}
                    {isUser && (
                        checkingApplication ? null :
                        myApplication?.status === 'accepted' ? <Tag color="success">✓ Accepted</Tag> :
                        myApplication?.status === 'pending' ? <Tag color="warning">⏳ Pending</Tag> :
                        isJobUnavailable ? (
                            <Button
                                icon={<LockOutlined />}
                                disabled
                                className="!border-red-300 !text-red-400 !bg-red-50"
                            >
                                {isClosed ? 'Applications Closed' : 'Seats Full'}
                            </Button>
                        ) : (
                            <Button
                                icon={<SendOutlined />}
                                className="!bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
                            >
                                Apply Now
                            </Button>
                        )
                    )}
                </div>
            </div>

            <div className="flex items-start justify-between mb-2 fd fd-3">
                <div>
                    <h2 className="text-base font-semibold text-slate-800">Job overview</h2>
                    <p className="mb-5 text-[#667085] line-clamp-2 !font-normal !text-[14px] !leading-5">
                        {job.description}
                    </p>
                </div>
            </div>

            {isAdmin ? (
                <Tabs
                    defaultActiveKey="brief"
                    className="mb-4 fd fd-4"
                    items={[
                        {
                            key: 'brief',
                            label: 'Job brief',
                            children: briefContent,
                        },
                        {
                            key: 'members',
                            label: `Members${membersArray.length ? ` (${membersArray.length})` : ''}`,
                            children: (
                                <JobMembersTable
                                    data={paginatedMembers}
                                    total={membersArray.length}
                                    page={membersPage}
                                    pageSize={membersPageSize}
                                    onPageChange={setMembersPage}
                                    onDelete={(record) => { setDeleteRecord(record); setDeleteOpen(true) }}
                                />
                            ),
                        },
                    ]}
                />
            ) : (
                briefContent
            )}

            <DeleteApplicationModal
                open={deleteOpen}
                record={deleteRecord}
                loading={deleteMutation.isPending}
                onCancel={() => setDeleteOpen(false)}
                onClick={() => deleteMutation.mutate(deleteRecord?.id)}
            />
        </div>
    )
}

export default JobDetailPage
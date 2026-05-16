'use client'
import { useParams, useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Spin, Tag, App as AntApp } from 'antd'
import { getJobById } from '@/app/api/jobs'
import { getMyApplication } from '@/app/api/applications'
import {
    ArrowLeftOutlined, SendOutlined, LockOutlined,
    CalendarOutlined, TagOutlined,
    ClockCircleOutlined, FileTextOutlined, TrophyOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons'
import Image from 'next/image'

const JobDetailPage = () => {
    const { id } = useParams()
    const router = useRouter()
    const queryClient = useQueryClient()
    const { message } = AntApp.useApp()

    const { data: job, isLoading } = useQuery({
        queryKey: ['job', id],
        queryFn: () => getJobById(id as string),
        enabled: !!id,
    })

    const { data: myApplication, isLoading: checkingApplication } = useQuery({
        queryKey: ['my-application', id],
        queryFn: () => getMyApplication(id as string),
        enabled: !!id,
    })

    if (isLoading) return (
        <div className="flex justify-center py-20">
            <Spin size="large" />
        </div>
    )
    if (!job) return <div className="p-8 text-slate-500">Job not found.</div>

    const totalSeats = job.seats_number ?? 0
    const isDeadlinePassed = job.deadline ? new Date(job.deadline) < new Date() : false
    const isClosed = job.status === 'closed' || isDeadlinePassed

    const deadlineFormatted = job.deadline
        ? new Date(job.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : null

    const createdFormatted = job.created_at
        ? new Date(job.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : null

    const handleApply = () => {
        router.push(`/condidat/profile?jobId=${id}`)
    }

    const applySection = (
        checkingApplication ? (
            <Button loading block size="large" disabled>Checking...</Button>
        ) : myApplication?.status === 'accepted' ? (
            <Button block size="large" icon={<CheckCircleOutlined />}
                className="!bg-green-50 !text-green-600 !border-green-300" disabled>
                Accepted
            </Button>
        ) : myApplication?.status === 'pending' ? (
            <Button block size="large"
                className="!bg-yellow-50 !text-yellow-600 !border-yellow-300" disabled>
                ⏳ Application Pending
            </Button>
        ) : isClosed ? (
            <Button block size="large" icon={<LockOutlined />} disabled
                className="!border-red-300 !text-red-400 !bg-red-50">
                Job Closed
            </Button>
        ) : (
            <Button
                block
                size="large"
                icon={<SendOutlined />}
                onClick={handleApply}
                className="!bg-[#8057d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
            >
                Apply Now
            </Button>
        )
    )

    return (
        <div className="min-h-screen bg-[#f5f3ff]">
            <div className="px-6 pt-5 pb-3">
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => router.back()}
                    className="hover:!text-[#8057d9] hover:!border-[#8057d9]"
                >
                    Go Back
                </Button>
            </div>

            <div className="max-w-5xl mx-auto px-6 pb-10">
               <div className="w-full h-36 rounded-t-2xl relative overflow-hidden mb-0
                    bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#ec4899]">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_55%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(109,40,217,0.4),transparent_60%)]" />
                </div>
                 
                <div className="relative h-0 ">
                    <div className="absolute -top-10 left-6 z-10">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-lg border-4 border-white bg-[#8057d9] flex items-center justify-center">
                            {job.cover_img ? (
                                <Image
                                    src={job.cover_img}
                                    alt={job.job_name ?? ''}
                                    width={80}
                                    height={80}
                                    className="object-cover w-full h-full"
                                />
                            ) : (
                                <span className="text-white font-bold text-2xl">
                                    {job.job_name?.[0]?.toUpperCase()}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-b-2xl shadow-sm border border-purple-100 px-7 pt-14 pb-6 mb-5">
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-xl font-bold text-slate-800 m-0 leading-tight">{job.job_name}</h1>
                        {isClosed ? (
                            <Tag color="red">Closed</Tag>
                        ) : (
                            <Tag color="purple">Open</Tag>
                        )}
                    </div>
                    <p className="text-sm text-slate-500 m-0 mb-4">Stuffly</p>

                    <div className="flex flex-wrap gap-2">
                        {job.category && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#f5f3ff] border border-[#ddd6fe] text-[#8057d9]">
                                <TagOutlined />{job.category}
                            </span>
                        )}
                        {job.job_type && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#fdf4ff] border border-[#f0abfc] text-[#a21caf]">
                                <ClockCircleOutlined />{job.job_type}
                            </span>
                        )}
                        {totalSeats > 0 && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#f5f3ff] border border-[#ddd6fe] text-[#8057d9]">
                                🪑 {totalSeats} seat{totalSeats !== 1 ? 's' : ''}
                            </span>
                        )}
                        {deadlineFormatted && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#fdf4ff] border border-[#f0abfc] text-[#a21caf]">
                                <CalendarOutlined />Deadline: {deadlineFormatted}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">
                    <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-7 space-y-8">
                        {job.overview && (
                            <div>
                                <h2 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2 m-0">
                                    <span className="w-1 h-5 rounded-sm bg-[#8057d9] inline-block shrink-0" />
                                    <FileTextOutlined className="text-[#8057d9]" />
                                    Overview
                                </h2>
                                <div className="rounded-xl bg-[#f5f3ff] border border-[#ddd6fe] p-4">
                                    <p className="text-sm text-[#7c3aed] leading-relaxed m-0">{job.overview}</p>
                                </div>
                            </div>
                        )}

                        {job.description && (
                            <div>
                                <h2 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2 m-0">
                                    <span className="w-1 h-5 rounded-sm bg-[#8057d9] inline-block shrink-0" />
                                    <FileTextOutlined className="text-[#8057d9]" />
                                    Description
                                </h2>
                                <p className="text-sm text-slate-600 leading-relaxed m-0">{job.description}</p>
                            </div>
                        )}

                        {job.qualification && (
                            <div>
                                <h2 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2 m-0">
                                    <span className="w-1 h-5 rounded-sm bg-[#8057d9] inline-block shrink-0" />
                                    <TrophyOutlined className="text-[#8057d9]" />
                                    Qualifications
                                </h2>
                                <div
                                    className="
                                        text-sm text-slate-600 leading-relaxed
                                        [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mt-1 [&_ul]:space-y-1
                                        [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mt-1 [&_ol]:space-y-1
                                        [&_li]:text-slate-600 [&_li]:leading-relaxed
                                        [&_p]:mb-2 [&_p:last-child]:mb-0
                                        [&_strong]:font-semibold [&_strong]:text-slate-800
                                        [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-slate-800 [&_h1]:mb-2
                                        [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:mb-2
                                        [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:mb-1
                                        [&_a]:text-[#8057d9] [&_a]:underline
                                        [&_blockquote]:border-l-4 [&_blockquote]:border-[#ddd6fe] [&_blockquote]:pl-3 [&_blockquote]:text-slate-500
                                    "
                                    dangerouslySetInnerHTML={{ __html: job.qualification }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-5">
                            <h2 className="text-sm font-semibold text-[#4a1d96] mb-4 flex items-center gap-2 m-0">
                                <span className="w-1 h-4 rounded-sm bg-[#8057d9] inline-block" />
                                Job Details
                            </h2>
                            <div>
                                {job.job_type && (
                                    <div className="flex items-center gap-3 py-3 border-b border-purple-50">
                                        <div className="w-8 h-8 rounded-lg bg-[#f5f3ff] flex items-center justify-center text-[#8057d9] shrink-0">
                                            <ClockCircleOutlined />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">Job Type</p>
                                            <p className="text-sm font-medium text-slate-700 m-0">{job.job_type}</p>
                                        </div>
                                    </div>
                                )}
                                {job.category && (
                                    <div className="flex items-center gap-3 py-3 border-b border-purple-50">
                                        <div className="w-8 h-8 rounded-lg bg-[#f5f3ff] flex items-center justify-center text-[#8057d9] shrink-0">
                                            <TagOutlined />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">Category</p>
                                            <p className="text-sm font-medium text-slate-700 m-0">{job.category}</p>
                                        </div>
                                    </div>
                                )}
                                {deadlineFormatted && (
                                    <div className="flex items-center gap-3 py-3 border-b border-purple-50">
                                        <div className="w-8 h-8 rounded-lg bg-[#f5f3ff] flex items-center justify-center text-[#8057d9] shrink-0">
                                            <CalendarOutlined />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">Deadline</p>
                                            <p className="text-sm font-medium text-slate-700 m-0">{deadlineFormatted}</p>
                                        </div>
                                    </div>
                                )}
                                {createdFormatted && (
                                    <div className="flex items-center gap-3 py-3 border-b border-purple-50">
                                        <div className="w-8 h-8 rounded-lg bg-[#f5f3ff] flex items-center justify-center text-[#8057d9] shrink-0">
                                            <CalendarOutlined />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">Posted</p>
                                            <p className="text-sm font-medium text-slate-700 m-0">{createdFormatted}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 py-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#f5f3ff] flex items-center justify-center text-[#8057d9] shrink-0">
                                        <CheckCircleOutlined />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">Status</p>
                                        {isClosed ? (
                                            <Tag color="red" className="mt-0.5">Closed</Tag>
                                        ) : (
                                            <Tag color="purple" className="mt-0.5">Open</Tag>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-5">
                            {applySection}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default JobDetailPage
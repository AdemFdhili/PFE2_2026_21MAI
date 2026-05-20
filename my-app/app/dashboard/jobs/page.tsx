'use client'
import { Button, Card, Divider, message, Tabs, Tag } from 'antd'
import { Header } from 'antd/es/layout/layout'
import Title from 'antd/es/typography/Title'
import plusIcon from '@/app/assets/plusIcon.jpg'
import junkIcon from '@/app/assets/junkIcon.jpg'
import editIcon from '@/app/assets/editIcon.jpg'
import Image from 'next/image'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { deleteJob, getJobs } from '@/app/api/jobs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import CenteredSpin from '@/app/component/spins/CenteredSpin'
import { getJobMembers } from '@/app/api/applications'
import { useState } from 'react'
import dayjs from 'dayjs'
import { useRole } from '@/lib/useRole'

const page = () => {
    const { user } = useAuth()
    const { isAdmin} = useRole()
    
    const router = useRouter()
    const queryClient = useQueryClient()
    const [activeTab, setActiveTab] = useState('all')

    
    const { data: jobs, isLoading } = useQuery({
        queryKey: ['jobs', activeTab],
        queryFn: () => getJobs(activeTab),
    })

    const deleteJobMutation = useMutation({
        mutationFn: (id: string) => deleteJob(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] })
            message.success('Job deleted successfully')
        },
        onError: () => {
            message.error('Failed to delete job')
        }
    })

    const { data: allMembers = [] } = useQuery({
        queryKey: ['all-jobs-members', jobs?.map((j: any) => j.id)],
        queryFn: async () => {
            const results = await Promise.all(
                (jobs ?? []).map((j: any) => getJobMembers(j.id).then(m => ({ jobId: j.id, count: m.length })))
            )
            return results
        },
        enabled: !!jobs && jobs.length > 0,
    })

    const getJobStatus = (job: any) => {
        if (job.status === 'closed') return 'closed'
        if (job.deadline && dayjs().isAfter(dayjs(job.deadline))) return 'closed'
        const count = (allMembers as any[]).find((m: any) => m.jobId === job.id)?.count ?? 0
        if (job.seats_number != null && count >= job.seats_number) return 'full'
        return 'open'
    }

    return (
        <div>
            <Header className="fd fd-1 !p-0 !bg-white flex items-center px-6 mb-4">
                <Title level={2} className="mt-4 ml-8">Jobs</Title>
            </Header>

            <div className='ml-8'>
                <div className='flex justify-between pr-8 mb-3'>
                    <div>
                        <p className='fd fd-3 text-sm leading-5 tracking-normal text-[#667085]'>
                            Manage and publish job openings for your organization.
                        </p>
                    </div>
                {isAdmin && (
                    <Link href={'/dashboard/jobs/new'}>
                        <Button className="fd fd-3 !w-[100px] !h-[38px] !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0">
                            <Image src={plusIcon} alt='img' className='w-4 active:!border-[#7f56d9]' /> Add Job
                        </Button>
                    </Link>)}
                </div>

                <Tabs
                    defaultActiveKey="all"
                    activeKey={activeTab}
                    onChange={(key) => setActiveTab(key)}
                    className="!mb-0 fd fd-5"
                    items={[
                        { key: 'all',         label: 'View all'    },
                        { key: 'informatics', label: 'Informatics' },
                        { key: 'business',    label: 'Business'    },
                        { key: 'design',      label: 'Design'      },
                    ]}
                />
            </div>

            <div className="px-8 py-6">
                {isLoading ? (
                    <CenteredSpin />
                ) : (
                    <div className="grid grid-cols-3 gap-6">
                        {jobs?.map((job: any) => {
                            const status = getJobStatus(job)
                            return (
                                <Card
                                    key={job.id}
                                    className="border border-slate-200 shadow-sm rounded-xl fd fd-7"
                                    styles={{ body: { padding: 0 } }}
                                >
                                    <div className="p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-lg bg-[#7f56d9] shrink-0 overflow-hidden">
                                                    {job.cover_img && (
                                                        <Image
                                                            src={job.cover_img}
                                                            alt={job.job_name}
                                                            width={48}
                                                            height={48}
                                                            className="object-cover w-full h-full"
                                                        />
                                                    )}
                                                </div>
                                                <p className="!font-medium !text-[16px] !leading-6 !text-[#101828]">{job.job_name}</p>
                                            </div>
                                            {isAdmin && (
                                            <div className="flex gap-1">
                                                <button onClick={() => router.push(`/dashboard/jobs/${job.id}/edit`)}>
                                                    <Image src={editIcon} alt="edit" className="w-5 h-6 mt-0.5 cursor-pointer transition-transform duration-200 hover:scale-110" />
                                                </button>
                                                <button onClick={() => deleteJobMutation.mutate(job.id)}>
                                                    <Image src={junkIcon} alt="delete" className="w-4 h-5 cursor-pointer transition-transform duration-200 hover:scale-110" />
                                                </button>
                                            </div>)}
                                        </div>

                                        <p className="mb-5 text-slate-500 line-clamp-2 !font-normal !text-[14px] !leading-5 !text-[#667085]">{job.description}</p>

                                        {job.deadline ? (
                                            <p className="font-medium text-sm leading-5 text-[#667085] mb-2">
                                                Deadline: {dayjs(job.deadline).format('MMM D, YYYY')}
                                            </p>
                                        ) : (
                                            <p className="font-medium text-sm leading-5 text-[#667085] mb-2">
                                                Deadline: No deadline
                                            </p>
                                        )}

                                        {status === 'open' && (
                                            <Tag className="!rounded-full !bg-green-100 !text-green-700 !border-none font-medium">Open</Tag>
                                        )}
                                        {status === 'full' && (
                                            <Tag className="!rounded-full !bg-orange-100 !text-orange-600 !border-none font-medium">Seats Full</Tag>
                                        )}
                                        {status === 'closed' && (
                                            <Tag className="!rounded-full !bg-red-100 !text-red-600 !border-none font-medium">Closed</Tag>
                                        )}
                                    </div>
                                    <Divider className="!m-0 !border-gray-200" />
                                    <div className="px-4 py-3 flex justify-end">
                                        <span
                                            className="text-[#7f56d9] text-sm font-medium cursor-pointer transition-transform duration-200 hover:scale-110 inline-block"
                                            onClick={() => router.push(`/dashboard/jobs/${job.id}`)}
                                        >
                                            See More
                                        </span>
                                    </div>
                                </Card>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default page
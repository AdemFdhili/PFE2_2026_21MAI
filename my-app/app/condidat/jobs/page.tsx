'use client'
import { useState } from 'react'
import { Tabs, Typography, Space, Flex, Tag, Input, Button } from 'antd'
import { SearchOutlined, CalendarOutlined, ArrowLeftOutlined, LockOutlined } from '@ant-design/icons'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { getJobs } from '@/app/api/jobs'
import { cardThemes } from '@/lib/M_data'

const { Title, Text, Paragraph } = Typography

export default function CandidatJobsPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState('all')
    const [search, setSearch] = useState('')
    const [searchInput, setSearchInput] = useState('')

    const { data: jobs = [], isLoading } = useQuery({
        queryKey: ['public-jobs', activeTab, search],
        queryFn: () => getJobs(activeTab === 'all' ? undefined : activeTab, search || undefined),
    })

    return (
        <div className="min-h-screen !bg-[#FEF7FF]">

            <div className="flex flex-col items-center px-10 pt-5 pb-10 bg-[#FEF7FF]">
                <div className="w-full flex items-center justify-between mb-10">
                    <div className="px-6 pt-5 pb-3">
                        <Button
                            icon={<ArrowLeftOutlined />}
                            onClick={() => router.back()}
                            className="hover:!text-[#8057d9] hover:!border-[#8057d9]"
                        >
                            Go Back
                        </Button>
                    </div>
                    <Button
                        onClick={() => router.push('/login')}
                        className="hover:!text-[#8057d9] hover:!border-[#8057d9]"
                    >
                        Employee Login
                    </Button>
                </div>

                <Title
                    level={1}
                    className="!font-[Manrope,sans-serif] !font-extrabold !text-[42px] !leading-[48px] !tracking-[-1.8px] !text-[#1D1A22] !m-0 !mb-4 !text-center"
                    style={{ maxWidth: 900 }}
                >
                    Find Your Next{' '}
                    <span style={{ color: 'rgba(102, 59, 190, 1)' }}>
                        Career Opportunity
                    </span>
                </Title>

                <Paragraph
                    className="!font-[Inter,sans-serif] !text-[16px] !leading-[26px] !text-[#494453] !m-0 !mb-8 !text-center"
                    style={{ maxWidth: 620 }}
                >
                    Explore a wide range of job openings from reputable companies worldwide.
                    Discover roles that align with your skills, experience, and long-term career goals.
                </Paragraph>

                <div className="flex items-center w-[560px] rounded-lg overflow-hidden shadow-[0_4px_24px_#663bbe18] border border-gray-200 bg-white">
                    <Input
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        onPressEnter={() => setSearch(searchInput)}
                        prefix={<SearchOutlined style={{ color: '#828DA9', fontSize: 16 }} />}
                        placeholder="Company or industry"
                        className="!font-[Inter,sans-serif] !font-medium !text-sm !text-[#1D1A22] !h-[52px] !border-none !shadow-none !bg-white !rounded-none flex-1"
                    />
                    <button
                        onClick={() => setSearch(searchInput)}
                        className="text-white font-bold text-sm cursor-pointer hover:opacity-90 transition-opacity shrink-0 font-[Manrope,sans-serif] bg-[#663BBE] h-[52px] w-[110px] rounded-none border-none"
                    >
                        Search
                    </button>
                </div>
            </div>

            <div className="px-8 py-6 max-w-6xl mx-auto">
                <Tabs
                    defaultActiveKey="all"
                    activeKey={activeTab}
                    onChange={(key) => setActiveTab(key)}
                    className="mb-6"
                    items={[
                        { key: 'all',         label: 'All Jobs'    },
                        { key: 'informatics', label: 'Informatics' },
                        { key: 'business',    label: 'Business'    },
                        { key: 'design',      label: 'Design'      },
                    ]}
                />

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-3xl h-96 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(jobs as any[]).map((job: any, idx: number) => {
                            const theme = cardThemes[idx % cardThemes.length]
                            const isDeadlinePassed = job.deadline ? new Date(job.deadline) < new Date() : false
                            const isClosed = job.status === 'closed' || isDeadlinePassed

                            return (
                                <div
                                    key={job.id}
                                    onClick={() => router.push(`/condidat/jobs/${job.id}`)}
                                    className="bg-white rounded-3xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer p-3"
                                >
                                    <div className={`${theme.bg} rounded-2xl p-4 mb-3`}>
                                        <Flex justify="space-between" align="flex-start" gap={12} className="mb-3">
                                            <div className="flex-1 min-w-0">
                                                {job.job_type && (
                                                    <Text className="!text-xs !font-semibold !block !mb-1 !text-slate-500 uppercase tracking-wide">
                                                        {job.job_type}
                                                    </Text>
                                                )}
                                                <Title level={4} className="!m-0 !text-gray-900 !leading-snug">
                                                    {job.job_name}
                                                </Title>
                                            </div>
                                            <div className="w-14 h-14 rounded-2xl bg-white shrink-0 flex items-center justify-center shadow-md overflow-hidden">
                                                {job.cover_img ? (
                                                    <Image
                                                        src={job.cover_img}
                                                        alt={job.job_name}
                                                        width={56}
                                                        height={56}
                                                        className="object-cover w-full h-full"
                                                    />
                                                ) : (
                                                    <Text className="!text-purple-600 !font-bold !text-xl">
                                                        {job.job_name?.[0]?.toUpperCase()}
                                                    </Text>
                                                )}
                                            </div>
                                        </Flex>

                                        {job.deadline && (
                                            <div className="mb-4">
                                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-current ${theme.pill}`}>
                                                    <CalendarOutlined />
                                                    Deadline: {new Date(job.deadline).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        )}

                                        <Space size={[6, 6]} wrap>
                                            {job.level && (
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full border border-current ${theme.pill}`}>
                                                    {job.level}
                                                </span>
                                            )}
                                            {job.work_mode && (
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full border border-current ${theme.pill}`}>
                                                    {job.work_mode}
                                                </span>
                                            )}
                                            {job.seats_number != null && (
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full border border-current ${theme.pill}`}>
                                                    {job.seats_number} seat{job.seats_number !== 1 ? 's' : ''}
                                                </span>
                                            )}
                                        </Space>
                                    </div>

                                    <Flex justify="space-between" align="center" className="px-2 py-1">
                                        {isClosed ? (
                                            <Tag
                                                style={{ backgroundColor: '#fee2e2', color: '#ef4444', border: 'none' }}
                                                className="!rounded-full !font-semibold !px-4 !py-1 !text-sm !m-0"
                                            >
                                                Closed
                                            </Tag>
                                        ) : (
                                            <Tag
                                                color="green"
                                                className="!rounded-full !font-semibold !px-4 !py-1 !text-sm !border-0 !m-0"
                                            >
                                                Open
                                            </Tag>
                                        )}
                                        <button
                                            onClick={e => { e.stopPropagation(); router.push(`/condidat/jobs/${job.id}`) }}
                                            className="text-sm font-semibold px-6 py-2 text-[#7f56d9] cursor-pointer bg-transparent border-none"
                                        >
                                            See More
                                        </button>
                                    </Flex>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
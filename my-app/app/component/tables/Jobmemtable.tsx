import { Table, Avatar, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import refuseIcon from '@/app/assets/refuseIcon.jpg'

const titleClass = 'font-medium text-[12.5px] leading-[18px] tracking-normal text-[#667085]'

const getPaginationItems = (page: number, totalPages: number): (number | 'ellipsis')[] => {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(p => {
            if (totalPages <= 7) return true
            if (p <= 3 || p >= totalPages - 1) return true
            if (Math.abs(p - page) <= 1) return true
            return false
        })
        .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
            if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('ellipsis')
            acc.push(p)
            return acc
        }, [])
}

interface JobMembersTableProps {
    data: any[]
    total: number
    page: number
    pageSize: number
    isLoading?: boolean
    onPageChange: (page: number) => void
    onDelete: (record: any) => void
}

const JobMembersTable = ({
    data,
    total,
    page,
    pageSize,
    isLoading = false,
    onPageChange,
    onDelete,
}: JobMembersTableProps) => {
    const totalPages = Math.ceil(total / pageSize)

   const columns: ColumnsType<any> = [
    {
        title: <span className={titleClass}>Name</span>,
        key: 'name',
        render: (_, r) => (
            <div className="flex items-center gap-3">
                <Avatar size={40} src={r.avatar_url || undefined}>
                    {!r.avatar_url && `${r.first_name?.[0] ?? ''}${r.last_name?.[0] ?? ''}`.toUpperCase()}
                </Avatar>
                <div>
                    <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">
                        {r.first_name && r.last_name ? `${r.first_name} ${r.last_name}` : '—'}
                    </p>
                    <p className="font-normal text-[14px] text-[#667085] m-0">{r.job_name ?? '—'}</p>
                </div>
            </div>
        ),
    },
    {
        title: <span className={titleClass}>Email Address</span>,
        dataIndex: 'candidate_email',
        key: 'candidate_email',
        render: (v: string) => (
            <span className="font-normal text-[14px] text-[#667085]">{v ?? '—'}</span>
        ),
    },
    {
        title: <span className={titleClass}>Phone</span>,
        dataIndex: 'phone',
        key: 'phone',
        render: (v: string) => (
            <span className="font-normal text-[14px] text-[#667085]">{v ?? '—'}</span>
        ),
    },
    {
        title: <span className={titleClass}>Joined</span>,
        dataIndex: 'applied_at',
        key: 'applied_at',
        render: (d: string) => (
            <span className="font-normal text-sm text-[#667085]">
                {new Date(d).toLocaleDateString('en-US', {
                    month: '2-digit', day: '2-digit', year: 'numeric',
                })}
            </span>
        ),
    },
    {
        title: <span className={titleClass}>Status</span>,
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => {
            const map: Record<string, { bg: string; text: string; label: string }> = {
                accepted: { bg: 'bg-[#ECFDF3]', text: 'text-[#32a71b]', label: 'Accepted' },
                pending:  { bg: 'bg-[#FFFAEB]', text: 'text-[#B54708]', label: 'Pending'  },
                rejected: { bg: 'bg-[#FEF3F2]', text: 'text-[#B42318]', label: 'Rejected' },
            }
            const s = map[status] ?? map.accepted
            return (
                <span className={`text-sm font-medium px-3 py-1 rounded-[15px] inline-flex items-center justify-center ${s.bg} ${s.text}`}>
                    {s.label}
                </span>
            )
        },
    },
    {
        title: <span className={titleClass}>Action</span>,
        key: 'action',
        render: (_, record) => (
            <img
                src={refuseIcon.src}
                alt="delete"
                className="w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]"
                onClick={() => onDelete(record)}
            />
        ),
    },
]
    return (
        <div className="fd fd-5 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-[calc(100vh-320px)]">
            <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
                <h2 className="text-base font-semibold text-slate-800 m-0">Accepted Members</h2>
            </div>

            <div className="flex-1 border-b border-gray-200">
                <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={false}
                    locale={{ emptyText: 'No accepted members yet.' }}
                    rowSelection={{ type: 'checkbox' }}
                />
            </div>

            {/* Pagination footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 flex-shrink-0">
                <button
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    <LeftOutlined className="text-xs" /> Previous
                </button>

                <div className="flex items-center gap-1">
                    {getPaginationItems(page, totalPages).map((item, idx) =>
                        item === 'ellipsis' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 select-none">…</span>
                        ) : (
                            <button
                                key={item}
                                onClick={() => onPageChange(item as number)}
                                className={`w-9 h-9 rounded-lg text-sm font-medium transition
                                    ${page === item
                                        ? 'bg-[#f4f0fd] text-[#7f56d9]'
                                        : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                <button
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages || totalPages === 0}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    Next <RightOutlined className="text-xs" />
                </button>
            </div>
        </div>
    )
}

export default JobMembersTable
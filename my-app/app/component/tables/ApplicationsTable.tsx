import { Table, Avatar, Progress } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined, DeleteOutlined } from '@ant-design/icons'
import acceptIcon from '@/app/assets/acceptIcon.jpg'
import refuseIcon from '@/app/assets/refuseIcon.jpg'
import viewIcon from '@/app/assets/viewIcon.jpg'
import { useRouter } from 'next/navigation'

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

interface ApplicationsTableProps {
    data: any[]
    total: number
    page: number
    pageSize: number
    isLoading: boolean
    onPageChange: (page: number) => void
    onView: (record: any) => void
    onAccept: (record: any) => void
    onDelete: (record: any) => void
    selectedKeys: string[]
    onSelectionChange: (keys: string[]) => void
    onBulkDelete: () => void
    bulkDeleteLoading: boolean
}

const ApplicationsTable = ({
    data, total, page, pageSize, isLoading,
    onPageChange, onView, onAccept, onDelete,
    selectedKeys, onSelectionChange, onBulkDelete, bulkDeleteLoading,
}: ApplicationsTableProps) => {
    const totalPages = Math.ceil(total / pageSize)
    const router = useRouter()

    const columns: ColumnsType<any> = [
        {
            title: <span className={titleClass}>Name</span>,
            key: 'name',
            render: (_, r) => (
                <div className="flex items-center gap-3">
                    <Avatar
                        size={40}
                        src={r.avatar_url}
                        className="!bg-[#c4b5fd] !text-[#6d28d9] flex-shrink-0"
                    >
                        {r.first_name?.[0]?.toUpperCase()}
                    </Avatar>
                    <div>
                        <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">
                            {`${r.first_name ?? ''} ${r.last_name ?? ''}`.trim()}
                        </p>
                        <p className="font-normal text-[14px] text-[#667085] m-0">{r.role}</p>
                    </div>
                </div>
            ),
        },
        {
            title: <span className={titleClass}>Email Address</span>,
            key: 'email',
            render: (_, r) => (
                <span className="font-normal text-[14px] text-[#667085]">{r.candidate_email}</span>
            ),
        },
        {
            title: <span className={titleClass}>Phone Number</span>,
            key: 'phone',
            render: (_, r) => (
                <span className="font-normal text-[14px] text-[#667085]">{r.phone}</span>
            ),
        },
        {
            title: <span className={titleClass}>Submission Date</span>,
            dataIndex: 'applied_at',
            key: 'applied_at',
            render: (d: string) => (
                <span className="font-normal text-sm text-[#667085]">
                    {new Date(d).toLocaleDateString('en-US', {
                        month: '2-digit', day: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                    })}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Status</span>,
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const map: Record<string, { label: string; color: string; bg: string }> = {
                    accepted: { label: 'Accepted', color: '#027A48', bg: '#ECFDF3' },
                    pending:  { label: 'Pending',  color: '#B54708', bg: '#FFFAEB' },
                    refused:  { label: 'Refused',  color: '#B42318', bg: '#FEF3F2' },
                }
                const s = map[status] ?? map.pending
                return (
                    <span
                        className="text-sm font-medium px-3 py-1 rounded-[15px] flex items-center justify-center w-fit"
                        style={{ color: s.color, background: s.bg }}
                    >
                        {s.label}
                    </span>
                )
            },
        },
        {
            title: <span className={titleClass}>Score</span>,
            dataIndex: 'ats_score',
            key: 'ats_score',
            render: (score: number | null) => {
                if (score === null || score === undefined) {
                    return <span className="text-sm text-[#667085]">—</span>
                }

                const percent = Math.round(score)
                const strokeColor =
                    percent >= 80 ? '#9e77ed' :
                    percent >= 75 ? '#00b837' :
                    percent >= 60 ? '#61cb4c' :
                    percent >= 45 ? '#fc9b00' :
                    percent >= 30 ? '#e85f15' :
                                    '#ff1302'

                return (
                    <Progress
                        type="dashboard"
                        percent={percent}
                        size={42}
                        gapDegree={75}
                        gapPlacement="bottom"
                        strokeColor={strokeColor}
                        strokeWidth={8}
                        format={(p) => (
                            <span style={{ fontSize: 11, fontWeight: 600, color: strokeColor }}>
                                {p}%
                            </span>
                        )}
                    />
                )
            },
        },
        {
            title: <span className={titleClass}>Actions</span>,
            key: 'actions',
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <img
                        src={viewIcon.src}
                        alt="view"
                        className="w-8 h-8 cursor-pointer hover:opacity-70 transition rounded-[8px]"
                        onClick={() => router.push(`/dashboard/profileview/${record.id}`)}
                    />
                    {record.status === 'pending' && (
                        <img
                            src={acceptIcon.src}
                            alt="accept"
                            className="w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]"
                            onClick={() => onAccept(record)}
                        />
                    )}
                    <img
                        src={refuseIcon.src}
                        alt="delete"
                        className="w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]"
                        onClick={() => onDelete(record)}
                    />
                </div>
            ),
        },
    ]

    return (
        <div className="fd fd-5 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
            <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
                <h2 className="text-base font-semibold text-slate-800 m-0">Latest Registrations</h2>
            </div>

            {selectedKeys.length > 0 && (
                <div className="px-6 py-2 bg-[#fdf4ff] border-b border-purple-100 flex items-center gap-3 flex-shrink-0">
                    <input
                        type="checkbox"
                        checked
                        readOnly
                        className="accent-[#7f56d9] w-4 h-4"
                    />
                    <span className="text-sm font-medium text-[#6d28d9]">
                        {selectedKeys.length} selected
                    </span>
                    <button
                        onClick={() => onSelectionChange([])}
                        className="text-sm text-[#667085] hover:text-[#344054] transition cursor-pointer"
                    >
                        Clear
                    </button>
                    <div className="ml-auto">
                        <button
                            onClick={onBulkDelete}
                            disabled={bulkDeleteLoading}
                            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#FFF1F0] border border-[#fca5a5]
                                       text-sm font-medium text-[#d92d20] hover:bg-[#ffe4e4] disabled:opacity-50
                                       disabled:cursor-not-allowed transition cursor-pointer"
                        >
                            <DeleteOutlined />
                            {bulkDeleteLoading ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-auto border-b border-gray-200">
                <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={false}
                    locale={{ emptyText: 'No applications found.' }}
                    rowSelection={{
                        type: 'checkbox',
                        selectedRowKeys: selectedKeys,
                        onChange: (keys) => onSelectionChange(keys as string[]),
                    }}
                />
            </div>

            <div className="!h-[46.7px] flex items-center justify-between px-6 py-4 border-t border-slate-100 flex-shrink-0">
                <button
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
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
                                    ${page === item ? 'bg-[#f4f0fd] text-[#7f56d9]' : 'text-slate-600 hover:bg-slate-50'}`}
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
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                    Next <RightOutlined className="text-xs" />
                </button>
            </div>
        </div>
    )
}

export default ApplicationsTable
import { Table, Avatar } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined, DeleteOutlined } from '@ant-design/icons'
import acceptIcon from '@/app/assets/acceptIcon.jpg'
import refuseIcon from '@/app/assets/refuseIcon.jpg'

const titleClass = 'font-medium text-[12.5px] leading-[18px] tracking-normal text-[#667085]'

const leaveTypeConfig: Record<string, { label: string; color: string; bg: string }> = {
    vacation: { label: 'Vacation', color: '#B54708', bg: '#FFF4ED' },
    casual:   { label: 'Casual',   color: '#6941C6', bg: '#F4F0FD' },
    personal: { label: 'Personal', color: '#175CD3', bg: '#EFF4FF' },
    sick:     { label: 'Sick',     color: '#B42318', bg: '#FEF3F2' },
}

const getPaginationItems = (page: number, totalPages: number): (number | 'ellipsis')[] =>
    Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(p => totalPages <= 7 || p <= 3 || p >= totalPages - 1 || Math.abs(p - page) <= 1)
        .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
            if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('ellipsis')
            acc.push(p)
            return acc
        }, [])

interface LeavesManagementTableProps {
    data: any[]
    total: number
    page: number
    pageSize: number
    isLoading: boolean
    isFetching?: boolean
    onPageChange: (page: number) => void
    onApprove: (record: any) => void
    onDelete: (record: any) => void
    onRowClick: (record: any) => void
    approvingId?: string | null
    deletingId?: string | null
    selectedKeys: string[]
    onSelectionChange: (keys: string[]) => void
    onBulkDelete: () => void
    bulkDeleteLoading: boolean
}

const LeavesManagementTable = ({
    data, total, page, pageSize, isLoading, isFetching,
    onPageChange, onApprove, onDelete, onRowClick, approvingId, deletingId,
    selectedKeys, onSelectionChange, onBulkDelete, bulkDeleteLoading
}: LeavesManagementTableProps) => {
    const totalPages = Math.ceil(total / pageSize)

    const columns: ColumnsType<any> = [
        {
            title: <span className={titleClass}>Name</span>,
            key: 'name',
            render: (_, r) => {
                const a = r.applicant
                const fullName = a ? `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() : '—'
                return (
                    <div className="flex items-center gap-3">
                        <Avatar size={40} src={a?.avatar_url} className="!bg-[#c4b5fd] !text-[#6d28d9] flex-shrink-0">
                            {!a?.avatar_url && fullName[0]?.toUpperCase()}
                        </Avatar>
                        <div>
                            <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">{fullName}</p>
                            <p className="font-normal text-[13px] text-[#667085] m-0 capitalize">{a?.role ?? '—'}</p>
                        </div>
                    </div>
                )
            },
        },
        {
            title: <span className={titleClass}>Leave Type</span>,
            dataIndex: 'type',
            key: 'type',
            render: (type: string) => {
                const cfg = leaveTypeConfig[type] ?? leaveTypeConfig.vacation
                return (
                    <span
                        className="inline-flex items-center justify-center text-[12px] font-medium rounded-2xl"
                        style={{ color: cfg.color, background: cfg.bg, width: '72px', padding: '2px 0' }}
                    >
                        {cfg.label}
                    </span>
                )
            },
        },
        {
            title: <span className={titleClass}>Start Date</span>,
            dataIndex: 'from_date',
            key: 'from_date',
            render: (d: string) => (
                <span className="text-[14px] text-[#667085]">
                    {new Date(d).toLocaleDateString('en-US', {
                        month: '2-digit', day: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                    })}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>End Date</span>,
            dataIndex: 'to_date',
            key: 'to_date',
            render: (d: string) => (
                <span className="text-[14px] text-[#667085]">
                    {new Date(d).toLocaleDateString('en-US', {
                        month: '2-digit', day: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                    })}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Duration</span>,
            dataIndex: 'days',
            key: 'days',
            render: (days: number) => (
                <span className="text-[14px] text-[#667085]">{days} days</span>
            ),
        },
        {
            title: <span className={titleClass}>Status</span>,
            dataIndex: 'status',
            key: 'status',
            render: (status: string | null) => {
                const map: Record<string, { label: string; color: string; bg: string }> = {
                    accepted: { label: 'Accepted', color: '#027A48', bg: '#ECFDF3' },
                    pending:  { label: 'Pending',  color: '#B54708', bg: '#FFFAEB' },
                    rejected: { label: 'Rejected', color: '#B42318', bg: '#FEF3F2' },
                }
                const s = map[status ?? 'pending'] ?? map.pending
                return (
                    <span
                        className="inline-flex items-center px-2.5 py-0.5 text-[12px] font-medium rounded-2xl"
                        style={{ color: s.color, background: s.bg }}
                    >
                        {s.label}
                    </span>
                )
            },
        },
        {
            title: <span className={titleClass}>Actions</span>,
            key: 'actions',
            render: (_, record) => {
                const isApproving = approvingId === record.id
                const isDeleting  = deletingId  === record.id
                return (
                    <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
                        <img
                            src={acceptIcon.src}
                            alt="accept"
                            className={`w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]
                                ${isApproving || isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
                            onClick={() => onApprove(record)}
                        />
                        <img
                            src={refuseIcon.src}
                            alt="delete"
                            className={`w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]
                                ${isApproving || isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
                            onClick={() => onDelete(record)}
                        />
                    </div>
                )
            },
        },
    ]

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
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

            <div className="flex-1 overflow-auto border-b border-gray-200 relative">
                <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={false}
                    locale={{ emptyText: 'No pending leave requests.' }}
                    rowSelection={{
                        type: 'checkbox',
                        selectedRowKeys: selectedKeys,
                        onChange: (keys) => onSelectionChange(keys as string[]),
                    }}
                    onRow={(record) => ({
                        onClick: () => onRowClick(record),
                        className: 'cursor-pointer',
                    })}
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

export default LeavesManagementTable
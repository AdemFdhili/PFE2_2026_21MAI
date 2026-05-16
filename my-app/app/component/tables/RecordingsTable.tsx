'use client'
import { Table, Avatar } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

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

interface RecordingsTableProps {
    data: any[]
    total: number
    page: number
    pageSize: number
    isLoading: boolean
    search: string
    filter: string
    onPageChange: (page: number) => void
    onSearch: (value: string) => void
    onFilter: (value: string) => void
    onEdit: (record: any) => void
    onDelete: (record: any) => void
}

const RecordingsTable = ({
    data, total, page, pageSize, isLoading,
    search, filter, onPageChange, onSearch, onFilter, onEdit, onDelete
}: RecordingsTableProps) => {
    const totalPages = Math.ceil(total / pageSize)

    const columns: ColumnsType<any> = [
        {
            title: <span className={titleClass}>File Name</span>,
            key: 'file_name',
            render: (_, r) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#f4f0fd] flex items-center justify-center shrink-0">
                        <span className="text-[#7f56d9] text-lg">🎬</span>
                    </div>
                    <div>
                        <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">{r.file_name ?? '—'}</p>
                        <p className="font-normal text-[13px] text-[#667085] m-0">
                            {r.file_size ? `${(r.file_size / 1024 / 1024).toFixed(2)} MB` : '—'}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            title: <span className={titleClass}>Uploaded By</span>,
            key: 'uploaded_by',
            render: (_, r) => (
                <div className="flex items-center gap-2">
                    <Avatar
                        size={40}
                        src={r.applications?.avatar_url}
                        className="!bg-[#c4b5fd] !text-[#6d28d9] flex-shrink-0"
                    >
                        {r.applications?.first_name?.[0]?.toUpperCase()}
                    </Avatar>
                    <div>
                        <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">
                            {`${r.applications?.first_name ?? ''} ${r.applications?.last_name ?? ''}`.trim() || r.uploaded_by}
                        </p>
                        <p className="font-normal text-[14px] text-[#667085] m-0">{r.uploaded_by}</p>
                    </div>
                </div>
            ),
        },
        {
            title: <span className={titleClass}>Date Uploaded</span>,
            dataIndex: 'uploaded_at',
            key: 'uploaded_at',
            render: (d: string) => (
                <span className="font-normal text-sm text-[#667085]">
                    {d ? dayjs(d).format('MMM D, YYYY') : '—'}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Last Updated</span>,
            dataIndex: 'updated_at',
            key: 'updated_at',
            render: (d: string) => (
                <span className="font-normal text-sm text-[#667085]">
                    {d ? dayjs(d).format('MMM D, YYYY') : '—'}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Actions</span>,
            key: 'actions',
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <a
                        href={record.storage_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 flex items-center justify-center cursor-pointer hover:opacity-70 transition rounded-[8px] bg-[#f4f0fd] text-[#7f56d9]"
                    >
                        <EyeOutlined />
                    </a>
                    <button
                        onClick={() => onEdit(record)}
                        className="w-8 h-8 flex items-center justify-center cursor-pointer hover:opacity-70 transition rounded-[8px] bg-[#f0f9ff] text-[#0369a1] border-none"
                    >
                        <EditOutlined />
                    </button>
                    <button
                        onClick={() => onDelete(record)}
                        className="w-8 h-8 flex items-center justify-center cursor-pointer hover:scale-110 transition rounded-[8px] bg-[#fff1f0] text-[#f04438] border-none"
                    >
                        <DeleteOutlined />
                    </button>
                </div>
            ),
        },
    ]

    return (
        <div className="fd fd-5 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">

            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <h2 className="text-base font-semibold text-slate-800 m-0">Attached files</h2>
                        <p className="text-sm text-[#667085] m-0">Files and assets that have been uploaded.</p>
                    </div>
                </div>

                {/* Filter tabs + Search */}
                <div className="flex items-center gap-3">
                    <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                        <button
                            onClick={() => onFilter('all')}
                            className={`px-4 py-1.5 text-sm font-medium transition cursor-pointer
                                ${filter === 'all' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            View all
                        </button>
                        <button
                            onClick={() => onFilter('mine')}
                            className={`px-4 py-1.5 text-sm font-medium border-l border-slate-200 transition cursor-pointer
                                ${filter === 'mine' ? 'bg-slate-100 text-slate-800' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            Your files
                        </button>
                    </div>

                    <div className="flex-1 flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg focus-within:border-[#7f56d9] transition">
                        <SearchOutlined className="text-slate-400 text-sm" />
                        <input
                            value={search}
                            onChange={e => onSearch(e.target.value)}
                            placeholder="Search"
                            className="flex-1 text-sm outline-none bg-transparent text-slate-700 placeholder-slate-400"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto border-b border-gray-200">
                <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={false}
                    locale={{ emptyText: 'No recordings found.' }}
                    rowSelection={{ type: 'checkbox' }}
                />
            </div>

            {/* Pagination */}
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

export default RecordingsTable
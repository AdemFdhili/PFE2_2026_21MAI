'use client'
import { Modal, Avatar, Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { SearchOutlined } from '@ant-design/icons'
import { useState } from 'react'
import dayjs from 'dayjs'

const RecordingDetailModal = ({ open, onClose, recording }: { open: boolean; onClose: () => void; recording: any }) => {
    const [search, setSearch] = useState('')

    if (!recording) return null

    const results = Array.isArray(recording.results)
        ? recording.results
        : (recording.results?.results ?? [])

    const filtered = results.filter((p: any) =>
        [p.name, p.first_name, p.last_name, p.email, p.department]
            .some((v: any) => v?.toLowerCase().includes(search.toLowerCase()))
    )

    const columns: ColumnsType<any> = [
        {
            title: 'User',
            render: (_, p) => {
                const name = p.name ?? (`${p.first_name ?? ''} ${p.last_name ?? ''}`.trim() || '—')
                return (
                    <div className="flex items-center gap-3">
                        <Avatar src={p.avatar_url} className="!bg-[#c4b5fd] !text-[#6d28d9]">
                            {name[0]?.toUpperCase()}
                        </Avatar>
                        <div>
                            <p className="m-0 text-sm font-medium text-[#101828]">{name}</p>
                            <p className="m-0 text-xs text-[#667085]">{p.email ?? ''}</p>
                        </div>
                    </div>
                )
            },
        },
        {
            title: 'Department',
            dataIndex: 'department',
            render: (v) => <span className="text-sm text-[#667085]">{v ?? '—'}</span>,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            render: (v) => (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600">
                    {v ?? 'Full-Time'}
                </span>
            ),
        },
        {
            title: 'Hours Spent',
            dataIndex: 'hours_spent',
            render: (v) => <span className="text-sm text-[#667085]">{v ?? '—'}</span>,
        },
        {
            title: 'Extra Hours',
            dataIndex: 'extra_hours',
            render: (v) => <span className="text-sm text-[#667085]">{v ?? '—'}</span>,
        },
    ]

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={860}
            centered
            classNames={{ body: '!p-0' }}
        >
            <div className="px-6 pt-5 pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 m-0">Recording Report</h2>
                        <p className="text-sm text-[#667085] m-0 mt-1">
                            {recording.file_name}
                            {recording.uploaded_at && (
                                <span className="ml-2 text-slate-400">
                                    · {dayjs(recording.uploaded_at).format('MMM D, YYYY')}
                                </span>
                            )}
                            {results.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    ✓ {results.length} detected
                                </span>
                            )}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg w-52">
                        <SearchOutlined className="text-slate-400 text-sm" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search"
                            className="flex-1 text-sm outline-none bg-transparent text-slate-700 placeholder-slate-400"
                        />
                    </div>
                </div>
            </div>

            <div className="px-6 py-4">
                <Table
                    dataSource={filtered}
                    columns={columns}
                    rowKey={(_, idx) => String(idx)}
                    pagination={false}
                    locale={{ emptyText: 'No presence data available.' }}
                    rowSelection={{ type: 'checkbox' }}
                />
            </div>
        </Modal>
    )
}

export default RecordingDetailModal
"use client"
import { useState } from 'react'
import { Table, Avatar } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/lib/auth'
import { getPendingLeaveRequests } from '@/app/api/leaves'
import { getPendingApplications } from '@/app/api/applications'

type Applicant = {
  first_name: string | null
  last_name: string | null
  avatar_url: string | null
}

type Row = {
  id: string
  created_at: string | null
  type: string
  applicant: Applicant | null
  from_date?: string
  to_date?: string
}

const titleClass = 'font-medium text-[12.5px] leading-[18px] tracking-normal text-[#667085]'

const leaveTypeConfig: Record<string, { label: string; color: string; bg: string }> = {
  vacation:         { label: 'Vacation',             color: '#B54708', bg: '#FFF4ED' },
  casual:           { label: 'Casual',               color: '#6941C6', bg: '#F4F0FD' },
  personal:         { label: 'Personal',             color: '#175CD3', bg: '#EFF4FF' },
  sick:             { label: 'Sick',                 color: '#B42318', bg: '#FEF3F2' },
  __registration__: { label: 'Registration Request', color: '#6941C6', bg: '#F4F0FD' },
}

const getPaginationItems = (page: number, totalPages: number): (number | 'ellipsis')[] =>
  Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(p => totalPages <= 7 || p <= 3 || p >= totalPages - 1 || Math.abs(p - page) <= 1)
    .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
      if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push('ellipsis')
      acc.push(p)
      return acc
    }, [])

const columns: ColumnsType<any> = [
  {
    title: <span className={titleClass}>Employee</span>,
    key: 'employee',
    render: (_, r) => {
      const a = r.applicant
      const fullName = a ? `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() : '—'
      return (
        <div className="flex items-center gap-3">
          <Avatar size={36} src={a?.avatar_url ?? undefined} style={{ background: '#7f56d9', flexShrink: 0 }}>
            {!a?.avatar_url && fullName[0]?.toUpperCase()}
          </Avatar>
          <span className="text-[14px] font-medium text-[#101828]">{fullName || '—'}</span>
        </div>
      )
    },
  },
  {
    title: <span className={titleClass}>Submission Date ↓</span>,
    dataIndex: 'created_at',
    key: 'created_at',
    render: (d: string | null) => (
      <span className="text-[14px] text-[#667085]">
        {d ? new Date(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '—'}
      </span>
    ),
  },
  {
    title: <span className={titleClass}>Date</span>,
    key: 'from_to',
      render: (_, r) => (
        <span className="text-[14px] text-[#667085]">
          {r.type === '__registration__'
            ? r.created_at
              ? `Apply at ${new Date(r.created_at).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}`
              : '—'
            : r.from_date && r.to_date
              ? `${new Date(r.from_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })} to ${new Date(r.to_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}`
              : '—'}
        </span>

    ),
  },
  {
    title: <span className={titleClass}>Activity</span>,
    dataIndex: 'type',
    key: 'type',
    render: (type: string) => {
      const cfg = leaveTypeConfig[type] ?? leaveTypeConfig.vacation
      const label = type === '__registration__' ? 'Registration Request' : `Requested Leave ${cfg.label}`
      return (
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 text-[13px] font-medium rounded-full"
          style={{ color: cfg.color, background: cfg.bg }}
        >
          {label}
        </span>
      )
    },
  },
]

const RecentActivityTable = () => {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const pageSize = 8

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: async () => {
      const [leaves, apps] = await Promise.all([
        getPendingLeaveRequests(),
        getPendingApplications(),
      ])
      return [
        ...leaves,
        ...apps.map(app => ({ id: app.id, created_at: app.applied_at, type: '__registration__', applicant: app })),
      ].sort((a, b) => new Date(b.created_at ?? '').getTime() - new Date(a.created_at ?? '').getTime())
    },
    enabled: !!user,
  })

  const totalPages = Math.ceil(rows.length / pageSize)
  const paginatedRows = rows.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
      <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-[18px] font-semibold text-[#101828] m-0">Recent Activity</h2>
      </div>

      <div className="flex-1 overflow-auto border-b border-gray-200 min-h-0">
        <Table
          dataSource={paginatedRows}
          columns={columns}
          rowKey="id"
          loading={isLoading}
          pagination={false}
          rowSelection={{ type: 'checkbox' }}
          locale={{ emptyText: 'No pending activity.' }}
        />
      </div>

      <div className="!h-[46.7px] flex items-center justify-between px-6 py-4 border-t border-slate-100 flex-shrink-0">
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-[#344054] hover:border-[#7f56d9] hover:text-[#7f56d9] disabled:opacity-40 disabled:cursor-not-allowed transition bg-white">
          <LeftOutlined className="text-xs" /> Previous
        </button>

        <div className="flex items-center gap-1">
          {getPaginationItems(page, totalPages).map((item, idx) =>
            item === 'ellipsis'
              ? <span key={`e-${idx}`} className="px-2 text-slate-400">…</span>
              : <button key={item} onClick={() => setPage(item as number)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition ${page === item ? 'bg-[#f4f0fd] text-[#7f56d9]' : 'text-slate-600 hover:bg-slate-50'}`}>
                  {item}
                </button>
          )}
        </div>

        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || totalPages === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-[#344054] hover:border-[#7f56d9] hover:text-[#7f56d9] disabled:opacity-40 disabled:cursor-not-allowed transition bg-white">
          Next <RightOutlined className="text-xs" />
        </button>
      </div>
    </div>
  )
}

export default RecentActivityTable
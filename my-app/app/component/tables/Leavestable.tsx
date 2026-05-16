"use client"
import { Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/lib/auth'
import { Database } from '@/lib/database.types'
import { getLeaveRequestsByUserIdPaginated } from '@/app/api/leaves'

type LeaveRequest = Database['public']['Tables']['leave_requests']['Row']

const titleClass = 'font-medium text-[12.5px] leading-[18px] tracking-normal text-[#667085]'

const leaveTypeConfig: Record<string, { label: string; color: string; bg: string }> = {
  vacation: { label: 'Vacation', color: '#B54708', bg: '#ffe9df' },
  casual:   { label: 'Casual',   color: '#6941C6', bg: '#decefd' },
  personal: { label: 'Personal', color: '#175CD3', bg: '#dbeaff' },
  sick:     { label: 'Sick',     color: '#B42318', bg: '#fedde0' },
}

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

interface LeavesTableProps {
  page: number
  pageSize: number
  onPageChange: (page: number) => void
}

const columns: ColumnsType<LeaveRequest> = [
  {
    title: (
      <span className={titleClass + ' flex items-center gap-1 cursor-pointer select-none'}>
        Submission Date <span className="text-[#667085]">↓</span>
      </span>
    ),
    dataIndex: 'created_at',
    key: 'created_at',
    render: (d: string | null) => (
      <span className="font-normal text-[14px] text-[#101828]">
        {d ? new Date(d).toLocaleDateString('en-US', {
          month: '2-digit', day: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        }) : '—'}
      </span>
    ),
  },
  {
    title: <span className={titleClass}>From - to</span>,
    key: 'from_to',
    render: (_, r) => (
      <span className="font-normal text-[14px] text-[#667085]">
        {new Date(r.from_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
        {' to '}
        {new Date(r.to_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
      </span>
    ),
  },
  {
    title: <span className={titleClass}>Type</span>,
    dataIndex: 'type',
    key: 'type',
    width: 130,
    render: (type: string) => {
      const cfg = leaveTypeConfig[type] ?? leaveTypeConfig.vacation
      return (
        <span
          className="inline-flex items-center px-2.5 py-0.5 text-[12px] font-medium"
          style={{ color: cfg.color, background: cfg.bg, width: '60px', borderRadius: '16px',justifyContent: 'center' }}
        >
          {cfg.label}
        </span>
      )
    },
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
          className="inline-flex items-center px-3 py-0.5 text-[12px] font-medium"
          style={{ color: s.color, background: s.bg, borderRadius: '16px' }}
        >
          {s.label}
        </span>
      )
    },
  },
]

const LeavesTable = ({ page, pageSize, onPageChange }: LeavesTableProps) => {
  const { user } = useAuth()

  const { data, isLoading } = useQuery({
    queryKey: ['leaveRequests', user?.id, page],
    queryFn: () => getLeaveRequestsByUserIdPaginated(user!.id, (page - 1) * pageSize, page * pageSize - 1),
    enabled: !!user,
  })

  const rows = data?.rows ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
      <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-[18px] font-semibold text-[#101828] m-0">Latest Leaves</h2>
      </div>

      <div className="flex-1 overflow-auto border-b border-gray-200">
        <Table
          dataSource={rows}
          columns={columns}
          rowKey="id"
          loading={isLoading}
          pagination={false}
          rowSelection={{ type: 'checkbox' }}
          locale={{ emptyText: 'No leave requests found.' }}
        />
      </div>

      <div className="!h-[46.7px] flex items-center justify-between px-6 py-4 border-t border-slate-100 flex-shrink-0">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-[#344054] hover:border-[#7f56d9] hover:text-[#7f56d9] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer bg-white"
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
                className={`w-9 h-9 rounded-lg text-sm font-medium transition ${page === item ? 'bg-[#f4f0fd] text-[#7f56d9]' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages || totalPages === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-[#344054] hover:border-[#7f56d9] hover:text-[#7f56d9] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer bg-white"
        >
          Next <RightOutlined className="text-xs" />
        </button>
      </div>
    </div>
  )
}

export default LeavesTable
'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, App as AntApp, DatePicker } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { useState } from 'react'
import dayjs from 'dayjs'
import { Header } from 'antd/es/layout/layout'
import Title from 'antd/es/typography/Title'
import { getPendingLeaveRequests, approveLeaveRequest, deleteLeaveRequest } from '@/app/api/leaves'
import LeavesManagementTable from '@/app/component/tables/LeavesManagementTable'
import LeaveRequestModal from '@/app/component/modal/leaveRequestModal'
import { exportToExcel } from '@/lib/exportToExcel'

const PAGE_SIZE = 8

const LeavesManagementPage = () => {
    const queryClient = useQueryClient()
    const { message } = AntApp.useApp()
    const [page, setPage] = useState(1)
    const [dateRange, setDateRange] = useState<[string, string] | null>(null)
    const [selectedRecord, setSelectedRecord] = useState<any | null>(null)
    const [selectedKeys, setSelectedKeys] = useState<string[]>([])

    const { data: rows = [], isLoading, isFetching } = useQuery({
        queryKey: ['pendingLeaveRequests'],
        queryFn: getPendingLeaveRequests,
        placeholderData: (prev) => prev,
    })

    const approveMutation = useMutation({
        mutationFn: ({ id, userId, days, type }: { id: string; userId: string; days: number; type: any }) =>
            approveLeaveRequest(id, userId, days, type),
        onSuccess: () => {
            message.success('Leave request approved.')
            queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequests'] })
            queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequestsCount'] })
        },
        onError: () => message.error('Approve failed.'),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteLeaveRequest(id),
        onSuccess: () => {
            message.success('Leave request deleted.')
            queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequests'] })
        },
        onError: (err) => {
            console.error('Delete error:', err)
            message.error('Delete failed.')
        },
    })

    const bulkDeleteMutation = useMutation({
        mutationFn: async (ids: string[]) => {
            for (const id of ids) await deleteLeaveRequest(id)
        },
        onSuccess: () => {
            message.success(`${selectedKeys.length} request(s) deleted.`)
            queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequests'] })
            queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequestsCount'] })
            setSelectedKeys([])
        },
        onError: () => message.error('Bulk delete failed.'),
    })

    const typedRows = rows as any[]

    const filtered = typedRows.filter(r => {
        if (!dateRange) return true
        const created = dayjs(r.created_at)
        return created.isAfter(dayjs(dateRange[0]).subtract(1, 'ms')) &&
               created.isBefore(dayjs(dateRange[1]).add(1, 'ms'))
    })

    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const handleDateChange = (_: any, formatted: [string, string] | null) => {
        setPage(1)
        setDateRange(formatted && formatted[0] && formatted[1] ? [
            `${formatted[0]}T00:00:00`,
            `${formatted[1]}T23:59:59`,
        ] : null)
    }

    const handleExport = () => {
        const rows = filtered.map((r: any) => ({
            'Name': `${r.applicant?.first_name ?? ''} ${r.applicant?.last_name ?? ''}`,
            'Leave Type': r.type ?? '',
            'Start Date': r.from_date ?? '',
            'End Date': r.to_date ?? '',
            'Duration': r.days ? `${r.days} days` : '',
            'Status': r.status ?? '',
        }))
        exportToExcel(rows, 'leave_requests')
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header className="flex items-center justify-between fd fd-1 flex-shrink-0">
                <Title level={2} className="mt-4 ml-8">Leave Requests</Title>
                <div className="flex items-center gap-3">
                    <Button
                        icon={<DownloadOutlined />}
                        onClick={handleExport}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9] mr-8"
                    >
                        Export
                    </Button>
                </div>
            </Header>

            <div className="px-8 py-2 flex flex-col flex-1 overflow-hidden min-h-0">
                <div className="flex justify-between items-start mb-4 flex-shrink-0">
                    <p className="text-sm leading-5 text-[#667085] mt-2 m-0">
                        Manage all pending employee leave requests.
                    </p>
                    <div className="-mt-4">
                        <DatePicker.RangePicker
                            onChange={handleDateChange}
                            format="YYYY-MM-DD"
                            placeholder={['Start date', 'End date']}
                            style={{ width: 200 }}
                            className="!h-10 !rounded-xl !border-[#e4e7ec] hover:!border-[#7f56d9] focus-within:!border-[#7f56d9] !mt-5"
                        />
                    </div>
                </div>

                <LeavesManagementTable
                    data={paginated}
                    total={filtered.length}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    onPageChange={setPage}
                    onRowClick={setSelectedRecord}
                    onApprove={(record) => approveMutation.mutate({
                        id: record.id,
                        userId: record.user_id,
                        days: record.days,
                        type: record.type,
                    })}
                    onDelete={(record) => deleteMutation.mutate(record.id)}
                    approvingId={approveMutation.isPending ? approveMutation.variables?.id : null}
                    deletingId={deleteMutation.isPending ? deleteMutation.variables : null}
                    selectedKeys={selectedKeys}
                    onSelectionChange={setSelectedKeys}
                    onBulkDelete={() => bulkDeleteMutation.mutate(selectedKeys)}
                    bulkDeleteLoading={bulkDeleteMutation.isPending}
                />
            </div>

            <LeaveRequestModal
                record={selectedRecord}
                onClose={() => setSelectedRecord(null)}
            />
        </div>
    )
}

export default LeavesManagementPage
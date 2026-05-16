'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Form, Input, App as AntApp, DatePicker, Select } from 'antd'
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons'
import { getAllApplications, updateApplicationStatus, deleteApplication } from '@/app/api/applications'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import dayjs from 'dayjs'
import { Header } from 'antd/es/layout/layout'
import Title from 'antd/es/typography/Title'
import ApplicationsTable from '@/app/component/tables/ApplicationsTable'
import HiringApprovalModal from '@/app/component/modal/HiringModal'
import DeleteApplicationModal from '@/app/component/modal/deleteModal'
import { ConfirmAcceptModal } from '@/app/component/modal/ConfirmModal'
import { exportToExcel } from '@/lib/exportToExcel'

const PAGE_SIZE = 5

const RegistrationsPage = () => {
    const queryClient = useQueryClient()
    const router = useRouter()
    const { message } = AntApp.useApp()
    const [search, setSearch] = useState('')
    const [debouncedSearch] = useDebounce(search, 400)
    const [form] = Form.useForm()
    const [showSearch, setShowSearch] = useState(false)
    const [page, setPage] = useState(1)
    const [hiringOpen, setHiringOpen] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState<any>(null)
    const [formValues, setFormValues] = useState<any>(null)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleteRecord, setDeleteRecord] = useState<any>(null)
    const [selectedKeys, setSelectedKeys] = useState<string[]>([])
    const [dateRange, setDateRange] = useState<[string, string] | null>(null)
    const [statusFilter, setStatusFilter] = useState<string>('pending')
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')

    const { data: result = { data: [], total: 0 }, isPending } = useQuery({
        queryKey: ['all-applications', debouncedSearch, page, statusFilter, dateRange, sortOrder],
        queryFn: () => getAllApplications(
            page, PAGE_SIZE, debouncedSearch, statusFilter,
            dateRange?.[0], dateRange?.[1], sortOrder,
        ),
        placeholderData: (previousData) => previousData,
    })

    const updateMutation = useMutation({
        mutationFn: (vars: { id: string; hiring_date?: string; department?: string; rate_per_month?: number }) =>
            updateApplicationStatus(vars.id, {
                status: 'accepted',
                hiring_date: vars.hiring_date,
                department: vars.department,
                rate_per_month: vars.rate_per_month,
            }),
        onSuccess: async () => {
            message.success('Application accepted.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setConfirmOpen(false)
            setFormValues(null)
            form.resetFields()
        },
        onError: () => message.error('Action failed.'),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteApplication(id),
        onSuccess: () => {
            message.success('Application deleted.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setDeleteOpen(false)
        },
        onError: () => message.error('Delete failed.'),
    })

    const bulkDeleteMutation = useMutation({
        mutationFn: async (ids: string[]) => {
            for (const id of ids) await deleteApplication(id)
        },
        onSuccess: () => {
            message.success(`${selectedKeys.length} application(s) deleted.`)
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setSelectedKeys([])
        },
        onError: () => message.error('Bulk delete failed.'),
    })

    const exportMutation = useMutation({
        mutationFn: () => getAllApplications(1, 10000, debouncedSearch, statusFilter, dateRange?.[0], dateRange?.[1], sortOrder),
        onSuccess: (res) => {
            const rows = res.data.map(r => ({
                'Name': `${r.first_name ?? ''} ${r.last_name ?? ''}`,
                'Email Address': r.candidate_email ?? '',
                'Phone Number': r.phone ?? '',
                'Submission Date': r.applied_at ?? '',
                'Status': r.status ?? '',
            }))
            exportToExcel(rows, 'registrations')
        },
        onError: () => message.error('Export failed.'),
    })

    const handleHiringDone = () => {
        form.validateFields().then((values) => {
            setFormValues(values)
            setHiringOpen(false)
            setConfirmOpen(true)
        })
    }

    const handleConfirmSubmit = () => {
        updateMutation.mutate({
            id: selectedRecord.id,
            hiring_date: formValues?.hiring_date ? dayjs(formValues.hiring_date).format('YYYY-MM-DD') : undefined,
            department: formValues?.department,
            rate_per_month: formValues?.rate_per_month ? Number(formValues.rate_per_month) : undefined,
        })
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
        setPage(1)
    }

    const handleDateChange = (_: any, formatted: [string, string] | null) => {
        setPage(1)
        setDateRange(formatted && formatted[0] && formatted[1] ? [
            `${formatted[0]}T00:00:00`,
            `${formatted[1]}T23:59:59`,
        ] : null)
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header className="flex items-center justify-between mb-4 fd fd-1 flex-shrink-0">
                <Title level={2} className="mt-4 ml-8">Registrations</Title>
                <div className="flex items-center gap-3">
                    <Button
                        icon={<SearchOutlined />}
                        onClick={() => setShowSearch(!showSearch)}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9]"
                    />
                    <Button
                        icon={<DownloadOutlined />}
                        loading={exportMutation.isPending}
                        onClick={() => exportMutation.mutate()}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9] mr-8"
                    >
                        Export
                    </Button>
                </div>
            </Header>

            <div className="fd fd-1 px-8 py-2 flex flex-col flex-1 overflow-hidden min-h-0">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <p className="fd fd-3 text-sm leading-5 tracking-normal text-[#667085]">
                        Manage all job applications and their statuses.
                    </p>
                    <div className="flex items-center gap-3">
                        {showSearch && (
                            <Input
                                prefix={<SearchOutlined className="text-slate-400" />}
                                placeholder="Search by name, email, job..."
                                value={search}
                                onChange={handleSearchChange}
                                className="!w-72 !h-10 transition-all duration-300"
                                allowClear
                            />
                        )}
                        <Select
                            value={sortOrder}
                            onChange={(val) => { setSortOrder(val); setPage(1) }}
                            className="!h-10"
                            options={[
                                { value: 'desc', label: 'Newest' },
                                { value: 'asc',  label: 'Oldest' },
                            ]}
                        />
                        <Select
                            value={statusFilter}
                            onChange={(val) => { setStatusFilter(val); setPage(1) }}
                            className="!h-10"
                            options={[
                                { value: 'pending',  label: 'Pending' },
                                { value: 'accepted', label: 'Accepted' },
                                { value: 'refused',  label: 'Refused' },
                            ]}
                        />
                        <DatePicker.RangePicker
                            onChange={handleDateChange}
                            format="YYYY-MM-DD"
                            placeholder={['Start date', 'End date']}
                            style={{ width: 200 }}
                            className="!h-10 !rounded-xl !border-[#e4e7ec] hover:!border-[#7f56d9] focus-within:!border-[#7f56d9]"
                        />
                    </div>
                </div>

                <ApplicationsTable
                    data={result.data}
                    total={result.total}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isPending}
                    onPageChange={setPage}
                    onView={(record) => router.push(`/dashboard/jobs/${record.job_id}`)}
                    onAccept={(record) => { setSelectedRecord(record); setHiringOpen(true) }}
                    onDelete={(record) => { setDeleteRecord(record); setDeleteOpen(true) }}
                    selectedKeys={selectedKeys}
                    onSelectionChange={setSelectedKeys}
                    onBulkDelete={() => bulkDeleteMutation.mutate(selectedKeys)}
                    bulkDeleteLoading={bulkDeleteMutation.isPending}
                />
            </div>

            <HiringApprovalModal
                open={hiringOpen}
                record={selectedRecord}
                loading={false}
                form={form}
                onCancel={() => { setHiringOpen(false); form.resetFields() }}
                onClick={handleHiringDone}
            />
            <ConfirmAcceptModal
                open={confirmOpen}
                record={selectedRecord}
                loading={updateMutation.isPending}
                onCancel={() => { setConfirmOpen(false); setHiringOpen(true) }}
                onConfirm={handleConfirmSubmit}
            />
            <DeleteApplicationModal
                open={deleteOpen}
                record={deleteRecord}
                loading={deleteMutation.isPending}
                onCancel={() => setDeleteOpen(false)}
                onClick={() => deleteMutation.mutate(deleteRecord?.id)}
            />
        </div>
    )
}

export default RegistrationsPage
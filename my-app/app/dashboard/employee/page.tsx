'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Input, App as AntApp, DatePicker, Form } from 'antd'
import { SearchOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons'
import { getAllApplications, deleteApplication} from '@/app/api/applications'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { Header } from 'antd/es/layout/layout'
import Title from 'antd/es/typography/Title'
import DeleteApplicationModal from '@/app/component/modal/deleteModal'
import EmployeeTable from '@/app/component/tables/EmployeeTable'
import { exportToExcel } from '@/lib/exportToExcel'

import dayjs from 'dayjs'
import { addEmployee } from '@/app/api/Addemployee'
import AddEmployeeModal from '@/app/component/modal/Addemployeemodal'
import { deleteLeaveRequest } from '@/app/api/leaves'

const PAGE_SIZE = 5

const EmployeePage = () => {
    const queryClient = useQueryClient()
    const router = useRouter()
    const { message } = AntApp.useApp()
    const [search, setSearch] = useState('')
    const [debouncedSearch] = useDebounce(search, 400)
    const [showSearch, setShowSearch] = useState(false)
    const [page, setPage] = useState(1)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleteRecord, setDeleteRecord] = useState<any>(null)
    const [dateRange, setDateRange] = useState<[string, string] | null>(null)
    const [selectedKeys, setSelectedKeys] = useState<string[]>([])


    const [addOpen, setAddOpen] = useState(false)
    const [addForm] = Form.useForm()

    const { data: result = { data: [], total: 0 }, isLoading } = useQuery({
        queryKey: ['all-applications', debouncedSearch, page, 'accepted', dateRange],
        queryFn: () => getAllApplications(page, PAGE_SIZE, debouncedSearch, 'accepted', dateRange?.[0], dateRange?.[1]),
        placeholderData: (previousData) => previousData,
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteApplication(id),
        onSuccess: () => {
            message.success('Employee removed.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setDeleteOpen(false)
        },
        onError: () => message.error('Delete failed.'),
    })

    const exportMutation = useMutation({
        mutationFn: () => getAllApplications(1, 10000, debouncedSearch, 'accepted', dateRange?.[0], dateRange?.[1]),
        onSuccess: (res) => {
            const rows = res.data.map(r => ({
                'Name': `${r.first_name ?? ''} ${r.last_name ?? ''}`,
                'Email Address': r.candidate_email ?? '',
                'Phone Number': r.phone ?? '',
                'Hiring Date': r.hiring_date ?? '',
            }))
            exportToExcel(rows, 'employees')
        },
        onError: () => message.error('Export failed.'),
    })

    const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
        for (const id of ids) await deleteLeaveRequest(id)
    },
    onSuccess: () => {
        message.success(`${selectedKeys.length} request(s) deleted.`)
        queryClient.invalidateQueries({ queryKey: ['pendingLeaveRequests'] })
        setSelectedKeys([])
    },
            onError: () => message.error('Bulk delete failed.'),
        })

    const addMutation = useMutation({
        mutationFn: (values: any) =>
            addEmployee({
                first_name: values.first_name,
                last_name: values.last_name,
                candidate_email: values.candidate_email,
                hiring_date: dayjs(values.hiring_date).format('YYYY-MM-DD'),
                department: values.department,
                rate_per_month: Number(values.rate_per_month),
            }),
        onSuccess: () => {
            message.success('Employee added successfully.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setAddOpen(false)
            addForm.resetFields()
        },
        onError: (err: any) => message.error(err?.message ?? 'Failed to add employee.'),
    })

    const handleAddClick = () => {
        addForm
            .validateFields()
            .then((values) => addMutation.mutate(values))
    }

    const handleAddCancel = () => {
        setAddOpen(false)
        addForm.resetFields()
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
                <Title level={2} className="mt-4 ml-8">Employee</Title>
                <div className="flex items-center gap-3">
                    <Button
                        icon={<SearchOutlined />}
                        onClick={() => setShowSearch(!showSearch)}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9]"
                    />
                    <Button
                        icon={<PlusOutlined />}
                        onClick={() => setAddOpen(true)}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9]"
                    >
                        Add
                    </Button>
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
                <div className="flex justify-between items-start mb-4 flex-shrink-0">
                    <p className="fd fd-3 text-sm leading-5 tracking-normal text-[#667085] mt-2">
                        A quick look at the most recently added team members.
                    </p>
                    <div className="flex items-center gap-3 -mt-2">
                        {showSearch && (
                            <Input
                                prefix={<SearchOutlined className="text-slate-400" />}
                                placeholder="Search by name, email..."
                                value={search}
                                onChange={handleSearchChange}
                                className="!w-72 h-10 transition-all duration-300"
                                allowClear
                            />
                        )}
                        <DatePicker.RangePicker
                            onChange={handleDateChange}
                            format="YYYY-MM-DD"
                            placeholder={['Start date', 'End date']}
                            style={{ width: 200 }}
                            className="!h-10 !rounded-xl !border-[#e4e7ec] hover:!border-[#7f56d9] focus-within:!border-[#7f56d9]"
                        />
                    </div>
                </div>

                <EmployeeTable
                    data={result.data}
                    total={result.total}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isLoading}
                    onPageChange={setPage}
                    onView={(record) => router.push(`/dashboard/jobs/${record.job_id}`)}
                    onDelete={(record) => { setDeleteRecord(record); setDeleteOpen(true) }}
                    selectedKeys={selectedKeys}
                    onSelectionChange={setSelectedKeys}
                    onBulkDelete={() => bulkDeleteMutation.mutate(selectedKeys)}
                    bulkDeleteLoading={bulkDeleteMutation.isPending}
                />
            </div>

            <DeleteApplicationModal
                open={deleteOpen}
                record={deleteRecord}
                loading={deleteMutation.isPending}
                onCancel={() => setDeleteOpen(false)}
                onClick={() => deleteMutation.mutate(deleteRecord?.id)}
            />

            <AddEmployeeModal
                open={addOpen}
                loading={addMutation.isPending}
                form={addForm}
                onClick={handleAddClick}
                onCancel={handleAddCancel}
            />
        </div>
    )
}

export default EmployeePage
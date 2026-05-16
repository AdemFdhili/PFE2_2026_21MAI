"use client"
import { useEffect, useState } from 'react'
import { Button, Typography, Avatar, Input, message, Form } from 'antd'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import SearchIcon from '@/app/assets/SearchIcon.jpg'
import Image from 'next/image'
import { Header } from 'antd/es/layout/layout'
import { supabase } from '@/lib/supabase'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { leaveTypeConfig } from '@/lib/M_data'
import balanceIcon from '@/app/assets/balanceIcon.jpg'
import { createLeaveRequest, getLeaveByUserId} from '@/app/api/leaves'
import LeavesTable from '@/app/component/tables/Leavestable'
import ApplyLeaveModal from '@/app/component/modal/ApplyLeaveModal'
import { getApplicationByUserId } from '@/app/api/applications'


const { Text, Title } = Typography

const EmployeeHomePage = () => {
  const { role, user } = useAuth()
  const router = useRouter()
  const qc = useQueryClient()
  const [form] = Form.useForm()
  const [open, setOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 8

  const { data: appProfile } = useQuery({
    queryKey: ['appProfile', user?.id],
    queryFn: () => getApplicationByUserId(user!.id),
    enabled: !!user,
    placeholderData: (prev) => prev,
  })

  const { data: leavesBalance, status: balanceStatus } = useQuery({
    queryKey: ['leavesBalance', user?.id],
    queryFn: () => {
      return getLeaveByUserId(user!.id)
    },
    enabled: !!user,
  })


  const { mutate: submitLeave, isPending: submitting } = useMutation({
    mutationFn: createLeaveRequest,
    onSuccess: () => {
      message.success('Leave request submitted')
      form.resetFields()
      setModalOpen(false)
      qc.invalidateQueries({ queryKey: ['leaveRequests'] })
      qc.invalidateQueries({ queryKey: ['leavesBalance', user?.id] })
    },
    onError: () => message.error('Failed to submit leave request'),
  })



  const handleSubmit = () =>
    form.validateFields().then(({ leave_date, days, type, description }) =>
      submitLeave({
        user_id: user!.id,
        from_date: leave_date.format('YYYY-MM-DD'),
        to_date: leave_date.add(Number(days) - 1, 'day').format('YYYY-MM-DD'),
        days: Number(days),
        type,
        description,
        status: 'pending',
      })
    )

    
  const statCards = leaveTypeConfig.map(({ key, label, icon }) => ({
    label,
    value: String(leavesBalance?.[key as keyof typeof leavesBalance] ?? 0).padStart(2, '0'),
    icon,
  }))

  console.log('[render] appProfile:', appProfile, '| user:', user?.id)

  return (
    <div className="flex flex-col h-screen">
      <Header className="!p-0 !bg-white flex items-center justify-between px-6 border-b border-gray-100">
        <Title level={2} className="mt-4 ml-8">Home</Title>
        <div className="flex items-center relative mr-5">
          {open && (
            <Input
              autoFocus
              placeholder="Search..."
              className="mr-2 w-48 transition-all"
              onBlur={() => setOpen(false)}
            />
          )}
          <Button
            type="text"
            icon={<Image src={SearchIcon} alt="search" className="w-4" />}
            onClick={() => setOpen(true)}
          />
        </div>
      </Header>

      <div className="flex gap-6 p-8 flex-1 min-h-0">
        <div className="flex-1 flex flex-col gap-6 min-h-0">
          <div className="grid grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon }) => (
              <div key={label} className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-xs">
                <p className="font-semibold text-[12.91px] leading-[14.87px] text-[#101828] mb-5">{label}</p>
                <div className="flex items-center justify-between">
                  <p className="font-[550] text-[21.31px] leading-[27.26px] tracking-[-0.02em] text-[#101828] -mb-2">{value}</p>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
                    <Image src={icon} alt={label} width={40} height={40} className="object-contain" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <LeavesTable page={currentPage} pageSize={pageSize} onPageChange={setCurrentPage} />
        </div>

        <div className="w-[296px] shrink-0 flex flex-col items-center gap-4 pt-2">
          <Avatar size={120} src={appProfile?.avatar_url ?? user?.user_metadata?.avatar_url} className="!bg-[#7f56d9] !text-4xl" />

          <div className="text-center">
            <Title level={4} className="!font-medium !text-[24px] !leading-[32px] !text-[#101828] !text-center">
              {appProfile ? `${appProfile.first_name} ${appProfile.last_name}` : user?.user_metadata?.name}
            </Title>
            <Text className="!font-normal !text-[16px] !leading-[24px] !text-[#667085] !text-center capitalize">
              {appProfile?.role ?? role}
            </Text>
          </div>

          <div className="flex gap-2 w-full justify-center -mr-4">
            <Button onClick={() => router.push('/dashboard/settings')} className="!w-[88px] !h-[40px] !bg-white !border-gray-200 !text-gray-700 hover:!border-[#7f56d9] hover:!text-[#7f56d9]">
              Settings
            </Button>
            <Button onClick={() => router.push(`/dashboard/profileview/${appProfile?.id}`)} className="!w-[112px] !h-[40px] !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0">
              View profile
            </Button>
          </div>

          <div className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-xs">
            <p className="font-semibold text-[12.91px] leading-[14.87px] text-[#101828] mb-5">Balance</p>
            <div className="flex items-center justify-between">
              <span className="font-[550] text-[22.31px] leading-[27.26px] tracking-[-0.02em] text-[#101828] -mb-2">
                {leavesBalance?.balance ?? 0}
              </span>
              <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
                <Image src={balanceIcon} alt="balance icon" width={60} height={60} className="object-contain" />
              </div>
            </div>
          </div>

          <Button type="primary" onClick={() => setModalOpen(true)} style={{ width: 264, height: 48, borderRadius: 8 }} className="!bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0 !text-[15px] !font-medium">
            Apply for leave
          </Button>
        </div>
      </div>

      <ApplyLeaveModal
        open={modalOpen}
        loading={submitting}
        form={form}
        onSubmit={handleSubmit}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
      />
    </div>
  )
}

export default EmployeeHomePage
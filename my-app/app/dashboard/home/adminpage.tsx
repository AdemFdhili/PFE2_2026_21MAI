"use client"
import { useState } from 'react'
import { Button, Typography, Avatar, Input } from 'antd'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import SearchIcon from '@/app/assets/SearchIcon.jpg'
import Image from 'next/image'
import { Header } from 'antd/es/layout/layout'
import { useRole } from '@/lib/useRole'
import { supabase } from '@/lib/supabase'
import { useQuery } from '@tanstack/react-query'
import RecentActivityTable from '@/app/component/tables/RecentActivityTable'
import { getPendingApplicationsCount } from '@/app/api/applications'
import { getPendingLeaveRequestsCount} from '@/app/api/leaves'
import { getJobSubmissionsCount } from '@/app/api/jobs'

const { Text, Title } = Typography

const AdminHomePage = () => {
  const { role, user } = useAuth()
  const { isAdmin } = useRole()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const { data: appProfile } = useQuery({
    queryKey: ['appProfile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('applications')
        .select('id, first_name, last_name, avatar_url, role, bio')
        .eq('user_id', user!.id)
        .maybeSingle()
      return data
    },
    enabled: !!user,
  })

  const { data: registrationCount = 0 } = useQuery({
    queryKey: ['pendingApplicationsCount'],
    queryFn: getPendingApplicationsCount,
  })

  const { data: leaveCount = 0 } = useQuery({
    queryKey: ['pendingLeaveRequestsCount'],
    queryFn: getPendingLeaveRequestsCount,
  })

  const { data: jobSubmissionsCount = 0 } = useQuery({
    queryKey: ['jobSubmissionsCount'],
    queryFn: getJobSubmissionsCount,
  })

  const statCards = [
    { label: 'Registration requests', value: registrationCount },
    { label: 'Leave requests',         value: leaveCount },
    { label: 'Job submissions',        value: jobSubmissionsCount },
  ]

  const displayName   = appProfile ? `${appProfile.first_name} ${appProfile.last_name}` : user?.user_metadata?.name
  const displayAvatar = appProfile?.avatar_url ?? user?.user_metadata?.avatar_url
  const displayRole   = appProfile?.role ?? role

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header className="fd fd-1 !p-0 !bg-white flex items-center justify-between px-6 flex-shrink-0">
        <Title level={2} className="mt-4 ml-8">Home</Title>
        {isAdmin && (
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
        )}
      </Header>

      <div className="flex gap-8 p-8 flex-1 overflow-hidden min-h-0">
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="grid grid-cols-3 gap-4 mb-6 flex-shrink-0">
            {statCards.map(({ label, value }, i) => (
              <div
                key={label}
                className={`fd fd-${i + 2} bg-white border border-gray-200 rounded-[8px] px-5 py-4 shadow-xs`}
              >
                <p className="font-semibold text-[9.91px] leading-[14.87px] text-[#101828] mb-5">{label}</p>
                <p className="font-[550] text-[22.31px] leading-[27.26px] tracking-[-0.02em] text-[#101828] -mb-2">{value}</p>
              </div>
            ))}
          </div>

          <RecentActivityTable />
        </div>

        <div className="fd fd-6 w-[296px] shrink-0 flex flex-col items-center gap-4 pt-2">
          <Avatar size={120} src={displayAvatar} className="!bg-[#7f56d9] !text-4xl">
            {!displayAvatar && displayName?.[0]?.toUpperCase()}
          </Avatar>
          <div className="text-center">
            <Title level={4} className="!font-medium !text-[24px] !leading-[32px] !text-[#101828] !text-center">
              {displayName}
            </Title>
            <Text className="!font-normal !text-[16px] !leading-[24px] !text-[#667085] !text-center capitalize">
              {displayRole}
            </Text>
          </div>

          <div className="flex gap-2 w-full justify-center -mr-4">
            <Button
              onClick={() => router.push('/dashboard/settings')}
              className="!w-[88px] !h-[40px] !bg-white !border-gray-200 !text-gray-700 hover:!border-[#7f56d9] hover:!text-[#7f56d9]"
            >
              Settings
            </Button>
            <Button
              onClick={() => router.push(`/dashboard/profileview/${appProfile?.id}`)}
              className="!w-[112px] !h-[40px] !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0"
            >
              View profile
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminHomePage
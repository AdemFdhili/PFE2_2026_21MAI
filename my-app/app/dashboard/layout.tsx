"use client"
import React from 'react'
import { Avatar, Button, Tooltip, Typography } from 'antd'
import { LogoutOutlined, SettingOutlined } from '@ant-design/icons'
import { useAuth } from '@/lib/auth'
import { usePathname, useRouter } from 'next/navigation'
import { menuItems } from '@/lib/M_data'
import Logo from '@/app/assets/logopic.png'
import Image from 'next/image'
import ProfileGuard from '../component/Profileguard'
import { getApplicationByUserId } from '../api/applications'
import { useQuery } from '@tanstack/react-query'

const { Text } = Typography

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()


  const { data: appProfile } = useQuery({
  queryKey: ['appProfile', user?.id],
  queryFn: () => getApplicationByUserId(user!.id),
  enabled: !!user?.id,
})

  const isActive = (key: string) => pathname === key

  const navCls = (key: string) =>
    `flex items-center gap-3 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all duration-150 ` +
    (isActive(key) ? 'bg-[#f9f5ff]' : 'hover:bg-gray-50')

  const iconCls = (key: string) =>
    `text-lg ${isActive(key) ? 'text-[#6941c6]' : 'text-[#667085]'}`

  const labelCls = (key: string) =>
    `font-medium text-[14px] leading-5 ${isActive(key) ? 'text-[#6941c6]' : 'text-[#344054]'}`

  return (
    <div className="flex min-h-screen">
      <div className="w-[243px] h-screen sticky top-0 shrink-0 flex flex-col border-r border-gray-200 bg-white z-10">

        <div className="flex items-center justify-center px-6 py-5">
          <Image src={Logo} alt="logo" className="w-25 -ml-25" />
        </div>

        <nav className="flex-1 flex flex-col py-2 overflow-y-auto [scrollbar-width:thin]">
          {menuItems.map(({ key, icon, label }) => (
            <div key={key} className={navCls(key)} onClick={() => router.push(key)}>
              <span className={iconCls(key)}>{icon}</span>
              <span className={labelCls(key)}>{label}</span>
            </div>
          ))}
        </nav>

        <div className={navCls('/dashboard/settings')} onClick={() => router.push('/dashboard/settings')}>
          <SettingOutlined className={iconCls('/dashboard/settings')} />
          <span className={labelCls('/dashboard/settings')}>Settings</span>
        </div>

        <div className="flex items-center gap-3 px-4 py-4 border-t border-gray-200">
        <Avatar
          size={36}
          src={appProfile?.avatar_url ?? user?.user_metadata?.avatar_url}
          className="!bg-[#7f56d9] shrink-0"
        >
          {(appProfile?.first_name?.[0] ?? user?.user_metadata?.name?.[0])?.toUpperCase()}
        </Avatar>
        <div className="flex-1 min-w-0">
          <Text className="!block !text-sm !font-medium !text-gray-800 truncate">
            {appProfile
              ? `${appProfile.first_name} ${appProfile.last_name}`
              : user?.user_metadata?.name}
          </Text>
          <Text className="!block !text-sm !text-[#667085] truncate">
            {user?.email}
          </Text>

          </div>
          <Tooltip title="Sign out">
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={signOut}
              size="small"
              danger
              className="!text-gray-400 hover:!text-red-400"
            />
          </Tooltip>
        </div>
      </div>

      <div className="flex-1 bg-white min-h-screen">
        <ProfileGuard>{children}</ProfileGuard>
      </div>
    </div>
  )
}
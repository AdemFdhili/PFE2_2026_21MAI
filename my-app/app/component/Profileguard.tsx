'use client'
import { useAuth } from '@/lib/auth'
import { useQuery } from '@tanstack/react-query'
import { getApplicationByUserId } from '@/app/api/applications'
import { usePathname, useRouter } from 'next/navigation'
import { Button, Typography } from 'antd'
import { ArrowRightOutlined, LockOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

interface Props {
  children: React.ReactNode
}

export default function ProfileGuard({ children }: Props) {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const isSettings = pathname === '/dashboard/settings'

  const { data: profile, isLoading } = useQuery({
    queryKey: ['appProfile', user?.id],
    queryFn: () => getApplicationByUserId(user!.id),
    enabled: !!user?.id,
  })

  const isIncomplete = !isLoading && profile && !profile.avatar_url

  if (isLoading || !isIncomplete || isSettings) return <>{children}</>

  return (
    <>
      {children}

      <div
        className="fixed inset-0 z-40 pointer-events-auto"
        style={{ backdropFilter: 'blur(6px) brightness(0.5)', WebkitBackdropFilter: 'blur(6px) brightness(0.5)' }}
        onClick={(e) => e.stopPropagation()}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto relative w-[360px] overflow-hidden rounded-3xl bg-white shadow-2xl">

          <div className="relative h-36 bg-gradient-to-br from-[#7f56d9] via-[#9e77ed] to-[#b692f6] flex items-center justify-center overflow-hidden">
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 -left-4 w-24 h-24 rounded-full bg-white/10" />
            <div className="relative w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center ring-2 ring-white/30">
              <LockOutlined className="text-white text-2xl" />
            </div>
          </div>

          <div className="px-8 py-7 text-center">
            <Title level={4} className="!mb-2 !text-[#101828] !font-semibold !text-[18px]">
              Complete your profile
            </Title>
            <Text className="!block !text-[#667085] !text-[14px] !leading-[22px] !mb-7">
              Upload a profile photo and fill in a few details to unlock the full dashboard.
            </Text>

            <div className="flex items-center justify-center gap-4 mb-7">
              {[{ step: '1', label: 'Photo' }, { step: '2', label: 'Name' }].map(({ step, label }, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#f4ebff] flex items-center justify-center">
                    <span className="text-[#7f56d9] text-[11px] font-bold">{step}</span>
                  </div>
                  <span className="text-[#344054] text-[13px] font-medium">{label}</span>
                  {i < 1 && <span className="text-[#d0d5dd] text-xs mx-1">→</span>}
                </div>
              ))}
            </div>

            <Button
              type="primary"
              block
              size="large"
              icon={<ArrowRightOutlined />}
              iconPosition="end"
              onClick={() => router.push('/dashboard/settings')}
              className="!h-12 !rounded-xl !bg-[#7f56d9] !border-0 hover:!bg-[#6941c6] !font-semibold !text-[15px]"
            >
              Go to Settings
            </Button>

            <Text className="!block !text-[#98a2b3] !text-[12px] !mt-4">
              This takes less than a minute
            </Text>
          </div>
        </div>
      </div>
    </>
  )
}
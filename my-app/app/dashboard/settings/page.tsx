'use client'
import { useEffect, useState } from 'react'
import { Button, Divider, Form, Input, Upload, Typography, Tag, message } from 'antd'
import { Header } from 'antd/es/layout/layout'
import Image from 'next/image'
import { useAuth } from '@/lib/auth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadAvatar } from '@/lib/storage'
import type { UploadProps } from 'antd'
import dropImage from '@/app/assets/dropImage.jpg'
import { Controller, useForm } from 'react-hook-form'
import { getApplicationByUserId, updateApplication } from '@/app/api/applications'

const { Dragger } = Upload
const { Title, Text } = Typography

type ProfileFormValues = {
  first_name: string
  last_name: string
  role: string
  number: string
}

export default function SettingsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { control, handleSubmit, setValue, formState: { errors } } = useForm<ProfileFormValues>()
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const { data: appProfile } = useQuery({
    queryKey: ['appProfile', user?.id],
    queryFn: () => getApplicationByUserId(user!.id),
    enabled: !!user?.id,
  })

  useEffect(() => {
    if (appProfile) {
      setValue('first_name', appProfile.first_name ?? '')
      setValue('last_name',  appProfile.last_name  ?? '')
      setValue('role',       appProfile.role        ?? '')
      setValue('number',     appProfile.phone      ?? '')
      if (appProfile.avatar_url) setAvatarPreview(appProfile.avatar_url)
    }
  }, [appProfile, setValue])

  const { mutate: saveProfile, isPending: saving } = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      let avatar_url = appProfile?.avatar_url ?? null
      if (avatarFile) {
        avatar_url = await uploadAvatar(avatarFile, user!.id)
        if (!avatar_url) throw new Error('Failed to upload avatar')
      }
      return updateApplication(user!.id, {
        first_name: values.first_name,
        last_name:  values.last_name,
        role:       values.role,
        phone:     values.number,
        avatar_url,
      })
    },
    onSuccess: () => {
      message.success('Profile updated successfully')
      qc.invalidateQueries({ queryKey: ['appProfile', user?.id] })
    },
    onError: () => message.error('Failed to update profile'),
  })

  const avatarUploadProps: UploadProps = {
    name: 'file', multiple: false, accept: 'image/*', showUploadList: false,
    customRequest: ({ onSuccess }: any) => setTimeout(() => onSuccess('ok'), 0),
    beforeUpload: (file: File) => {
      if (!file.type.startsWith('image/')) { message.error('Images only!'); return Upload.LIST_IGNORE }
      if (file.size / 1024 / 1024 > 5)    { message.error('Max 5MB');       return Upload.LIST_IGNORE }
      return false
    },
    onChange: (info: any) => {
      const file = info.file.originFileObj ?? info.file
      if (!(file instanceof File)) return
      setAvatarFile(file)
      setAvatarPreview(prev => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev)
        return URL.createObjectURL(file)
      })
    },
  }

  const handleCancel = () => {
    setValue('first_name', appProfile?.first_name ?? '')
    setValue('last_name',  appProfile?.last_name  ?? '')
    setValue('role',       appProfile?.role        ?? '')
    setValue('number',     appProfile?.phone      ?? '')
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FCFCFD]">
      <Header className="!p-0 !bg-white flex items-center px-6 border-b border-gray-100">
        <Title level={2} className="mt-4 ml-8">Profile Settings</Title>
      </Header>

      <div className="px-8 py-6 max-w-4xl">
        <div className="mb-6">
          <p className="font-semibold text-[16px] text-[#101828]">Company profile</p>
          <p className="text-[14px] text-[#667085]">Update your company photo and details here.</p>
        </div>

        <Form layout="vertical" onFinish={handleSubmit((v) => saveProfile(v))}>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Name</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">First name</span>}
                  className="!mb-0"
                  validateStatus={errors.first_name ? 'error' : ''}
                  help={errors.first_name?.message}
                >
                  <Controller
                    name="first_name"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'First name is required' }}
                    render={({ field }) => (
                      <Input {...field} className="h-9" size="large" style={{ borderRadius: 7.5 }} />
                    )}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Last name</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Last name</span>}
                  className="!mb-0"
                  validateStatus={errors.last_name ? 'error' : ''}
                  help={errors.last_name?.message}
                >
                  <Controller
                    name="last_name"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'Last name is required' }}
                    render={({ field }) => (
                      <Input {...field} className="h-9" size="large" style={{ borderRadius: 7.5 }} />
                    )}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Role</p>
                <p className="text-[#667085] text-xs mt-1">Your position at the company.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Role</span>}
                  className="!mb-0"
                  validateStatus={errors.role ? 'error' : ''}
                  help={errors.role?.message}
                >
                  <Controller
                    name="role"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'Role is required' }}
                    render={({ field }) => (
                      <Input {...field} className="h-9" size="large" style={{ borderRadius: 7.5 }} />
                    )}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Phone number</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Phone number</span>}
                  className="!mb-0"
                  validateStatus={errors.number ? 'error' : ''}
                  help={errors.number?.message}
                >
                  <Controller
                    name="number"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'Phone number is required' }}
                    render={({ field }) => (
                      <Input {...field} className="h-9" size="large" style={{ borderRadius: 7.5 }} />
                    )}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Email</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Email</span>}
                  className="!mb-0"
                >
                  <Input
                    disabled
                    value={appProfile?.candidate_email ?? ''}
                    className="h-9 !bg-gray-50 !text-gray-400 !cursor-not-allowed"
                    size="large"
                    style={{ borderRadius: 7.5 }}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Profile Pic</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex items-center gap-5 flex-1 max-w-lg">
                <div className="w-16 h-16 rounded-full shrink-0 overflow-hidden bg-gradient-to-br from-[#7f56d9] to-[#b692f6] flex items-center justify-center">
                  {avatarPreview
                    ? <Image src={avatarPreview} alt="avatar" width={64} height={64} className="object-cover w-full h-full" />
                    : <span className="text-white text-xl font-bold">
                        {`${appProfile?.first_name?.[0] ?? ''}${appProfile?.last_name?.[0] ?? ''}`.toUpperCase() || '?'}
                      </span>
                  }
                </div>
                <div className="flex-1">
                  {avatarPreview && avatarFile ? (
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 truncate">{avatarFile.name}</span>
                      <Button size="small" onClick={() => { setAvatarPreview(appProfile?.avatar_url ?? null); setAvatarFile(null) }}>Clear</Button>
                    </div>
                  ) : (
                    <Dragger {...avatarUploadProps} className="!rounded-[7.5px]">
                      <p className="ant-upload-drag-icon flex justify-center">
                        <Image src={dropImage} alt="" className="w-10 -mb-2" />
                      </p>
                      <p className="ant-upload-text !text-[13px]">
                        <span className="!text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
                      </p>
                      <p className="ant-upload-hint !text-xs">SVG, PNG, JPG or GIF (max. 5MB)</p>
                    </Dragger>
                  )}
                </div>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Hiring date</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Hiring date</span>}
                  className="!mb-0"
                >
                  <Input
                    disabled
                    value={appProfile?.hiring_date ?? ''}
                    className="h-9 !bg-gray-50 !text-gray-400 !cursor-not-allowed"
                    size="large"
                    style={{ borderRadius: 7.5 }}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Rate per month</p>
                <p className="text-[#667085] text-xs mt-1">This will be displayed on your profile.</p>
              </div>
              <div className="flex-1 max-w-lg">
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Rate per month</span>}
                  className="!mb-0"
                >
                  <Input
                    disabled
                    value={appProfile?.rate_per_month ?? ''}
                    className="h-9 !bg-gray-50 !text-gray-400 !cursor-not-allowed"
                    size="large"
                    style={{ borderRadius: 7.5 }}
                  />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="flex items-start gap-6 py-6 px-8">
              <div className="w-[220px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Department</p>
              </div>
              <div className="flex-1 max-w-lg flex gap-2 flex-wrap items-center min-h-10 pt-1">
                {appProfile?.department
                  ? appProfile.department.split(',').map((d: string) => (
                      <Tag key={d} className="!rounded-md !border-gray-200 !text-gray-600 !bg-gray-50">{d.trim()}</Tag>
                    ))
                  : <Text className="text-gray-400 text-sm">—</Text>
                }
              </div>
            </div>

          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button htmlType="button" onClick={handleCancel} className="!h-10 !rounded-lg !min-w-[90px]">
              Cancel
            </Button>
            <Button
              htmlType="submit"
              loading={saving}
              className="!h-10 !rounded-lg !min-w-[90px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
            >
              Save
            </Button>
          </div>
        </Form>
      </div>
    </div>
  )
}
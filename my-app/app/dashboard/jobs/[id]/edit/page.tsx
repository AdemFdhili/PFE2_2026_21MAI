'use client'
import React, { useEffect, useState } from 'react'
import Title from 'antd/es/typography/Title'
import * as yup from 'yup'
import { Form, Input, Button, message, InputNumber, Divider, Upload, Select } from 'antd'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useRouter, useParams } from 'next/navigation'
import dropImage from '@/app/assets/dropImage.jpg'
import type { UploadProps } from 'antd'
import Image from 'next/image'
import { getJobById, updateJob } from '@/app/api/jobs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/lib/auth'
import { uploadCoverImage } from '@/lib/storage'
import { PlusOutlined } from '@ant-design/icons'
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'

const MAX_QUALIFICATION = 5000

const { Dragger } = Upload

const jobSchema = yup.object({
  jobName: yup.string().required('Please input the job name!'),
  category: yup
    .string()
    .oneOf(['informatics', 'business', 'design'], 'Please select a valid category')
    .required('Please select a category!'),
  jobType: yup
    .string()
    .oneOf(['full_time', 'part_time'], 'Please select a valid job type')
    .required('Please select a job type!'),
  overview: yup
    .string()
    .required('Please input an overview!')
    .max(1000, 'Overview must be at most 1000 characters'),
  description: yup
    .string()
    .required('Please input a description!')
    .max(5000, 'Description must be at most 5000 characters'),
  qualification: yup
    .string()
    .required('Please input the qualifications!')
    .max(5000, 'Qualifications must be at most 5000 characters'),
  seats: yup
    .number()
    .required('Please input number of open seats!')
    .min(1, 'Must be at least 1')
    .typeError('Please input a valid number'),
  jobPicture: yup
    .mixed<File>()
    .nullable()
    .default(null),
})

type JobFormValues = yup.InferType<typeof jobSchema>

const page = () => {
  const router = useRouter()
  const { id } = useParams() as { id: string }
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const { control, handleSubmit, watch, setValue, reset, formState: { errors, dirtyFields } } = useForm<JobFormValues>({
    resolver: yupResolver(jobSchema)
  })

  const overviewValue = watch('overview') || ''
  const descriptionValue = watch('description') || ''
  const qualificationValue = watch('qualification') || ''
  const qualificationText = qualificationValue.replace(/<[^>]*>/g, '')

  const { data: job } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    enabled: !!id,
  })

  useEffect(() => {
    if (job) {
        reset({
          jobName: job.job_name ?? '',
          category: (job.category as 'informatics' | 'business' | 'design') ?? undefined,
          jobType: (job.job_type as 'full_time' | 'part_time') ?? undefined,
          overview: job.overview ?? '',
          description: job.description ?? '',
          qualification: job.qualification ?? '',
          seats: job.seats_number ?? 1,
          jobPicture: null,
        })
      setPreviewImage(job.cover_img ?? null)
    }
  }, [job, reset])

  useEffect(() => {
    return () => {
      if (previewImage?.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage)
      }
    }
  }, [previewImage])

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: 'image/*',
    showUploadList: false,
    customRequest: ({ onSuccess }: any) => {
      setTimeout(() => { onSuccess("ok", null) }, 0)
    },
    beforeUpload: (file: File) => {
      const isImage = file.type.startsWith('image/')
      if (!isImage) message.error('You can only upload image files!')
      const isLt5M = file.size / 1024 / 1024 < 5
      if (!isLt5M) message.error('Image must be smaller than 5 MB!')
      return isImage && isLt5M ? false : Upload.LIST_IGNORE
    },
    onChange: (info: any) => {
      const file = info.file.originFileObj ?? info.file
      if (!file || !(file instanceof File)) return
      setValue('jobPicture', file)
      setPreviewImage((prev) => {
        if (prev?.startsWith('blob')) URL.revokeObjectURL(prev)
        return URL.createObjectURL(file)
      })
    },
  }

  const updateJobMutation = useMutation({
    mutationFn: (updatedJob: any) => updateJob(id, updatedJob),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] })
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
      message.success('Job updated successfully')
      router.push('/dashboard/jobs')
    },
    onError: () => {
      message.error('Failed to update job')
    }
  })

  const onSubmit = async (values: JobFormValues) => {
    const payload: any = {}

    if (dirtyFields.jobName) payload.job_name = values.jobName
    if (dirtyFields.category) payload.category = values.category
    if (dirtyFields.jobType) payload.job_type = values.jobType
    if (dirtyFields.overview) payload.overview = values.overview
    if (dirtyFields.description) payload.description = values.description
    if (dirtyFields.qualification) payload.qualification = values.qualification
    if (dirtyFields.seats) payload.seats_number = values.seats

    if (values.jobPicture && user) {
      const coverImageUrl = await uploadCoverImage(values.jobPicture, user.id)
      if (!coverImageUrl) {
        message.error('Failed to upload cover image')
        return
      }
      payload.cover_img = coverImageUrl
    }

    if (Object.keys(payload).length === 0) {
      message.info('No changes to save')
      return
    }

    updateJobMutation.mutate(payload)
  }

  return (
    <div>
      <div className="flex items-center bg-white px-6 py-4 mb-6 fd fd-1">
        <Title level={2} className="!m-0 ml-8">Edit Job</Title>
      </div>

      <div className="ml-8 mb-6 fd fd-3">
        <Title level={4} className="!text-[19px] !leading-7 !tracking-normal !text-[#101828] !mb-1">
          Job Details
        </Title>
        <p className="text-sm leading-5 text-[#667085]">
          Update the information below to edit the job posting.
        </p>
      </div>

      <Divider className="!m-0 !border-gray-200 fd fd-3" />

      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-4">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="!font-medium !text-[14px] !leading-[20px] !tracking-normal !text-[#344054]">Job Name</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.jobName ? 'error' : ''} help={errors.jobName?.message}>
              <Controller
                name="jobName"
                control={control}
                render={({ field }) => <Input {...field} className="h-10 rounded-[7.5px]" />}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-4" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-5">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Category</p>
            <p className="text-[#667085] text-xs mt-1">Select the job category.</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.category ? 'error' : ''} help={errors.category?.message}>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    className="!h-10 w-full"
                    placeholder="Select a category"
                    options={[
                      { value: 'informatics', label: 'Informatics' },
                      { value: 'business', label: 'Business' },
                      { value: 'design', label: 'Design' },
                    ]}
                  />
                )}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-5" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-6">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Job Type</p>
            <p className="text-[#667085] text-xs mt-1">Select full time or part time.</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.jobType ? 'error' : ''} help={errors.jobType?.message}>
              <Controller
                name="jobType"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    className="!h-10 w-full"
                    placeholder="Select job type"
                    options={[
                      { value: 'full_time', label: 'Full Time' },
                      { value: 'part_time', label: 'Part Time' },
                    ]}
                  />
                )}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-6" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-7">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Overview</p>
            <p className="text-[#667085] text-xs mt-1">A short summary of the role.</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.overview ? 'error' : ''} help={errors.overview?.message}>
              <Controller
                name="overview"
                control={control}
                render={({ field }) => (
                  <Input.TextArea
                    {...field}
                    rows={4}
                    maxLength={1000}
                    className="!resize-none !rounded-[7.5px]"
                  />
                )}
              />
              <p className="text-[#667085] text-xs mt-1">
                {1000 - overviewValue.length} characters left
              </p>
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-7" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-8">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Description</p>
            <p className="text-[#667085] text-xs mt-1">Write a short introduction.</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.description ? 'error' : ''} help={errors.description?.message}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Input.TextArea {...field} rows={5} maxLength={5000} className="!resize-none !rounded-[7.5px]" />
                )}
              />
              <p className="text-[#667085] text-xs mt-1">{5000 - descriptionValue.length} characters left</p>
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-8" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-9">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Qualification</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.qualification ? 'error' : ''} help={errors.qualification?.message}>
              <Controller
                name="qualification"
                control={control}
                render={({ field }) => (
                  <>
                    <ReactQuill
                      theme="snow"
                      value={field.value ?? ''}
                      onChange={(content, _d, _s, editor) => {
                        if (editor.getText().length - 1 <= MAX_QUALIFICATION) {
                          field.onChange(content)
                        }
                      }}
                      modules={{
                        toolbar: [
                          ['bold', 'italic', 'underline'],
                          [{ list: 'bullet' }, { list: 'ordered' }],
                          ['link'],
                        ],
                      }}
                      className="!rounded-[7.5px]"
                      placeholder="List the required qualifications, skills, and experience..."
                    />
                    <p className="text-[#667085] text-xs mt-1">
                      {MAX_QUALIFICATION - qualificationText.length} characters left
                    </p>
                  </>
                )}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-9" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8">
          <div className="w-[220px] shrink-0 pt-1 fd fd-10">
            <p className="font-medium text-[#344054] text-sm">Choose Job picture</p>
            <p className="text-[#667085] text-xs mt-1">This will be displayed on Job profile.</p>
          </div>
          <div className="flex items-start gap-4 flex-1 max-w-lg">
            <div className="w-16 h-16 rounded-full bg-[#7f56d9] shrink-0 overflow-hidden fd fd-10">
              {previewImage && (
                <Image src={previewImage} alt="Job picture preview" width={64} height={64} className="object-cover w-full h-full" />
              )}
            </div>
            <Form.Item className="!mb-0 flex-1" validateStatus={errors.jobPicture ? 'error' : ''} help={(errors.jobPicture as any)?.message}>
              <Controller
                name="jobPicture"
                control={control}
                render={() => (
                  <>
                    {previewImage ? (
                      <div>
                        <div className="relative overflow-hidden border-slate-200 border rounded-lg h-48 fd fd-10">
                          <Image src={previewImage} alt="Job picture" fill className="object-cover" />
                        </div>
                        <Button
                          icon={<PlusOutlined />}
                          className="border-slate-300 mt-3"
                          onClick={() => {
                            if (previewImage?.startsWith('blob:')) URL.revokeObjectURL(previewImage)
                            setPreviewImage(null)
                            setValue('jobPicture', null)
                          }}
                        >
                          Clear Image
                        </Button>
                      </div>
                    ) : (
                      <Dragger {...uploadProps} className="!rounded-[7.5px] fd fd-10">
                        <p className="ant-upload-drag-icon flex justify-center">
                          <Image src={dropImage} alt="" className="w-12 -mb-2" />
                        </p>
                        <p className="ant-upload-text !text-sm">
                          <span className="!text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
                        </p>
                        <p className="ant-upload-hint !text-xs">SVG, PNG, JPG or GIF (max. 800×400px)</p>
                      </Dragger>
                    )}
                  </>
                )}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-10" />

        <div className="flex items-start gap-6 py-6 ml-8 mr-8 fd fd-11">
          <div className="w-[220px] shrink-0 pt-1">
            <p className="font-medium text-[#344054] text-sm">Number of Open Seats</p>
          </div>
          <div className="flex-1 max-w-lg">
            <Form.Item className="!mb-0" validateStatus={errors.seats ? 'error' : ''} help={errors.seats?.message}>
              <Controller
                name="seats"
                control={control}
                render={({ field }) => (
                  <InputNumber {...field} min={1} placeholder="Enter number of seats" className="!w-full !h-10 !rounded-[7.5px]" />
                )}
              />
            </Form.Item>
          </div>
        </div>

        <Divider className="!m-0 !border-gray-200 fd fd-11" />

        <div className="flex justify-end gap-3 mt-6 mr-8 mb-8 fd fd-12">
          <Button onClick={() => router.back()} className="!h-9 !rounded-lg !min-w-[90px]">
            Cancel
          </Button>
          <Button
            htmlType="submit"
            loading={updateJobMutation.isPending}
            className="!h-9 !rounded-lg !min-w-[90px] !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0"
          >
            Save
          </Button>
        </div>

      </Form>
    </div>
  )
}

export default page
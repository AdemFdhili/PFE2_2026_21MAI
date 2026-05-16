'use client'
import React, { useState } from 'react'
import { Form, Input, Button, Select, Upload, Modal, DatePicker, Divider, Spin, App as AntApp } from 'antd'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useRouter, useSearchParams } from 'next/navigation'
import type { UploadProps } from 'antd'
import Image from 'next/image'
import { useMutation, useQuery } from '@tanstack/react-query'
import {PlusOutlined,DeleteOutlined,LinkOutlined,GlobalOutlined,ArrowLeftOutlined,UserOutlined,MailOutlined,PhoneOutlined,} from '@ant-design/icons'
import dropImage from '@/app/assets/dropImage.jpg'
import { COUNTRIES } from '@/lib/M_data'
import { applyToJob, getAtsScore } from '@/app/api/applications'
import { uploadAvatar, uploadResume, uploadMotivationalLetter } from '@/lib/storage'
import { getJobById } from '@/app/api/jobs'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'
import { useAuth } from '@/lib/auth'
import dynamic from 'next/dynamic'
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })


const { Dragger } = Upload
const MAX_BIO = 3500


const schema = yup.object({
  first_name: yup.string().required('Required'),
  last_name:  yup.string().required('Required'),
  email:      yup.string().email('Invalid email').required('Required'),
  phone:      yup.string().nullable().default(null),
  country:    yup.string().nullable().default(null),
  role:       yup.string().nullable().default(null),
  summary:    yup.string().nullable().max(500, 'Max 500 chars').default(null),
  bio:        yup.string().nullable().max(MAX_BIO).default(null),
  website:    yup.string().url('Enter a valid URL').nullable().default(null),
  portfolio:  yup.string().url('Enter a valid URL').nullable().default(null),
  projects:   yup.array(
    yup.object({
      name:        yup.string().required('Project name required'),
      description: yup.string().nullable().default(null),
      from:        yup.string().nullable().default(null),
      to:          yup.string().nullable().default(null),
      url:         yup.string().url('Enter a valid URL').nullable().default(null),
    })
  ).default([]),
})
type FormValues = yup.InferType<typeof schema>

const STEPS      = ['Personal Info', 'About You', 'Docs & Projects']
const STEP_ICONS = ['👤', '✍️', '📁']

function StepBar({ current }: { current: number }) {
  return (
    <div className="mb-8 fd fd-1">
      <div className="relative h-1.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-[#7f56d9] rounded-full transition-all duration-500"
          style={{ width: `${((current + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <div className="flex justify-between">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
              i < current   ? 'bg-[#7f56d9] text-white shadow-md shadow-purple-200' :
              i === current ? 'bg-[#7f56d9] text-white ring-4 ring-purple-100 shadow-md shadow-purple-200' :
                              'bg-gray-100 text-gray-400'
            }`}>
              {i < current ? '✓' : STEP_ICONS[i]}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${
              i === current ? 'text-[#7f56d9]' : i < current ? 'text-gray-600' : 'text-gray-400'
            }`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Row({ label, hint, error, children, fdClass }: {
  label: string; hint?: string; error?: string; children: React.ReactNode; fdClass?: string
}) {
  return (
    <>
      <div className={`flex items-start gap-6 py-6 px-8 ${fdClass ?? ''}`}>
        <div className="w-[200px] shrink-0 pt-1">
          <p className="font-medium text-[14px] text-[#344054]">{label}</p>
          {hint && <p className="text-[#667085] text-xs mt-1">{hint}</p>}
        </div>
        <div className="flex-1 max-w-lg">
          {children}
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      </div>
      <Divider className="!m-0 !border-gray-200" />
    </>
  )
}

function SectionTitle({ icon, title, subtitle, fdClass }: {
  icon: React.ReactNode; title: string; subtitle: string; fdClass?: string
}) {
  return (
    <>
      <div className={`flex items-center gap-3 px-8 py-5 ${fdClass ?? ''}`}>
        <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 text-base">
          {icon}
        </div>
        <div>
          <p className="font-semibold text-[15px] text-[#101828]">{title}</p>
          <p className="text-[13px] text-[#667085]">{subtitle}</p>
        </div>
      </div>
      <Divider className="!m-0 !border-gray-200" />
    </>
  )
}


function ProjectCard({ project, onRemove }: { project: Project; onRemove: () => void }) {
  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white relative group hover:border-[#7f56d9] hover:shadow-sm transition-all">
      <button type="button" onClick={onRemove}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500">
        <DeleteOutlined />
      </button>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 text-[#7f56d9] text-sm font-bold">P</div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[14px] text-[#101828]">{project.name}</p>
          {project.description && <p className="text-[13px] text-[#667085] mt-1 line-clamp-2">{project.description}</p>}
          {(project.from || project.to) && (
            <p className="text-[13px] text-gray-400 mt-1.5">{project.from ?? '?'} – {project.to ?? 'Present'}</p>
          )}
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer"
              className="text-[13px] text-[#7f56d9] font-medium mt-1.5 inline-block hover:underline">
              View project →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function FilePill({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <div className="border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3 bg-white">
      <span className="text-[#7f56d9] text-lg">📄</span>
      <p className="text-[14px] font-medium text-[#344054] truncate flex-1">{name}</p>
      <Button icon={<PlusOutlined />} className="border-slate-300" onClick={onRemove}>Clear</Button>
    </div>
  )
}

function DocDragger({ props }: { props: UploadProps }) {
  return (
    <Dragger {...props} className="!rounded-[7.5px]">
      <p className="ant-upload-drag-icon flex justify-center">
        <Image src={dropImage} alt="" className="w-12 -mb-2" />
      </p>
      <p className="ant-upload-text !text-[14px]">
        <span className="!text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
      </p>
      <p className="ant-upload-hint !text-xs">PDF, DOC, DOCX (max. 10MB)</p>
    </Dragger>
  )
}

export default function CandidateProfileContent() {
  const { message } = AntApp.useApp()
  const router       = useRouter()
  const searchParams = useSearchParams()
  const jobId        = searchParams.get('jobId')
  const { user } = useAuth()
  const [step, setStep]                   = useState(0)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile,    setAvatarFile]    = useState<File | null>(null)
  const [resumeFile,    setResumeFile]    = useState<File | null>(null)
  const [letterFile,    setLetterFile]    = useState<File | null>(null)
  const [projectModal,  setProjectModal]  = useState(false)
  const [projectForm]                     = Form.useForm()

  const { data: job, isLoading: jobLoading } = useQuery({
    queryKey: ['apply-job-preview', jobId],
    queryFn:  () => getJobById(jobId as string),
    enabled:  !!jobId,
  })

  const { control, handleSubmit, trigger, watch, setValue, formState: { errors } } =
    useForm<FormValues>({ resolver: yupResolver(schema) })

  const { fields: projects, append: appendProject, remove: removeProject } =
    useFieldArray({ control, name: 'projects' as any })

  const bioValue   = watch('bio')        || ''
  const firstWatch = watch('first_name')
  const lastWatch  = watch('last_name')
  const emailWatch = watch('email')
  const roleWatch  = watch('role')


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



  const makeDocProps = (onPick: (f: File) => void): UploadProps => ({
    name: 'file', multiple: false, accept: '.pdf,.doc,.docx', showUploadList: false,
    customRequest: ({ onSuccess }: any) => setTimeout(() => onSuccess('ok'), 0),
    beforeUpload: (file: File) => {
      if (file.size / 1024 / 1024 > 10) { message.error('Max 10MB'); return Upload.LIST_IGNORE }
      return false
    },
    onChange: (info: any) => {
      const file = info.file.originFileObj ?? info.file
      if (file instanceof File) onPick(file)
    },
  })

  const STEP_FIELDS: Record<number, (keyof FormValues)[]> = {
    0: ['first_name', 'last_name', 'email', 'phone', 'country'],
    1: ['role', 'summary', 'bio', 'website', 'portfolio'],
    2: [],
  }


  const goNext = async () => {
    const ok = await trigger(STEP_FIELDS[step])
    if (ok) setStep(s => s + 1)
  }

  
  const applyMutation = useMutation({
        mutationFn: async (values: FormValues) => {
          if (!jobId) throw new Error('Missing job id')
          const { data: { user } } = await supabase.auth.getUser()
          const uploaderId = user?.id ?? crypto.randomUUID()

          let avatar_url               = null as string | null
          let resume_url               = null as string | null
          let resume_name              = null as string | null
          let motivational_letter_url  = null as string | null
          let motivational_letter_name = null as string | null
          let ats_score                = null as number | null

          if (avatarFile) {
            avatar_url = await uploadAvatar(avatarFile, uploaderId)
            if (!avatar_url) throw new Error('Failed to upload avatar')
          }
          if (resumeFile) {
            resume_url  = await uploadResume(resumeFile, uploaderId)
            resume_name = resumeFile.name
            if (!resume_url) throw new Error('Failed to upload resume')

           
            const jobText = [job?.overview, job?.description, job?.qualification]
              .filter(Boolean).join('\n\n')

            if (jobText.trim()) {
              ats_score = await getAtsScore(resumeFile, jobText)
            }
          }
          if (letterFile) {
            motivational_letter_url  = await uploadMotivationalLetter(letterFile, uploaderId)
            motivational_letter_name = letterFile.name
            if (!motivational_letter_url) throw new Error('Failed to upload letter')
          }

          return applyToJob({
            job_id: jobId, job_name: job?.job_name ?? '',
            user_id: user?.id ?? null,
            first_name: values.first_name, last_name: values.last_name,
            candidate_email: values.email,
            phone: values.phone ?? null, country: values.country ?? null,
            role: values.role ?? null, summary: values.summary ?? null,
            bio: values.bio ?? null, website: values.website ?? null,
            portfolio: values.portfolio ?? null, projects: values.projects ?? [],
            avatar_url, resume_url, resume_name,
            motivational_letter_url, motivational_letter_name,
            ats_score,  
            status: 'pending',
          })
        },
    onSuccess: () => { message.success('Application submitted!'); router.push('/condidat/jobs') },
    onError:   (err: any) => message.error(err?.message ?? 'Failed to submit.'),
  })

  if (jobLoading) return <div className="flex justify-center py-20"><Spin size="large" /></div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">

      <div className="fd fd-1 mb-2">
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.back()}
          className="!text-[14px] !text-[#667085] hover:!text-[#7f56d9] !px-0">
          Go Back
        </Button>
      </div>

      {job?.job_name && (
        <div className="fd fd-2 mb-4 inline-flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-full px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7f56d9] inline-block" />
          <span className="text-[13px] font-medium text-[#7f56d9]">Applying for: {job.job_name}</span>
        </div>
      )}

      {/* Page title */}
      <div className="fd fd-3 mb-6">
        <h1 className="text-[22px] font-bold text-[#101828]">Candidate Profile</h1>
        <p className="text-[14px] text-[#667085] mt-1">
          Fill your information to apply{job?.job_name ? ` for "${job.job_name}"` : ''}.
        </p>
      </div>

      <StepBar current={step} />

      {step < 2 && (firstWatch || emailWatch) && (
        <div className="fd fd-2 mb-6 bg-gradient-to-r from-purple-50 to-white border border-purple-100 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full shrink-0 overflow-hidden bg-gradient-to-br from-[#7f56d9] to-[#b692f6] flex items-center justify-center shadow-md shadow-purple-200">
            {avatarPreview
              ? <Image src={avatarPreview} alt="Avatar" width={56} height={56} className="object-cover w-full h-full" />
              : <span className="text-white text-lg font-bold">{`${firstWatch?.[0] ?? ''}${lastWatch?.[0] ?? ''}`.toUpperCase() || '?'}</span>
            }
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[15px] text-[#101828] leading-tight truncate">
              {[firstWatch, lastWatch].filter(Boolean).join(' ') || 'Your Name'}
            </p>
            {roleWatch  && <p className="text-[13px] text-[#7f56d9] font-medium mt-0.5 truncate">{roleWatch}</p>}
            {emailWatch && (
              <p className="text-[13px] text-[#667085] mt-0.5 truncate flex items-center gap-1">
                <MailOutlined className="text-gray-400" /> {emailWatch}
              </p>
            )}
          </div>
        </div>
      )}

      <Form layout="vertical">

 
        {step === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <SectionTitle
              icon={<UserOutlined className="text-[#7f56d9]" />}
              title="Personal Information"
              subtitle="How we'll identify you"
              fdClass="fd fd-1"
            />

            <div className="fd fd-2 flex items-start gap-6 py-6 px-8">
              <div className="w-[200px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Your photo</p>
                <p className="text-[#667085] text-xs mt-1">Optional — shown on your application.</p>
              </div>
              <div className="flex items-start gap-4 flex-1 max-w-lg">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#7f56d9] to-[#b692f6] shrink-0 overflow-hidden">
                  {avatarPreview && (
                    <Image src={avatarPreview} alt="Avatar preview" width={64} height={64} className="object-cover w-full h-full" />
                  )}
                </div>
                <div className="flex-1">
                  <Controller name="first_name" control={control} render={() => (
                    <>
                      {avatarPreview ? (
                        <>
                          <div className="relative overflow-hidden border border-slate-200 rounded-lg h-48">
                            <Image src={avatarPreview} alt="Avatar" fill className="object-cover" />
                          </div>
                          <Button htmlType="button" icon={<PlusOutlined />} className="border-slate-300 mt-3"
                            onClick={() => {
                              if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview)
                              setAvatarPreview(null)
                              setAvatarFile(null)
                            }}>
                            Clear Image
                          </Button>
                        </>
                      ) : (
                        <Dragger {...avatarUploadProps} className="!rounded-[7.5px]">
                          <p className="ant-upload-drag-icon flex justify-center">
                            <Image src={dropImage} alt="" className="w-12 -mb-2" />
                          </p>
                          <p className="ant-upload-text !text-[14px]">
                            <span className="!text-[#7f56d9] font-medium">Click to upload</span> or drag and drop
                          </p>
                          <p className="ant-upload-hint !text-xs">SVG, PNG, JPG or GIF (max. 5MB)</p>
                        </Dragger>
                      )}
                    </>
                  )} />
                </div>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <div className="fd fd-3 flex items-start gap-6 py-6 px-8">
              <div className="w-[200px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Name</p>
              </div>
              <div className="flex gap-3 flex-1 max-w-lg">
                <Form.Item className="!mb-0 flex-1" validateStatus={errors.first_name ? 'error' : ''} help={errors.first_name?.message}>
                  <Controller name="first_name" control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="First name"
                        prefix={<UserOutlined className="text-gray-300" />}
                        className="!h-10 !rounded-[7.5px]" />
                    )} />
                </Form.Item>
                <Form.Item className="!mb-0 flex-1" validateStatus={errors.last_name ? 'error' : ''} help={errors.last_name?.message}>
                  <Controller name="last_name" control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Last name"
                        prefix={<UserOutlined className="text-gray-300" />}
                        className="!h-10 !rounded-[7.5px]" />
                    )} />
                </Form.Item>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            <Row label="Email address" error={errors.email?.message} fdClass="fd fd-4">
              <Controller name="email" control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="you@example.com"
                    prefix={<MailOutlined className="text-gray-300" />}
                    className="!h-10 !rounded-[7.5px]" />
                )} />
            </Row>

            <Row label="Phone" hint="Optional" fdClass="fd fd-5">
              <Controller name="phone" control={control}
                render={({ field }) => (
                  <Input {...field} value={field.value ?? ''} placeholder="+1 (555) 000-0000"
                    prefix={<PhoneOutlined className="text-gray-300" />}
                    className="!h-10 !rounded-[7.5px]" />
                )} />
            </Row>

            <Row label="Country" fdClass="fd fd-6">
              <Controller name="country" control={control}
                render={({ field }) => (
                  <Select {...field} showSearch placeholder="Select country"
                    className="!w-full !h-10" options={COUNTRIES} />
                )} />
            </Row>

          </div>
        )}






        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <SectionTitle
              icon={<span>✍️</span>}
              title="About You"
              subtitle="Help employers know you better"
              fdClass="fd fd-1"
            />

            <Row label="Current role" hint="e.g. Product Designer at Layers" fdClass="fd fd-2">
              <Controller name="role" control={control}
                render={({ field }) => (
                  <Input {...field} value={field.value ?? ''} placeholder="Lead Product Designer"
                    className="!h-10 !rounded-[7.5px]" />
                )} />
            </Row>

            <Row label="Summary" hint="Short headline (max 500 chars)" error={errors.summary?.message} fdClass="fd fd-3">
              <Controller name="summary" control={control}
                render={({ field }) => (
                  <Input.TextArea {...field} value={field.value ?? ''}
                    rows={3} maxLength={500} showCount
                    placeholder="Passionate designer with 5+ years experience..."
                    className="!rounded-[7.5px] !resize-none" />
                )} />
            </Row>

            <Row label="Bio" hint="Detailed introduction." error={errors.bio?.message} fdClass="fd fd-4">
              <Controller name="bio" control={control}
                render={({ field }) => (
                  <>
                    <ReactQuill theme="snow" value={field.value ?? ''}
                      onChange={(content, _d, _s, editor) => {
                        if (editor.getText().length - 1 <= MAX_BIO) field.onChange(content)
                      }}
                      modules={{ toolbar: [['bold', 'italic', 'link'], [{ list: 'bullet' }, { list: 'ordered' }]] }}
                      className="!rounded-[7.5px]"
                      placeholder="I'm a Product Designer based in..."
                    />
                    <p className="text-[#667085] text-xs mt-1">{MAX_BIO - bioValue.length} characters left</p>
                  </>
                )} />
            </Row>

            <Row label="Website" hint="Optional" error={errors.website?.message} fdClass="fd fd-5">
              <Controller name="website" control={control}
                render={({ field }) => (
                  <Input {...field} value={field.value ?? ''}
                    prefix={<GlobalOutlined className="text-gray-400" />}
                    placeholder="https://yourwebsite.com" className="!h-10 !rounded-[7.5px]" />
                )} />
            </Row>

            <Row label="Portfolio" hint="Dribbble, Behance, GitHub…" error={errors.portfolio?.message} fdClass="fd fd-6">
              <Controller name="portfolio" control={control}
                render={({ field }) => (
                  <Input {...field} value={field.value ?? ''}
                    prefix={<LinkOutlined className="text-gray-400" />}
                    placeholder="https://dribbble.com/you" className="!h-10 !rounded-[7.5px]" />
                )} />
            </Row>

          </div>
        )}



        {step === 2 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <SectionTitle
              icon={<span>📁</span>}
              title="Documents & Projects"
              subtitle="Support your application with files"
              fdClass="fd fd-1"
            />

            {/* Resume */}
            <div className="fd fd-2 flex items-start gap-6 py-6 px-8">
              <div className="w-[200px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Resume</p>
                <p className="text-[#667085] text-xs mt-1">PDF, DOC, DOCX — max 10MB</p>
              </div>
              <div className="flex-1 max-w-lg">
                {resumeFile
                  ? <FilePill name={resumeFile.name} onRemove={() => setResumeFile(null)} />
                  : <DocDragger props={makeDocProps(setResumeFile)} />
                }
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            {/* Motivational letter */}
            <div className="fd fd-3 flex items-start gap-6 py-6 px-8">
              <div className="w-[200px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Motivational letter</p>
                <p className="text-[#667085] text-xs mt-1">Optional — PDF, DOC, DOCX — max 10MB</p>
              </div>
              <div className="flex-1 max-w-lg">
                {letterFile
                  ? <FilePill name={letterFile.name} onRemove={() => setLetterFile(null)} />
                  : <DocDragger props={makeDocProps(setLetterFile)} />
                }
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

            {/* Projects */}
            <div className="fd fd-4 flex items-start gap-6 py-6 px-8">
              <div className="w-[200px] shrink-0 pt-1">
                <p className="font-medium text-[14px] text-[#344054]">Projects</p>
                <p className="text-[#667085] text-xs mt-1">Optional — projects you've worked on.</p>
              </div>
              <div className="flex-1 max-w-lg space-y-3">
                {(projects as unknown as Project[]).map((proj, i) => (
                  <ProjectCard key={i} project={proj} onRemove={() => removeProject(i)} />
                ))}
                <Button htmlType="button" icon={<PlusOutlined />} onClick={() => setProjectModal(true)}
                  className="!border-dashed !border-[#7f56d9] !text-[14px] !text-[#7f56d9] !rounded-xl w-full !h-10 hover:!bg-purple-50">
                  Add project
                </Button>
              </div>
            </div>
            <Divider className="!m-0 !border-gray-200" />

          </div>
        )}

        <div className="flex justify-end gap-3 mt-6 mb-2 fd fd-5">
          <Button htmlType="button"
            onClick={step === 0 ? () => router.back() : () => setStep(s => s - 1)}
            className="!h-9 !rounded-lg !min-w-[90px] !text-[14px]">
            {step === 0 ? 'Cancel' : '← Back'}
          </Button>
          {step < 2 ? (
            <Button htmlType="button" onClick={goNext}
              className="!h-9 !rounded-lg !min-w-[90px] !text-[14px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]">
              Next →
            </Button>
          ) : (
            <Button htmlType="button" loading={applyMutation.isPending}
              onClick={handleSubmit((v) => applyMutation.mutate(v))}
              className="!h-9 !rounded-lg !min-w-[90px] !text-[14px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]">
              Submit Application
            </Button>
          )}
        </div>
      </Form>


      <Modal
        open={projectModal}
        title={<span className="font-semibold text-[15px] text-[#101828]">Add Project</span>}
        onCancel={() => { setProjectModal(false); projectForm.resetFields() }}
        onOk={() => {
          projectForm.validateFields().then(vals => {
            appendProject({
              name:        vals.name,
              description: vals.description ?? null,
              from:        vals.from ? vals.from.format('MMM YYYY') : null,
              to:          vals.to   ? vals.to.format('MMM YYYY')   : null,
              url:         vals.url  ?? null,
            })
            projectForm.resetFields()
            setProjectModal(false)
          })
        }}
        okText="Add project"
        okButtonProps={{ className: '!bg-[#7f56d9] !border-0 hover:!bg-[#6f4cc9]' }}
        destroyOnHidden
      >
        <Form form={projectForm} layout="vertical" className="mt-4">
          <Form.Item label="Project name" name="name" rules={[{ required: true, message: 'Required' }]}>
            <Input placeholder="My Awesome Project" className="!h-10 !rounded-[7.5px]" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={3} placeholder="What did you build?" className="!rounded-[7.5px] !resize-none" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item label="From" name="from">
              <DatePicker picker="month" placeholder="May 2020" className="!w-full !h-10 !rounded-[7.5px]" />
            </Form.Item>
            <Form.Item label="To" name="to">
              <DatePicker picker="month" placeholder="Present" className="!w-full !h-10 !rounded-[7.5px]" />
            </Form.Item>
          </div>
          <Form.Item label="Project URL" name="url" rules={[{ type: 'url', message: 'Enter a valid URL' }]}>
            <Input prefix={<LinkOutlined className="text-gray-400" />} placeholder="https://..." className="!h-10 !rounded-[7.5px]" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}





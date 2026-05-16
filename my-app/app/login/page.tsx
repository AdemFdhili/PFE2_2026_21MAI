"use client"
import { useState } from 'react'
import * as yup from "yup"
import Image from 'next/image'
import { Form, Input, Button, Checkbox, Card, App as AntApp, Avatar } from 'antd'
import pic1 from '../assets/pic1.png'
import pic2 from '../assets/pic2.png'
import starpic from '../assets/Stars.png'
import Logo from '../assets/logopic.png'
import googlepic from '../assets/Social icon.jpg'
import Title from 'antd/es/typography/Title'
import { useForm, Controller } from 'react-hook-form'
import Link from 'antd/es/typography/Link'
import { useRouter } from 'next/navigation'
import { yupResolver } from '@hookform/resolvers/yup'
import { checkEmailIsAccepted, useAuth } from '@/lib/auth'
import { useQuery } from '@tanstack/react-query'
import { getAllApplications } from '@/app/api/applications'
import { ArrowLeftOutlined } from '@ant-design/icons'

const loginSchema = yup.object({
  email: yup
    .string()
    .required("Please input your email!")
    .email("Please enter a valid email address"),
  password: yup
    .string()
    .required("Please input your password!")
    .min(8, "Password must be at least 8 characters"),
  remember: yup.boolean().default(false),
  name: yup.string().when('$isSignUp', {
    is: true,
    then: (schema) => schema.required("Please input your name!"),
    otherwise: (schema) => schema.optional(),
  }),
})



const Page = () => {
  const { message } = AntApp.useApp()
  const [isSignUp, setIsSignUp] = useState(false)
  const { control, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(loginSchema) })
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { signIn, signUp, signInWithGoogle } = useAuth()

  const { data: acceptedApps } = useQuery({
    queryKey: ['accepted-avatars'],
    queryFn: () => getAllApplications(1, 10, '', 'accepted'),
    select: (res) =>
      res.data
        .filter((a: any) => a.avatar_url)
        .slice(0, 4),
  })



  const onSubmit = async (values: any) => {
    setLoading(true)
    try {
      const isAccepted = await checkEmailIsAccepted(values.email)
      if (!isAccepted) {
        message.error('Access denied. Your application has not been accepted.')
        return
      }

      if (isSignUp) {
        const { error } = await signUp(values.email, values.password, values.name)
        if (error) {
          message.error(error.message)
        } else {
          router.push(`/signup/verify?email=${encodeURIComponent(values.email)}`)
        }
      } else {
        const { error } = await signIn(values.email, values.password, values.remember ?? false)
        if (error) message.error(error.message)
      }
    } catch (error: any) {
      message.error(error.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="min-h-screen flex">

        <div className="w-1/2 flex items-center justify-center relative">

          <button
            onClick={() => router.back()}
            className="absolute top-6 left-6 flex items-center gap-2 text-[#667085] text-[14px] font-medium hover:text-[#7f56d9] transition-colors cursor-pointer bg-transparent border-none"
          >
            <ArrowLeftOutlined />
            Go back
          </button>

          <Card key={isSignUp ? 'signup' : 'login'} className="w-[360px] !border-0 !mt-12">

            <div className='fd fd-1'>
              <Image src={Logo} alt="logo" className="w-25 mb-7 -m-1" />
            </div>

            <div className='fd fd-3'>
              <Title level={2} className="tracking-[-0.02em]">
                {isSignUp ? "Create an account" : "Log in"}
              </Title>
              {!isSignUp && (
                <span className="w-[360px] h-[24px] font-inter font-normal text-[16px] leading-[24px] tracking-[0] text-[#667085]">
                  Welcome back! Please enter your details.
                </span>
              )}
            </div>

            <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className="!mt-[25px]">

              {isSignUp && (
                <div>
                  <Form.Item label={<span className="text-[#344054] text-[14px] font-medium">Name</span>}>
                    <Controller
                      name="name"
                      control={control}
                      defaultValue=""
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="text"
                          className="h-9"
                          placeholder="Enter your full name"
                          size="large"
                          style={{ borderRadius: 7.5 }}
                        />
                      )}
                    />
                  </Form.Item>
                </div>
              )}

              <div className='fd fd-5'>
                <Form.Item label={<span className="text-[#344054] text-[14px] font-medium">Email</span>}>
                  <Controller
                    name="email"
                    control={control}
                    defaultValue=""
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="email"
                        className="h-9"
                        placeholder="Enter your email"
                        autoComplete="email"
                        size="large"
                        style={{ borderRadius: 7.5 }}
                      />
                    )}
                  />
                </Form.Item>
              </div>

              <div className='fd fd-7'>
                <Form.Item
                  label={<span className="text-[#344054] text-[14px] font-medium">Password</span>}
                  validateStatus={errors.password ? 'error' : ''}
                >
                  <Controller
                    name="password"
                    control={control}
                    defaultValue=""
                    render={({ field }) => (
                      <Input.Password
                        {...field}
                        className="h-9 text-[15px] text-[#344054]"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        size="large"
                        style={{ borderRadius: 7.5 }}
                      />
                    )}
                  />
                </Form.Item>
              </div>

              <div className="flex place-content-between fd fd-9">
                <Form.Item validateStatus={errors.remember ? "error" : ""}>
                  <Controller
                    name="remember"
                    control={control}
                    defaultValue={false}
                    render={({ field }) => (
                      <Checkbox
                        className="text-[15px]"
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      >
                        Remember for 30 days
                      </Checkbox>
                    )}
                  />
                </Form.Item>
                <Link
                  onClick={() => router.push("/login/forgetpassword")}
                  className="font-inter font-medium cursor-pointer hover:underline mt-1 !text-[#7f56d9]"
                >
                  Forgot password
                </Link>
              </div>

              <div className='fd fd-11'>
                <Button
                  color="purple"
                  variant="solid"
                  htmlType="submit"
                  loading={loading}
                  className="w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white"
                >
                  {isSignUp ? "Sign up" : "Sign in"}
                </Button>
              </div>

              <div className='fd fd-12'>
                <Button
                  onClick={signInWithGoogle}
                  className="!h-[36px] bg-white hover:bg-gray-50 border border-gray-300 rounded-lg w-full mt-2 mb-5 flex items-center justify-center gap-2"
                >
                  <Image src={googlepic} alt="google_icon" className="w-5" />
                  Sign in with Google
                </Button>
              </div>

            </Form>

            <div className="text-center fd fd-4">
              <p className="text-[14px]">
                {isSignUp ? (
                  <>
                    <span className="text-[#344054]">Already have an account? </span>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(false)}
                      className="!text-[#7f56d9] font-medium hover:underline cursor-pointer"
                    >
                      Log In
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-[#344054]">Don't have an account? </span>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(true)}
                      className="!text-[#7f56d9] font-medium hover:underline cursor-pointer"
                    >
                      Sign up
                    </button>
                  </>
                )}
              </p>
            </div>

          </Card>
        </div>

        <div key={isSignUp ? 'signup-right' : 'login-right'} className="w-1/2 relative bg-black text-white flex items-center justify-center">

          <Image
            src={isSignUp ? pic2 : pic1}
            alt="bg"
            fill
            className="object-cover opacity-40"
          />

          <div className="relative z-10 max-w-md px-5 flex flex-col items-start text-left">

            <div className='fd fd-2'>
              <Image
                src={starpic}
                alt="star"
                width={40}
                height={40}
                className="mb-6 w-20"
              />
            </div>

            <div className='fd fd-5'>
              <h1 className="text-5xl font-semibold mb-4 leading-tight">
                {isSignUp
                  ? "Build a culture of transparency and trust"
                  : "Your time, managed by you"}
              </h1>
            </div>

            <div className='fd fd-8'>
              <p className="text-gray-300 mb-6 leading-relaxed">
                {isSignUp
                  ? "Empower your managers with clear oversight and your employees with easy access. Transform how your organization handles time-off with a system built for professional standards."
                  : "We've made it easier for you to plan your time. Sign up to manage your personal leave requests, check your remaining balance instantly, and keep your professional journey organized and stress-free"}
              </p>
            </div>

            {/* Real accepted user avatars */}
            <div className="flex justify-center items-center gap-2 fd fd-11">
              <div className="flex -space-x-2">
                {acceptedApps && acceptedApps.length > 0
                  ? acceptedApps.map((app: any) => (
                      <Avatar
                        key={app.id}
                        src={app.avatar_url}
                        size={32}
                        className="!border-2 !border-white"
                      >
                        {app.first_name?.[0]?.toUpperCase()}
                      </Avatar>
                    ))
                  : [1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-400" />
                    ))
                }
              </div>
              <span className="text-sm">Join {(acceptedApps?.length ?? 0) > 0 ? `${acceptedApps!.length}+` : ''} users</span>
            </div>

          </div>
        </div>

      </div>
    </>
  )
}

export default Page
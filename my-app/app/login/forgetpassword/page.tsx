"use client"

import { useState } from 'react'
import { Form, Input, Button, Steps, App as AntApp } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import Image from 'next/image'
import Logo from '../../assets/logopic.png'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { stepItems } from '@/lib/M_data'
import keypic from '../../assets/key.jpg'
import mailpic from '../../assets/mail.jpg'

const schema = yup.object({
  email: yup.string().required('Email is required').email('Invalid email'),
})

type StepType = 'forgot' | 'check-email'

export default function ForgotPasswordPage() {
  const { message } = AntApp.useApp()
  const [step, setStep] = useState<StepType>('forgot')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const { forgotPassword } = useAuth()
  const router = useRouter()
  const {control,handleSubmit,formState: { errors },} = useForm({resolver: yupResolver(schema),})


  const onSubmit = async (values: any) => {
    setLoading(true)
    const { error } = await forgotPassword(values.email)
    setLoading(false)

    if (error) {
      message.error(error.message)
    } else {
      setEmail(values.email)
      setStep('check-email')
    }
  }

  const getCurrentStep = () => {
    if (step === 'forgot') return 0
    if (step === 'check-email') return 1
    return 0
  }

  return (
    <div className="min-h-screen flex flex-col ">
      

      <div className="flex flex-1 ">
        <div className="w-85 px-8 pt-10 bg-gray-50">
        <div className="p-6 fd ">
           <Image src={Logo} alt="logo" className="w-20 -ml-5 -mt-10 mb-8" />
        </div>
          <Steps
            orientation="vertical"
            current={getCurrentStep()}
            items={stepItems}
            className="custom-steps"
          />
        </div>


        <div className="flex-1 flex items-center justify-center bg-white">
          <div key={step} className="w-[320px] animate-fadeIn">
            
            {step === 'forgot' && (
              <div>
              <div>
              <div className="flex flex-col items-center justify-center text-center">
    
              <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center">
              <Image src={keypic} alt="keypic" />
              </div>

                <h2 className="!font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-4 fd fd-3">
                  Forgot password?
                </h2>

                  <p className="text-gray-500 mb-6 fd fd-5">
                  No worries, we'll send you reset instructions.
                 </p>

                 </div>
                </div>
                <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className='fd fd-7'>
                  <Form.Item
                    label={<span className="text-[#344054] text-sm font-medium">Email</span>}
                    validateStatus={errors.email ? 'error' : ''}
                    help={errors.email?.message}
                  >
                    <Controller
                      name="email"
                      control={control}
                      defaultValue=""
                      render={({ field }) => (
                        <Input
                          {...field}
                          placeholder="Enter your email"
                          size="large"
                          style={{ borderRadius: 8 }}
                        />
                      )}
                    />
                  </Form.Item>

                  <Button
                    htmlType="submit"
                    loading={loading}
                    className=" fd fd-9 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white ">
                    Reset password
                  </Button>
                </Form>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-11 mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer">
                  ← Back to log in
                </button>
              </div>
            )}

            
            {step === 'check-email' && (
              <div className="text-center">
                <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center mx-auto">
              <Image src={mailpic} alt="keypic" />
              </div>

                <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-4">
                  Check your email
                </h2>

                <p className="text-gray-400 mb-6 fd fd-5">
                  We sent a reset link to <strong>{email}</strong>
                </p>

                <Button
                  className="fd fd-7 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white "
                  onClick={() => window.open('https://mail.google.com', '_blank')}
                >
                  Open email app
                </Button>

                <p className="text-sm text-gray-500 fd fd-9">
                  Didn’t receive the email?{' '}
                  <button
                    onClick={handleSubmit(onSubmit)}
                    className="text-[#7f56d9] font-medium hover:underline fd fd-11"
                  >
                    Click to resend
                  </button>
                </p>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-13 mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto"
                >
                  ← Back to log in
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
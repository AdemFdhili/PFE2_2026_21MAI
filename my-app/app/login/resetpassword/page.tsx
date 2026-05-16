"use client"
import { useEffect, useState } from 'react'
import { Form, Input, Button, Steps, App as AntApp } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import Image from 'next/image'
import Logo from '../../assets/logopic.png'
import keypic from '../../assets/key.jpg'
import checkpic from '../../assets/check.jpg'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { stepItems } from '@/lib/M_data'

const schema = yup.object({
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Must be at least 8 characters'),
  confirm: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords do not match'),
})

type Step = 'reset' | 'success'

export default function ResetPasswordPage() {
  const { message } = AntApp.useApp()
  const [step, setStep] = useState<Step>('reset')
  const [loading, setLoading] = useState(false)
  const { updatePassword } = useAuth()
  const router = useRouter()
  const { control, handleSubmit, formState: { errors } } = useForm({resolver: yupResolver(schema),})

   useEffect(() => {
  const { data: listener } = supabase.auth.onAuthStateChange(() => {})
  return () => listener.subscription.unsubscribe()
   }, [])

  const getCurrentStep = () => (step === 'reset' ? 2 : 3)

  const onSubmit = async (values: any) => {
    setLoading(true)
    const { error } = await updatePassword(values.password)
    setLoading(false)
    if (error) {
      message.error(error.message)
    } else {
      setStep('success')
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex flex-1">
        <div className="w-85 px-8 pt-10 bg-gray-50">
          <div className="p-6">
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

            {step === 'reset' && (
              <div>
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center">
                    <Image src={keypic} alt="keypic" />
                  </div>
                  <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-2">
                    Set new password
                  </h2>
                  <p className="text-gray-500 mb-6 fd fd-5">
                    Must be at least 8 characters.
                  </p>
                </div>

                <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className='fd fd-7'>
                  <Form.Item
                    label={<span className="text-[#344054] text-sm font-medium">Password</span>}
                    validateStatus={errors.password ? 'error' : ''}
                    help={errors.password?.message}>
                    <Controller
                      name="password"
                      control={control}
                      defaultValue=""
                      render={({ field }) => (
                        <Input.Password
                          {...field}
                          placeholder="••••••••"
                          size="large"
                          style={{ borderRadius: 8 }}
                        />
                      )}
                    />
                  </Form.Item>

                  <Form.Item
                    label={<span className="text-[#344054] text-sm font-medium">Confirm password</span>}
                    validateStatus={errors.confirm ? 'error' : ''}
                    help={errors.confirm?.message}
                  >
                    <Controller
                      name="confirm"
                      control={control}
                      defaultValue=""
                      render={({ field }) => (
                        <Input.Password
                          {...field}
                          placeholder="••••••••"
                          size="large"
                          style={{ borderRadius: 8 }}
                        />
                      )}
                    />
                  </Form.Item>

                  <Button
                    htmlType="submit"
                    loading={loading}
                    className="fd fd-9 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white"
                  >
                    Reset password
                  </Button>
                </Form>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-11 mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer"
                >
                  ← Back to log in
                </button>
              </div>
            )}

            {step === 'success' && (
              <div className="flex flex-col items-center justify-center text-center">
                <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center">
                  <Image src={checkpic} alt="checkpic" />
                </div>
                <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-2">
                  Password reset
                </h2>
                <p className="text-gray-500 mb-6 fd fd-5">
                  Your password has been successfully reset.
                </p>
                <Button
                  className="fd fd-7 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white"
                  onClick={() => router.push('/login')}
                >
                  Continue to dashboard
                </Button>
                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-9 mt-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer"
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
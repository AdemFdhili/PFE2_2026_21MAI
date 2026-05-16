"use client"

import { useState , useEffect} from 'react'
import { Button, Input, Form, Steps, App as AntApp } from 'antd'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import Image from 'next/image'
import Logo from '../../assets/logopic.png'
import mailpic from '../../assets/mail.jpg'
import checkpic from '../../assets/check.jpg' 
import { stepItems_email } from '@/lib/M_data'


type StepType = 'check-email' | 'verify-code' | 'verified'

export default function VerifyPage() {
  const { message } = AntApp.useApp()
  const [step, setStep] = useState<StepType>('check-email')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const { verifyOtp, sendOtp } = useAuth()

  const getCurrentStep = () => {
    if (step === 'check-email') return 0
    if (step === 'verify-code') return 1
    if (step === 'verified')    return 2
    return 0
  }

useEffect(() => {
  if (!email) return
  const send = async () => {
    const { error } = await sendOtp(email)  
    if (error) {
      message.error(error.message)
    } else {
      message.success("Verification code sent!")
    }
  }
  send()
}, [email])

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newCode = [...code]
    newCode[index] = value.slice(-1)
    setCode(newCode)
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus()
    }
  }

  const handleVerify = async () => {
    const token = code.join('')
    if (token.length < 6) {
      message.error('Please enter the full 6-digit code')
      return
    }
    setLoading(true)
    const { error } = await verifyOtp(email, token)
    setLoading(false)
    if (error) {
      message.error(error.message)
    } else {
      setStep('verified')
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
            items={stepItems_email}
            className="custom-steps"
          />
        </div>

        <div className="flex-1 flex items-center justify-center bg-white">
          <div key={step} className="w-[320px] animate-fadeIn">

            {step === 'check-email' && (
              <div className="text-center">
                <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center mx-auto">
                  <Image src={mailpic} alt="mail" />
                </div>

                <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-4">
                  Check your email
                </h2>

                <p className="fd fd-5 text-gray-500 mb-6">
                  We sent a verification code to <strong>{email}</strong>
                </p>

                <Button
                  className="fd fd-7 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white mb-3"
                  onClick={() => setStep('verify-code')}
                >
                  Enter code manually
                </Button>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-9 mt-2 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer"
                >
                  ← Back to log in
                </button>
              </div>
            )}

            {step === 'verify-code' && (
              <div className="text-center">
                <div className="fd fd-1 w-15 h-15 rounded-full bg-purple-100 mb-4 flex items-center justify-center mx-auto">
                  <Image src={mailpic} alt="mail" />
                </div>

                <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-2">
                  Type the code we sent you
                </h2>

                <p className="fd fd-5 text-gray-500 mb-6">
                  We sent a verification code to <strong>{email}</strong>
                </p>

                <div className="flex gap-2 justify-center mb-6">
                  {code.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className="w-11 h-11 text-center text-lg font-bold border-2 border-purple-30 rounded-lg focus:outline-none focus:border-purple-600 text-purple-700 transition-colors"
                    />
                  ))}
                </div>

                <Button
                  loading={loading}
                  className="fd fd-7 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white mb-3"
                  onClick={handleVerify}
                >
                  Verify email
                </Button>

                <p className="fd fd-9 text-sm text-gray-500 mb-2">
                  Didn't receive the email?{' '}
                  <button
                    onClick={async () => {
                     const { error } = await sendOtp(email)
                     if (error) {
                     message.error(error.message)
                     } else {
                     message.success("Code resent!")
                      }
                    }}
                    className="fd fd-11 text-[#7f56d9] font-medium hover:underline cursor-pointer">
                     Click to resend
                    </button>
                </p>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-13 mt-2 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer"
                >
                  ← Back to log in
                </button>
              </div>
            )}

            {step === 'verified' && (
              <div className="text-center">
                <div className="fd fd-1 w-15 h-15 rounded-full bg-green-100 mb-4 flex items-center justify-center mx-auto">
                  <Image src={checkpic} alt="verified" />
                </div>

                <h2 className="fd fd-3 !font-inter !font-semibold !text-[29px] !leading-[30px] !text-[#101828] mb-4">
                  Email verified
                </h2>

                <p className="fd fd-5 text-gray-500 mb-6">
                  Your account has been verified. <br />
                  Click below to log in.
                </p>

                <Button
                  className="fd fd-7 w-full !h-[36px] border-0 rounded-lg !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white mb-3"
                  onClick={() => router.push('/login')}
                >
                  Continue to login
                </Button>

                <p className="fd fd-9 text-sm text-gray-500">
                  Didn't receive the email?{' '}
                  <button className="fd fd-11 text-[#7f56d9] font-medium hover:underline">
                    Click to resend
                  </button>
                </p>

                <button
                  onClick={() => router.push('/login')}
                  className="fd fd-11 mt-2 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mx-auto cursor-pointer"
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
"use client"
import Image from 'next/image'
import homeIcon from '@/app/assets/HomeIcon.png'
import employeeIcon from '@/app/assets/EmployeeIcon.png'
import jobsIcon from '@/app/assets/JobsIcon.png'
import leavesIcon from '@/app/assets/LeavesIcon.png'
import recordingIcon from '@/app/assets/RecordingIcon.png'
import registrationIcon from '@/app/assets/RegistrationsIcon.png'
import {BulbOutlined,TeamOutlined,RiseOutlined,GlobalOutlined,} from '@ant-design/icons'
import vacationIcon from '@/app/assets/vacationIcon.jpg'
import sickIcon from '@/app/assets/sickIcon.jpg'
import casualIcon from '@/app/assets/casualIcon.jpg'
import personalIcon from '@/app/assets/personalIcon.jpg'
import { Avatar } from 'antd'







export const stepItems = [
    {
      title: 'Enter your Email',
      content: 'Please provide your name and email',
      
    },
    {
      title: 'Check your email',
      content: 'Choose a secure password',
    },
    {
      title: 'Set new password',
      content: 'Start collaborating with your team',
    },
    {
      title: 'Continue to Dashboard',
      content: 'Start collaborating with your team',
    },
  ]


  export const stepItems_email = [
  {
    title: 'Check your email',
    content: 'We sent a verification code to your email',
  },
  {
    title: 'Verify Code',
    content: 'Enter the 6-digit code',
  },
  {
    title: 'Continue to login',
    content: 'Your email is verified',
  },
]

export const menuItems = [
  {
    key: '/dashboard/home',
    icon: <Image src={homeIcon} alt="home" className="w-[18px] h-[18px]" />,
    label: 'Home',
    badge: 10,
  },
  {
    key: '/dashboard/registrations',
    icon: <Image src={registrationIcon} alt="registrations" className="w-[17.5px] h-[18px] ml-0.5" />,
    label: 'Registrations',
  },
  {
    key: '/dashboard/leaves',
    icon: <Image src={leavesIcon} alt="leaves" className="w-[17.5px] h-[17px]" />,
    label: 'Leaves',
  },
  {
    key: '/dashboard/employee',
    icon: <Image src={employeeIcon} alt="employee" className="w-[26px] h-[21px] -ml-1.5" />,
    label: 'Employee',
  },
  {
    key: '/dashboard/jobs',
    icon: <Image src={jobsIcon} alt="jobs" className="w-[19.5px] h-[19px]" />,
    label: 'Jobs',
  },
  {
    key: '/dashboard/recordings',
    icon: <Image src={recordingIcon} alt="recordings" className="w-[18px] h-[18px]" />,
    label: 'Recordings',
  },
]

export const statCards = [
  { label: 'Registration requests', value: 43 },
  { label: 'Leave requests', value: 34 },
  { label: 'Job submissions', value: 23 },
]



export const COUNTRIES = [
  { label: '🇺🇸 United States', value: 'United States' },
  { label: '🇬🇧 United Kingdom', value: 'United Kingdom' },
  { label: '🇩🇿 Algeria',        value: 'Algeria' },
  { label: '🇹🇳 Tunisia',        value: 'Tunisia' },
  { label: '🇫🇷 France',         value: 'France' },
  { label: '🇩🇪 Germany',        value: 'Germany' },
  { label: '🇨🇦 Canada',         value: 'Canada' },
  { label: '🇦🇺 Australia',      value: 'Australia' },
  { label: '🇮🇹 Italy',          value: 'Italy' },
  { label: '🇪🇸 Spain',          value: 'Spain' },
  { label: '🇯🇵 Japan',          value: 'Japan' },
  { label: '🇧🇷 Brazil',         value: 'Brazil' },
  { label: '🇮🇳 India',          value: 'India' },
  { label: '🇲🇦 Morocco',        value: 'Morocco' },
  { label: '🇸🇦 Saudi Arabia',   value: 'Saudi Arabia' },
  { label: '🇦🇪 UAE',            value: 'UAE' },
]

export const TIMEZONES = [
  { label: 'Pacific Standard Time (PST) UTC-08:00',  value: 'PST' },
  { label: 'Mountain Standard Time (MST) UTC-07:00', value: 'MST' },
  { label: 'Central Standard Time (CST) UTC-06:00',  value: 'CST' },
  { label: 'Eastern Standard Time (EST) UTC-05:00',  value: 'EST' },
  { label: 'Greenwich Mean Time (GMT) UTC+00:00',    value: 'GMT' },
  { label: 'Central European Time (CET) UTC+01:00',  value: 'CET' },
  { label: 'Arabia Standard Time (AST) UTC+03:00',   value: 'AST' },
]

export const missionCards = [
    { title: 'Innovation', text: 'Pushing boundaries beyond the possible.', iconKey: 'bulb' },
    { title: 'Teamwork', text: 'Success is a collective masterpiece.', iconKey: 'team' },
    { title: 'Growth', text: 'Constant evolution of self and craft.', iconKey: 'rise' },
    { title: 'Impact', text: 'Global reach, personal touch.', iconKey: 'global' },
]
 
export const features = [
    { title: 'Global Impact', text: 'Reach millions of users across 45 countries with every line of code or pixel you ship.', iconKey: 'global' },
    { title: 'Inclusive Culture', text: 'A workspace built on belonging, where every voice is heard and every perspective is valued.', iconKey: 'team' },
    { title: 'Career Growth', text: 'Unlimited learning budgets and clear paths for advancement from day one.', iconKey: 'rise' },
]
 
export const testimonials = [
    {
        name: 'Sarah Jenkins',
        role: 'Senior Designer',
        text: '"The level of creative freedom here is unprecedented. I\'m encouraged to fail fast and learn even faster."',
        avatar: 'https://i.pravatar.cc/48?img=47',
    },
    {
        name: 'Marcus Lin',
        role: 'Lead Engineer',
        text: '"I\'ve never worked with a team that is so technically proficient yet so deeply human and approachable."',
        avatar: 'https://i.pravatar.cc/48?img=12',
    },
]
 
export const renderMissionIcon = (key: string) => {
    const cls = 'text-[#663BBE] text-xl'
    if (key === 'bulb') return <BulbOutlined className={cls} />
    if (key === 'team') return <TeamOutlined className={cls} />
    if (key === 'rise') return <RiseOutlined className={cls} />
    return <GlobalOutlined className={cls} />
}
 
export const renderFeatureIcon = (key: string) => {
    const cls = 'text-[#1D1A22] text-xl'
    if (key === 'global') return <GlobalOutlined className={cls} />
    if (key === 'team') return <TeamOutlined className={cls} />
    return <RiseOutlined className={cls} />
}

export const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  pending:   { color: "gold",  label: "Pending"   },
  accepted:  { color: "green", label: "Accepted"  },
  rejected:  { color: "red",   label: "Rejected"  },
  interview: { color: "blue",  label: "Interview" },
}
 

export const cardThemes = [
    { bg: 'bg-teal-100',   pill: 'bg-teal-200   text-teal-800'   },
    { bg: 'bg-orange-100', pill: 'bg-orange-200 text-orange-800' },
    { bg: 'bg-purple-100', pill: 'bg-purple-200 text-purple-800' },
    { bg: 'bg-blue-100',   pill: 'bg-blue-200   text-blue-800'   },
    { bg: 'bg-pink-100',   pill: 'bg-pink-200   text-pink-800'   },
    { bg: 'bg-yellow-100', pill: 'bg-yellow-200 text-yellow-800' },
]


export const leaveTypeConfig = [
  { key: 'vacation', label: 'Vacation', icon: vacationIcon },
  { key: 'casual',   label: 'Casual',  icon: casualIcon },
  { key: 'personal', label: 'Personal', icon: personalIcon },
  { key: 'sick',     label: 'Sick', icon: sickIcon },
]
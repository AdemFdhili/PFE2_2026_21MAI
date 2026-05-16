import { Button, Typography } from "antd"

const { Text } = Typography

interface ExperienceCardProps {
  role: string
  company: string
  period: string
  link?: string
}

export default function ExperienceCard({ role, company, period, link }: ExperienceCardProps) {
  return (
    <div className="flex flex-col border border-gray-200 rounded-xl bg-white p-5 gap-2">
      <Text strong className="text-base text-gray-900">{role}</Text>
      <Text className="text-sm text-gray-500">{company}</Text>
      <Text className="text-sm text-gray-400 mt-2">{period}</Text>
      <div className="border-t border-gray-100 pt-3 mt-auto">
        <Button
          type="link"
          href={link ?? "#"}
          target="_blank"
          className="p-0 h-auto text-sm font-semibold text-purple-600"
        >
          View project
        </Button>
      </div>
    </div>
  )
}

import { FilePdfOutlined } from "@ant-design/icons"
import { CSSProperties, ReactNode } from "react"

interface DocCardProps {
  name: string
  url: string
  icon?: ReactNode
  style?: CSSProperties
}

export default function DocCard({ name, url, icon, style }: DocCardProps) {
  return (
    <a href={url} target="_blank" rel="noreferrer" style={style} >
        <div className="flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-lg bg-white hover:border-purple-300 transition-colors cursor-pointer w-[420px]">        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-purple-50 flex-shrink-0">
          {icon ?? <FilePdfOutlined className="text-purple-600 text-base" />}
        </div>
        <div>
          <div className="text-sm font-medium text-gray-700">{name}</div>
          <div className="text-sm text-gray-400">100% uploaded</div>
        </div>
      </div>
    </a>
  )
}
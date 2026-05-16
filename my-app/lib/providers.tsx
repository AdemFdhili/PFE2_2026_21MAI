'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App, ConfigProvider } from 'antd'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#7f56d9',
            colorPrimaryHover: '#6941C6',
            borderRadius: 8,
            fontFamily: 'Inter, sans-serif',
          },
          components: {
            Table: {
              headerBg: '#f9fafb',
              headerColor: '#667085',
              headerSplitColor: 'transparent',
              rowSelectedBg: 'transparent',
              rowSelectedHoverBg: 'transparent',
            },
            Tabs: {
              inkBarColor: '#7f56d9',
              itemActiveColor: '#7f56d9',
              itemHoverColor: '#7f56d9',
              itemSelectedColor: '#7f56d9',
            },
            Pagination: {
              itemActiveBg: '#f4f3ff',
            },
            Input: {
              activeBorderColor: '#6941C6',
              hoverBorderColor: '#6941C6',
              activeShadow: '0 0 0 2px rgba(105, 65, 198, 0.15)',
            },
            Checkbox: {
              colorPrimary: '#7f56d9',
              colorPrimaryHover: '#6941C6',
            },
            Spin: {
              colorPrimary: '#7f56d9',
            },
          },
        }}
      >
        <App>
          {children}
        </App>
      </ConfigProvider>
    </QueryClientProvider>
  )
}
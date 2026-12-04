'use client'

import { AntdRegistry } from '@ant-design/nextjs-registry'
import { ConfigProvider, type ThemeConfig } from 'antd'
import type { ReactNode } from 'react'

import { antdTheme } from '@config/theme'

// core-ui's theme (copied, see config/theme.ts), with the reader's flat toolbar buttons and the font of the old design system
const theme: ThemeConfig = {
  ...antdTheme,
  token: {
    ...antdTheme.token,
    fontFamily: 'var(--font-family-base)',
  },
}

const AppProviders = ({ children }: { children: ReactNode }) => (
  <AntdRegistry hashPriority="high">
    <ConfigProvider theme={theme}>{children}</ConfigProvider>
  </AntdRegistry>
)

export default AppProviders

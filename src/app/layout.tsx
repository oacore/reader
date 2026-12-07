import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import AppProviders from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'CORE Reader',
  referrer: 'origin',
  icons: {
    icon: [
      ...['64', '128', '256', '512'].map((size) => ({
        url: `https://core.ac.uk/favicon/favicon-${size}px.png`,
        type: 'image/png',
        sizes: `${size}x${size}`,
      })),
      { url: 'https://core.ac.uk/favicon/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
  },
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en">
    <body suppressHydrationWarning>
      <AppProviders>{children}</AppProviders>
    </body>
  </html>
)

export default RootLayout

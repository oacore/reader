'use client'

import { captureException, withScope } from '@sentry/nextjs'
import dynamic from 'next/dynamic'
import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react'

import { logPageView } from '@utils/analytics'

import type { CoreReaderProps } from './CoreReader'

// PDF.js runs in the browser only
const CoreReader = dynamic(() => import('./CoreReader'), { ssr: false })

type ErrorBoundaryState = { hasError: boolean }

// Reports render errors of the reader to Sentry (was componentDidCatch on the page)
class ReaderErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    withScope((scope) => {
      Object.entries(errorInfo).forEach(([key, value]) => {
        scope.setExtra(key, value)
        scope.setExtra('ssr', false)
      })
      captureException(error)
    })
  }

  render() {
    const { hasError } = this.state
    const { children } = this.props
    return hasError ? null : children
  }
}

const ReaderClient = (props: CoreReaderProps) => {
  useEffect(() => {
    logPageView()
  }, [])

  return (
    <ReaderErrorBoundary>
      <CoreReader {...props} />
    </ReaderErrorBoundary>
  )
}

export default ReaderClient

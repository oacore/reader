import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: '/reader',
  env: {
    SENTRY_DSN: process.env.SENTRY_DSN,
    GA_TRACKING_CODE: process.env.GA_TRACKING_CODE,
    BUILD_TARGET: process.env.BUILD_TARGET,
  },
  turbopack: {
    root: process.cwd(),
  },
}

export default nextConfig

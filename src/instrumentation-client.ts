import { init } from '@sentry/nextjs'

import { beforeSend } from '@config/sentry'

// Sentry in the browser: on only when the build had a SENTRY_DSN (next.config.ts inlines it)
if (process.env.SENTRY_DSN) init({ dsn: process.env.SENTRY_DSN, beforeSend })

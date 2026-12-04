// Sentry on the server: on only when the build had a SENTRY_DSN (next.config.ts inlines it)
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || !process.env.SENTRY_DSN) return
  const { init } = await import('@sentry/nextjs')
  const { beforeSend } = await import('@config/sentry')
  init({ dsn: process.env.SENTRY_DSN, beforeSend })
}

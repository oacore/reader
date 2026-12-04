import type { ErrorEvent, EventHint } from '@sentry/nextjs'

// Groups PDF.js errors as the old Sentry setup did
export const beforeSend = (event: ErrorEvent, hint: EventHint) => {
  const error = hint.originalException
  if (error instanceof Error && error.message) {
    if (error.message.match(/XRef entry/)) event.fingerprint = ['xref']
    if (error.message.match(/Unexpected server response \(.*\) while retrieving PDF/))
      event.fingerprint = ['pdf-network-error']
  }

  return event
}

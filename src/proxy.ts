import { NextResponse, type NextRequest } from 'next/server'

import { buildCsp } from '@config/csp'

// Sets the Content-Security-Policy with a fresh nonce on every page response.
// Next reads the nonce from the request header and puts it on its own scripts.
export const proxy = (request: NextRequest) => {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = buildCsp(nonce)

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)

  return response
}

export const config = {
  matcher: [
    // Pages only: no static files, images or the health check
    {
      source: '/((?!_next/static|_next/image|healthz|favicon|design|static).*)',
      missing: [{ type: 'header', key: 'next-router-prefetch' }],
    },
  ],
}

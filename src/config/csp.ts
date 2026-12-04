/*!
 * Content-Security-Policy
 */
const SELF = "'self'"
const PRODUCTION = '*.core.ac.uk core.ac.uk *.core.preferans.uk core.preferans.uk'

const isProduction = process.env.NODE_ENV === 'production'

/**
 * The App Router streams its data in inline scripts, so production allows
 * them by a per-request nonce (Next adds it to its own scripts, see proxy.ts).
 */
export const buildCsp = (nonce: string): string => {
  const config: Record<string, string[]> = {
    'default-src': [SELF, PRODUCTION],
    // PDF.js sadly uses unsafe-eval (and WebAssembly for some image decoders)
    'script-src': [
      SELF,
      `'nonce-${nonce}'`,
      '*.google-analytics.com',
      "'unsafe-eval'",
      '*.googletagmanager.com',
      '*.cloudflareinsights.com',
    ],
    'worker-src': [SELF, 'blob:'],
    // antd (CSS-in-JS) and Next inject inline styles
    'style-src': [SELF, 'fonts.googleapis.com', 'fonts.gstatic.com', "'unsafe-inline'"],
    'font-src': [SELF, 'data:', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'],
    'img-src': [
      SELF,
      PRODUCTION,
      'data:',
      'blob:',
      // Google Analytics may transport data via image
      '*.google-analytics.com',
      'stats.g.doubleclick.net',
      '*.googletagmanager.com',
      '*.cloudflareinsights.com',
    ],
    'connect-src': ['*'],
  }

  if (!isProduction) {
    // Hot module replacement uses inlined scripts; a nonce turns 'unsafe-inline' off
    config['script-src'] = config['script-src'].filter((v) => !v.startsWith("'nonce-"))
    config['script-src'].push("'unsafe-inline'")
    config['connect-src'].push('localhost:* 127.0.0.1:*')
  }

  return Object.entries(config)
    .map(([directive, value]) => `${directive} ${value.join(' ')}`)
    .join(';')
}

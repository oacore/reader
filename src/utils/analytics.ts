'use client'

import ReactGA from 'react-ga4'

const isProduction = process.env.NODE_ENV === 'production'
let isGAInitialized = false

const initialize = () => {
  if (isGAInitialized || typeof window === 'undefined') return
  if (isProduction && process.env.GA_TRACKING_CODE) {
    // The old top-level `siteSpeedSampleRate` option was never read by react-ga4
    ReactGA.initialize(process.env.GA_TRACKING_CODE)
    isGAInitialized = true
  }
}

export const logPageView = () => {
  initialize()
  if (!isGAInitialized) return

  ReactGA.send({
    hitType: 'Reader',
    page: `Reader. ${window.location.pathname}`,
    title: `Reader. ${window.location.pathname}`,
  })
}

type AnalyticsEvent = {
  category?: string
  action?: string
  value?: number
  nonInteraction?: boolean
}

export const logEvent = ({ category, action, value, nonInteraction = true }: AnalyticsEvent) => {
  initialize()
  if (!isGAInitialized) return

  ReactGA.event({
    category: `Reader. ${category ?? 'Default category'}`,
    action: `Reader. ${action ?? 'Default action'}`,
    label: 'Reader',
    value: value ?? 99,
    nonInteraction: nonInteraction ?? true,
  })
}

export { logTiming } from './timing'

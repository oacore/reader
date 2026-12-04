type Timing = {
  category: string
  variable: string
  value: number
}

// Logged only where the old app had Google Analytics on (production with a GA code)
const isEnabled = process.env.NODE_ENV === 'production' && Boolean(process.env.GA_TRACKING_CODE)

export const logTiming = (options: Timing) => {
  if (!isEnabled) return
   
  console.log(JSON.stringify(options))
}

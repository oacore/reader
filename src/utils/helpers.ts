export const BASE_PATH = '/reader'

/** Adds the app's base path to a public asset path (e.g. `/design/icons.svg`). */
export const getAssetPath = (path: string) => `${BASE_PATH}${path}`

export const addEllipsis = (text: string, max: number) => {
  if (text.length <= max) return text

  return `${text.substring(0, max - 3)}...`
}

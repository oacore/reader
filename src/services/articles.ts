import { captureException, withScope } from '@sentry/nextjs'
import { isAxiosError } from 'axios'
import { cache } from 'react'

import { API } from '@config/axios'
import { logTiming } from '@utils/timing'

export type Repository = {
  id: number | string
  name?: string
  [key: string]: unknown
}

/** The API returns authors as `{ name }` objects (older records may be plain strings). */
export type Author = { name?: string | null } | string

export const getAuthorNames = (authors?: Author[] | null): string[] =>
  (authors ?? [])
    .map((author) => (typeof author === 'string' ? author : author?.name))
    .filter((name): name is string => Boolean(name))

export type ArticleMetadata = {
  id: number | string
  downloadUrl?: string | null
  title?: string | null
  abstract?: string | null
  repositories: Repository
  year?: number | string | null
  authors?: Author[] | null
  oai?: string | null
  subjects?: string[] | null
  datePublished?: string | null
  publisher?: string | null
  [key: string]: unknown
}

/** Request error with the HTTP status of the API response (500 without one). */
export class NetworkError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number) {
    super(message)
    this.name = 'NetworkError'
    this.statusCode = statusCode
  }
}

// Same request and error messages as @oacore/api's getArticleMetadata
export const getArticleMetadata = async (
  id: string
): Promise<[ArticleMetadata, number]> => {
  const url = `/articles/${id}`
  try {
    const response = await API.get<ArticleMetadata>(url)
    return [response.data, response.status]
  } catch (e) {
    const response = isAxiosError(e) ? e.response : undefined
    const message = e instanceof Error ? e.message : String(e)
    let errorMessage
    if (response)
      errorMessage = `Request for GET ${url} failed. Response: ${response.status}, ${response.data}`
    else if (message === 'Network Error')
      errorMessage = `Request GET ${url} failed. You are probably in offline mode.`
    else errorMessage = `Request GET ${url} failed. The original error was: ${message}`

    throw new NetworkError(errorMessage, response?.status || 500)
  }
}

export type ArticleResult = {
  metadata: ArticleMetadata | null
  statusCode: number
}

/**
 * Loads the article like the old getServerSideProps: two attempts, retrying
 * only after a "socket hang up"; errors other than 404 and 410 go to Sentry.
 * Cached per request, so the page and its metadata share one API call.
 */
export const loadArticle = cache(async (pdfId: string): Promise<ArticleResult> => {
  let statusCode = 500
  let metadata: ArticleMetadata | null = null
  let numberOfRetries = 2
  const startTime = Date.now()

  while (numberOfRetries) {
    try {
       
      ;[metadata, statusCode] = await getArticleMetadata(pdfId)
      break
    } catch (e) {
      const error = e as NetworkError
      statusCode = error.statusCode || 500
      numberOfRetries -= 1
      if (![404, 410].includes(error.statusCode)) {
        if (!error.message.includes('socket hang up') || !numberOfRetries) {
          withScope((scope) => {
            // group API errors with the same status code together
            scope.setFingerprint(['api', String(error.statusCode)])
            captureException(error)
          })
          break
        }
      } else break
    }
  }

  logTiming({
    category: 'API calls',
    variable: '/internal/articles/<id>',
    value: Date.now() - startTime,
  })

  return { metadata, statusCode }
})

'use client'

import { captureException, withScope } from '@sentry/nextjs'
import { useEffect, useState, type ReactNode } from 'react'

import { loadPdfjs, pdfjsAssetsUrl, type PDFDocumentProxy, type Pdfjs } from '@lib/pdfjs'
import { useReaderStore } from '@stores/reader'
import { logTiming } from '@utils/analytics'

import LoadingBar from '../loading-bar'
import DocumentPlaceholder from './document-placeholder'
import styles from './styles.module.css'

const redirect = (url: string | null) => {
  if (url) setTimeout(() => window.location.replace(url), 5000)
}

type PdfLoaderProps = {
  url: string | null
  id: number | string | null
  children: (documentProxy: PDFDocumentProxy) => ReactNode
}

const PdfLoader = ({ url, id, children }: PdfLoaderProps) => {
  const [documentProxy, setDocumentProxy] = useState<PDFDocumentProxy | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load document on mount
  useEffect(() => {
    let cancelled = false
    let loadingTask: ReturnType<Pdfjs['getDocument']> | null = null

    const loadPDFDocument = async () => {
      try {
        // it's forbidden to load http content over https, the browser would block it
        if (!url || url.startsWith('http://')) {
          setIsLoading(false)
          redirect(url)
        } else {
          const startTime = Date.now()
          const { pdfjs, viewer } = await loadPdfjs()
          const assets = pdfjsAssetsUrl(pdfjs.version)
          if (cancelled) return
          loadingTask = pdfjs.getDocument({
            url,
            cMapUrl: `${assets}/cmaps/`,
            cMapPacked: true,
            standardFontDataUrl: `${assets}/standard_fonts/`,
            wasmUrl: `${assets}/wasm/`,
          })
          const document = await loadingTask.promise
          if (cancelled) return

          document.getDownloadInfo().then(() => {
            logTiming({
              category: 'API calls',
              variable: '/pdf/download/<id>',
              value: Date.now() - startTime,
            })
          })

          // Bus for all PDF.js events; the link service follows links inside the PDF
          const eventBus = new viewer.EventBus()
          const linkService = new viewer.PDFLinkService({ eventBus })
          useReaderStore.getState().setDocument({ eventBus, linkService })
          setDocumentProxy(document)
        }
      } catch (e) {
        if (cancelled) return
        console.error(`Unable to load PDF document. Redirecting to default browser view. Error: ${e}`)

        // Probably CORS issue. Don't report it.
        if (url && !url.startsWith('https://core.ac.uk/')) {
          withScope((scope) => {
            // group redirection errors together
            scope.setFingerprint(['redirection'])
            captureException(e)
          })
        }

        redirect(url)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    loadPDFDocument()

    return () => {
      cancelled = true
      loadingTask?.destroy()
    }
    // Loads once per page, as before
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (documentProxy) return children(documentProxy)

  return (
    <>
      {isLoading && <LoadingBar fixed />}
      <DocumentPlaceholder>
        {!isLoading && url && (
          <div className={styles.notice}>
            We are not allowed to display external PDFs yet. You will be redirected to the full text document in the
            repository in a few seconds, if not <a href={url}>click here</a>.
          </div>
        )}

        {!isLoading && !url && (
          <div className={styles.notice}>
            We are not allowed to display external PDFs yet. You can check the page:{' '}
            <a href={`https://core.ac.uk/outputs/${id}`}>https://core.ac.uk/outputs/{id}</a>.
          </div>
        )}
      </DocumentPlaceholder>
    </>
  )
}

export default PdfLoader

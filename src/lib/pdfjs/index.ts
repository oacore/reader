'use client'

import type * as PdfjsLib from 'pdfjs-dist'
import type * as PdfjsViewer from 'pdfjs-dist/web/pdf_viewer.mjs'

export type Pdfjs = typeof PdfjsLib
export type PdfjsViewerModule = typeof PdfjsViewer
export type PDFDocumentProxy = PdfjsLib.PDFDocumentProxy
export type PDFViewer = PdfjsViewer.PDFViewer
export type EventBus = PdfjsViewer.EventBus
export type PDFLinkService = PdfjsViewer.PDFLinkService

declare global {
  // pdf_viewer.mjs reads the core library from this global
  var pdfjsLib: Pdfjs | undefined
}

type LoadedPdfjs = {
  pdfjs: Pdfjs
  viewer: PdfjsViewerModule
}

let loading: Promise<LoadedPdfjs> | null = null

/**
 * Loads PDF.js and its viewer components once, in the browser only, with the
 * worker as a separate same-origin file.
 */
export const loadPdfjs = (): Promise<LoadedPdfjs> => {
  loading ??= (async () => {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString()
    globalThis.pdfjsLib = pdfjs
    const viewer = await import('pdfjs-dist/web/pdf_viewer.mjs')
    return { pdfjs, viewer }
  })()

  return loading
}

/** Static data PDF.js loads on demand (character maps, fonts, image decoders). */
export const pdfjsAssetsUrl = (version: string) => `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}`

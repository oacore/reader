'use client'

import { create } from 'zustand'

import type { EventBus, PDFDocumentProxy, PDFLinkService, PDFViewer } from '@lib/pdfjs'
import type { Repository } from '@services/articles'

export type ReaderMetadata = {
  id: number | string | null
  url: string | null
  repositories: Repository | null
  year: number | string | null
  oai: string | null
  abstract: string | null
  title: string | null
}

export type ReaderDocument = {
  linkService: PDFLinkService | null
  eventBus: EventBus | null
  documentProxy: PDFDocumentProxy | null
  viewer: PDFViewer | null
  pagesLoaded: boolean
}

export type ReaderUi = {
  isSidebarOpen: boolean
  isThumbnailSidebarVisible: boolean
  isOutlineSidebarVisible: boolean
  isRelatedPapersScrolled: boolean
  currentPageNumber: number
}

type ReaderState = {
  metadata: ReaderMetadata
  document: ReaderDocument
  ui: ReaderUi
  init: (metadata: ReaderMetadata) => void
  setDocument: (document: Partial<ReaderDocument>) => void
  toggleThumbnailsSidebar: () => void
  toggleOutlineSidebar: () => void
  scrollToRelatedPapers: () => void
  unsetRelatedPapers: () => void
  changeCurrentPageNumber: (currentPageNumber: number) => void
}

const RELATED_PAPERS_HASH = '#related-papers'

const metadataInitialState: ReaderMetadata = {
  id: null,
  url: null,
  repositories: null,
  year: null,
  oai: null,
  abstract: null,
  title: null,
}

const documentInitialState: ReaderDocument = {
  linkService: null,
  eventBus: null,
  documentProxy: null,
  viewer: null,
  pagesLoaded: false,
}

const uiInitialState: ReaderUi = {
  isSidebarOpen: false,
  isThumbnailSidebarVisible: false,
  isOutlineSidebarVisible: false,
  isRelatedPapersScrolled: false,
  currentPageNumber: 1,
}

// One reader per page: the store is set up by CoreReader on mount
export const useReaderStore = create<ReaderState>()((set) => ({
  metadata: metadataInitialState,
  document: documentInitialState,
  ui: uiInitialState,

  init: (metadata) =>
    set({
      metadata,
      document: documentInitialState,
      ui: {
        ...uiInitialState,
        isRelatedPapersScrolled: window.location.hash === RELATED_PAPERS_HASH,
      },
    }),

  setDocument: (document) => set((state) => ({ document: { ...state.document, ...document } })),

  toggleThumbnailsSidebar: () =>
    set(({ ui }) => ({
      ui: {
        ...ui,
        isThumbnailSidebarVisible: !ui.isThumbnailSidebarVisible,
        isOutlineSidebarVisible: false,
        isSidebarOpen: !ui.isThumbnailSidebarVisible,
      },
    })),

  toggleOutlineSidebar: () =>
    set(({ ui }) => ({
      ui: {
        ...ui,
        isOutlineSidebarVisible: !ui.isOutlineSidebarVisible,
        isThumbnailSidebarVisible: false,
        isSidebarOpen: !ui.isOutlineSidebarVisible,
      },
    })),

  scrollToRelatedPapers: () => {
    window.history.pushState(null, '', RELATED_PAPERS_HASH)
    set(({ ui }) => ({ ui: { ...ui, isRelatedPapersScrolled: true } }))
  },

  unsetRelatedPapers: () => {
    if (window.location.hash === RELATED_PAPERS_HASH)
      window.history.pushState(null, '', window.location.pathname + window.location.search)
    set(({ ui }) => ({ ui: { ...ui, isRelatedPapersScrolled: false } }))
  },

  changeCurrentPageNumber: (currentPageNumber) =>
    set(({ ui }) => ({ ui: { ...ui, currentPageNumber } })),
}))

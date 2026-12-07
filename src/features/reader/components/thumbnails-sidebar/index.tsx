'use client'

import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { useReaderStore } from '@stores/reader'

import styles from './styles.module.css'
import Thumbnail from './thumbnail'

const THUMBNAIL_SCROLL_MARGIN = -19

// Scrolls the sidebar when the page's thumbnail is not fully visible
const scrollThumbnailIntoView = (container: HTMLElement, pageNumber: number) => {
  const node = container.querySelector<HTMLElement>(`[data-page-number="${pageNumber}"]`)
  if (!node) return
  const top = node.offsetTop - container.offsetTop
  const isFullyVisible =
    top >= container.scrollTop && top + node.offsetHeight <= container.scrollTop + container.clientHeight
  if (!isFullyVisible) container.scrollTo({ top: top + THUMBNAIL_SCROLL_MARGIN })
}

// Keeps the active page when the pages rotate
const restorePageNumber = (pageNumber: number) => {
  const { viewer } = useReaderStore.getState().document
  if (viewer) viewer.currentPageNumber = pageNumber
}

/** Page thumbnails, rendered with PDF.js when they scroll into view. */
const ThumbnailsSidebar = () => {
  const { documentProxy, linkService, eventBus, isVisible, currentPageNumber } = useReaderStore(
    useShallow((state) => ({
      documentProxy: state.document.documentProxy,
      linkService: state.document.linkService,
      eventBus: state.document.eventBus,
      isVisible: state.ui.isThumbnailSidebarVisible,
      currentPageNumber: state.ui.currentPageNumber,
    }))
  )

  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [pagesRotation, setPagesRotation] = useState(0)
  const [defaultRatio, setDefaultRatio] = useState<number | null>(null)

  useEffect(() => {
    if (!documentProxy) return
    documentProxy
      .getPage(1)
      .then((firstPage) => {
        const viewport = firstPage.getViewport({ scale: 1 })
        setDefaultRatio(viewport.width / viewport.height)
      })
      .catch((reason) => console.error('Unable to initialize thumbnail viewer', reason))
  }, [documentProxy])

  useEffect(() => {
    if (!eventBus) return undefined
    const onRotationChanging = (e: { pagesRotation: number; pageNumber: number }) => {
      setPagesRotation(e.pagesRotation)
      // Ensure that the active page doesn't change during rotation.
      restorePageNumber(e.pageNumber)
    }
    eventBus.on('rotationchanging', onRotationChanging)
    return () => eventBus.off('rotationchanging', onRotationChanging)
  }, [eventBus])

  // Keep the current page's thumbnail in view
  useEffect(() => {
    if (container) scrollThumbnailIntoView(container, currentPageNumber)
  }, [container, currentPageNumber])

  return (
    <div
      ref={setContainer}
      className={styles.thumbnailsView}
      style={{ visibility: isVisible ? 'visible' : 'hidden' }}
    >
      {documentProxy &&
        linkService &&
        defaultRatio &&
        Array.from({ length: documentProxy.numPages }, (_, index) => (
          <Thumbnail
            key={index + 1}
            pageNumber={index + 1}
            documentProxy={documentProxy}
            linkService={linkService}
            pagesRotation={pagesRotation}
            defaultRatio={pagesRotation % 180 === 0 ? defaultRatio : 1 / defaultRatio}
            isSelected={currentPageNumber === index + 1}
            root={container}
          />
        ))}
    </div>
  )
}

export default ThumbnailsSidebar

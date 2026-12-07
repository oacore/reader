'use client'

import { ConfigProvider, Input } from 'antd'
import { useEffect, useReducer, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'

import Icon from '@components/Icon'
import type { PDFViewer } from '@lib/pdfjs'
import { useReaderStore } from '@stores/reader'
import { logEvent } from '@utils/analytics'

import ReaderButton from '../button'
import { toolbarButtonTheme } from '../button/theme'
import styles from './styles.module.css'

const MIN_SCALE = 0.1
const MAX_SCALE = 10.0
const DEFAULT_SCALE_DELTA = 1.1

// PDF.js's viewer is an imperative object: handlers change it through the store
const pdfViewer = () => useReaderStore.getState().document.viewer as PDFViewer

const Toolbar = ({ viewer }: { viewer: PDFViewer }) => {
  const { eventBus, currentPageNumber, changeCurrentPageNumber, scrollToRelatedPapers, unsetRelatedPapers } = useReaderStore(
    useShallow((state) => ({
      eventBus: state.document.eventBus,
      currentPageNumber: state.ui.currentPageNumber,
      changeCurrentPageNumber: state.changeCurrentPageNumber,
      scrollToRelatedPapers: state.scrollToRelatedPapers,
      unsetRelatedPapers: state.unsetRelatedPapers,
    }))
  )

  const [readPosition, setReadPosition] = useState(0)
  const [relatedPapersClicked, setRelatedPapersClicked] = useState<boolean | null>(null)
  // Re-render after zooming, so the zoom buttons read the new scale
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0)
  const toolbarRef = useRef<HTMLDivElement>(null)

  const zoomIn = () => {
    const viewer = pdfViewer()
    let newScale = Number((viewer.currentScale * DEFAULT_SCALE_DELTA).toFixed(2))
    newScale = Math.ceil(newScale * 10) / 10
    newScale = Math.min(MAX_SCALE, newScale)
    viewer.currentScaleValue = String(newScale)
  }

  const zoomOut = () => {
    const viewer = pdfViewer()
    let newScale = Number((viewer.currentScale / DEFAULT_SCALE_DELTA).toFixed(2))
    newScale = Math.floor(newScale * 10) / 10
    newScale = Math.max(MIN_SCALE, newScale)
    viewer.currentScaleValue = String(newScale)
  }

  useEffect(() => {
    if (!eventBus) return undefined
    // Old behaviour kept: the "related papers" state is read once, on mount,
    // and is cleared from the second page change on
    const { isRelatedPapersScrolled } = useReaderStore.getState().ui
    let hasChangedPage = false

    const onPageChange = () => {
      if (isRelatedPapersScrolled && hasChangedPage) unsetRelatedPapers()
      hasChangedPage = true
    }
    eventBus.on('pagechanging', onPageChange)

    return () => eventBus.off('pagechanging', onPageChange)
  }, [eventBus, unsetRelatedPapers])

  useEffect(() => {
    const scroller = toolbarRef.current?.parentNode as HTMLElement | null
    if (relatedPapersClicked === null || !scroller) return

    if (relatedPapersClicked) {
      setReadPosition(scroller.scrollTop)
      scrollToRelatedPapers()
    } else {
      scroller.scroll({ left: 0, top: readPosition + 1000, behavior: 'auto' })

      // needs to be within timeout otherwise events
      // get merged and everything is scrolled smoothly not only last 900px
      setTimeout(() => scroller.scroll({ left: 0, top: readPosition, behavior: 'smooth' }), 50)
      unsetRelatedPapers()
    }
    // Runs when the button toggles, as before
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relatedPapersClicked])

  const handleBlurInput = (value: string) => {
    const viewer = pdfViewer()
    const pageNumber = Number.parseInt(value, 10) || viewer.currentPageNumber

    if (pageNumber < 1 || pageNumber > viewer.pagesCount) changeCurrentPageNumber(viewer.currentPageNumber)

    viewer.currentPageNumber = pageNumber
    changeCurrentPageNumber(pageNumber)
  }

  return (
    <ConfigProvider theme={toolbarButtonTheme}>
      <div className={styles.pdfToolbar} ref={toolbarRef}>
        <div className={styles.pdfRelatedPapers}>
          <ReaderButton
            title="Show related papers"
            onClick={() => {
              setRelatedPapersClicked((clicked) => !clicked)
              logEvent({ category: 'toolbar', action: 'related papers click' })
            }}
          >
            {!relatedPapersClicked ? 'Related papers' : 'Back to reading'}
          </ReaderButton>
        </div>
        <div className={styles.pdfPreferences}>
          <ReaderButton
            title="Rotate"
            onClick={() => {
              const delta = 90
              const viewer = pdfViewer()
              viewer.pagesRotation = (viewer.pagesRotation + 360 + delta) % 360

              // important to rerender otherwise page becomes slightly
              // blurred until scroll event occurs
              viewer.update()
              logEvent({ category: 'toolbar', action: 'rotate' })
            }}
          >
            <Icon name="format-rotate-90" alt="Rotate" />
          </ReaderButton>
          <ReaderButton
            title="Zoom in"
            disabled={Number(viewer.currentScaleValue) >= MAX_SCALE}
            onClick={() => {
              zoomIn()
              forceUpdate()
              pdfViewer().update()
              logEvent({ category: 'toolbar', action: 'zoom in' })
            }}
          >
            <Icon name="magnify-plus-outline" alt="Zoom in" />
          </ReaderButton>
          <ReaderButton
            title="Zoom out"
            disabled={Number(viewer.currentScaleValue) <= MIN_SCALE}
            onClick={() => {
              zoomOut()
              forceUpdate()
              pdfViewer().update()
              logEvent({ category: 'toolbar', action: 'zoom out' })
            }}
          >
            <Icon name="magnify-minus-outline" alt="Zoom out" />
          </ReaderButton>
        </div>
        <div className={styles.pdfPagination}>
          <ReaderButton
            title="Previous page"
            disabled={viewer.currentPageNumber <= 1}
            onClick={() => {
              logEvent({ category: 'toolbar', action: 'prev page' })
              const viewer = pdfViewer()
              viewer.currentPageNumber -= 1
              changeCurrentPageNumber(viewer.currentPageNumber)
            }}
          >
            <Icon name="chevron-left" alt="Previous page" />
          </ReaderButton>
          <div className={styles.pagination}>
            <Input
              id="page-number"
              aria-label="Page number"
              variant="borderless"
              type="text"
              className={styles.inputChangePageNumber}
              name="page-number"
              value={currentPageNumber}
              onChange={(e) => {
                if (e.target.value === '') return
                const pageNumber = Number(e.target.value)
                if (Number.isNaN(pageNumber) || pageNumber > viewer.pagesCount) return

                changeCurrentPageNumber(pageNumber)
                logEvent({ category: 'toolbar', action: 'change page number' })
              }}
              onFocus={(e) => e.target.select()}
              onBlur={(e) => handleBlurInput(e.target.value)}
            />{' '}
            / <span className={styles.pagesCount}>{viewer.pagesCount}</span>
          </div>
          <ReaderButton
            title="Next page"
            disabled={viewer.currentPageNumber >= viewer.pagesCount}
            onClick={() => {
              logEvent({ category: 'toolbar', action: 'next page' })
              const viewer = pdfViewer()
              viewer.currentPageNumber += 1
              changeCurrentPageNumber(viewer.currentPageNumber)
            }}
          >
            <Icon name="chevron-right" alt="Next page" />
          </ReaderButton>
        </div>
      </div>
    </ConfigProvider>
  )
}

export default Toolbar

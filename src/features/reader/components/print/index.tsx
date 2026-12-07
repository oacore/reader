'use client'

import classNames from 'classnames'
import { useEffect, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { useShallow } from 'zustand/react/shallow'

import Icon from '@components/Icon'
import type { PDFDocumentProxy } from '@lib/pdfjs'
import { useReaderStore } from '@stores/reader'
import { logEvent } from '@utils/analytics'

import ReaderButton from '../button'
import LoadingBar from '../loading-bar'
import styles from './styles.module.css'

// The size of the canvas in pixels for printing.
const PRINT_RESOLUTION = 150
const PRINT_UNITS = PRINT_RESOLUTION / 72.0
// PDF points to CSS pixels (PDF.js's PixelsPerInch.PDF_TO_CSS_UNITS, was CSS_UNITS)
const CSS_UNITS = 96.0 / 72.0

const PAGE_STYLE = `
  *,
  html {
    box-sizing: border-box;
  }
  *, *:before, *:after {
    box-sizing: inherit;
  }

  @page {
    margin: 0;
    size: auto;
  }

  body, html {
    margin: 0;
    padding: 0;
    width: 100%;
    display: block;
  }

  #pdf-print-container {
    display: block;
  }

  #pdf-print-container > div {
    display: flex;
    flex-direction: column;
    height: 100%;
    align-items: center;
    justify-content: center;
    page-break-after: always;
    page-break-inside: avoid;
  }

  #pdf-print-container > div > img {
    max-width: 100%;
    max-height: 100%;
  }
`

type PageSize = { width: number; height: number; rotation: number }

// Page sizes at scale 1 with the viewer's rotation (was PDFViewer.getPagesOverview)
const getPagesOverview = async (documentProxy: PDFDocumentProxy, pagesRotation: number) => {
  const sizes: PageSize[] = []
  for (let pageNumber = 1; pageNumber <= documentProxy.numPages; pageNumber += 1) {
     
    const page = await documentProxy.getPage(pageNumber)
    const rotation = (page.rotate + pagesRotation) % 360
    const viewport = page.getViewport({ scale: 1, rotation })
    sizes.push({ width: viewport.width, height: viewport.height, rotation })
  }
  return sizes
}

const Print = ({ className }: { className?: string }) => {
  const { viewer, documentProxy, pagesLoaded } = useReaderStore(
    useShallow((state) => ({
      viewer: state.document.viewer,
      documentProxy: state.document.documentProxy,
      pagesLoaded: state.document.pagesLoaded,
    }))
  )

  const [progress, setProgress] = useState({ currentPage: 0, pageCount: 0 })
  const printContainer = useRef<HTMLDivElement>(null)
  // canvas used for temporary rendering of individual PDF pages; every page
  // is then converted to an image and the canvas is reused
  const scratchCanvas = useRef<HTMLCanvasElement | null>(null)
  const printRejected = useRef(false)

  useEffect(() => {
    // Suppress the print shortcut and the global print function
    // TODO: Allow shortcut for print
    const originalPrintFunction = window.print
    const suppressPrintShortcut = (e: KeyboardEvent) => {
      // Intercept Cmd/Ctrl + P in all browsers.
      // Also intercept Cmd/Ctrl + Shift + P in Chrome and Opera
      const win = window as Window & { chrome?: unknown; opera?: unknown }
      if (
        e.keyCode === /* P= */ 80 &&
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        (!e.shiftKey || win.chrome || win.opera)
      ) {
        console.warn('Shortcut for printing is currently not allowed.')
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }

    window.addEventListener('keydown', suppressPrintShortcut)
    window.print = () => {
      console.warn('Global print is not allowed')
    }

    return () => {
      window.removeEventListener('keydown', suppressPrintShortcut)
      window.print = originalPrintFunction
    }
  }, [])

  const renderPage = async (proxy: PDFDocumentProxy, pageNumber: number, size: PageSize) => {
    scratchCanvas.current ??= document.createElement('canvas')
    const canvas = scratchCanvas.current
    canvas.width = Math.floor(size.width * PRINT_UNITS)
    canvas.height = Math.floor(size.height * PRINT_UNITS)

    // The physical size of the img as specified by the PDF document.
    const width = `${Math.floor(size.width * CSS_UNITS)}px`
    const height = `${Math.floor(size.height * CSS_UNITS)}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not supported')
    ctx.save()
    ctx.fillStyle = 'rgb(255, 255, 255)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.restore()

    const pdfPage = await proxy.getPage(pageNumber)
    await pdfPage.render({
      canvas,
      canvasContext: ctx,
      transform: [PRINT_UNITS, 0, 0, PRINT_UNITS, 0, 0],
      viewport: pdfPage.getViewport({ scale: 1, rotation: size.rotation }),
      intent: 'print',
    }).promise

    return { width, height }
  }

  // convert canvas to image
  const appendRenderedPage = (printItem: { width: string; height: string }) => {
    const canvas = scratchCanvas.current as HTMLCanvasElement
    const wrapper = document.createElement('div')
    const img = document.createElement('img')

    img.style.width = printItem.width
    img.style.height = printItem.height

    const loaded = new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })

    canvas.toBlob((blob) => {
      if (blob) img.src = URL.createObjectURL(blob)
    })

    wrapper.appendChild(img)
    printContainer.current?.appendChild(wrapper)
    return loaded
  }

  const onBeforePrint = async () => {
    if (!viewer || !documentProxy) return
    printRejected.current = false

    const pagesOverview = await getPagesOverview(documentProxy, viewer.pagesRotation)
    const pageCount = pagesOverview.length
    const isEqualSize = pagesOverview.every(
      (size) => size.width === pagesOverview[0].width && size.height === pagesOverview[0].height
    )
    if (!isEqualSize) console.warn('Not all pages have the same size. The printed result may be incorrect!')

    // render every page to the temporary canvas, one after another
    for (let currentPage = 0; currentPage < pageCount; currentPage += 1) {
      if (printRejected.current) throw new Error('Printing was cancelled')
       
      const printItem = await renderPage(documentProxy, currentPage + 1, pagesOverview[currentPage])
       
      await appendRenderedPage(printItem)
      setProgress({ currentPage: currentPage + 1, pageCount })
    }
  }

  const onAfterPrint = () => {
    // remove all temporary rendered pages
    printContainer.current?.replaceChildren()
    setProgress({ currentPage: 0, pageCount: 0 })
  }

  const handlePrint = useReactToPrint({
    contentRef: printContainer,
    onBeforePrint,
    onAfterPrint,
    // TODO: consider to show some warning to user that print wasn't successful
    onPrintError: onAfterPrint,
    ignoreGlobalStyles: true,
    pageStyle: PAGE_STYLE,
  })

  const isPrinting = progress.currentPage !== progress.pageCount

  return (
    <>
      {isPrinting && <LoadingBar fixed />}
      <div id="pdf-print-container" ref={printContainer} className={styles.printContainer} />
      <ReaderButton
        title={isPrinting ? 'Cancel print' : 'Print document'}
        color={isPrinting ? 'primary' : 'default'}
        className={classNames(isPrinting && styles.printActive, className)}
        disabled={!pagesLoaded}
        onClick={() => {
          if (isPrinting) {
            printRejected.current = true
          } else {
            handlePrint()
            logEvent({ category: 'app bar', action: 'printing file' })
          }
        }}
      >
        {isPrinting ? <Icon name="printer-off" alt="Cancel print" /> : <Icon name="printer" alt="Print document" />}
      </ReaderButton>
    </>
  )
}

export default Print

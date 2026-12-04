'use client'

import classNames from 'classnames'
import { memo, useEffect, useRef, useState } from 'react'

import type { PDFDocumentProxy, PDFLinkService } from '@lib/pdfjs'

import styles from './styles.module.css'

// Thumbnail canvas width in CSS pixels (as in the old PDFThumbnailView)
const THUMBNAIL_WIDTH = 300

type ThumbnailProps = {
  pageNumber: number
  documentProxy: PDFDocumentProxy
  linkService: PDFLinkService
  pagesRotation: number
  /** width / height of the first page, for the placeholder before rendering */
  defaultRatio: number
  isSelected: boolean
  root: HTMLElement | null
}

const Thumbnail = memo(
  ({ pageNumber, documentProxy, linkService, pagesRotation, defaultRatio, isSelected, root }: ThumbnailProps) => {
    const ref = useRef<HTMLAnchorElement>(null)
    const [isVisible, setIsVisible] = useState(false)
    const [image, setImage] = useState<{ src: string; ratio: number } | null>(null)

    // Render once the thumbnail scrolls into the sidebar
    useEffect(() => {
      const node = ref.current
      if (!node) return undefined
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setIsVisible(true)
            observer.disconnect()
          }
        },
        { root, rootMargin: '200px 0px' }
      )
      observer.observe(node)
      return () => observer.disconnect()
    }, [root])

    useEffect(() => {
      if (!isVisible) return undefined
      let cancelled = false
      let renderTask: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | null = null

      const render = async () => {
        const page = await documentProxy.getPage(pageNumber)
        if (cancelled) return
        const rotation = (page.rotate + pagesRotation) % 360
        const unscaled = page.getViewport({ scale: 1, rotation })
        const outputScale = Math.min(window.devicePixelRatio || 1, 2)
        const viewport = page.getViewport({ scale: (THUMBNAIL_WIDTH / unscaled.width) * outputScale, rotation })

        const canvas = document.createElement('canvas')
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        const ctx = canvas.getContext('2d', { alpha: false })
        if (!ctx) return

        renderTask = page.render({ canvas, canvasContext: ctx, viewport })
        await renderTask.promise
        if (cancelled) return
        setImage({ src: canvas.toDataURL(), ratio: viewport.width / viewport.height })
        canvas.width = 0
        canvas.height = 0
      }

      render().catch((error) => {
        if (!cancelled) console.error('Unable to render thumbnail', error)
      })

      return () => {
        cancelled = true
        renderTask?.cancel()
      }
    }, [isVisible, documentProxy, pageNumber, pagesRotation])

    return (
      <a
        ref={ref}
        href={linkService.getAnchorUrl(`#page=${pageNumber}`)}
        title={`Page ${pageNumber}`}
        onClick={(e) => {
          e.preventDefault()
          linkService.page = pageNumber
        }}
      >
        <div
          className={classNames(styles.thumbnail, isSelected && styles.selected)}
          data-page-number={pageNumber}
          data-loaded={image ? true : undefined}
        >
          <div className={styles.thumbnailSelectionRing} style={image ? undefined : { aspectRatio: defaultRatio }}>
            {image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={styles.thumbnailImage} src={image.src} alt={`Thumbnail of Page ${pageNumber}`} />
            )}
          </div>
        </div>
      </a>
    )
  }
)

Thumbnail.displayName = 'Thumbnail'

export default Thumbnail

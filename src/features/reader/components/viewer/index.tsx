'use client'

import { useEffect, useRef, useState } from 'react'

import { loadPdfjs, type PDFDocumentProxy, type PDFViewer } from '@lib/pdfjs'
import { fetchDataProvider, type DataProvider, type Member } from '@services/dataProviders'
import { useReaderStore } from '@stores/reader'

import { checkType, debounce } from '../../utils/helpers'
import DataProviderLogo from '../logo'
import stylesMain from '../main-area/styles.module.css'
import Recommender from '../recommender'
import Toolbar from '../toolbar'
import styles from './styles.module.css'

type ViewerProps = {
  documentProxy: PDFDocumentProxy
  members: Member[]
}

const Viewer = ({ documentProxy, members }: ViewerProps) => {
  const metadata = useReaderStore((state) => state.metadata)
  const containerNode = useRef<HTMLDivElement>(null)
  const viewerNode = useRef<HTMLDivElement>(null)
  const [pdfViewer, setPdfViewer] = useState<PDFViewer | null>(null)
  const [toolbarEnabled, setToolbarEnabled] = useState(false)
  const [metadataContainerWidth, setMetadataContainerWidth] = useState<number | null>(null)
  const [dataProvider, setDataProvider] = useState<DataProvider>({})

  useEffect(() => {
    const repositoryId = metadata.repositories?.id
    if (repositoryId === undefined) return
    fetchDataProvider(repositoryId)
      .then(setDataProvider)
      .catch((error) => console.error('Error retrieving the data provider:', error))
  }, [metadata.repositories?.id])

  useEffect(() => {
    const { eventBus, linkService, setDocument } = {
      ...useReaderStore.getState().document,
      setDocument: useReaderStore.getState().setDocument,
    }
    if (!eventBus || !linkService || !containerNode.current || !viewerNode.current) return undefined

    const container = containerNode.current
    const viewerElement = viewerNode.current
    let viewer: PDFViewer | null = null
    let cancelled = false

    const firstPageWidth = () => viewer?.getPageView(0)?.width ?? null

    const handleResizeEvent = debounce(() => {
      if (!viewer) return
      viewer.currentScaleValue = 'auto'
      viewer.update()
      setMetadataContainerWidth(firstPageWidth())
    })

    const onPagesLoaded = () => {
      setMetadataContainerWidth(firstPageWidth())
      setDocument({ pagesLoaded: true })
    }

    const onPagesInit = () => {
      if (!viewer) return
      viewer.currentScaleValue = 'auto'
      viewer.update()
      setToolbarEnabled(true)
    }

    loadPdfjs().then(({ viewer: viewerModule }) => {
      if (cancelled) return
      viewer = new viewerModule.PDFViewer({
        container,
        viewer: viewerElement,
        eventBus,
        linkService,
      })

      eventBus.on('pagesinit', onPagesInit)
      eventBus.on('pagesloaded', onPagesLoaded)

      linkService.setViewer(viewer)
      viewer.setDocument(documentProxy)
      linkService.setDocument(documentProxy)

      setDocument({ viewer, documentProxy })
      setPdfViewer(viewer)
      window.addEventListener('resize', handleResizeEvent)
    })

    return () => {
      cancelled = true
      eventBus.off('pagesinit', onPagesInit)
      eventBus.off('pagesloaded', onPagesLoaded)
      window.removeEventListener('resize', handleResizeEvent)
      viewer?.setDocument(null)
    }
  }, [documentProxy])

  const memberType = checkType(dataProvider.id, members)
  const checkBillingType = memberType?.billing_type === 'supporting' || memberType?.billing_type === 'sustaining'

  return (
    // PDF.js requires the container to be absolutely positioned (main-area styles)
    <div className={stylesMain.pdfContainer} ref={containerNode}>
      {metadataContainerWidth &&
        (checkBillingType ? (
          <div className={styles.pdfMetadata}>
            <header className={styles.header}>
              <DataProviderLogo alt="logo" imageSrc={dataProvider.logoBase64} size="lg" />
              <div className={styles.headerInfo}>
                <h5 className={styles.headerInfoCaption}>
                  <a
                    href="https://core.ac.uk/membership"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.headerInfoCaptionLink}
                  >
                    {memberType?.billing_type ? `${memberType?.billing_type} member` : `Not a member yet`}
                  </a>
                </h5>
                <h1 className={styles.headerInfoTitle}>{dataProvider.institution}</h1>
                <span className={styles.subHeaderInfo}>{metadata.repositories?.name || ''}</span>
              </div>
            </header>
            <div className={styles.subHeader}>
              <span className={styles.subTitle}>{metadata.title}</span>
              <span className={styles.subYear}>{metadata.year}</span>
            </div>
          </div>
        ) : (
          <div className={styles.pdfMetadataNone} style={{ width: metadataContainerWidth }}>
            <div />
            <div>
              {metadata.repositories?.name || ''}
              <b>{metadata.year}</b>
            </div>
          </div>
        ))}
      <div ref={viewerNode} className="pdfViewer" />
      {toolbarEnabled && metadataContainerWidth && <Recommender containerWidth={metadataContainerWidth} />}
      {toolbarEnabled && pdfViewer && <Toolbar viewer={pdfViewer} />}
    </div>
  )
}

export default Viewer

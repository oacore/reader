'use client'

import classNames from 'classnames'

import type { Member } from '@services/dataProviders'
import { useReaderStore } from '@stores/reader'

import OutlineSidebar from '../outline-sidebar'
import PdfLoader from '../pdf-loader/pdf-loader'
import ThumbnailSidebar from '../thumbnails-sidebar'
import Viewer from '../viewer'
import styles from './styles.module.css'

const MainArea = ({ members }: { members: Member[] }) => {
  const isSidebarOpen = useReaderStore((state) => state.ui.isSidebarOpen)
  const hasDocument = useReaderStore((state) => Boolean(state.document.documentProxy))
  const url = useReaderStore((state) => state.metadata.url)
  const id = useReaderStore((state) => state.metadata.id)

  return (
    <div className={classNames(styles.mainArea, isSidebarOpen && styles.sidebarOpen)}>
      <div className={styles.sidebar}>
        {hasDocument && <ThumbnailSidebar />}
        {hasDocument && <OutlineSidebar />}
      </div>
      <PdfLoader url={url} id={id}>
        {(documentProxy) => <Viewer documentProxy={documentProxy} members={members} />}
      </PdfLoader>
    </div>
  )
}

export default MainArea

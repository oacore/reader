'use client'

import classNames from 'classnames'
import { useShallow } from 'zustand/react/shallow'

import type { Member } from '@services/dataProviders'
import { useReaderStore } from '@stores/reader'

import OutlineSidebar from '../outline-sidebar'
import PdfLoader from '../pdf-loader/pdf-loader'
import ThumbnailSidebar from '../thumbnails-sidebar'
import Viewer from '../viewer'
import styles from './styles.module.css'

const MainArea = ({ members }: { members: Member[] }) => {
  const { isSidebarOpen, hasDocument, url, id } = useReaderStore(
    useShallow((state) => ({
      isSidebarOpen: state.ui.isSidebarOpen,
      hasDocument: Boolean(state.document.documentProxy),
      url: state.metadata.url,
      id: state.metadata.id,
    }))
  )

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

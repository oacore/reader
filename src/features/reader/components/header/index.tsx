'use client'

import { ConfigProvider } from 'antd'
import classNames from 'classnames'
import { useShallow } from 'zustand/react/shallow'

import Icon from '@components/Icon'
import { useReaderStore } from '@stores/reader'
import { logEvent } from '@utils/analytics'

import ReaderButton from '../button'
import { menuButtonTheme } from '../button/theme'
import DownloadFile from '../downloader'
import Print from '../print'
import styles from './styles.module.css'

// Open sidebar: brand-coloured icon only, no background (as in the old app bar)
const activeStyle = { color: 'var(--primary)' }

const Header = () => {
  const { metadataId, isOutlineSidebarVisible, isThumbnailSidebarVisible, toggleOutlineSidebar, toggleThumbnailsSidebar } = useReaderStore(
    useShallow((state) => ({
      metadataId: state.metadata.id,
      isOutlineSidebarVisible: state.ui.isOutlineSidebarVisible,
      isThumbnailSidebarVisible: state.ui.isThumbnailSidebarVisible,
      toggleOutlineSidebar: state.toggleOutlineSidebar,
      toggleThumbnailsSidebar: state.toggleThumbnailsSidebar,
    }))
  )

  const handleRedirection = () => {
    const coreHostname = 'core.ac.uk'
    const pdfSuffix = `display/${metadataId}`
    if (window.location.hostname === coreHostname) window.location.pathname = pdfSuffix
    else window.location.href = `https://${coreHostname}/${pdfSuffix}`
  }

  return (
    <ConfigProvider theme={menuButtonTheme}>
      <header className={styles.appBar}>
        <div className={styles.item}>
          <ReaderButton
            title="Show outline"
            style={isOutlineSidebarVisible ? activeStyle : undefined}
            onClick={() => {
              toggleOutlineSidebar()
              logEvent({ category: 'app bar', action: 'show outline' })
            }}
          >
            <Icon name="file-document" alt="Show outline" />
          </ReaderButton>
          <ReaderButton
            title="Show thumbnails"
            style={isThumbnailSidebarVisible ? activeStyle : undefined}
            onClick={() => {
              toggleThumbnailsSidebar()
              logEvent({ category: 'app bar', action: 'show thumbnails' })
            }}
          >
            <Icon name="view-grid" alt="Show thumbnails" />
          </ReaderButton>
        </div>
        <div className={classNames(styles.item, styles.itemCenter)}>
          <ReaderButton
            title="Redirect to CORE metadata page"
            disabled={metadataId === null}
            onClick={handleRedirection}
          >
            <Icon name="core-symbol" alt="CORE" />
          </ReaderButton>
        </div>
        <div className={classNames(styles.item, styles.itemRight)}>
          <DownloadFile />
          <Print />
        </div>
      </header>
    </ConfigProvider>
  )
}

export default Header

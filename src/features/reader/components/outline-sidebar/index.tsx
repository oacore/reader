'use client'

import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { useReaderStore } from '@stores/reader'

import OutlineGroup, { type OutlineNode } from './outline-renderer'
import styles from './styles.module.css'

const OutlineSidebar = () => {
  const { documentProxy, linkService, isVisible, scrollToRelatedPapers } = useReaderStore(
    useShallow((state) => ({
      documentProxy: state.document.documentProxy,
      linkService: state.document.linkService,
      isVisible: state.ui.isOutlineSidebarVisible,
      scrollToRelatedPapers: state.scrollToRelatedPapers,
    }))
  )

  const [outline, setOutline] = useState<OutlineNode[] | null>(null)
  const [isOutlineLoading, setIsOutlineLoading] = useState(true)

  useEffect(() => {
    documentProxy?.getOutline().then((documentOutline) => {
      setOutline(documentOutline as OutlineNode[] | null)
      setIsOutlineLoading(false)
    })
  }, [documentProxy])

  const hasOutline = Boolean(outline && outline.length)
  // "Related papers" always closes the list
  const finalOutline: OutlineNode[] = [
    ...(outline || []),
    { onClick: scrollToRelatedPapers, title: 'Related papers', items: [] },
  ]

  return (
    <div className={styles.outlineView} style={{ visibility: isVisible ? 'visible' : 'hidden' }}>
      {isOutlineLoading || !linkService ? (
        <div className={styles.outlineLoading}>
          <h5>Outline is loading currently</h5>
        </div>
      ) : (
        <>
          {!hasOutline && (
            <div className={styles.missingOutline}>Document outline is not available for this moment.</div>
          )}
          <OutlineGroup isExpanded linkService={linkService} outline={finalOutline} />
        </>
      )}
    </div>
  )
}

export default OutlineSidebar

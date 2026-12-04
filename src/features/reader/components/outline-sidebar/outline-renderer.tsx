'use client'

import classNames from 'classnames'
import { useState } from 'react'

import Icon from '@components/Icon'
import type { PDFLinkService } from '@lib/pdfjs'

import styles from './styles.module.css'

export type OutlineNode = {
  title: string
  dest?: string | unknown[] | null
  items: OutlineNode[]
  onClick?: () => void
}

type OutlineGroupProps = {
  outline: OutlineNode[]
  linkService: PDFLinkService
  isExpanded: boolean
}

const OutlineGroup = ({ outline, linkService, isExpanded }: OutlineGroupProps) => (
  <ol className={classNames(styles.outlineGroup, isExpanded && styles.expanded)}>
    {outline.map((item, index) => (
       
      <OutlineItem key={index} item={item} linkService={linkService} isExpanded={isExpanded} />
    ))}
  </ol>
)

type OutlineItemProps = {
  item: OutlineNode
  linkService: PDFLinkService
  isExpanded: boolean
}

const OutlineItem = ({ isExpanded, item, linkService }: OutlineItemProps) => {
  const [isOpen, setIsOpen] = useState(isExpanded)

  return (
    <li className={styles.outlineItem} role="treeitem" aria-expanded={isOpen} aria-selected={isOpen}>
      {Boolean(item.items.length) && (
        <button type="button" onClick={() => setIsOpen(!isOpen)} className={styles.outlineButton}>
          <Icon name="chevron-right" alt={`${isOpen ? 'Collapse' : 'Expand'} menu`} />
        </button>
      )}
      <a
        onClick={(e) => {
          e.preventDefault()
          if (item.onClick) item.onClick()
          else if (item.dest) linkService.goToDestination(item.dest as string | unknown[])
        }}
        href={linkService.getDestinationHash((item.dest ?? "") as string | unknown[])}
      >
        {item.title}
      </a>
      {Boolean(item.items.length) && <OutlineGroup linkService={linkService} outline={item.items} isExpanded={isOpen} />}
    </li>
  )
}

export default OutlineGroup

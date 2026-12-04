import classNames from 'classnames'
import { memo, type ReactNode } from 'react'

import styles from './styles.module.css'

const LINES = 9

const DocumentPlaceholder = memo(({ children }: { children?: ReactNode }) => (
  <div className={styles.document}>
    {children || (
      <>
        <div className={classNames(styles.header, styles.linearAnimation)} />
        <div className={classNames(styles.lineShort, styles.linearAnimation)} />
        <div className={classNames(styles.lineShort, styles.linearAnimation)} />
        <div className={classNames(styles.lineShort, styles.linearAnimation)} />
        <div className={styles.spacer} />
        {Array.from({ length: LINES }, (_, index) => (
          <div key={index} className={classNames(styles.line, styles.linearAnimation)} />
        ))}
        <div className={classNames(styles.pagination, styles.linearAnimation)} />
      </>
    )}
  </div>
))

DocumentPlaceholder.displayName = 'DocumentPlaceholder'

export default DocumentPlaceholder

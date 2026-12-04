import classNames from 'classnames'

import styles from './styles.module.css'

type LoadingBarProps = {
  fixed?: boolean
}

/** Indeterminate progress bar along the top edge (was the design system's LoadingBar). */
const LoadingBar = ({ fixed = false }: LoadingBarProps) => (
  <div className={classNames(styles.loadingBar, fixed && styles.fixed)} role="progressbar" aria-busy="true" />
)

export default LoadingBar

import classNames from 'classnames'
import type { HTMLAttributes, ReactNode } from 'react'

import styles from './styles.module.css'

type LayoutProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

const Layout = ({ children, className, ...restProps }: LayoutProps) => (
  <div className={classNames(styles.appContainer, className)} {...restProps}>
    {children}
  </div>
)

export default Layout

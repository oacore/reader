'use client'

import { Button, type ButtonProps } from 'antd'
import classNames from 'classnames'

import styles from './styles.module.css'

/** antd text button with the old design system's button look (uppercase, letter-spaced). */
const ReaderButton = ({ className, variant = 'text', ...props }: ButtonProps) => (
  <Button className={classNames(styles.button, className)} variant={variant} {...props} />
)

export default ReaderButton

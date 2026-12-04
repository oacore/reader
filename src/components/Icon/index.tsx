import classNames from 'classnames'
import type { SVGProps } from 'react'

import { getAssetPath } from '@utils/helpers'

import styles from './styles.module.css'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  /** Symbol id in the reader's icon sprite (public/design/icons.svg), e.g. `printer` */
  name: string
  alt?: string
}

// Inline SVG from the reader's sprite (the Material Design icons the old design system shipped)
const Icon = ({ name, alt, className, ...restProps }: IconProps) => (
  <svg className={classNames(styles.icon, className)} role="img" aria-label={alt} {...restProps}>
    <use href={`${getAssetPath('/design/icons.svg')}#${name}`} />
  </svg>
)

export default Icon

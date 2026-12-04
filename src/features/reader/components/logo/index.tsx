import classNames from 'classnames'

import Icon from '@components/Icon'

import styles from './styles.module.css'

type DataProviderLogoProps = {
  alt: string
  imageSrc?: string
  size?: 'md' | 'lg'
  useDefault?: boolean
}

const DataProviderLogo = ({ alt, imageSrc, size = 'md', useDefault = true }: DataProviderLogoProps) => (
  <div className={classNames(styles.circle, styles[size], { [styles.hidden]: !useDefault })}>
    {imageSrc ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imageSrc} alt={alt} className={styles.image} />
    ) : (
      <Icon name="office-building" className={styles.image} />
    )}
  </div>
)

export default DataProviderLogo

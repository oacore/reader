import styles from './styles.module.css'

type ErrorViewProps = {
  statusCode: number
  message: string
}

// Same look as Next's built-in error page, which the old reader showed
const ErrorView = ({ statusCode, message }: ErrorViewProps) => (
  <div className={styles.container}>
    <div>
      <h1 className={styles.code}>{statusCode}</h1>
      <div className={styles.messageBox}>
        <h2 className={styles.message}>{message}</h2>
      </div>
    </div>
  </div>
)

export default ErrorView

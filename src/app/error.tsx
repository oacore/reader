'use client'

import ErrorView from '@components/ErrorView'

// Server errors while loading an article (the old page showed Next's 500 page)
const ErrorPage = () => <ErrorView statusCode={500} message="Internal Server Error." />

export default ErrorPage

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import ReaderClient from '@features/reader/ReaderClient'
import { getAuthorNames, loadArticle, type ArticleMetadata } from '@services/articles'
import structuredMetadata from '@utils/structuredMetadata'

type PageProps = {
  params: Promise<{ pdfId: string }>
}

// Every request reads the article from the API (was getServerSideProps)
export const dynamic = 'force-dynamic'

const loadArticleOrFail = async (pdfId: string): Promise<ArticleMetadata> => {
  const { metadata, statusCode } = await loadArticle(pdfId)

  if (statusCode === 200 && metadata) return metadata
  // The old page answered 404 and 410 with Next's error page; the App Router
  // has one status for "not found" (404)
  if (statusCode === 404 || statusCode === 410) notFound()
  throw new Error(`Article ${pdfId} could not be loaded (status ${statusCode})`)
}

const definedMeta = (entries: Record<string, string | string[] | number | null | undefined | false>) =>
  Object.fromEntries(
    Object.entries(entries).filter(([, value]) => value !== null && value !== undefined && value !== false && value !== '')
  ) as Record<string, string | number | (string | number)[]>

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const { pdfId } = await params
  const { metadata } = await loadArticle(pdfId)
  if (!metadata) return {}

  const { downloadUrl, title, abstract, authors, year, oai, subjects } = metadata
  const authorNames = getAuthorNames(authors)

  return {
    title: `${title} - CORE Reader`,
    other: definedMeta({
      'DC.format': downloadUrl,
      'citation_pdf_url': downloadUrl,
      'DC.title': title,
      'citation_title': title,
      'DCTERMS.abstract': abstract,
      'DC.creator': authorNames.length ? authorNames : null,
      'citation_author': authorNames.length ? authorNames : null,
      'citation_publication_date': year,
      'DC.issued': year,
      'DC.identifier': oai,
      'DC.subject': subjects?.length ? subjects : null,
    }),
  }
}

const ReaderPage = async ({ params }: PageProps) => {
  const { pdfId } = await params
  const metadata = await loadArticleOrFail(pdfId)
  const { id, downloadUrl, title, abstract, repositories, year, authors, oai } = metadata

  return (
    <>
      {/* React moves this link into <head> */}
      {downloadUrl && (
        <link rel="preload" href={downloadUrl} as="fetch" type="application/pdf" crossOrigin="anonymous" />
      )}
      <script
        type="application/ld+json"
         
        dangerouslySetInnerHTML={{ __html: structuredMetadata(metadata) }}
      />
      <ReaderClient
        id={id}
        downloadUrl={downloadUrl ?? null}
        repositories={repositories}
        year={year ?? null}
        authors={getAuthorNames(authors)}
        abstract={abstract ?? null}
        title={title ?? null}
        oai={oai ?? null}
      />
    </>
  )
}

export default ReaderPage

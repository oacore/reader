'use client'

import { saveAs } from 'file-saver'
import { useShallow } from 'zustand/react/shallow'

import Icon from '@components/Icon'
import type { PDFDocumentProxy } from '@lib/pdfjs'
import { useReaderStore } from '@stores/reader'
import { logEvent } from '@utils/analytics'

import ReaderButton from '../button'

const downloadPdf = async (documentProxy: PDFDocumentProxy, pdfUrl: string) => {
  const pdfName = pdfUrl.substring(pdfUrl.lastIndexOf('/') + 1)

  try {
    // Download via a blob to avoid opening the PDF in another PDF plugin
    const pdfData = await documentProxy.getData()
    const blob = new Blob([pdfData as BlobPart], { type: 'application/pdf' })
    saveAs(blob, pdfName)
  } catch {
    // If blobs are not supported, download it the traditional way
    // (the old code called this on the PDF proxy, which always failed)
    const a = document.createElement('a')
    a.href = pdfUrl
    a.target = '_blank'
    if ('download' in a) a.download = pdfName
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}

const DownloadFile = ({ className }: { className?: string }) => {
  const { documentProxy, url } = useReaderStore(
    useShallow((state) => ({
      documentProxy: state.document.documentProxy,
      url: state.metadata.url,
    }))
  )

  return (
    <ReaderButton
      disabled={!documentProxy} // pdf is not loaded yet
      title="Download document"
      onClick={() => {
        if (documentProxy && url) downloadPdf(documentProxy, url)
        logEvent({ category: 'app bar', action: 'download file' })
      }}
      className={className}
    >
      <Icon name="file-download" alt="Download document" />
    </ReaderButton>
  )
}

export default DownloadFile

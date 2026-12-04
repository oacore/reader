'use client'

import 'pdfjs-dist/web/pdf_viewer.css'
import '@/app/pdf-viewer.css'

import { useEffect, useState } from 'react'

import type { Repository } from '@services/articles'
import { fetchMembers, type Member } from '@services/dataProviders'
import { useReaderStore } from '@stores/reader'

import Header from './components/header'
import Layout from './components/layout'
import MainArea from './components/main-area'

export type CoreReaderProps = {
  id: number | string
  downloadUrl: string | null
  repositories: Repository
  year: number | string | null
  authors: string[] | null
  abstract: string | null
  title: string | null
  oai: string | null
}

const CoreReader = ({ id, downloadUrl, repositories, year, abstract, title, oai }: CoreReaderProps) => {
  const [members, setMembers] = useState<Member[]>([])

  // Set up the store before the first render of the reader (browser only, once per page)
  useState(() => {
    useReaderStore.getState().init({ id, url: downloadUrl, repositories, year, abstract, title, oai })
    return true
  })

  useEffect(() => {
    fetchMembers()
      .then(setMembers)
      .catch((error) => {
        console.error('Error retrieving data:', error)
        setMembers([])
      })
  }, [])

  return (
    <Layout id="pdf-viewer-container">
      <Header />
      <MainArea members={members} />
    </Layout>
  )
}

export default CoreReader

'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { fetchRecommendations, type RecommendedDocument } from '@services/recommender'
import { useReaderStore } from '@stores/reader'

import ReaderButton from '../button'
import styles from './styles.module.css'

const Recommender = memo(({ containerWidth }: { containerWidth: number }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [data, setData] = useState<RecommendedDocument[] | null>(null)
  const { metadata, isRelatedPapersScrolled } = useReaderStore(
    useShallow((state) => ({
      metadata: state.metadata,
      isRelatedPapersScrolled: state.ui.isRelatedPapersScrolled,
    }))
  )
  const recommenderRef = useRef<HTMLDivElement>(null)

  // Load related papers when this component intersects the viewport
  useEffect(() => {
    const instance = recommenderRef.current
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true)
      return undefined
    }
    if (!instance) return undefined

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.intersectionRatio > 0) {
          setIsVisible(true)
          observer.unobserve(instance)
        }
      })
    })
    observer.observe(instance)

    return () => observer.disconnect()
  }, [])

  // Load Data
  useEffect(() => {
    if (isVisible && data === null) {
      fetchRecommendations({ title: metadata.title, oai: metadata.oai, abstract: metadata.abstract })
        .then(setData)
        // most likely Recommender is down, silently ignore it
        .catch(() => setData([]))
    }
  }, [isVisible, data, metadata.title, metadata.oai, metadata.abstract])

  useEffect(() => {
    const node = recommenderRef.current
    const scroller = node?.parentNode as HTMLElement | null
    if (!isRelatedPapersScrolled || !node || !scroller) return

    const offsetTop = node.getBoundingClientRect().top + scroller.scrollTop
    scroller.scroll({ left: 0, top: offsetTop - 1000, behavior: 'auto' })

    // needs to be within timeout otherwise events
    // get merged and everything is scrolled smoothly not only last 900px
    setTimeout(() => scroller.scroll({ left: 0, top: offsetTop - 200, behavior: 'smooth' }), 50)
  }, [isRelatedPapersScrolled])

  return (
    <div className={styles.pdfRecommender} style={{ width: containerWidth }} ref={recommenderRef}>
      <h5 className="display">Related papers</h5>
      {isVisible && data !== null && (
        <ul className={styles.relatedPapers}>
          {data.slice(0, 6).map((el) => {
            const detailedInfo = []
            if (el.repositoryName) detailedInfo.push(`Provided by: ${el.repositoryName}`)
            if (el.publisher) detailedInfo.push(`Publisher: ${el.publisher}`)
            if (el.year) detailedInfo.push(`Year: ${el.year}`)

            return (
              <li key={el.id}>
                <a href={`https://core.ac.uk/display/${el.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="thumb" src={`https://core.ac.uk/image/${el.id}/medium`} className={styles.thumb} />
                  <span className={styles.metadata}>
                    <span className={styles.title}>{el.title}</span>
                    <span className={styles.detailInfo}>{detailedInfo.join(' | ')}</span>
                    <span className={styles.authors}>by {el.authors.map((a) => a.replace(',', ' ')).join(', ')}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )}
      {!isVisible && data === null && (
        <ReaderButton color="primary" onClick={() => setIsVisible(true)}>
          Load recommendations
        </ReaderButton>
      )}
      {isVisible && data === null && <p>Loading recommendations</p>}
      {isVisible && data?.length === 0 && (
        <p>We are sorry but we were unable to find any recommendations for this document.</p>
      )}
    </div>
  )
})

Recommender.displayName = 'Recommender'

export default Recommender

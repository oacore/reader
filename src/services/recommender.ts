import axios from 'axios'

import { CORE_URL } from '@config/api'

export type RecommendedDocument = {
  id: number | string
  title: string
  authors: string[]
  repositoryName?: string
  publisher?: string
  year?: number | string
}

type RecommenderResponse = {
  generalArticles?: { documents?: RecommendedDocument[] }
}

export const fetchRecommendations = async (params: {
  title?: string | null
  oai?: string | null
  abstract?: string | null
}): Promise<RecommendedDocument[]> => {
  const { data } = await axios.post<RecommenderResponse>(`${CORE_URL}/recommender/recommend`, params, {
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
  })
  return data?.generalArticles?.documents || []
}

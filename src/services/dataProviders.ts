import { API } from '@config/axios'

export type DataProvider = {
  id?: number | string
  institution?: string
  logoBase64?: string
  [key: string]: unknown
}

export type Member = {
  repo_id: string | number | string[]
  billing_type?: string
  [key: string]: unknown
}

export const fetchDataProvider = async (id: number | string): Promise<DataProvider> => {
  const { data } = await API.get<DataProvider>(`/data-providers/${id}`)
  return data
}

export const fetchMembers = async (): Promise<Member[]> => {
  const { data } = await API.get<Member[]>('/members')
  return data
}

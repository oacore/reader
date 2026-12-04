import axios from 'axios'

import { CORE_API_URL } from '@config/api'

export const API = axios.create({
  baseURL: CORE_API_URL,
  headers: {
    Accept: 'application/json',
  },
})

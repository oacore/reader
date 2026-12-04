import type { Member } from '@services/dataProviders'

export const debounce = <Args extends unknown[]>(callback: (...args: Args) => void, time = 250) => {
  let interval: ReturnType<typeof setTimeout> | undefined
  return (...args: Args) => {
    clearTimeout(interval)
    interval = setTimeout(() => {
      interval = undefined
      callback(...args)
    }, time)
  }
}

export const checkType = (dataProviderId: number | string | undefined, members: Member[] | undefined) =>
  members?.find((item) => {
    if (Array.isArray(item.repo_id)) return item.repo_id.includes(String(dataProviderId))
    return +item.repo_id === +(dataProviderId ?? NaN)
  })

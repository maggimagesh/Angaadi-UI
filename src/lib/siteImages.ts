import { buildApiUrl } from './api.ts'

export type ImageSet = 'daybreak' | 'royal-noir' | 'liquid-glass' | 'shared'

/** Every picture on the site lives in the database's storage; this is its address in the API. */
export const siteImage = (set: ImageSet, name: string): string => buildApiUrl(`/images/${set}/${name}`)

/** What a product's own `imageurl` points at, when that is our storage: its folder and name. */
export function storedImage(url?: string | null): { set: string; name: string } | null {
  const hit = url ? /\/public\/site-images\/([\w-]+)\/([^?#]+?)\.\w+(?:[?#]|$)/.exec(url) : null
  return hit ? { set: hit[1], name: hit[2] } : null
}

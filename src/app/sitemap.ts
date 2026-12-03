import { getOpenPostingPaths } from '@/features/posting/server/postingSitemap'
import { getSiteUrl } from '@/lib/siteUrl'
import type { MetadataRoute } from 'next'

const HOME_PATH = '/'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const postingPaths = await getOpenPostingPaths()

  return [HOME_PATH, ...postingPaths].map((path) => ({
    url: new URL(path, siteUrl).toString(),
  }))
}

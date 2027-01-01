import type { MetadataRoute } from 'next'
import { collections } from '@/data/collections'
import { siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/sky', '/games', '/games/connect', '/games/match', '/games/speed', '/games/star-dash', '/challenges', '/leaderboard', '/privacy',
    ...collections.flatMap(c => [`/learn/${c.id}`, `/quiz/${c.id}`])]
  return paths.map(p => ({ url: siteUrl + p }))
}

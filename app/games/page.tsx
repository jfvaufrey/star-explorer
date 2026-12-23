import type { Metadata } from 'next'
import { GameList } from '@/components/GameList'

export const metadata: Metadata = { title: 'Games' }
export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-4xl">Games</h1>
      <GameList />
    </div>
  )
}

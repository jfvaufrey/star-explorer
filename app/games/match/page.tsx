import type { Metadata } from 'next'
import { MatchGame } from '@/components/MatchGame'

export const metadata: Metadata = { title: 'Star Match' }
export default function Page() { return <MatchGame /> }

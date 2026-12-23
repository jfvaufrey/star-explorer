import type { Metadata } from 'next'
import { TimedGame } from '@/components/TimedGame'

export const metadata: Metadata = { title: 'Speed Round' }
export default function Page() { return <TimedGame game="speed" /> }

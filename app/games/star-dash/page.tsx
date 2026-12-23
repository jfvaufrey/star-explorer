import type { Metadata } from 'next'
import { TimedGame } from '@/components/TimedGame'

export const metadata: Metadata = { title: 'Star Dash' }
export default function Page() { return <TimedGame game="star-dash" /> }

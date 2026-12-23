import type { Metadata } from 'next'
import { ConnectGame } from '@/components/ConnectGame'

export const metadata: Metadata = { title: 'Connect the Stars' }
export default function Page() { return <ConnectGame /> }

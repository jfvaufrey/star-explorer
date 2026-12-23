import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Learn } from '@/components/Learn'
import { collectionById, collections } from '@/data/collections'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => collections.map(c => ({ id: c.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = collectionById.get((await params).id)
  return { title: `Learn: ${c?.name}`, description: `${c?.blurb}. ${c?.when}.` }
}
export default async function Page({ params }: Props) {
  const { id } = await params
  if (!collectionById.has(id)) notFound()
  return <Learn key={id} id={id} />
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Quiz } from '@/components/Quiz'
import { collectionById, collections } from '@/data/collections'

type Props = { params: Promise<{ id: string }> }
export const dynamicParams = false
export const generateStaticParams = () => collections.map(c => ({ id: c.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Quiz: ${collectionById.get((await params).id)?.name}` }
}
export default async function Page({ params }: Props) {
  const { id } = await params
  if (!collectionById.has(id)) notFound()
  return <Quiz key={id} id={id} />
}

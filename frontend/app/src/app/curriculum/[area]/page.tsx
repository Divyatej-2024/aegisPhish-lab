import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { areas } from '@/curriculum/catalog';
import { AreaLessons } from './AreaLessons';

type Props = { params: Promise<{ area: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => areas.map(({ slug }) => ({ area: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area: slug } = await params;
  const area = areas.find((a) => a.slug === slug);
  return { title: area?.name, description: area?.about };
}

export default async function AreaPage({ params }: Props) {
  const { area: slug } = await params;
  if (!areas.some((a) => a.slug === slug)) notFound();
  return <AreaLessons slug={slug} />;
}

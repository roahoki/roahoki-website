import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findScreening, screenings } from "@/labs/cine/content";
import { Projection } from "@/labs/cine/projection";

export function generateStaticParams() {
  return screenings.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const screening = findScreening((await params).slug);
  return screening ? { title: `${screening.title} · roahoki cine` } : {};
}

export default async function ScreeningPage({ params }: Props) {
  const { slug } = await params;
  const index = screenings.findIndex((screening) => screening.slug === slug);
  if (index === -1) notFound();
  // La función siguiente da vuelta: después de la última viene la primera.
  const next = screenings[(index + 1) % screenings.length];
  return (
    <Projection
      screening={screenings[index]}
      next={{ slug: next.slug, title: next.title }}
    />
  );
}

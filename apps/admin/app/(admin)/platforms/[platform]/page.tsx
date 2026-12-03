import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mockPlatforms } from "@/lib/mock-platforms";
import { getPlatformBySlug } from "@/lib/platforms/lookup";

// Placeholder page (spec 002, FR-008). `dynamicParams = false` is unavailable with Cache
// Components, so unknown platforms are rejected here with notFound() (research R4).
// The platforms are mock data until Convex.

export function generateStaticParams() {
  return mockPlatforms.map((platform) => ({ platform: platform.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/platforms/[platform]">): Promise<Metadata> {
  const platform = getPlatformBySlug(mockPlatforms, (await params).platform);
  return platform ? { title: platform.name } : {};
}

export default async function PlatformPage({ params }: PageProps<"/platforms/[platform]">) {
  const platform = getPlatformBySlug(mockPlatforms, (await params).platform);
  if (!platform) notFound();

  return (
    <>
      <h1 className="text-display">{platform.name}</h1>
      <p className="text-subtitle">Denne side er tom indtil videre.</p>
    </>
  );
}

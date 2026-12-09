"use client";

import { notFound } from "next/navigation";
import { getPlatformBySlug } from "@/lib/platforms/lookup";
import { usePlatforms } from "@/lib/platforms/use-platforms";

/**
 * The platform page's content, looked up by slug among the current admin's platforms in Convex.
 * Nothing while they load; the not-found page for a slug that is not one of them. The tab title
 * is set here because generateMetadata runs on the server and cannot use the hook, so it spells
 * out the root layout's "%s · Feedback · Admin" template itself.
 */
export function PlatformHeading({ slug }: { slug: string }) {
  const platforms = usePlatforms();
  if (platforms === undefined) return null;

  const platform = getPlatformBySlug(platforms, slug);
  if (!platform) notFound();

  return (
    <>
      <title>{`${platform.name} · Feedback · Admin`}</title>
      <h1 className="text-display">{platform.name}</h1>
      <p className="text-subtitle">Denne side er tom indtil videre.</p>
    </>
  );
}

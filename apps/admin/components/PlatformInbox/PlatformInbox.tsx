"use client";

import { notFound } from "next/navigation";
import { Inbox } from "@/components/inbox/Inbox";
import { getPlatformBySlug } from "@/lib/platforms/lookup";
import { usePlatforms } from "@/lib/platforms/use-platforms";

/**
 * A platform page's content: the inbox with only that platform's tickets. The platform is looked
 * up by slug among the current admin's platforms in Convex. Nothing while they load; the
 * not-found page for a slug that is not one of them.
 *
 * The heading is for screen readers only: the highlighted menu item and the tab title already
 * show which platform it is, and the search bar must stay at the very top. The tab title is set
 * here because generateMetadata runs on the server and cannot use the hook, so it spells out the
 * root layout's "%s · Feedback · Admin" template itself.
 */
export function PlatformInbox({ slug }: { slug: string }) {
  const platforms = usePlatforms();
  if (platforms === undefined) return null;

  const platform = getPlatformBySlug(platforms, slug);
  if (!platform) notFound();

  return (
    <>
      <title>{`${platform.name} · Feedback · Admin`}</title>
      <h1 className="sr-only">{platform.name}</h1>
      {/* The key starts each platform's inbox fresh (search, filters, open ticket). */}
      <Inbox key={platform._id} platformId={platform._id} />
    </>
  );
}

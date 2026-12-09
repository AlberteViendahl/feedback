"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icons/Icon";
import { sortPlatforms } from "@/lib/platforms/lookup";
import { usePlatforms } from "@/lib/platforms/use-platforms";
import { SETTINGS_HREF, getActiveHref, getMenuHrefs, platformHref } from "@/lib/side-menu/active-href";
import { getNewCounts } from "@/lib/tickets/counts";
import type { Platform } from "@/lib/types";
import { NavItem } from "./NavItem/NavItem";
import { UserBlock } from "./UserBlock/UserBlock";
import { useTickets } from "@/lib/tickets/use-tickets";
import { useCurrentAdmin } from "@/lib/admin-users/useCurrentAdmin";
import { useCurrentWorkspace } from "@/lib/workspaces/useCurrentWorkspace";

type SideMenuProps = {
  /** Pass null to skip reading the URL (the layout's Suspense fallback). Omit to use the URL. */
  activeHref?: string | null;
};

type PlatformIconNames = { circle: IconName; glyph: IconName };

// Only the two designed platforms have their own icons, keyed by slug. Any other platform gets
// the GEOtracking look until platforms have an icon of their own.
const PLATFORM_ICONS: Record<string, PlatformIconNames | undefined> = {
  geotracking: { circle: "platform-geotracking", glyph: "nav-globe" },
  simpleserp: { circle: "platform-simpleserp", glyph: "nav-search" },
};
const DEFAULT_PLATFORM_ICON: PlatformIconNames = { circle: "platform-geotracking", glyph: "nav-globe" };

function PlatformIcon({ platform }: { platform: Platform }) {
  const { circle, glyph } = PLATFORM_ICONS[platform.slug] ?? DEFAULT_PLATFORM_ICON;
  return (
    <span className="icon-stack" aria-hidden="true">
      <Icon name={circle} />
      <Icon name={glyph} />
    </span>
  );
}

/**
 * The main menu, with live counts from Convex and the current page highlighted. The workspace
 * name and the user block are left out until the workspace and admin have loaded.
 */
export function SideMenu({ activeHref }: SideMenuProps) {
  // Hooks must run before the early return below (React's rules of hooks).
  const tickets = useTickets() ?? [];
  const platforms = usePlatforms() ?? [];
  const workspace = useCurrentWorkspace();
  const admin = useCurrentAdmin();

  if (activeHref === undefined) {
    return (
      <SideMenuAtCurrentUrl />
    )
  }
  const counts = getNewCounts(tickets, platforms);

  return (
    <nav aria-label="Hovedmenu" className="side-menu">
      <Link href="/" className="brand-pill side-menu__brand">
        <strong>Feedback</strong> · Admin
      </Link>

      <div className="side-menu__scroll">
        {workspace && (
          <NavItem
            href="/"
            label={workspace.name}
            icon={<Icon name="workspace-avatar" className="shrink-0" />}
            count={counts.total}
            isActive={activeHref === "/"}
          />
        )}

        <p className="text-overline side-menu__section-label">Platforme</p>
        <div className="side-menu__platforms">
          {sortPlatforms(platforms).map((platform) => (
            <NavItem
              key={platform._id}
              href={platformHref(platform)}
              label={platform.name}
              icon={<PlatformIcon platform={platform} />}
              count={counts.byPlatform[platform._id]}
              isActive={activeHref === platformHref(platform)}
            />
          ))}
        </div>
      </div>

      <div className="side-menu__footer">
        <NavItem
          href={SETTINGS_HREF}
          label="Indstillinger"
          icon={<Icon name="settings" className="shrink-0" />}
          isActive={activeHref === SETTINGS_HREF}
        />
        <div className="divider" />
        {admin && workspace && <UserBlock user={admin} workspaceName={workspace.name} />}
      </div>
    </nav>
  );
}

// usePathname suspends on unknown dynamic params under Cache Components, so it lives in its
// own component that the layout wraps in <Suspense> (spec 002, research R5).
function SideMenuAtCurrentUrl() {
  const pathname = usePathname();
  const platforms = usePlatforms() ?? [];
  const activeHref = getActiveHref(pathname, getMenuHrefs(platforms));
  return <SideMenu activeHref={activeHref} />;
}

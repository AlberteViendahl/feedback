import { Suspense } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { SideMenu } from "@/components/side-menu/SideMenu";

// The frame around every admin page. AppShell and SideMenu read the workspace, the admin and the
// tickets from Convex themselves, as this layout is a server component and can't use the hooks.
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      menu={
        // The highlight reads the URL, which suspends on unknown platform URLs (research R5).
        <Suspense
          fallback={
            <SideMenu activeHref={null} /> // Istedefor en spinner så har fallback mneyen som viser, bare at ingenting er highlightet.
          }
        >
          <SideMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

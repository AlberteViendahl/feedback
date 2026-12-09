import { Suspense } from "react";
import { PlatformHeading } from "@/components/PlatformHeading/PlatformHeading";

// Placeholder page (spec 002, FR-008). The platforms come from Convex, so their slugs are not
// known at build time: there is no generateStaticParams, the slug is read inside <Suspense> (as
// Cache Components requires for runtime params), and PlatformHeading looks the platform up on the
// client, calling notFound() for an unknown one.
export default function PlatformPage({ params }: PageProps<"/platforms/[platform]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ platform }) => (
        <PlatformHeading slug={platform} />
      ))}
    </Suspense>
  );
}

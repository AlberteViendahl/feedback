import type { Platform } from "@/lib/types";

// Mock data until the Convex backend exists: the platforms of the mock workspace.

const at = (iso: string) => Date.parse(iso);

export const mockPlatforms: Platform[] = [
  {
    _id: "pl_geotracking",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    workspaceId: "ws_organic_growth",
    name: "GEOtracking",
    slug: "geotracking",
    sortOrder: 1,
  },
  {
    _id: "pl_simpleserp",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    workspaceId: "ws_organic_growth",
    name: "SimpleSERP",
    slug: "simpleserp",
    sortOrder: 2,
  },
];

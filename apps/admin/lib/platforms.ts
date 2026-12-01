import type { Platform } from "@/lib/types";

const at = (iso: string) => Date.parse(iso);

export const mockPlatforms: Platform[] = [
  {
    _id: "fb_1042",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    name: 'SimpleSERP',
    slug: 'simpleserp',
    sortOrder: 1
  },
  {
    _id: "fb_1043",
    _creationTime: at("2026-11-17T11:40:00+01:00"),
    name: 'GEOtracking',
    slug: 'geotracking',
    sortOrder: 2
  },
];
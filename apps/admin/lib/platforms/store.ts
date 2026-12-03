import { create } from "zustand";
import { mockPlatforms } from "@/lib/mock-platforms";
import type { Platform } from "@/lib/types";

type PlatformsState = { platforms: Platform[] };

/**
 * The workspace's platforms, shared by the side menu and the inbox. Read-only for now: nothing
 * in the app adds or changes platforms yet. Replace with a Convex query later.
 */
export const usePlatformsStore = create<PlatformsState>()(() => ({ platforms: mockPlatforms }));

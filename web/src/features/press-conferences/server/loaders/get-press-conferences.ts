import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { PressConference } from "../../shared/types";
import { findPublishedPressConferences } from "../repositories/press-conference-repository";

export const getPressConferences = unstable_cache(
  async (): Promise<PressConference[]> => findPublishedPressConferences(),
  ["press-conferences-list"],
  { revalidate: 3600, tags: [CACHE_TAGS.PRESS_CONFERENCES] }
);

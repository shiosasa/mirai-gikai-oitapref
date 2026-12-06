"use client";

import { useRouter } from "next/navigation";
import { uploadHomepageImage } from "@/features/homepage/server/actions/upload-homepage-image";
import { restoreIncumbent } from "../../server/actions/restore-incumbent";
import { saveMayorProfile } from "../../server/actions/save-mayor-profile";
import type { MayorProfileRecord } from "../../shared/utils/mayor-profile";
import { MayorProfileForm } from "./mayor-profile-form";

export function MayorProfileFormClient({
  initial,
  isCurrent = true,
}: {
  initial: MayorProfileRecord;
  isCurrent?: boolean;
}) {
  const router = useRouter();
  return (
    <MayorProfileForm
      initial={initial}
      isCurrent={isCurrent}
      onSave={saveMayorProfile}
      onUpload={uploadHomepageImage}
      onRestoreIncumbent={(id) =>
        restoreIncumbent({ role: "mayor", id: String(id) })
      }
      onRefresh={() => router.refresh()}
    />
  );
}

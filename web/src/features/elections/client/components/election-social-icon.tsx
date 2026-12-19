"use client";

import type { ElectionSocialLinkType } from "@mirai-gikai/shared/elections/election-constants";
import {
  Camera,
  FileText,
  Globe,
  MessageCircle,
  Music2,
  Share2,
  Users,
  Vote,
  Youtube,
} from "lucide-react";

export function ElectionSocialIcon({
  type,
  className = "size-4 shrink-0",
}: {
  type: ElectionSocialLinkType;
  className?: string;
}) {
  switch (type) {
    case "official":
      return <Globe aria-hidden="true" className={className} />;
    case "x":
      return <Share2 aria-hidden="true" className={className} />;
    case "instagram":
      return <Camera aria-hidden="true" className={className} />;
    case "youtube":
      return <Youtube aria-hidden="true" className={className} />;
    case "facebook":
      return <Users aria-hidden="true" className={className} />;
    case "line":
      return <MessageCircle aria-hidden="true" className={className} />;
    case "tiktok":
      return <Music2 aria-hidden="true" className={className} />;
    case "note":
      return <FileText aria-hidden="true" className={className} />;
    case "senkyo":
      return <Vote aria-hidden="true" className={className} />;
    default:
      return <Globe aria-hidden="true" className={className} />;
  }
}

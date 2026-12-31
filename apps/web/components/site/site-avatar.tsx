"use client";

import { useEffect, useState } from "react";
import { robloxAvatarApiPath, SITE_AVATAR_FALLBACK, type RobloxAvatarKind } from "@/lib/roblox-avatar";

export function SiteAvatar({
  name,
  robloxUserId = null,
  alt,
  className,
  thumbnail = "headshot",
}: {
  name: string;
  robloxUserId?: string | null;
  alt: string;
  className?: string;
  thumbnail?: RobloxAvatarKind;
}) {
  const liveSrc = robloxAvatarApiPath(name, {
    userId: robloxUserId,
    type: thumbnail,
    format: "image",
  });
  const [src, setSrc] = useState(liveSrc);

  useEffect(() => {
    setSrc(liveSrc);
  }, [liveSrc]);

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== SITE_AVATAR_FALLBACK) setSrc(SITE_AVATAR_FALLBACK);
      }}
    />
  );
}

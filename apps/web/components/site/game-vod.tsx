"use client";

import { useEffect, useState } from "react";
import { embedSrc, type ParsedVideo } from "@/lib/video-url";

const YOUTUBE_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

export function GameVod({ video }: { video: ParsedVideo }) {
  const needsParent = video.provider !== "youtube";
  const [parent, setParent] = useState<string | null>(needsParent ? null : "volleyball4-2.com");

  useEffect(() => {
    if (needsParent) setParent(window.location.hostname);
  }, [needsParent]);

  if (!parent) {
    return (
      <section aria-label="Match video" className="mx-auto mb-12 w-full max-w-[760px]">
        <div className="relative w-full border border-rvl-line bg-rvl-panel pt-[56.25%]" />
      </section>
    );
  }

  return (
    <section aria-label="Match video" className="mx-auto mb-12 w-full max-w-[760px]">
      <div className="relative w-full border border-rvl-line bg-rvl-panel pt-[56.25%]">
        <iframe
          title="Match video"
          src={embedSrc(video, parent)}
          className="absolute inset-0 h-full w-full"
          allow={video.provider === "youtube" ? YOUTUBE_ALLOW : "autoplay; fullscreen"}
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
}

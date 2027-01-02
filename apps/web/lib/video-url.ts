export type ParsedVideo =
  | { provider: "youtube"; id: string }
  | { provider: "twitch-video"; id: string }
  | { provider: "twitch-clip"; id: string }
  | { provider: "twitch-channel"; id: string };

const YOUTUBE_ID = /^[\w-]{6,15}$/;
const TWITCH_VIDEO_ID = /^\d+$/;
const TWITCH_SLUG = /^[\w-]+$/;

function hostOf(url: URL): string {
  return url.hostname.replace(/^www\./i, "").toLowerCase();
}

function firstSegment(url: URL): string {
  return url.pathname.split("/").filter(Boolean)[0] ?? "";
}

function youtubeId(value: string | null): string | null {
  if (!value) return null;
  const id = value.trim();
  return YOUTUBE_ID.test(id) ? id : null;
}

export function parseVideoUrl(raw: string | null | undefined): ParsedVideo | null {
  if (!raw?.trim()) return null;

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }

  const host = hostOf(url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    const id = youtubeId(parts[0] ?? null);
    return id ? { provider: "youtube", id } : null;
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch" || url.pathname === "/watch/") {
      const id = youtubeId(url.searchParams.get("v"));
      return id ? { provider: "youtube", id } : null;
    }
    const kind = parts[0];
    if (kind === "embed" || kind === "shorts" || kind === "live") {
      const id = youtubeId(parts[1] ?? null);
      return id ? { provider: "youtube", id } : null;
    }
    return null;
  }

  if (host === "clips.twitch.tv") {
    const id = parts[0];
    return id && TWITCH_SLUG.test(id) ? { provider: "twitch-clip", id } : null;
  }

  if (host === "twitch.tv") {
    if (parts[0] === "videos" && parts[1] && TWITCH_VIDEO_ID.test(parts[1])) {
      return { provider: "twitch-video", id: parts[1] };
    }
    if (parts[0] === "clip" && parts[1] && TWITCH_SLUG.test(parts[1])) {
      return { provider: "twitch-clip", id: parts[1] };
    }
    const channel = firstSegment(url);
    if (
      channel &&
      TWITCH_SLUG.test(channel) &&
      !["videos", "clip", "clips", "directory", "p", "settings"].includes(channel)
    ) {
      return { provider: "twitch-channel", id: channel };
    }
  }

  return null;
}

export function embedSrc(video: ParsedVideo, parent: string): string {
  switch (video.provider) {
    case "youtube":
      return `https://www.youtube.com/embed/${video.id}`;
    case "twitch-video":
      return `https://player.twitch.tv/?video=${encodeURIComponent(video.id)}&parent=${encodeURIComponent(parent)}`;
    case "twitch-clip":
      return `https://clips.twitch.tv/embed?clip=${encodeURIComponent(video.id)}&parent=${encodeURIComponent(parent)}`;
    case "twitch-channel":
      return `https://player.twitch.tv/?channel=${encodeURIComponent(video.id)}&parent=${encodeURIComponent(parent)}`;
  }
}

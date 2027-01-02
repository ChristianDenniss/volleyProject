import { describe, expect, it } from "vitest";
import { embedSrc, parseVideoUrl } from "@/lib/video-url";

describe("parseVideoUrl", () => {
  it("parses YouTube watch, short, embed, and live URLs", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9wgGcQ")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
    expect(parseVideoUrl("https://youtu.be/dQw4w9wgGcQ?si=abc")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
    expect(parseVideoUrl("https://youtube.com/shorts/dQw4w9wgGcQ")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
    expect(parseVideoUrl("https://www.youtube.com/embed/dQw4w9wgGcQ")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
    expect(parseVideoUrl("https://www.youtube.com/live/dQw4w9wgGcQ")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
    expect(parseVideoUrl("https://m.youtube.com/watch?v=dQw4w9wgGcQ&t=12s")).toEqual({
      provider: "youtube",
      id: "dQw4w9wgGcQ",
    });
  });

  it("parses Twitch videos, clips, and channels", () => {
    expect(parseVideoUrl("https://www.twitch.tv/videos/123456789")).toEqual({
      provider: "twitch-video",
      id: "123456789",
    });
    expect(parseVideoUrl("https://twitch.tv/clip/FunnyClip-abc")).toEqual({
      provider: "twitch-clip",
      id: "FunnyClip-abc",
    });
    expect(parseVideoUrl("https://clips.twitch.tv/FunnyClip-abc")).toEqual({
      provider: "twitch-clip",
      id: "FunnyClip-abc",
    });
    expect(parseVideoUrl("https://www.twitch.tv/rvlstream")).toEqual({
      provider: "twitch-channel",
      id: "rvlstream",
    });
  });

  it("returns null for missing, junk, or unknown hosts", () => {
    expect(parseVideoUrl(null)).toBeNull();
    expect(parseVideoUrl("")).toBeNull();
    expect(parseVideoUrl("not a url")).toBeNull();
    expect(parseVideoUrl("https://vimeo.com/123")).toBeNull();
    expect(parseVideoUrl("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(parseVideoUrl("https://www.twitch.tv/directory")).toBeNull();
  });
});

describe("embedSrc", () => {
  it("builds YouTube and Twitch embed URLs", () => {
    expect(embedSrc({ provider: "youtube", id: "dQw4w9wgGcQ" }, "localhost")).toBe(
      "https://www.youtube.com/embed/dQw4w9wgGcQ",
    );
    expect(embedSrc({ provider: "twitch-video", id: "123" }, "localhost")).toBe(
      "https://player.twitch.tv/?video=123&parent=localhost",
    );
    expect(embedSrc({ provider: "twitch-clip", id: "FunnyClip" }, "volleyball4-2.com")).toBe(
      "https://clips.twitch.tv/embed?clip=FunnyClip&parent=volleyball4-2.com",
    );
    expect(embedSrc({ provider: "twitch-channel", id: "rvlstream" }, "localhost")).toBe(
      "https://player.twitch.tv/?channel=rvlstream&parent=localhost",
    );
  });
});

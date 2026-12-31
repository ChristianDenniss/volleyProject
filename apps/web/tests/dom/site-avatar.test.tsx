import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SiteAvatar } from "@components/site/site-avatar";
import { SITE_AVATAR_FALLBACK } from "@/lib/roblox-avatar";

describe("SiteAvatar", () => {
  it("loads a live Roblox headshot instead of a stored CDN hash", () => {
    render(<SiteAvatar name="LuvLate" robloxUserId="327211334" alt="Profile" />);

    expect(screen.getByAltText("Profile")).toHaveProperty(
      "src",
      expect.stringContaining("/api/roblox/avatar/LuvLate?userId=327211334&type=headshot&format=image"),
    );
  });

  it("falls back to the local placeholder if the live image fails", () => {
    render(<SiteAvatar name="LuvLate" alt="Profile" />);
    fireEvent.error(screen.getByAltText("Profile"));

    expect(screen.getByAltText("Profile")).toHaveProperty(
      "src",
      expect.stringContaining(SITE_AVATAR_FALLBACK),
    );
  });
});

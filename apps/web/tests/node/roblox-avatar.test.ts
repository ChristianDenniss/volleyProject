import { describe, expect, it } from "vitest";
import { robloxAvatarApiPath, robloxLookupName } from "@/lib/roblox-avatar";

describe("robloxAvatarApiPath", () => {
  it("builds a live headshot image URL", () => {
    expect(robloxAvatarApiPath("LuvLate", { type: "headshot", format: "image" })).toBe(
      "/api/roblox/avatar/LuvLate?type=headshot&format=image",
    );
  });

  it("includes a stored Roblox id when present", () => {
    expect(
      robloxAvatarApiPath("luvlate", {
        userId: "327211334",
        type: "headshot",
        format: "image",
      }),
    ).toBe("/api/roblox/avatar/luvlate?userId=327211334&type=headshot&format=image");
  });
});

describe("robloxLookupName", () => {
  it("prefers the Roblox username stored as email", () => {
    expect(robloxLookupName({ name: "Display Name", email: "LuvLate" })).toBe("LuvLate");
  });

  it("falls back to the display name for a real email", () => {
    expect(robloxLookupName({ name: "LuvLate", email: "player@example.com" })).toBe("LuvLate");
  });
});

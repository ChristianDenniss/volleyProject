import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const session = vi.hoisted(() => ({
  data: null as {
    user: { name: string; email?: string; image: string | null; role?: string };
  } | null,
  isPending: true,
}));

vi.mock("@/lib/auth-client", () => ({
  useSession: () => session,
}));

import { SiteAccount } from "@components/site/site-account";

describe("SiteAccount", () => {
  it("shows a skeleton until the client session resolves", () => {
    session.data = null;
    session.isPending = true;

    const { unmount } = render(<SiteAccount />);
    expect(screen.getByLabelText("Loading account")).toBeDefined();
    unmount();
  });

  it("drops the signed-in chrome as soon as the client session is gone", () => {
    session.data = null;
    session.isPending = false;

    const { unmount } = render(<SiteAccount />);

    expect(screen.getByLabelText("Signed out")).toBeDefined();
    expect(screen.queryByText("fixtureplayer")).toBeNull();
    expect(screen.queryByAltText("Profile")).toBeNull();

    unmount();
    session.isPending = true;
    render(<SiteAccount />);

    expect(screen.getByLabelText("Signed out")).toBeDefined();
    expect(screen.queryByText("fixtureplayer")).toBeNull();
  });

  it("loads a live Roblox headshot instead of a stored CDN hash", () => {
    session.isPending = false;
    session.data = {
      user: {
        name: "LuvLate",
        email: "LuvLate",
        image:
          "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-stale-Png/150/150/AvatarHeadshot/Png/noFilter",
        role: "user",
      },
    };

    render(<SiteAccount />);

    expect(screen.getByAltText("Profile")).toHaveProperty(
      "src",
      expect.stringContaining("/api/roblox/avatar/LuvLate?type=headshot&format=image"),
    );
  });
});

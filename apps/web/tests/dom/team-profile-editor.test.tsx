import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TeamProfileEditor } from "@components/site/team-profile-editor";

const update = vi.fn();

vi.mock("@/lib/trpc", () => ({
  trpc: {
    teams: {
      updateProfile: { useMutation: () => ({ mutateAsync: update, isPending: false }) },
    },
  },
}));

describe("TeamProfileEditor", () => {
  it("uses a compact pencil trigger instead of a full-width button", () => {
    render(
      <TeamProfileEditor
        teamId={1}
        teamName="zKrev"
        logoUrl={null}
        description={null}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Edit logo and description" });
    expect(trigger.className).toContain("size-8");
    expect(screen.getByText("(Only captains/admins can see this)")).toBeTruthy();
    expect(screen.queryByText("Edit logo & description")).toBeNull();
  });

  it("saves the description without a full page refresh", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    update.mockResolvedValue({});

    render(
      <TeamProfileEditor
        teamId={1}
        teamName="zKrev"
        logoUrl={null}
        description={null}
        onSaved={onSaved}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit logo and description" }));
    await user.type(screen.getByLabelText("Description"), "EU staff team.");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(update).toHaveBeenCalledWith({
      id: 1,
      patch: { logoUrl: null, description: "EU staff team." },
    });
    expect(onSaved).toHaveBeenCalledWith({ logoUrl: null, description: "EU staff team." });
  });
});

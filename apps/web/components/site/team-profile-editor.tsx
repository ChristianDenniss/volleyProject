"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";

export type TeamProfileSaved = {
  logoUrl: string | null;
  description: string | null;
};

export function TeamProfileEditor({
  teamId,
  teamName,
  logoUrl,
  description,
  onSaved,
}: {
  teamId: number;
  teamName: string;
  logoUrl: string | null;
  description: string | null;
  onSaved?: ((next: TeamProfileSaved) => void) | undefined;
}) {
  const update = trpc.teams.updateProfile.useMutation();
  const [open, setOpen] = useState(false);
  const [nextLogo, setNextLogo] = useState(logoUrl ?? "");
  const [nextDescription, setNextDescription] = useState(description ?? "");

  async function save() {
    try {
      const logo = nextLogo.trim();
      const blurb = nextDescription.trim();
      const next: TeamProfileSaved = {
        logoUrl: logo.length > 0 ? logo : null,
        description: blurb.length > 0 ? blurb : null,
      };
      await update.mutateAsync({
        id: teamId,
        patch: next,
      });
      toast.success(`${teamName} updated.`);
      onSaved?.(next);
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the team.");
    }
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 self-start">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Edit logo and description"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center border border-rvl-line text-rvl-dim transition-colors hover:border-rvl-accent-soft hover:text-rvl-accent"
        >
          <Pencil className="size-3.5" aria-hidden />
        </button>
        <span className="text-[0.75rem] italic text-rvl-dim">
          (Only captains/admins can see this)
        </span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl self-start border border-rvl-line bg-rvl-panel p-5">
      <h2 className="m-0 mb-4 font-mono text-[0.72rem] font-bold uppercase tracking-[0.24em] text-rvl-accent">
        Team profile
      </h2>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="team-logo-url">Logo URL</FieldLabel>
          <Input
            id="team-logo-url"
            type="url"
            value={nextLogo}
            onChange={(event) => setNextLogo(event.target.value)}
            placeholder="https://…"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="team-description">Description</FieldLabel>
          <Textarea
            id="team-description"
            value={nextDescription}
            maxLength={500}
            rows={4}
            onChange={(event) => setNextDescription(event.target.value)}
            placeholder="A short blurb about the team."
          />
        </Field>
      </FieldGroup>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={() => void save()} disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setNextLogo(logoUrl ?? "");
            setNextDescription(description ?? "");
            setOpen(false);
          }}
          disabled={update.isPending}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

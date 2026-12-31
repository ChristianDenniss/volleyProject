"use client";

import { trpc } from "@/lib/trpc";
import { TeamProfileEditor, type TeamProfileSaved } from "./team-profile-editor";
import { useLiveSession } from "./use-live-session";

export function TeamProfileEditorGate({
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
  const live = useLiveSession();
  const allowed = trpc.teams.canManageProfile.useQuery(
    { id: teamId },
    { enabled: live.isSignedIn === true },
  );

  if (allowed.data !== true) return null;

  return (
    <TeamProfileEditor
      teamId={teamId}
      teamName={teamName}
      logoUrl={logoUrl}
      description={description}
      onSaved={onSaved}
    />
  );
}

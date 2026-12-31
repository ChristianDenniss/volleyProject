"use client";

import { useState } from "react";
import { TeamProfileEditorGate } from "./team-profile-editor-gate";

export function TeamProfileIntro({
  teamId,
  teamName,
  logoUrl,
  description,
}: {
  teamId: number;
  teamName: string;
  logoUrl: string | null;
  description: string | null;
}) {
  const [logo, setLogo] = useState(logoUrl);
  const [desc, setDesc] = useState(description);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <div className="flex items-center gap-5">
        {logo ? (
          <img
            src={logo}
            alt=""
            className="size-16 shrink-0 border border-rvl-line object-cover sm:size-20"
          />
        ) : (
          <div
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center border border-rvl-line font-mono text-[0.62rem] uppercase tracking-[0.16em] text-rvl-dim sm:size-20"
          >
            Logo
          </div>
        )}
        <div className="min-w-0">
          <span className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.24em] text-rvl-accent">
            Team
          </span>
          <h1 className="mt-3 mb-0 font-display text-[2.2rem] font-black uppercase leading-[0.95] tracking-[-0.035em] sm:text-[2.7rem]">
            {teamName}
          </h1>
        </div>
      </div>

      {desc ? (
        <p className="m-0 max-w-2xl text-[0.98rem] leading-[1.55] text-rvl-ink-2">{desc}</p>
      ) : null}

      <TeamProfileEditorGate
        teamId={teamId}
        teamName={teamName}
        logoUrl={logo}
        description={desc}
        onSaved={(next) => {
          setLogo(next.logoUrl);
          setDesc(next.description);
        }}
      />
    </div>
  );
}

import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { portalApi } from "@server/trpc/server";
import { PortalPage } from "@components/portal/portal-page";
import { ApplicationsManager } from "@components/portal/applications-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Applications · Portal" };

export default async function PortalApplicationsPage() {
  const rows = await (await portalApi()).applications.list();

  return (
    <PortalPage
      title="Applications"
      description="Open or close each position and set the form URL shown on the public applications page."
      actions={
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 bg-rvl-accent-bg px-4 py-2.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-rvl-on-accent no-underline transition-opacity hover:opacity-85"
        >
          View applications
          <ExternalLinkIcon className="size-3.5" aria-hidden />
        </Link>
      }
    >
      <ApplicationsManager rows={rows} />
    </PortalPage>
  );
}

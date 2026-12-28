"use client";

import { useRef } from "react";
import { SiteLink as Link } from "./site-link";
import { useFittingPrimaryNavCount } from "@/hooks/use-fitting-primary-nav-count";
import { usePathname } from "next/navigation";
import { ChevronDown, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLiveSession } from "./use-live-session";

const PRIMARY = [
  { href: "/", label: "Home" },
  { href: "/schedules", label: "Schedule" },
  { href: "/stats", label: "Stats" },
  { href: "/players", label: "Players" },
  { href: "/seasons", label: "Seasons" },
  { href: "/records", label: "Records" },
  { href: "/awards", label: "Awards" },
  { href: "/articles", label: "Articles" },
];

const LEAGUE = [
  { href: "/teams", label: "Teams" },
  { href: "/games", label: "Games" },
  { href: "/vector-graph", label: "Stats vector" },
  { href: "/trivia", label: "Trivia" },
  { href: "/faq", label: "FAQ" },
  { href: "/applications", label: "Applications" },
];

const SITE = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/credits", label: "Credits" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
];

const EXTERNAL = [
  { href: "https://discord.gg/volleyball", label: "Discord" },
  { href: "https://www.roblox.com/games/3840352284/Volleyball-4-2", label: "Play on Roblox" },
  { href: "https://www.youtube.com/@RobloxVolleyballLeague", label: "YouTube" },
];

const linkClass =
  "inline-flex min-h-10 items-center whitespace-nowrap rounded-xs px-1.5 py-2 font-mono text-[0.68rem] font-semibold uppercase leading-none tracking-[0.06em] text-rvl-dim no-underline transition-colors hover:text-rvl-ink sm:min-h-0 sm:px-2.5 sm:text-[0.74rem] sm:tracking-[0.1em] lg:px-3.5 lg:py-2.5";

const moreTriggerClass =
  "cursor-pointer appearance-none border-0 bg-transparent";

function accountLinks(isSignedIn: boolean) {
  return isSignedIn
    ? [
        { href: "/profile", label: "Profile" },
        { href: "/articles/create", label: "Write an article" },
      ]
    : [{ href: "/login", label: "Login" }];
}

const PREFETCH = new Set(["/", "/stats"]);

export function SiteTopbarNav() {
  const live = useLiveSession();
  const isSignedIn = live.isSignedIn === true;
  const isAdmin = live.isAdmin === true;
  const pathname = usePathname();
  const slotRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLUListElement>(null);
  const trailingRef = useRef<HTMLDivElement>(null);
  const visiblePrimaryCount = useFittingPrimaryNavCount({
    slotRef,
    measureRef,
    trailingRef,
    itemCount: PRIMARY.length,
  });
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const visiblePrimary = PRIMARY.slice(0, visiblePrimaryCount);
  const overflowPrimary = PRIMARY.slice(visiblePrimaryCount);

  const account = live.isPending ? [] : accountLinks(isSignedIn);
  const moreHrefs = [
    ...overflowPrimary,
    ...LEAGUE,
    ...SITE,
    ...account,
    ...(isAdmin ? [{ href: "/portal", label: "Admin" }] : []),
  ];
  const moreActive = moreHrefs.some((link) => isActive(link.href));

  const menuPanel = (primarySection: typeof PRIMARY) => (
    <div className="grid grid-cols-2 gap-x-6 p-1">
      {primarySection.length > 0 ? (
        <>
          <DropdownMenuLabel className="col-span-2">Navigation</DropdownMenuLabel>
          {primarySection.map((link) => (
            <DropdownMenuItem key={link.href} asChild>
              <Link href={link.href}>{link.label}</Link>
            </DropdownMenuItem>
          ))}
          <div className="col-span-2 py-1">
            <DropdownMenuSeparator className="m-0" />
          </div>
        </>
      ) : null}
      <div>
        <DropdownMenuLabel>League</DropdownMenuLabel>
        {LEAGUE.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </div>
      <div>
        <DropdownMenuLabel>The site</DropdownMenuLabel>
        {SITE.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        {live.isPending ? (
          <div className="px-2 py-1.5" aria-hidden>
            <span className="block h-4 w-20 animate-pulse bg-rvl-line" />
          </div>
        ) : (
          account.map((link) => (
            <DropdownMenuItem key={link.href} asChild>
              <Link href={link.href}>{link.label}</Link>
            </DropdownMenuItem>
          ))
        )}
        {isAdmin ? (
          <DropdownMenuItem asChild>
            <Link href="/portal">Admin</Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Community</DropdownMenuLabel>
        {EXTERNAL.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
              <ExternalLink className="ml-auto size-3.5 opacity-60" />
            </a>
          </DropdownMenuItem>
        ))}
      </div>
    </div>
  );

  const morePanel = menuPanel(overflowPrimary);

  const menuPanelClass =
    "max-h-[var(--radix-dropdown-menu-content-available-height)] w-[min(calc(100vw-2rem),28rem)] overflow-y-auto p-0";

  return (
    <>
      <div ref={slotRef} className="relative flex h-full min-w-0 flex-1 items-center overflow-x-clip">
        <ul
          ref={measureRef}
          aria-hidden
          className="pointer-events-none invisible absolute left-0 flex w-max list-none gap-0.5 p-0"
        >
          {PRIMARY.map((link) => (
            <li key={link.href}>
              <span className={linkClass}>{link.label}</span>
            </li>
          ))}
        </ul>

        <div
          ref={trailingRef}
          aria-hidden
          className="pointer-events-none invisible absolute left-0 inline-flex w-max items-center gap-0.5"
        >
          <span className={cn(linkClass, "gap-1")}>
            More
            <ChevronDown className="size-3.5 shrink-0 opacity-70" />
          </span>
          {isAdmin ? <span className={cn(linkClass, "max-md:hidden")}>Admin</span> : null}
        </div>

        <ul className="flex min-w-0 list-none items-center gap-0.5 p-0">
          {visiblePrimary.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={PREFETCH.has(link.href)}
                className={cn(
                  linkClass,
                  isActive(link.href) &&
                    "bg-rvl-accent-bg text-rvl-on-accent hover:text-rvl-on-accent",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}

          <li className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    linkClass,
                    moreTriggerClass,
                    "gap-1",
                    moreActive
                      ? "bg-rvl-accent-bg text-rvl-on-accent hover:text-rvl-on-accent"
                      : "aria-expanded:text-rvl-ink",
                  )}
                >
                  More
                  <ChevronDown className="size-3.5 shrink-0 opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={12}
                collisionPadding={12}
                className={menuPanelClass}
              >
                {morePanel}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>

          {isAdmin ? (
            <li className="max-md:hidden">
              <Link
                href="/portal"
                className={cn(
                  linkClass,
                  isActive("/portal") && "bg-rvl-accent-bg text-rvl-on-accent",
                )}
              >
                Admin
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </>
  );
}

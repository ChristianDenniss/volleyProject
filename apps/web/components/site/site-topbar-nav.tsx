"use client";

import { useRef } from "react";
import { SiteLink as Link } from "./site-link";
import { usePathname } from "next/navigation";
import { ChevronDown, ExternalLink, Menu } from "lucide-react";
import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useFittingPrimaryNavCount } from "@/hooks/use-fitting-primary-nav-count";
import { useLiveSession } from "./use-live-session";

const PRIMARY = [
  { href: "/", label: "Home" },
  { href: "/schedules", label: "Schedules" },
  { href: "/stats", label: "Stats" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/games", label: "Games" },
  { href: "/records", label: "Records" },
  { href: "/awards", label: "Awards" },
  { href: "/articles", label: "Articles" },
];

const LEAGUE = [
  { href: "/seasons", label: "Seasons" },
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

const NAV_GAP_CLASS = "gap-1";
const NAV_GAP_PX = 4;

const linkClass =
  "inline-flex items-center leading-none whitespace-nowrap rounded-xs px-5 py-2 font-mono text-[0.74rem] font-semibold uppercase tracking-[0.1em] text-rvl-dim no-underline transition-colors hover:text-rvl-ink lg:px-7 lg:py-2.5";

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
    gapPx: NAV_GAP_PX,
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
    ...(isAdmin ? [{ href: "/portal" }] : []),
  ];
  const moreActive = moreHrefs.some((link) => isActive(link.href));

  const linkItems = (links: { href: string; label: string }[]) =>
    links.map((link) => (
      <DropdownMenuItem key={link.href} asChild>
        <Link href={link.href}>{link.label}</Link>
      </DropdownMenuItem>
    ));

  const accountBlock = (
    <>
      <DropdownMenuLabel>Account</DropdownMenuLabel>
      {live.isPending ? (
        <div className="px-2 py-1.5" aria-hidden>
          <span className="block h-4 w-20 animate-pulse bg-rvl-line" />
        </div>
      ) : (
        linkItems(account)
      )}
      {isAdmin ? (
        <DropdownMenuItem asChild>
          <Link href="/portal">Admin</Link>
        </DropdownMenuItem>
      ) : null}
    </>
  );

  const communityBlock = (
    <>
      <DropdownMenuLabel>Community</DropdownMenuLabel>
      {EXTERNAL.map((link) => (
        <DropdownMenuItem key={link.href} asChild>
          <a href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
            <ExternalLink className="ml-auto size-3.5 opacity-60" />
          </a>
        </DropdownMenuItem>
      ))}
    </>
  );

  const morePanel = (columns: 1 | 2) => (
    <div
      className={columns === 2 ? "grid grid-cols-2 gap-x-6 p-1" : "flex flex-col"}
    >
      {overflowPrimary.length > 0 ? (
        <>
          <DropdownMenuLabel className={columns === 2 ? "col-span-2" : undefined}>
            Navigation
          </DropdownMenuLabel>
          {linkItems(overflowPrimary)}
          <div className={cn("py-1", columns === 2 && "col-span-2")}>
            <DropdownMenuSeparator className="m-0" />
          </div>
        </>
      ) : null}
      {columns === 2 ? (
        <>
          <div>
            <DropdownMenuLabel>League</DropdownMenuLabel>
            {linkItems(LEAGUE)}
          </div>
          <div>
            <DropdownMenuLabel>The site</DropdownMenuLabel>
            {linkItems(SITE)}
            <DropdownMenuSeparator />
            {accountBlock}
            <DropdownMenuSeparator />
            {communityBlock}
          </div>
        </>
      ) : (
        <>
          <DropdownMenuLabel>League</DropdownMenuLabel>
          {linkItems(LEAGUE)}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>The site</DropdownMenuLabel>
          {linkItems(SITE)}
          <DropdownMenuSeparator />
          {accountBlock}
          <DropdownMenuSeparator />
          {communityBlock}
        </>
      )}
    </div>
  );

  const moreMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            linkClass,
            "cursor-pointer appearance-none gap-1 border-0 bg-transparent font-inherit aria-expanded:text-rvl-ink",
            moreActive && "bg-rvl-accent-bg text-rvl-on-accent hover:text-rvl-on-accent",
          )}
        >
          More
          <ChevronDown className="size-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={12}
        collisionPadding={12}
        className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-[min(calc(100vw-2rem),28rem)] overflow-y-auto p-0"
      >
        {morePanel(2)}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Open navigation"
            className="text-rvl-ink-2 hover:bg-rvl-panel hover:text-rvl-ink md:hidden"
          >
            <Menu />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          sideOffset={12}
          className="w-52 max-w-[calc(100vw-1.5rem)] p-1"
        >
          {PRIMARY.map((link) => (
            <DropdownMenuItem key={link.href} asChild>
              <Link href={link.href}>{link.label}</Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          {morePanel(1)}
        </DropdownMenuContent>
      </DropdownMenu>

      <div
        ref={slotRef}
        className="relative hidden h-full min-w-0 flex-1 items-center overflow-x-clip md:flex"
      >
        <ul
          ref={measureRef}
          aria-hidden
          className={cn(
            "pointer-events-none invisible absolute left-0 flex w-max list-none p-0",
            NAV_GAP_CLASS,
          )}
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
          className={cn(
            "pointer-events-none invisible absolute left-0 inline-flex w-max items-center",
            NAV_GAP_CLASS,
          )}
        >
          <span className={cn(linkClass, "gap-1")}>
            More
            <ChevronDown className="size-3 shrink-0 opacity-70" aria-hidden="true" />
          </span>
          {isAdmin ? <span className={linkClass}>Admin</span> : null}
        </div>

        <ul className={cn("flex min-w-0 list-none items-center p-0", NAV_GAP_CLASS)}>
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

          <li>{moreMenu}</li>

          {isAdmin ? (
            <li>
              <Link
                href="/portal"
                className={cn(linkClass, isActive("/portal") && "bg-rvl-accent-bg text-rvl-on-accent")}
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

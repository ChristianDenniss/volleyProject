export type RobloxAvatarKind = "full" | "headshot";

export const SITE_AVATAR_FALLBACK = "/images/pfpLogo.png";

export function robloxLookupName(user: { name: string; email?: string | null }): string {
  const email = user.email?.trim() ?? "";
  if (email && !email.includes("@")) return email;
  return user.name.trim();
}

export function robloxAvatarApiPath(
  name: string,
  options: {
    userId?: string | null;
    type?: RobloxAvatarKind;
    format?: "json" | "image";
  } = {},
): string {
  const query = new URLSearchParams();
  if (options.userId) query.set("userId", options.userId);
  if (options.type === "headshot") query.set("type", "headshot");
  if (options.format === "image") query.set("format", "image");
  const qs = query.toString();
  return `/api/roblox/avatar/${encodeURIComponent(name)}${qs ? `?${qs}` : ""}`;
}

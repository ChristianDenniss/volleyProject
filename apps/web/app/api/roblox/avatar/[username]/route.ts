import {
  avatarFor,
  avatarLookupResponse,
  parseAvatarFormat,
  parseAvatarThumbnail,
} from "@server/services/roblox";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> },
): Promise<Response> {
  const { username } = await params;
  const search = new URL(request.url).searchParams;
  const userId = search.get("userId");
  const type = parseAvatarThumbnail(search.get("type"));
  const format = parseAvatarFormat(search.get("format"));

  try {
    const avatarUrl = await avatarFor(
      {
        name: decodeURIComponent(username),
        robloxUserId: userId,
      },
      fetch,
      type,
    );
    return avatarLookupResponse(avatarUrl, { format, requestUrl: request.url });
  } catch {
    if (format === "image") {
      return avatarLookupResponse(null, { format, requestUrl: request.url });
    }
    return Response.json({ avatarUrl: null }, { status: 502 });
  }
}

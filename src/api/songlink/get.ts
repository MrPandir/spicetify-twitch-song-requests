import { fetchLocationViaProxy, fetchViaProxy } from "@utils/proxy";
import type { SongLinkResponse, SongLinkData, SongLinkDataLink } from "./types";

const SONG_LINK = "https://song.link/";

export async function getSongLink(url: string): Promise<SongLinkData | null> {
  const songLinkUrl = SONG_LINK + normalizeUrl(url);

  try {
    const locationResponse = await fetchLocationViaProxy(songLinkUrl);
    if (!locationResponse.ok) return null;

    const redirectUrl = resolveRedirectUrl(await locationResponse.text());
    if (!redirectUrl) return null;

    const response = await fetchViaProxy(redirectUrl.toString());
    if (!response.ok) return null;

    const jsonResponse = parseSongLinkResponse(await response.text());
    if (!jsonResponse) return null;

    return convertToSongLinkData(jsonResponse);
  } catch (error) {
    console.warn(`[SongLink] Failed to fetch page: ${error}`);
    return null;
  }
}

function normalizeUrl(input: string): string {
  return input.trim().replace(/^(https?:\/{1,2})?/, "http:/");
}

function resolveRedirectUrl(location: string): URL | null {
  let resolved: URL;

  try {
    resolved = new URL(location, SONG_LINK);
  } catch {
    return null;
  }

  if (resolved.hostname === "undefined") return null;
  if (resolved.pathname === "/not-found") return null;

  return resolved;
}

function parseSongLinkResponse(html: string): SongLinkResponse | null {
  const data = html.match(
    /<script\s+id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i,
  )?.[1];

  if (!data) return null;

  try {
    return (JSON.parse(data) as SongLinkResponse) || null;
  } catch (error) {
    console.warn(`[SongLink] Failed to parse page data: ${error}`);
    return null;
  }
}

function convertToSongLinkData(json: SongLinkResponse): SongLinkData {
  const pageData = json?.props?.pageProps?.pageData;

  const links =
    pageData?.sections?.reduce<SongLinkDataLink[]>((acc, section) => {
      if (!section.sectionId?.includes("links")) return acc;

      section.links?.forEach(
        ({
          displayName,
          platform,
          uniqueId,
          country,
          url,
          nativeAppUriDesktop,
        }) => {
          if (!platform) return;

          acc.push({
            displayName,
            platform,
            uniqueId,
            country,
            url,
            nativeAppUriDesktop,
          });
        },
      );

      return acc;
    }, []) ?? [];

  return {
    provider: pageData?.entityData?.provider,
    type: pageData?.entityData?.type,
    id: pageData?.entityData?.id,

    title: pageData?.entityData?.title,
    artistName: pageData?.entityData?.artistName,
    artistIds: pageData?.entityData?.artistIds,

    albumId: pageData?.entityData?.albumId,

    thumbnail: {
      url: pageData?.entityData?.thumbnailUrl,
      width: pageData?.entityData?.thumbnailWidth,
      height: pageData?.entityData?.thumbnailHeight,
    },

    links: links,

    duration: pageData?.entityData?.duration,
    explicitness: pageData?.entityData?.explicitness,
    releaseDate: pageData?.entityData?.releaseDate,

    isrc: pageData?.entityData?.isrc,
    songLinkUrl: pageData?.pageUrl,
  };
}

import {
  getSongLink,
  type SongLinkData,
  type SongLinkDataLink,
} from "@api/songlink";
import { searchTrack } from "@api/spotify";
import { Track } from "@entities/track";
import { hasMatchingDomain } from "@utils/music-services";
import { HandlerStatus, type HandlerResult, type URLHandler } from "../types";

export class SongLinkURLHandler implements URLHandler {
  async process(url: string): Promise<HandlerResult> {
    const isSupportedService = hasMatchingDomain(url);

    if (!isSupportedService) {
      console.warn(
        `[SongLinkURLHandler] Unsupported service link skipped: ${url}`,
      );
      return { status: HandlerStatus.NOT_MATCHING };
    }

    const songLink = await getSongLink(url);

    if (!songLink) {
      console.warn(
        `[SongLinkURLHandler] SongLink API returned no data for: ${url}`,
      );
      return { status: HandlerStatus.NOT_MATCHING };
    }

    return await this.processSongLinkData(songLink);
  }

  async processSongLinkData(songLink: SongLinkData): Promise<HandlerResult> {
    const title = songLink.title;
    const artists = songLink.artistName?.split(", ");

    const spotifyLink = songLink.links?.find(
      (link) =>
        link.platform === "spotify" && (link.url || link.nativeAppUriDesktop),
    );

    if (spotifyLink) {
      const track = getTrackFromSpotifyLink(spotifyLink, title, artists);

      if (!track) {
        return { status: HandlerStatus.WRONG_CONTENT };
      }

      return { status: HandlerStatus.SUCCESS, track: track };
    }

    if (!title || !artists?.length) {
      console.error("Failed parsing response from songlink", songLink);
      return { status: HandlerStatus.WRONG_CONTENT };
    }

    const track = await searchTrackByMetadata(title, artists);

    if (!track) {
      return { status: HandlerStatus.NOT_MATCHING };
    }

    return { status: HandlerStatus.SUCCESS, track: track };
  }
}

function getTrackFromSpotifyLink(
  spotifyLink: SongLinkDataLink,
  title?: string,
  artists?: string[],
): Track | null {
  const uri = Spicetify.URI.from(
    spotifyLink.nativeAppUriDesktop ?? spotifyLink.url,
  );

  if (!uri || !Spicetify.URI.isTrack(uri) || !title || !artists?.length) {
    console.error("Failed parsing response from songlink", spotifyLink);
    return null;
  }

  return new Track(uri, title, artists);
}

async function searchTrackByMetadata(
  title: string,
  artists: string[],
): Promise<Track | null> {
  const searchQuery = `${title} ${artists.join(" ")}`;

  console.log(
    "[SongLinkURLHandler] No Spotify link found in SongLink response, searching by title and artist:",
    searchQuery,
  );

  const track = await searchTrack(searchQuery);

  if (!track) {
    console.warn(
      `[SongLinkURLHandler] Track not found with query: "${searchQuery}"`,
    );
  }

  return track;
}

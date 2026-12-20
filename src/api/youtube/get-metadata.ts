import { fetchWithRetry } from "@utils/fetch";
import type { YouTubeVideoMetadata } from "./types";

export async function getYouTubeVideoMetadata(
  url: string,
): Promise<YouTubeVideoMetadata | null> {
  try {
    const response = await fetchWithRetry(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
    );

    if (!response.ok) return null;

    return await response.json();
  } catch (error) {
    console.log(`Failed to fetch YouTube metadata: ${error}`);
    return null;
  }
}

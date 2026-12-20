import { fetchWithRetry } from "@utils/fetch";

export async function validateToken(
  accessToken: string,
): Promise<TwitchValidateResponse> {
  const response = await fetchWithRetry("https://id.twitch.tv/oauth2/validate", {
    headers: { Authorization: `OAuth ${accessToken}` },
  });

  return await response.json();
}

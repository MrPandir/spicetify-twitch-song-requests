import { CLIENT_ID, SCOPES } from "@config";
import { validateToken } from "@api/twitch";
import { fetchWithRetry } from "@utils/fetch";
import { settings } from "@ui/settings";
import type { DeviceCodeResponse, TokenResponse, TokenError } from "./types";

const TWITCH_AUTH_URL = "https://id.twitch.tv/oauth2/device";
const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const TOKEN_EXPIRY_MARGIN_MS = 120_000;

export async function getDeviceCode(): Promise<DeviceCodeResponse> {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    scopes: SCOPES,
  });

  const response = await fetchWithRetry(`${TWITCH_AUTH_URL}?${params}`, {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

async function requestToken(params: URLSearchParams): Promise<TokenResponse> {
  const response = await fetchWithRetry(`${TWITCH_TOKEN_URL}?${params}`, {
    method: "POST",
  });

  const data: TokenResponse | TokenError = await response.json();

  if (!response.ok) {
    throw data as TokenError;
  }

  return data as TokenResponse;
}

async function requestAccessToken(deviceCode: string): Promise<TokenResponse> {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    device_code: deviceCode,
    grant_type: "urn:ietf:params:oauth:grant-type:device_code",
  });

  return requestToken(params);
}

type PollAction =
  | { status: "done" }
  | { status: "retry" }
  | { status: "slow_down" }
  | { status: "error"; error: Error };

function poll(
  fn: () => Promise<PollAction>,
  options: { interval: number; timeout: number },
): Promise<void> {
  return new Promise((resolve, reject) => {
    let currentInterval = options.interval;
    let pollInterval: ReturnType<typeof setInterval>;
    const startTime = Date.now();

    function startPolling() {
      pollInterval = setInterval(async () => {
        if (Date.now() - startTime > options.timeout * 1000) {
          clearInterval(pollInterval);
          reject(new Error("Polling timeout exceeded"));
          return;
        }

        const result = await fn();

        if (result.status === "done") {
          clearInterval(pollInterval);
          resolve();
          return;
        }

        if (result.status === "slow_down") {
          currentInterval += 5;
          console.debug(`slow_down: interval increased to ${currentInterval}s`);
          clearInterval(pollInterval);
          startPolling();
          return;
        }

        if (result.status === "error") {
          clearInterval(pollInterval);
          reject(result.error);
          return;
        }
      }, currentInterval * 1000);
    }

    startPolling();
  });
}

export async function pollForAccessToken(
  deviceCode: string,
  interval: number,
  timeout: number = 1800,
): Promise<void> {
  await poll(async () => {
    try {
      const tokenData = await requestAccessToken(deviceCode);
      saveTokens(
        tokenData.access_token,
        tokenData.refresh_token ?? null,
        tokenData.expires_in ?? 0,
      );
      return { status: "done" };
    } catch (error) {
      const msg = (error as TokenError).message;

      if (msg === "slow_down") return { status: "slow_down" };
      if (msg === "authorization_pending") return { status: "retry" };
      if (msg === "invalid device code") return { status: "error", error: new Error("Device code has expired or is invalid") };

      console.error("Unexpected error during token request:", error);
      return { status: "error", error: error as Error };
    }
  }, { interval, timeout });
}

export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) return null;

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  try {
    const tokenData = await requestToken(params);

    saveTokens(
      tokenData.access_token,
      tokenData.refresh_token ?? null,
      tokenData.expires_in ?? 0,
    );
    console.info("Twitch token refreshed");

    return tokenData.access_token;
  } catch (error) {
    const message = (error as { message?: string } | null)?.message;

    if (message === "invalid_grant") {
      console.error("Twitch refresh token is no longer valid", error);
      clearAuthTokens();
    } else {
      console.error("Failed to refresh Twitch token:", error);
    }

    return null;
  }
}

export async function ensureValidAccessToken(): Promise<string | null> {
  const accessToken = getAccessToken();

  if (!accessToken) return null;

  if (!isAccessTokenExpired()) {
    try {
      const validation = await validateToken(accessToken);

      if (validation && "login" in validation) return accessToken;

      if (validation?.status !== 401) {
        console.warn("Could not validate Twitch token, using it as is", validation);
        return accessToken;
      }

      console.warn("Twitch access token is invalid, trying to refresh it");
    } catch (error) {
      console.warn("Could not validate Twitch token, using it as is", error);
      return accessToken;
    }
  }

  console.info("Twitch access token has expired, refreshing it");

  const refreshedToken = await refreshAccessToken();

  if (!refreshedToken && !getRefreshToken()) {
    clearAuthTokens();
  }

  return refreshedToken;
}

export function saveTokens(
  accessToken: string,
  refreshToken: string | null,
  expiresIn: number,
): void {
  settings.setFieldValue("access_token", accessToken);
  settings.setFieldValue("refresh_token", refreshToken);
  settings.setFieldValue(
    "token_expires_at",
    expiresIn ? Date.now() + expiresIn * 1000 : null,
  );
}

export function getAccessToken(): string | null {
  return settings.getFieldValue("access_token");
}

export function getRefreshToken(): string | null {
  return settings.getFieldValue("refresh_token");
}

function isAccessTokenExpired(): boolean {
  const expiresAt = settings.getFieldValue<number | null>("token_expires_at");

  return !!expiresAt && Date.now() >= expiresAt - TOKEN_EXPIRY_MARGIN_MS;
}

export function clearAuthTokens() {
  settings.setFieldValue("access_token", null);
  settings.setFieldValue("refresh_token", null);
  settings.setFieldValue("token_expires_at", null);
}

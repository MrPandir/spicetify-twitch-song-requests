import { fetchWithRetry } from "./fetch";

const PROXY_BASE = "https://cprox.vercel.app/api";

export function fetchViaProxy(targetUrl: string): Promise<Response> {
  const proxyUrl = new URL(PROXY_BASE + "/proxy");
  proxyUrl.searchParams.set("url", targetUrl);

  return fetchWithRetry(proxyUrl.toString());
}

export function fetchLocationViaProxy(targetUrl: string): Promise<Response> {
  const proxyUrl = new URL(PROXY_BASE + "/location");
  proxyUrl.searchParams.set("url", targetUrl);

  return fetchWithRetry(proxyUrl.toString());
}

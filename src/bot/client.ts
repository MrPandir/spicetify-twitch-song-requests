import { Client } from "tmi.js";
import { disconnectHandler, handlerMessage } from "./message-processor";
import { getChannel, refreshAuthButton } from "@ui/settings";
import { formatChannel } from "@utils";
import { clearAuthTokens, refreshAccessToken } from "./auth";

export let client: Client;

export function isBotConnected(): boolean {
  return Boolean(client) && client.isConnected();
}

export async function reconnectWithRefreshedToken(): Promise<boolean> {
  const token = await refreshAccessToken();

  if (!token) return false;

  Spicetify.showNotification("Twitch token refreshed, reconnecting bot");
  await initNewBot(token, getChannel(), false);
  return true;
}

export async function initNewBot(
  token: string,
  channel: string,
  allowTokenRefresh: boolean = true,
) {
  if (client && client.isConnected()) {
    console.info("Disconnecting bot and removing listeners");
    try {
      await client.disconnect();
    } catch {}
    client.removeAllListeners();
  }

  client = new Client({
    options: {
      skipUpdatingEmotesets: true,
    },
    channels: [channel],
    identity: {
      username: "Bot",
      password: "oauth:" + token,
    },
  });

  try {
    await client.connect();
  } catch (error: unknown) {
    console.error("Error connecting bot:", error);
    if (typeof error !== "string") return;

    if (error.includes("Login authentication failed")) {
      if (allowTokenRefresh && (await reconnectWithRefreshedToken())) return;

      Spicetify.showNotification(
        "Login authentication failed. Please re-authorize.",
        true,
        30_000, // 30 seconds
      );
      clearAuthTokens();
      refreshAuthButton();
    } else {
      Spicetify.showNotification(`Error connecting bot: ${error}`, true);
    }
  }

  if (client.isConnected()) {
    console.info("Bot connected");
    Spicetify.showNotification("Bot connected");
  }

  client.addListener("message", handlerMessage);
  client.addListener("disconnected", disconnectHandler);
}

export async function reconnect() {
  if (!client) {
    return Spicetify.showNotification(
      "Bot is not authorized and not connected to the chat",
    );
  }

  await disconnect();

  client.opts.channels = [formatChannel(getChannel())];
  client.channels = [];

  await client
    .connect()
    .then(() => {
      console.info("Bot reconnected");
      Spicetify.showNotification("Bot reconnected");
    })
    .catch((error: unknown) => {
      console.error("Error reconnecting bot:", error);
      if (typeof error === "string") {
        Spicetify.showNotification(`Error reconnecting bot: ${error}`, true);
      }
    });
}

export async function disconnect() {
  try {
    if (!isBotConnected()) {
      return Spicetify.showNotification("Bot is not connected to the chat");
    }

    await client.disconnect();
    console.info("Bot disconnected");
  } catch (error) {
    console.error(`Error disconnecting bot: ${error}`);
    Spicetify.showNotification(`Error disconnecting bot: ${error}`);
  }
}

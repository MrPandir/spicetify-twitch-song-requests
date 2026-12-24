import { initNewBot, ensureValidAccessToken, getAccessToken } from "@bot";
import { addSettings, getChannel } from "@ui/settings";

async function main() {
  await addSettings();

  const accessToken = await ensureValidAccessToken();

  if (!accessToken) {
    const hadToken = !!getAccessToken();

    if (hadToken) {
      Spicetify.showNotification(
        "Could not refresh the Twitch token. Please log in again.",
        true,
        30_000,
      );
    } else {
      console.log("Use Login in settings to authorize the bot.");
    }

    return;
  }

  await initNewBot(accessToken, getChannel());
}

export default main;

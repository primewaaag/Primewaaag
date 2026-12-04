// One-time helper: get a Twitch refresh token that can read your channel's subscribers.
//
// 1. In https://dev.twitch.tv/console/apps create an app (Category: Website Integration,
//    Client type: Confidential) with OAuth Redirect URL  http://localhost:3456/callback
// 2. Put TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in .env.local
// 3. Run  npm run twitch:auth  and sign in with your streaming account in the browser
// 4. Copy the printed TWITCH_REFRESH_TOKEN into .env.local (and later into Railway)

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

try {
  process.loadEnvFile(".env.local");
} catch {
  // no .env.local yet
}
const id = process.env.TWITCH_CLIENT_ID;
const secret = process.env.TWITCH_CLIENT_SECRET;
if (!id || !secret) {
  console.error("Set TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in .env.local first.");
  process.exit(1);
}

const redirect = "http://localhost:3456/callback";
const state = randomBytes(16).toString("hex");
const authUrl =
  "https://id.twitch.tv/oauth2/authorize?" +
  new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: "code", scope: "channel:read:subscriptions", state });

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", redirect);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  const code = url.searchParams.get("code");
  if (!code || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Authorization failed or was cancelled.");
    return;
  }
  const tokenRes = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, code, grant_type: "authorization_code", redirect_uri: redirect }),
  });
  const json = await tokenRes.json();
  if (!tokenRes.ok) {
    res.writeHead(500).end("Token exchange failed, see terminal.");
    console.error(json);
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" }).end("Done! You can close this tab and go back to the terminal.");
    console.log("\nAdd this to .env.local:\n");
    console.log(`TWITCH_REFRESH_TOKEN=${json.refresh_token}\n`);
  }
  server.close();
});

server.listen(3456, () => {
  console.log("Open this link and sign in with your Twitch streaming account:\n");
  console.log(authUrl + "\n");
});

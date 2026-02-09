/**
 * One-time OAuth flow: opens browser for consent, catches redirect, saves token to secrets/token.json.
 * Run: node adapters/authorize.js
 *
 * Prerequisite: In Google Cloud Console, add this exact redirect URI to your OAuth client:
 *   http://localhost:3000
 * (APIs & Services → Credentials → your OAuth client → Authorized redirect URIs)
 * Then add the same to secrets/oauth_client.json in the "redirect_uris" array.
 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { google } = require("googleapis");
const open = require("open").default || require("open");

const REDIRECT_PORT = 3000;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}`;
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

const secretsDir = path.join(__dirname, "..", "secrets");
const credPath = path.join(secretsDir, "oauth_client.json");
const tokenPath = path.join(secretsDir, "token.json");

if (fs.existsSync(tokenPath)) {
  console.log("token.json already exists. Delete it first if you want to re-authorize.");
  process.exit(0);
}

const credentials = JSON.parse(fs.readFileSync(credPath, "utf-8"));
const { client_id, client_secret, redirect_uris } = credentials.installed || credentials.web;

// Use our fixed redirect for the local server (must be in redirect_uris in Console + oauth_client.json)
const oauth2Client = new google.auth.OAuth2(client_id, client_secret, REDIRECT_URI);
const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
  prompt: "consent",
});

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (error) {
    res.statusCode = 400;
    res.end(`<h1>Authorization failed</h1><p>Error: ${error}</p>`);
    server.close();
    return;
  }

  if (!code) {
    res.end("<h1>Missing code</h1><p>No authorization code in URL.</p>");
    server.close();
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), "utf-8");
    res.end("<h1>Success</h1><p>Token saved to secrets/token.json. You can close this tab.</p>");
    console.log("\n✅ Token saved to secrets/token.json");
  } catch (err) {
    res.statusCode = 500;
    res.end(`<h1>Error</h1><pre>${err.message}</pre>`);
    console.error(err);
  }
  server.close();
  process.exit(0);
});

server.listen(REDIRECT_PORT, () => {
  console.log("\n1. Opening browser for Google sign-in...");
  console.log("2. After approving, you'll be redirected back here and the token will be saved.\n");
  open(authUrl);
});

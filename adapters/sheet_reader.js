import fs from "fs";
import path from "path";
import { google } from "googleapis";
import { fileURLToPath } from "url";
import open from "open";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TOKEN_PATH = path.join(__dirname, "../secrets/oauth_token.json");
const CREDENTIALS_PATH = path.join(__dirname, "../secrets/oauth_client.json");

export async function getAuthClient() {
  const credentials = JSON.parse(
    fs.readFileSync(CREDENTIALS_PATH, "utf-8")
  );

  const { client_id, client_secret, redirect_uris } =
    credentials.installed;

  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirect_uris[0]
  );

  // If token exists, use it
  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(
      fs.readFileSync(TOKEN_PATH, "utf-8")
    );
    oAuth2Client.setCredentials(token);
    return oAuth2Client;
  }

  // Otherwise trigger OAuth flow
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/spreadsheets.readonly",
      "https://www.googleapis.com/auth/gmail.send"
    ]
  });

  console.log("\n🔐 Authorizing access to Google Sheets...");
  console.log("Opening browser...");

  await open(authUrl);

  console.log("\nPaste the code from the browser here:");

  const code = await new Promise((resolve) => {
    process.stdin.once("data", (data) => {
      resolve(data.toString().trim());
    });
  });

  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);

  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));

  console.log("✅ OAuth successful. Token saved.");

  return oAuth2Client;
}

// -------------------------------------
// PUBLIC FUNCTION (USED BY ORCHESTRATOR)
// -------------------------------------

export async function readGoogleSheet(spreadsheetId, range) {
  if (!spreadsheetId || !range) {
    throw new Error("Spreadsheet ID and range are required");
  }

  const auth = await getAuthClient();

  const sheets = google.sheets({
    version: "v4",
    auth
  });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range
  });

  return response.data;
}

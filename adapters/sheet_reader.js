const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");

/**
 * Load OAuth2 client from secrets/oauth_client.json.
 * Uses token from secrets/token.json if present; otherwise you must run the OAuth flow once.
 */
function getAuthClient() {
  const secretsDir = path.join(__dirname, "..", "secrets");
  const credPath = path.join(secretsDir, "oauth_client.json");
  const tokenPath = path.join(secretsDir, "token.json");

  const credentials = JSON.parse(fs.readFileSync(credPath, "utf-8"));
  const { client_id, client_secret, redirect_uris } = credentials.installed || credentials.web;

  const oauth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  if (fs.existsSync(tokenPath)) {
    const token = JSON.parse(fs.readFileSync(tokenPath, "utf-8"));
    oauth2Client.setCredentials(token);
    return oauth2Client;
  }

  throw new Error(
    "No token.json found in secrets/. Run the OAuth flow first (e.g. with a small script that gets authUrl and saves the token after consent)."
  );
}

/**
 * Fetches data from a Google Sheet.
 * @param {string} spreadsheetId - The sheet ID from the URL
 * @param {string} range - A1 notation, e.g. "Sheet1!A1:Z100"
 * @returns {Promise<object>} - { range, values } or the raw response
 */
async function readGoogleSheet(spreadsheetId, range) {
  const auth = getAuthClient();
  const sheets = google.sheets({ version: "v4", auth });
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  return res.data;
}

// ---- Run when executed directly ----
if (process.argv[1].includes("sheet_reader.js")) {
  const SPREADSHEET_ID = "1Mb8JIh48wsXJ-H6ZVQ_ZFD19tDXTCG6upJEMjdHl268";
  const RANGE = "Participants!A1:U100";

  readGoogleSheet(SPREADSHEET_ID, RANGE)
    .then((data) => {
      console.log("\n✅ Sheet data fetched:\n");
      console.log(JSON.stringify(data, null, 2));
    })
    .catch(console.error);
}

module.exports = { readGoogleSheet };

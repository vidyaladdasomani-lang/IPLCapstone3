import { google } from "googleapis";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TOKEN_PATH = path.join(__dirname, "../secrets/oauth_token.json");
const CREDENTIALS_PATH = path.join(__dirname, "../secrets/oauth_client.json");

async function getAuthClient() {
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

  const token = JSON.parse(
    fs.readFileSync(TOKEN_PATH, "utf-8")
  );

  oAuth2Client.setCredentials(token);

  return oAuth2Client;
}

export async function sendEmail({ to, subject, body }) {
  const auth = await getAuthClient();
  const gmail = google.gmail({ version: "v1", auth });

  const message = [
    `To: ${to}`,
    "Content-Type: text/plain; charset=utf-8",
    "MIME-Version: 1.0",
    `Subject: ${subject}`,
    "",
    body
  ].join("\n");

  const encodedMessage = Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: encodedMessage
    }
  });

  console.log(`📧 Email sent to ${to}`);
}

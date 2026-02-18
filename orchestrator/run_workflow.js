import fs from "fs";
import { readGoogleSheet } from "../adapters/sheet_reader.js";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import { runSheetInterpreter } from "../agents/sheet-interpreter/local_runner.js";
import { runMessagePlanner } from "../agents/message-planner/local_runner.js";
import { runLifecycleAgent } from "../agents/lifecycle-agent/local_runner.js";
import { runFeedbackAgent } from "../agents/feedback-agent/local_runner.js";
import { sendEmail } from "../adapters/gmail_sender.js";


// -------------------------------------
// CONFIGURATION
// -------------------------------------

const SPREADSHEET_ID = "1TvcjTWXqdQYdMReb7l8Mij3HWKGUmzAFl1Mn0WGGKMA";
const RANGE = "Sheet1!A1:Z1000";

// -------------------------------------
// STEP 1: Fetch Live Google Sheet
// -------------------------------------

console.log("📥 Fetching Google Sheet data...");

const googleSheetRaw = await readGoogleSheet(SPREADSHEET_ID, RANGE);

console.log("✔ Sheet fetched successfully");

// -------------------------------------
// STEP 2: Agent 1 - Sheet Interpreter
// -------------------------------------

const sheetOutput = runSheetInterpreter(googleSheetRaw);

fs.writeFileSync(
  path.join(__dirname, "../contracts/sheet_output.json"),
  JSON.stringify(sheetOutput, null, 2)
);


console.log("✔ Agent 1 (Sheet Interpreter) completed");

// // -------------------------------------
// // STEP 3: Agent 2 - Message Planner
// // -------------------------------------

// -------------------------------------
// UTILITY: Calculate Days To Event
// -------------------------------------

function calculateDaysToEvent(sessionDate) {
  if (!sessionDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDate = new Date(sessionDate);
  eventDate.setHours(0, 0, 0, 0);

  const diffTime = eventDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// -------------------------------------
// STEP 3 → Agent 3 + Agent 2 (Proper Order)
// -------------------------------------

const finalResults = [];

for (const participant of sheetOutput.participants) {

  // ------------------------
  // Agent 3 → Lifecycle
  // ------------------------
  const lifecycleOutput = runLifecycleAgent({
    participant
  });

  // ------------------------
  // Calculate Days
  // ------------------------
  const days_to_event = calculateDaysToEvent(participant.session_date);

  // ------------------------
// Agent 2 → Message Planner
// ------------------------

const messagePlan = runMessagePlanner({
  participant,
  lifecycle_state: lifecycleOutput.lifecycle_state,
  days_to_event
});

// ------------------------
// Simulate Sending (Safe Mode)
// ------------------------

if (messagePlan.decision.should_send) {
  await sendEmail({
    to: participant.email,
    subject: messagePlan.subject,
    body: messagePlan.body
  });
}

// ------------------------
// Save Final Output
// ------------------------

finalResults.push({
  participant,
  lifecycle_state: lifecycleOutput.lifecycle_state,
  days_to_event,
  message_decision: messagePlan.decision,
  subject: messagePlan.subject,
  body: messagePlan.body
});


fs.writeFileSync(
  path.join(__dirname, "../contracts/lifecycle_state.json"),
  JSON.stringify(finalResults, null, 2)
)};

console.log("✔ Agent 3 (Lifecycle) completed");
console.log("✔ Agent 2 (Message Planner) completed");

console.log("\n🎉 FULL END-TO-END WORKFLOW COMPLETED SUCCESSFULLY");
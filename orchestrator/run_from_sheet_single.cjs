// CommonJS part: use the existing sheet_reader
const { readGoogleSheet } = require("../adapters/sheet_reader.js");
const fs = require("fs");
const path = require("path");

async function main() {
  const SPREADSHEET_ID = "1Mb8JIh48wsXJ-H6ZVQ_ZFD19tDXTCG6upJEMjdHl268";         // same as in sheet_reader.js
  const RANGE = "Participants!A1:U100";           // same as you used before

  const data = await readGoogleSheet(SPREADSHEET_ID, RANGE);

  const [headers, ...rows] = data.values;
  const firstRow = rows[0];
  if (!firstRow) {
    console.error("No data rows found");
    return;
  }

  // Map first row into an object using header names
  const firstRowObj = {};
  headers.forEach((h, i) => {
    firstRowObj[h] = firstRow[i] ?? "";
  });

  const sheetInterpreterInput = {
    sheet_name: "Event Registrations",
    headers,
    sample_rows: [firstRowObj]   // just the first row
  };

  // Dynamically import your 4 agents (they are ES modules)
  const { runSheetInterpreter } = await import("../agents/sheet-interpreter/local_runner.js");
  const { runMessagePlanner }   = await import("../agents/message-planner/local_runner.js");
  const { runLifecycleAgent }   = await import("../agents/lifecycle-agent/local_runner.js");
  const { runFeedbackAgent }    = await import("../agents/feedback-agent/local_runner.js");

  // Now reuse the same logic as in run_workflow.js,
  // but starting from sheetInterpreterInput instead of reading sample_input.json

  const sheetOutput = runSheetInterpreter(sheetInterpreterInput);
  fs.writeFileSync(
    path.join(__dirname, "..", "contracts", "sheet_output.json"),
    JSON.stringify(sheetOutput, null, 2)
  );

  const messagePlannerInput = {
    participant: sheetOutput.participants,
    event: {
      ...sheetOutput.event,
      days_to_event: 3
    },
    lifecycle_state: "Registered",
    interaction_history: []
  };
  const messagePlan = runMessagePlanner(messagePlannerInput);
  fs.writeFileSync(
    path.join(__dirname, "..", "contracts", "message_plan.json"),
    JSON.stringify(messagePlan, null, 2)
  );

  const lifecycleInput = {
    participant: messagePlannerInput.participant,
    attendance: "Yes",
    interaction_history: []
  };
  const lifecycleOutput = runLifecycleAgent(lifecycleInput);
  fs.writeFileSync(
    path.join(__dirname, "..", "contracts", "lifecycle_state.json"),
    JSON.stringify(lifecycleOutput, null, 2)
  );

  const feedbackInput = {
    participant: lifecycleInput.participant,
    lifecycle_state: lifecycleOutput.lifecycle_state,
    feedback_text: "Very useful and practical session"
  };
  const feedbackOutput = runFeedbackAgent(feedbackInput);
  fs.writeFileSync(
    path.join(__dirname, "..", "contracts", "follow_up_actions.json"),
    JSON.stringify(feedbackOutput, null, 2)
  );

  console.log("✅ Single-row workflow from Google Sheet completed");
}

main().catch(console.error);
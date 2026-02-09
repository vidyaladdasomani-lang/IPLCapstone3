import fs from "fs";
import { runSheetInterpreter } from "../agents/sheet-interpreter/local_runner.js";
import { runMessagePlanner } from "../agents/message-planner/local_runner.js";
import { runLifecycleAgent } from "../agents/lifecycle-agent/local_runner.js";
import { runFeedbackAgent } from "../agents/feedback-agent/local_runner.js";

// --------------------
// STEP 1: Agent 1
// --------------------
const rawSheetInput = JSON.parse(
  fs.readFileSync("../agents/sheet-interpreter/sample_input.json", "utf-8")
);

const sheetOutput = runSheetInterpreter(rawSheetInput);
fs.writeFileSync(
  "../contracts/sheet_output.json",
  JSON.stringify(sheetOutput, null, 2)
);

console.log("✔ Agent 1 (Sheet Interpreter) completed");

// --------------------
// STEP 2: Agent 2
// --------------------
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
  "../contracts/message_plan.json",
  JSON.stringify(messagePlan, null, 2)
);

console.log("✔ Agent 2 (Message Planner) completed");

// --------------------
// STEP 3: Agent 3
// --------------------
const lifecycleInput = {
  participant: messagePlannerInput.participant,
  attendance: "Yes", // mock data for now
  interaction_history: []
};

const lifecycleOutput = runLifecycleAgent(lifecycleInput);
fs.writeFileSync(
  "../contracts/lifecycle_state.json",
  JSON.stringify(lifecycleOutput, null, 2)
);

console.log("✔ Agent 3 (Lifecycle) completed");

// --------------------
// STEP 4: Agent 4
// --------------------
const feedbackInput = {
  participant: lifecycleInput.participant,
  lifecycle_state: lifecycleOutput.lifecycle_state,
  feedback_text: "Very useful and practical session"
};

const feedbackOutput = runFeedbackAgent(feedbackInput);
fs.writeFileSync(
  "../contracts/follow_up_actions.json",
  JSON.stringify(feedbackOutput, null, 2)
);

console.log("✔ Agent 4 (Feedback & Follow-up) completed");

// --------------------
console.log("\n🎉 FULL END-TO-END WORKFLOW COMPLETED SUCCESSFULLY");

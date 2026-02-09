import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function planMessage(input) {
  const { lifecycle_state, event } = input;

  let message_type = "confirmation";
  let channel = "email";
  let tone = "friendly";
  let send_timing = "immediate";

  if (lifecycle_state === "Registered") {
    if (event.days_to_event <= 2) {
      message_type = "reminder";
      tone = "urgent";
    } else {
      message_type = "confirmation";
    }
  }

  if (lifecycle_state === "Attended") {
    message_type = "follow_up";
    tone = "friendly";
  }

  if (lifecycle_state === "No-show") {
    message_type = "follow_up";
    tone = "neutral";
  }

  return {
    message_type,
    channel,
    tone,
    send_timing
  };
}

//This function is used to run the message planner agent.Export for orchestrator.
export function runMessagePlanner(input) {
  return planMessage(input);
}
// ---- Run locally (only when this file is executed directly) ----
const isRunDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isRunDirectly) {
  const inputPath = path.join(__dirname, "sample_input.json");
  const input = JSON.parse(fs.readFileSync(inputPath, "utf-8"));
  const output = planMessage(input);
  console.log(JSON.stringify(output, null, 2));
}

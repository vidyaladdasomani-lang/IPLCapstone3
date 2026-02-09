import fs from "fs";

// ---- Core logic ----
function determineLifecycle(input) {
  const { attendance } = input;

  let lifecycle_state = "Registered";
  let eligibility_flags = {
    send_feedback: false,
    eligible_for_paid_event: false
  };

  if (attendance === "Yes") {
    lifecycle_state = "Attended";
    eligibility_flags.send_feedback = true;
    eligibility_flags.eligible_for_paid_event = true;
  }

  if (attendance === "No") {
    lifecycle_state = "No-show";
    eligibility_flags.send_feedback = true;
    eligibility_flags.eligible_for_paid_event = false;
  }

  return {
    lifecycle_state,
    eligibility_flags
  };
}

// ✅ EXPORT for orchestrator
export function runLifecycleAgent(input) {
  return determineLifecycle(input);
}

// ---- Local runner ----
if (process.argv[1].includes("local_runner.js")) {
  const input = JSON.parse(fs.readFileSync("sample_input.json", "utf-8"));
  const output = determineLifecycle(input);
  console.log(JSON.stringify(output, null, 2));
}

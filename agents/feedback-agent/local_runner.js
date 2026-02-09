import fs from "fs";

// ---- Helper: simple sentiment check ----
function getSentiment(feedback) {
  if (!feedback) return "neutral";

  const text = feedback.toLowerCase();

  if (text.includes("good") || text.includes("useful") || text.includes("great")) {
    return "positive";
  }

  if (text.includes("bad") || text.includes("confusing") || text.includes("poor")) {
    return "negative";
  }

  return "neutral";
}

// ---- Core logic ----
function decideFollowUp(input) {
  const { lifecycle_state, feedback_text } = input;
  const sentiment = getSentiment(feedback_text);

  let actions = {
    send_thank_you: false,
    request_feedback: false,
    promote_paid_event: false
  };

  let message_tone = "neutral";

  if (lifecycle_state === "Attended") {
    actions.send_thank_you = true;
    message_tone = "friendly";

    if (sentiment !== "negative") {
      actions.promote_paid_event = true;
    }
  }

  if (lifecycle_state === "No-show") {
    actions.request_feedback = true;
    message_tone = "polite";
  }

  return {
    actions,
    message_tone
  };
}

// ✅ EXPORT for orchestrator
export function runFeedbackAgent(input) {
  return decideFollowUp(input);
}

// ---- Local runner ----
if (process.argv[1].includes("local_runner.js")) {
  const input = JSON.parse(fs.readFileSync("sample_input.json", "utf-8"));
  const output = decideFollowUp(input);
  console.log(JSON.stringify(output, null, 2));
}

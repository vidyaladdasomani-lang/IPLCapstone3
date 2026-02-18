import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log("Sheet Interpreter Executed");
function interpretSheet(input) {
  if (!input.values || input.values.length === 0) {
    return {
      participants: [],
      meta: {
        total_rows: 0,
        valid_participants: 0,
        skipped_rows: 0
      },
      warnings: ["No data found in sheet"]
    };
  }

  const headers = input.values[0];
  const rows = input.values.slice(1);

  const headerMap = {};

  headers.forEach((h, index) => {
    const hl = h.toLowerCase();

    if (hl.includes("name")) headerMap.name = index;
    if (hl.includes("email")) headerMap.email = index;
    if (hl.includes("phone")) headerMap.phone = index;
    if (hl.includes("date")) headerMap.date = index;
    if (hl.includes("link")) headerMap.link = index;
    if (hl.includes("status")) headerMap.status = index;
    if (hl.includes("attend")) headerMap.attendance = index;
    if (hl.includes("feedback")) headerMap.feedback = index;
  });

  const participants = [];
  let skipped = 0;

  rows.forEach((row) => {
    const participant = {
      name: row[headerMap.name] || "",
      email: row[headerMap.email] || "",
      phone: row[headerMap.phone] || "",
      session_date: row[headerMap.date] || "",
      session_link: row[headerMap.link] || "",
      registration_status: row[headerMap.status] || "",
      attendance: row[headerMap.attendance] || "",
      feedback: row[headerMap.feedback] || ""
    };

    if (!participant.name || !participant.email) {
      skipped++;
      return;
    }

    participants.push(participant);
  });

  return {
    participants,
    meta: {
      total_rows: rows.length,
      valid_participants: participants.length,
      skipped_rows: skipped
    }
  };
}


// Export for orchestrator
export function runSheetInterpreter(input) {
  return interpretSheet(input);
}

// ---- Run locally (only when executed directly) ----
const isRunDirectly =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isRunDirectly) {
  const inputPath = path.join(__dirname, "sample_input.json");
  const input = JSON.parse(fs.readFileSync(inputPath, "utf-8"));
  const output = interpretSheet(input);
  console.log(JSON.stringify(output, null, 2));
}

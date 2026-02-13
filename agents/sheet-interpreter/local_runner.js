import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function interpretSheet(input) {
  const headers = input.headers || [];

  const participants = {};
  const event = {};
  const lifecycle = {};
  const ignored = [];
  const warnings = [];

  headers.forEach((h) => {
    const hl = h.toLowerCase();

    if (hl.includes("name")) {
      participants.name = h;
    } else if (hl.includes("email")) {
      participants.email = h;
    } else if (hl.includes("phone") || hl.includes("mobile")) {
      participants.phone = h;
    } else if (hl.includes("date")) {
      event.date = h;
    } else if (hl.includes("link") || hl.includes("url")) {
      event.link = h;
    } else if (hl.includes("status")) {
      lifecycle.registration_status = h;
    } else if (hl.includes("attended") || hl.includes("join")) {
      lifecycle.attendance_flag = h;
    } else {
      ignored.push(h);
      warnings.push(`${h} could not be confidently interpreted`);
    }
  });

  return {
    participants,
    event,
    lifecycle_signals: lifecycle,
    communication_ready_fields: [
      ...Object.values(participants),
      ...Object.values(event)
    ],
    ignored_fields: ignored,
    warnings
  };
}
//This function is used to run the sheet interpreter agent.Export for orchestrator.
export function runSheetInterpreter(input) {
  return interpretSheet(input);
}
// ---- Run locally (only when this file is executed directly) ----
const isRunDirectly = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isRunDirectly) {
  const inputPath = path.join(__dirname, "sample_input.json");
  const input = JSON.parse(fs.readFileSync(inputPath, "utf-8"));
  const output = interpretSheet(input);
  fs.writeFileSync(
    path.join(__dirname, "contract_output.json"),
    JSON.stringify(output, null, 2)
  );
  
  console.log("Output written to contract_output.json");
}
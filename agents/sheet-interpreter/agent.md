# Sheet Interpreter Agent

## 1. Purpose

The Sheet Interpreter Agent analyzes the structure of a Google Sheet
(using column headers and sample rows) and converts it into a normalized,
semantic JSON contract usable by downstream agents in the system.

---

## 2. Inputs

- Sheet name
- Column headers
- Sample rows (optional but recommended)

Input format: `sample_input.json`

---

## 3. Outputs

Structured JSON following the contract schema:

- participants
- event
- lifecycle_signals
- communication_ready_fields
- ignored_fields
- warnings

Output file: `contract_output.json`

---

## 4. Responsibilities

1. Identify participant fields (name, email, phone)
2. Identify event fields (date, time, link)
3. Identify lifecycle indicators (status, attended)
4. Flag ambiguous or unsafe columns
5. Produce normalized JSON output

---

## 5. Processing Logic

The agent performs rule-based keyword matching:

- "name" → participant.name
- "email" → participant.email
- "phone/mobile" → participant.phone
- "date" → event.date
- "link/url" → event.link
- "status" → lifecycle.registration_status
- "attended/join" → lifecycle.attendance_flag

Columns that do not match predefined rules are:
- Preserved
- Added to ignored_fields
- Logged in warnings

---

## 6. Rules

- Never invent column meaning
- If confidence is low, mark the column as ambiguous
- Preserve original column names
- Do not drop columns silently
- Output must strictly follow contract schema

---

## 7. Assumptions

- Headers contain meaningful keywords
- Input JSON is properly structured
- Columns are independent fields

---

## 8. Limitations

- Uses rule-based classification only
- Does not use semantic understanding
- May misclassify uncommon header names

---

## 9. Future Enhancements

- Integrate LLM-based semantic classification
- Add confidence scoring
- Add schema validation
- Support multilingual column headers


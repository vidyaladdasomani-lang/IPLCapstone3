# Feedback & Follow-up Agent

## Purpose
Decide post-event communication based on
participant lifecycle state and feedback sentiment.

## Inputs
- Participant details
- Lifecycle state
- Feedback text (optional)

## Responsibilities
1. Decide if feedback summary is needed
2. Decide if thank-you message should be sent
3. Decide if paid event promotion is appropriate

## Rules
- Attended → always send thank-you
- No-show → send feedback request only
- Paid event promotion ONLY if:
  - Attended
  - Feedback sentiment is positive or neutral
- Never upsell after negative feedback
- Output must strictly follow contract_output.json

## Output Sections
- actions
- message_tone

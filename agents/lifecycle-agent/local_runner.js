export function runLifecycleAgent({ participant }) {
  console.log("Lifecycle Agent Executed");

  if (!participant) {
    throw new Error("Participant data is required");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let sessionDate = null;

  if (participant.session_date) {
    sessionDate = new Date(participant.session_date);
    sessionDate.setHours(0, 0, 0, 0);
  }

  const registration = participant.registration_status?.toLowerCase() || "";
  const attendance = participant.attendance?.toLowerCase() || "";

  let lifecycle_state = "Unknown";
  let reasoning = "";

  // -----------------------------
  // WAITLIST
  // -----------------------------
  if (registration === "waitlisted") {
    lifecycle_state = "Waitlisted";
    reasoning = "Participant is on waitlist.";
  }

  // -----------------------------
  // REGISTERED - FUTURE
  // -----------------------------
  else if (
    registration === "confirmed" &&
    sessionDate &&
    sessionDate > today
  ) {
    lifecycle_state = "Registered";
    reasoning = "Confirmed and event is upcoming.";
  }

  // -----------------------------
  // EVENT DAY
  // -----------------------------
  else if (
    registration === "confirmed" &&
    sessionDate &&
    sessionDate.getTime() === today.getTime()
  ) {
    lifecycle_state = "Event Day";
    reasoning = "Event is happening today.";
  }

  // -----------------------------
  // ATTENDED
  // -----------------------------
  else if (
    registration === "confirmed" &&
    sessionDate &&
    sessionDate < today &&
    attendance === "yes"
  ) {
    lifecycle_state = "Attended";
    reasoning = "Event completed and participant attended.";
  }

  // -----------------------------
  // NO SHOW
  // -----------------------------
  else if (
    registration === "confirmed" &&
    sessionDate &&
    sessionDate < today &&
    attendance === "no"
  ) {
    lifecycle_state = "No-Show";
    reasoning = "Event completed but participant did not attend.";
  }

  return {
    participant_id: participant.email || participant.name,
    lifecycle_state,
    reasoning
  };
}

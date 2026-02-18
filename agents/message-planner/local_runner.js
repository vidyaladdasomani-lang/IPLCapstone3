export function runMessagePlanner(input) {
  const { participant, lifecycle_state, days_to_event = null } = input;

  if (!participant) {
    throw new Error("Participant data is required");
  }

  const decision = {
    should_send: false,
    stage: lifecycle_state,
    message_type: null,
    channel: "Email",
    tone: "Professional",
    priority: "Normal",
    actions: []
  };

  let subject = "";
  let body = "";

  const name = participant.name || "Participant";
  const sessionDate = participant.session_date || "your session";
  const sessionLink = participant.session_link || "";

  // -----------------------------------
  // SAFETY: Prevent outdated sends
  // -----------------------------------
  if (days_to_event !== null && days_to_event < -3) {
    return {
      participant_id: participant.email,
      participant_name: name,
      decision: {
        should_send: false,
        stage: "Expired",
        message_type: "None",
        channel: "Email",
        tone: "N/A",
        priority: "Low",
        actions: []
      },
      subject: "",
      body: ""
    };
  }

  // -----------------------------------
  // PRE-EVENT REMINDER
  // -----------------------------------
  if (lifecycle_state === "Registered" && days_to_event > 0) {
    decision.should_send = true;
    decision.message_type = "Reminder";

    decision.tone = days_to_event <= 1 ? "Urgent" : "Friendly";
    decision.priority = days_to_event <= 1 ? "High" : "Normal";

    subject =
      days_to_event <= 1
        ? `Reminder: Your session is tomorrow`
        : `Reminder: Upcoming session on ${sessionDate}`;

    body = `
Hi ${name},

Just a quick reminder about your upcoming session scheduled on ${sessionDate}.

Session Link:
${sessionLink}

We’re excited to see you there!

Best regards,
Team
`;

    decision.actions.push("Send reminder email");
  }

  // -----------------------------------
  // ATTENDED
  // -----------------------------------
  else if (lifecycle_state === "Attended") {
    decision.should_send = true;
    decision.message_type = "Thank You";
    decision.tone = "Appreciative";
    decision.priority = "High";

    subject = `Thank you for attending 🎉`;

    body = `
Hi ${name},

Thank you for attending the session on ${sessionDate}.

We hope you found it valuable and actionable.

If you’d like to continue learning with us, stay tuned for upcoming advanced workshops.

Best regards,
Team
`;

    decision.actions.push("Send thank you email");
    decision.actions.push("Request feedback");
  }

  // -----------------------------------
  // NO SHOW
  // -----------------------------------
  else if (lifecycle_state === "No Show") {
    decision.should_send = true;
    decision.message_type = "Missed You";
    decision.tone = "Encouraging";

    subject = `We missed you at the session`;

    body = `
Hi ${name},

We noticed you couldn’t attend the session on ${sessionDate}.

No worries — we’d love to see you in an upcoming session.

Let us know if you'd like the next schedule.

Best regards,
Team
`;

    decision.actions.push("Send missed-you email");
  }

  // -----------------------------------
  // WAITLISTED
  // -----------------------------------
  else if (lifecycle_state === "Waitlisted") {
    decision.should_send = true;
    decision.message_type = "Waitlist Update";
    decision.tone = "Informative";

    subject = `Update regarding your registration`;

    body = `
Hi ${name},

You are currently on the waitlist for the session on ${sessionDate}.

We will notify you if a seat becomes available.

Thank you for your patience.

Best regards,
Team
`;

    decision.actions.push("Send waitlist update");
  }

  // -----------------------------------
  // DEFAULT
  // -----------------------------------
  else {
    decision.stage = "No Action";
  }

  return {
    participant_id: participant.email,
    participant_name: name,
    decision,
    subject,
    body
  };
}

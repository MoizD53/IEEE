/**
 * Active conference isolation helper.
 *
 * Historical records from the previous conference remain safely stored in Turso
 * under LEGACY_CONFERENCE_ID ("cicon-2026").
 *
 * All active portal pages, API routes, exports, and server actions filter by
 * ACTIVE_CONFERENCE_ID so archived records are completely hidden without
 * deleting or modifying historical data.
 */
export const LEGACY_CONFERENCE_ID = "cicon-2026";

export const ACTIVE_CONFERENCE_ID =
  process.env.ACTIVE_CONFERENCE_ID?.trim() || "gscon-2027";

export function activePaperWhere() {
  return { conferenceId: ACTIVE_CONFERENCE_ID };
}

export function activeFeedbackWhere() {
  return { conferenceId: ACTIVE_CONFERENCE_ID };
}

export function activePaperRelationWhere() {
  return { paper: { conferenceId: ACTIVE_CONFERENCE_ID } };
}

export function activeChairWhere() {
  return { role: "SESSION_CHAIR", conferenceId: ACTIVE_CONFERENCE_ID };
}

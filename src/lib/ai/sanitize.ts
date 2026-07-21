import type { BriefFormInput } from "@/lib/schemas";

// Control characters (tabs and newlines survive via the whitespace collapse
// below), plus the invisible ones — zero-width joiners, bidi overrides, BOM —
// that hide an instruction from a human reviewer while the model still reads it.
const INVISIBLE = new RegExp(
  "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F" +
    "\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\uFEFF]",
  "g",
);

// "System:", "Assistant:" at the start of a line — the shape of a forged turn.
const ROLE_MARKER = /^[ \t]*(system|assistant|user|developer)[ \t]*:/gim;

/**
 * Escaping angle brackets is the structural point: the prompt wraps each field
 * in an XML-ish tag, so a client who types `</enquiry>` could otherwise close
 * the untrusted block early and have the rest read as instructions.
 *
 * Phrase blocklists ("ignore previous instructions") are deliberately absent —
 * they are trivially reworded. The real defences are this delimiter integrity,
 * the system prompt declaring the block as data, and Zod parsing of the reply.
 */
export function sanitizeForPrompt(value: string, maxLength: number): string {
  return value
    .replace(INVISIBLE, "")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(ROLE_MARKER, "$1 -")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Only free-text fields need this. `neededServices`, `budgetRange` and
 * `desiredDeadline` are already constrained to enums and an ISO date by the
 * form schema, so they cannot carry an injection payload.
 */
export function sanitizeBriefInput(input: BriefFormInput): BriefFormInput {
  return {
    ...input,
    companyName: sanitizeForPrompt(input.companyName, 80),
    sector: sanitizeForPrompt(input.sector, 80),
    objective: sanitizeForPrompt(input.objective, 600),
    audience: sanitizeForPrompt(input.audience, 300),
  };
}

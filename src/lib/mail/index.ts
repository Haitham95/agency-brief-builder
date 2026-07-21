import type { Mailer } from "@/types";

import { consoleMailer } from "./console.mailer";

const MAILERS: Record<string, Mailer> = {
  console: consoleMailer,
};

/** Selected by MAILER. Unset or unrecognised means the console mailer. */
export function createMailer(name = process.env.MAILER): Mailer {
  return MAILERS[name ?? ""] ?? consoleMailer;
}

export { buildBriefEmail } from "./brief-email";

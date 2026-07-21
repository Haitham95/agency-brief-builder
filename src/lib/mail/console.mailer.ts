import type { EmailMessage, Mailer } from "@/types";

/**
 * The default. Renders the exact message to the server log so the whole flow is
 * demonstrable with no mail account and no key.
 */
export const consoleMailer: Mailer = {
  name: "console",

  async send(message: EmailMessage) {
    console.info(
      [
        "───────── email ─────────",
        `To:      ${message.to}`,
        `From:    ${message.from}`,
        `Subject: ${message.subject}`,
        "",
        message.body,
        "─────────────────────────",
      ].join("\n"),
    );
  },
};

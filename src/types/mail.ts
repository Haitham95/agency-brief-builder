export type EmailMessage = {
  to: string;
  from: string;
  subject: string;
  body: string;
};

/**
 * The port. Swapping the console mailer for Resend, Postmark or SMTP is a new
 * file plus one line in the factory — no caller changes.
 */
export type Mailer = {
  readonly name: string;
  send(message: EmailMessage): Promise<void>;
};

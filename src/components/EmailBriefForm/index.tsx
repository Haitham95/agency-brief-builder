"use client";

import { useActionState } from "react";

import { sendBriefEmail } from "@/actions/send-brief-email";
import { FieldContainer } from "@/components/FieldContainer";
import { TextInput } from "@/components/TextInput";
import type { EmailFormState } from "@/types";

import type { EmailBriefFormProps } from "./types";

const INITIAL_STATE: EmailFormState = { status: "idle" };

export function EmailBriefForm({ briefId }: EmailBriefFormProps) {
  const [state, formAction, isPending] = useActionState(
    sendBriefEmail,
    INITIAL_STATE,
  );

  return (
    <section aria-labelledby="email-brief" className="flex flex-col gap-3">
      <h2
        id="email-brief"
        className="text-xl font-semibold text-zinc-900 dark:text-zinc-50"
      >
        Send it to your inbox
      </h2>

      <form action={formAction} noValidate className="flex flex-col gap-3">
        <input type="hidden" name="briefId" value={briefId} />

        <FieldContainer
          id="email"
          label="Email address"
          hint="We send the brief and the discovery questions in one message."
          error={state.status === "error" ? state.message : undefined}
        >
          <TextInput
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            hasHint
            hasError={state.status === "error"}
          />
        </FieldContainer>

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="inline-flex min-h-11 w-fit items-center justify-center rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Sending…" : "Email me this brief"}
        </button>

        {state.status === "sent" && (
          <p
            role="status"
            className="text-sm font-medium text-green-700 dark:text-green-400"
          >
            {state.message}
          </p>
        )}
      </form>
    </section>
  );
}

"use client";

import { useActionState, useEffect, useRef } from "react";

import { submitBrief } from "@/actions/submit-brief";
import { CheckboxGroup } from "@/components/CheckboxGroup";
import { FieldContainer } from "@/components/FieldContainer";
import { SelectInput } from "@/components/SelectInput";
import { TextArea } from "@/components/TextArea";
import { TextInput } from "@/components/TextInput";
import { BEYOND_X_SERVICES, BUDGET_RANGES } from "@/lib/constants";
import type { BriefFormState } from "@/types";

import type { BriefFormProps } from "./types";

const INITIAL_STATE: BriefFormState = {};

export function BriefForm({ minDeadline }: BriefFormProps) {
  const [state, formAction, isPending] = useActionState(submitBrief, INITIAL_STATE);
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorOn = (field: string) => state.fieldErrors?.[field]?.[0];
  const hasFailed = Boolean(state.message || state.fieldErrors);

  useEffect(() => {
    if (state.message || state.fieldErrors) summaryRef.current?.focus();
  }, [state]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      {hasFailed && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {state.message ?? "Please correct the highlighted fields and try again."}
        </div>
      )}

      <FieldContainer
        id="companyName"
        label="Company name"
        error={errorOn("companyName")}
      >
        <TextInput
          id="companyName"
          name="companyName"
          required
          autoComplete="organization"
          placeholder="Acme Foods"
          defaultValue={state.values?.companyName}
          hasError={Boolean(errorOn("companyName"))}
        />
      </FieldContainer>

      <FieldContainer
        id="sector"
        label="Sector or industry"
        error={errorOn("sector")}
      >
        <TextInput
          id="sector"
          name="sector"
          required
          placeholder="FMCG, fintech, hospitality…"
          defaultValue={state.values?.sector}
          hasError={Boolean(errorOn("sector"))}
        />
      </FieldContainer>

      <FieldContainer
        id="objective"
        label="What do you want to achieve?"
        hint="The clearer the objective, the sharper the brief."
        error={errorOn("objective")}
      >
        <TextArea
          id="objective"
          name="objective"
          required
          rows={4}
          maxLength={1000}
          placeholder="Launch a new snack line across the GCC within two quarters."
          defaultValue={state.values?.objective}
          hasHint
          hasError={Boolean(errorOn("objective"))}
        />
      </FieldContainer>

      <FieldContainer
        id="audience"
        label="Target audience"
        error={errorOn("audience")}
      >
        <TextArea
          id="audience"
          name="audience"
          required
          rows={3}
          maxLength={500}
          placeholder="Urban millennials aged 25-35 in Egypt and the UAE"
          defaultValue={state.values?.audience}
          hasError={Boolean(errorOn("audience"))}
        />
      </FieldContainer>

      <CheckboxGroup
        id="neededServices"
        name="neededServices"
        legend="Which services do you need?"
        hint="Select everything that applies."
        options={BEYOND_X_SERVICES}
        defaultValue={state.values?.neededServices}
        error={errorOn("neededServices")}
      />

      <FieldContainer
        id="budgetRange"
        label="Budget range"
        error={errorOn("budgetRange")}
      >
        {/* Keyed on the returned value: React resets the form once the action
            settles, and a select's defaultValue is only applied on mount, so
            without a remount the chosen budget is silently cleared on error. */}
        <SelectInput
          key={state.values?.budgetRange ?? ""}
          id="budgetRange"
          name="budgetRange"
          required
          placeholder="Select a budget range"
          options={BUDGET_RANGES}
          defaultValue={state.values?.budgetRange}
          hasError={Boolean(errorOn("budgetRange"))}
        />
      </FieldContainer>

      <FieldContainer
        id="desiredDeadline"
        label="Desired deadline"
        error={errorOn("desiredDeadline")}
      >
        <TextInput
          id="desiredDeadline"
          name="desiredDeadline"
          type="date"
          required
          min={minDeadline}
          defaultValue={state.values?.desiredDeadline}
          hasError={Boolean(errorOn("desiredDeadline"))}
        />
      </FieldContainer>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {isPending && (
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {isPending ? "Building your brief…" : "Build my brief"}
      </button>
    </form>
  );
}

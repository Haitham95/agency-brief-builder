import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BeyondXService, BudgetRange } from "@/lib/constants";
import type { BriefFormState } from "@/types";

const { submitBrief } = vi.hoisted(() => ({ submitBrief: vi.fn() }));
vi.mock("@/actions/submit-brief", () => ({ submitBrief }));

const { BriefForm } = await import("@/components/BriefForm");

const typedValues = {
  companyName: "A",
  sector: "FMCG",
  objective: "Launch a new snack line across the GCC within two quarters.",
  audience: "Urban millennials aged 25-35",
  neededServices: [BeyondXService.DigitalMarketing],
  budgetRange: BudgetRange.From15kTo30k,
  desiredDeadline: "2030-01-01",
};

const rejection: BriefFormState = {
  fieldErrors: { companyName: ["Company name must be at least 2 characters"] },
  values: typedValues,
};

async function fillAndSubmit() {
  const user = userEvent.setup();

  await user.type(screen.getByLabelText("Company name"), typedValues.companyName);
  await user.type(screen.getByLabelText("Sector or industry"), typedValues.sector);
  await user.type(
    screen.getByLabelText("What do you want to achieve?"),
    typedValues.objective,
  );
  await user.type(screen.getByLabelText("Target audience"), typedValues.audience);
  await user.click(screen.getByLabelText(BeyondXService.DigitalMarketing));
  await user.selectOptions(
    screen.getByLabelText("Budget range"),
    typedValues.budgetRange,
  );
  await user.click(screen.getByRole("button", { name: /build my brief/i }));
}

describe("BriefForm", () => {
  beforeEach(() => {
    submitBrief.mockReset();
  });

  it("labels every control and groups the services in a fieldset", () => {
    render(<BriefForm minDeadline="2026-07-21" />);

    expect(screen.getByLabelText("Company name")).toBeInTheDocument();
    expect(screen.getByLabelText("Budget range")).toBeInTheDocument();
    expect(screen.getByLabelText("Desired deadline")).toHaveAttribute(
      "min",
      "2026-07-21",
    );
    expect(
      screen.getByRole("group", { name: "Which services do you need?" }),
    ).toBeInTheDocument();
  });

  it("announces the failure summary and moves focus to it", async () => {
    submitBrief.mockResolvedValue(rejection);
    render(<BriefForm minDeadline="2026-07-21" />);

    await fillAndSubmit();

    const summary = await screen.findByRole("alert");
    await waitFor(() => expect(summary).toHaveFocus());
  });

  it("wires each field error to its control for screen readers", async () => {
    submitBrief.mockResolvedValue(rejection);
    render(<BriefForm minDeadline="2026-07-21" />);

    await fillAndSubmit();

    const input = await screen.findByLabelText("Company name");
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    expect(input).toHaveAttribute("aria-describedby", "companyName-error");
    expect(document.getElementById("companyName-error")).toHaveTextContent(
      "Company name must be at least 2 characters",
    );
  });

  it("keeps what the user typed after a rejected submit", async () => {
    submitBrief.mockResolvedValue(rejection);
    render(<BriefForm minDeadline="2026-07-21" />);

    await fillAndSubmit();
    await waitFor(() =>
      expect(screen.getByLabelText("Company name")).toHaveAttribute(
        "aria-invalid",
        "true",
      ),
    );

    expect(screen.getByLabelText("Company name")).toHaveValue("A");
    expect(screen.getByLabelText("Sector or industry")).toHaveValue("FMCG");
    expect(screen.getByLabelText("What do you want to achieve?")).toHaveValue(
      typedValues.objective,
    );
    expect(screen.getByLabelText("Budget range")).toHaveValue(
      typedValues.budgetRange,
    );
    expect(screen.getByLabelText(BeyondXService.DigitalMarketing)).toBeChecked();
  });

  it("disables and marks the submit button busy while the action runs", async () => {
    let release: (state: BriefFormState) => void = () => {};
    submitBrief.mockReturnValue(
      new Promise<BriefFormState>((resolve) => {
        release = resolve;
      }),
    );
    render(<BriefForm minDeadline="2026-07-21" />);

    await fillAndSubmit();

    const button = await screen.findByRole("button", {
      name: /building your brief/i,
    });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    release({});
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /build my brief/i })).toBeEnabled(),
    );
  });
});

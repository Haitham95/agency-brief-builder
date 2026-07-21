import { describe, expect, it } from "vitest";
import { z } from "zod";

import { BeyondXService, BudgetRange } from "@/lib/constants";
import { isoDateInDays } from "@/lib/utils";
import { briefFormSchema } from "@/lib/schemas";

const validInput = {
  companyName: "Acme Foods",
  sector: "FMCG",
  objective: "Launch a new snack line across the GCC within two quarters.",
  audience: "Urban millennials aged 25-35 in Egypt and the UAE",
  neededServices: [
    BeyondXService.BrandingIdentity,
    BeyondXService.DigitalMarketing,
  ],
  budgetRange: BudgetRange.From15kTo30k,
  desiredDeadline: isoDateInDays(60),
};

const fieldErrorsFor = (input: unknown) => {
  const result = briefFormSchema.safeParse(input);
  expect(result.success).toBe(false);
  return z.flattenError(result.error!).fieldErrors;
};

describe("briefFormSchema", () => {
  it("accepts a well-formed submission", () => {
    const result = briefFormSchema.safeParse(validInput);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(validInput);
  });

  it("trims surrounding whitespace before enforcing minimum length", () => {
    const result = briefFormSchema.safeParse({
      ...validInput,
      companyName: "  Acme Foods  ",
    });

    expect(result.data?.companyName).toBe("Acme Foods");
  });

  it("rejects a name that is only long enough because of whitespace", () => {
    expect(fieldErrorsFor({ ...validInput, companyName: "  a  " })).toMatchObject({
      companyName: ["Company name must be at least 2 characters"],
    });
  });

  it("reports every invalid field at once", () => {
    const errors = fieldErrorsFor({
      companyName: "A",
      sector: "",
      objective: "short",
      audience: "x",
      neededServices: [],
      budgetRange: "",
      desiredDeadline: "",
    });

    expect(Object.keys(errors).sort()).toEqual([
      "audience",
      "budgetRange",
      "companyName",
      "desiredDeadline",
      "neededServices",
      "objective",
      "sector",
    ]);
  });

  it("rejects services outside the Beyond X catalogue", () => {
    expect(
      fieldErrorsFor({ ...validInput, neededServices: ["Rocket Surgery"] }),
    ).toMatchObject({ neededServices: ["Unknown service selected"] });
  });

  it("rejects duplicate services", () => {
    expect(
      fieldErrorsFor({
        ...validInput,
        neededServices: [
          BeyondXService.BrandingIdentity,
          BeyondXService.BrandingIdentity,
        ],
      }),
    ).toMatchObject({
      neededServices: ["Each service can only be selected once"],
    });
  });

  it("rejects a budget range that is not on the price list", () => {
    expect(fieldErrorsFor({ ...validInput, budgetRange: "$1 - $2" })).toMatchObject(
      { budgetRange: ["Please select a budget range"] },
    );
  });

  it("rejects deadlines in the past", () => {
    expect(
      fieldErrorsFor({ ...validInput, desiredDeadline: isoDateInDays(-1) }),
    ).toMatchObject({ desiredDeadline: ["Deadline cannot be in the past"] });
  });

  it("accepts a deadline of today", () => {
    expect(
      briefFormSchema.safeParse({
        ...validInput,
        desiredDeadline: isoDateInDays(0),
      }).success,
    ).toBe(true);
  });

  it("rejects deadlines beyond the planning horizon", () => {
    expect(
      fieldErrorsFor({ ...validInput, desiredDeadline: isoDateInDays(366 * 6) }),
    ).toMatchObject({ desiredDeadline: ["Deadline must be within 5 years"] });
  });

  it("rejects malformed dates", () => {
    expect(
      fieldErrorsFor({ ...validInput, desiredDeadline: "31/12/2030" }),
    ).toMatchObject({ desiredDeadline: ["Enter a valid date"] });
  });

  it("rejects unknown keys instead of silently dropping them", () => {
    expect(briefFormSchema.safeParse({ ...validInput, isAdmin: true }).success).toBe(
      false,
    );
  });
});

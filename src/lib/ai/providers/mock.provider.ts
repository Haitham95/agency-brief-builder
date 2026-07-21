import { BeyondXService } from "@/lib/constants";
import type { BriefFormInput, BriefResult } from "@/lib/schemas";
import { formatIsoDate, toSentenceList, truncate } from "@/lib/utils";
import type { BriefProvider } from "@/types";

/** FNV-1a: tiny, stable, and dependency-free. Same input, same brief, always. */
function hash(value: string): number {
  let result = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 0x01000193);
  }
  return result >>> 0;
}

const CHALLENGE_ANGLES = [
  "cutting through a crowded {sector} market where most players sound alike",
  "turning broad awareness in {sector} into measurable commercial action",
  "reaching {audience} with one coherent story across every touchpoint",
  "moving fast enough to hit the deadline without diluting the brand",
] as const;

const SERVICE_QUESTIONS: Record<BeyondXService, string> = {
  [BeyondXService.BrandingIdentity]:
    "Are we refreshing the existing identity or building a new one from scratch?",
  [BeyondXService.DigitalMarketing]:
    "Which channels are already running, and what does today's cost per acquisition look like?",
  [BeyondXService.SoftwareDevelopment]:
    "What existing systems must this integrate with, and who owns them internally?",
  [BeyondXService.UiUxDesign]:
    "Do you have research or analytics we should design against, or do we start with discovery?",
  [BeyondXService.EventManagement]:
    "What does the event need to achieve commercially beyond attendance numbers?",
  [BeyondXService.CreativeCampaignContent]:
    "Who signs off on creative, and how many rounds of review should we plan for?",
};

const GENERAL_QUESTIONS = [
  "Which single metric would make you call this engagement a success?",
  "Who are the two or three competitors you measure yourself against?",
  "Which internal stakeholders need to approve the final direction?",
  "What has been tried before that did not work, and why?",
  "Are there brand, legal or regulatory constraints we must design within?",
  "Is the deadline driven by a fixed external event, or is there flexibility?",
] as const;

function buildQuestions(input: BriefFormInput, seed: number): string[] {
  const target = 4 + (seed % 3);
  const questions = input.neededServices.map(
    (service) => SERVICE_QUESTIONS[service],
  );

  for (let offset = 0; questions.length < target; offset += 1) {
    const question = GENERAL_QUESTIONS[(seed + offset) % GENERAL_QUESTIONS.length];
    if (!questions.includes(question)) questions.push(question);
  }

  return questions.slice(0, target);
}

async function generate(input: BriefFormInput): Promise<BriefResult> {
  const seed = hash(JSON.stringify(input));
  const services = toSentenceList(input.neededServices);
  const objective = truncate(input.objective, 180);
  const audience = truncate(input.audience, 140);

  const challenge = CHALLENGE_ANGLES[seed % CHALLENGE_ANGLES.length]
    .replace("{sector}", input.sector)
    .replace("{audience}", audience);

  return {
    summary: {
      executiveSummary: `${input.companyName} operates in ${input.sector} and wants to ${objective} Beyond X would lead with ${services}, aimed squarely at ${audience}.`,
      keyChallenge: `The central challenge is ${challenge}.`,
      proposedApproach: `We start with a short discovery sprint to pressure-test the objective and the audience, then move into ${services}. Work runs in two-week increments with a review at the end of each, so direction is corrected early rather than at handover.`,
      estimatedScope: `${input.neededServices.length} service track${input.neededServices.length > 1 ? "s" : ""} within the ${input.budgetRange} band, delivered against a ${formatIsoDate(input.desiredDeadline)} deadline.`,
    },
    discoveryQuestions: buildQuestions(input, seed),
  };
}

export const mockProvider: BriefProvider = { name: "mock", generate };

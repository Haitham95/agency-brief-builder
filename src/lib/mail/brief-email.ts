import { formatIsoDate, toSentenceList } from "@/lib/utils";
import type { EmailMessage, StoredBrief } from "@/types";

export function buildBriefEmail(brief: StoredBrief, to: string): EmailMessage {
  const { input, result } = brief;

  const questions = result.discoveryQuestions
    .map((question, index) => `${index + 1}. ${question}`)
    .join("\n");

  return {
    to,
    from: process.env.MAIL_FROM || "Beyond X <no-reply@beyondx.example>",
    subject: `Your Beyond X brief — ${input.companyName}`,
    body: `Hi,

Here is the brief we put together for ${input.companyName}, along with the questions
our team would like to work through with you.

EXECUTIVE SUMMARY
${result.summary.executiveSummary}

KEY CHALLENGE
${result.summary.keyChallenge}

PROPOSED APPROACH
${result.summary.proposedApproach}

ESTIMATED SCOPE
${result.summary.estimatedScope}

WHAT WE WOULD ASK NEXT
${questions}

WHAT YOU TOLD US
Company:   ${input.companyName}
Sector:    ${input.sector}
Objective: ${input.objective}
Audience:  ${input.audience}
Services:  ${toSentenceList(input.neededServices)}
Budget:    ${input.budgetRange}
Deadline:  ${formatIsoDate(input.desiredDeadline)}

Reply to this email with your answers and we will take it from there.

Beyond X`,
  };
}

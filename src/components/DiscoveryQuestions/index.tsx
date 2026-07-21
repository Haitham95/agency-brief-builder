import type { DiscoveryQuestionsProps } from "./types";

export function DiscoveryQuestions({ questions }: DiscoveryQuestionsProps) {
  return (
    <section aria-labelledby="discovery-questions" className="flex flex-col gap-3">
      <h2
        id="discovery-questions"
        className="text-xl font-semibold text-zinc-900 dark:text-zinc-50"
      >
        What we would ask next
      </h2>
      <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-zinc-400">
        {questions.map((question) => (
          <li
            key={question}
            className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200"
          >
            {question}
          </li>
        ))}
      </ol>
    </section>
  );
}

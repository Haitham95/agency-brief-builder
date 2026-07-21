const MS_PER_DAY = 86_400_000;

/** Calendar day in UTC, `YYYY-MM-DD`. ISO date strings sort chronologically. */
export const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

export const todayIso = (): string => toIsoDate(new Date());

export const isoDateInDays = (days: number): string =>
  toIsoDate(new Date(Date.now() + days * MS_PER_DAY));

export const isoDateInYears = (years: number): string => {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return toIsoDate(date);
};

/** e.g. "12 March 2027" — stable across locales for display and email copy. */
export const formatIsoDate = (isoDate: string): string =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

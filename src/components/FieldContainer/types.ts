import type { ReactNode } from "react";

export type FieldContainerProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

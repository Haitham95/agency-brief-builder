import type { ComponentProps } from "react";

export type SelectInputProps = ComponentProps<"select"> & {
  id: string;
  options: readonly string[];
  placeholder: string;
  hasHint?: boolean;
  hasError?: boolean;
};

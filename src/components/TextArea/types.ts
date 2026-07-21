import type { ComponentProps } from "react";

export type TextAreaProps = ComponentProps<"textarea"> & {
  id: string;
  hasHint?: boolean;
  hasError?: boolean;
};

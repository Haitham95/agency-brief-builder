import type { ComponentProps } from "react";

export type TextInputProps = ComponentProps<"input"> & {
  id: string;
  hasHint?: boolean;
  hasError?: boolean;
};

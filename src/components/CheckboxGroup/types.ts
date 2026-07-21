export type CheckboxGroupProps = {
  id: string;
  name: string;
  legend: string;
  options: readonly string[];
  defaultValue?: string[];
  hint?: string;
  error?: string;
};

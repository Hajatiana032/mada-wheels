type SearchField = "departure" | "destination" | "date" | "place";

export type SearchFormState = {
  message?: string;
  errors?: Partial<Record<SearchField, string[]>>;
  values?: Partial<Record<SearchField, string>>;
};

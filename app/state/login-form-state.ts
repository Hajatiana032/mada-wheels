export type LoginFormState =
  | {
      message?: string;
      invalidCredentials?: string;
      errors?: Partial<Record<"email" | "password", string[]>>;
      value?: { email?: string };
    }
  | undefined;

export type RegistrationValues = {
  lastname: string;
  firstname: string;
  email: string;
  phone: string;
  password: string;
  acceptTerms: boolean;
};

export type RegistrationFields = keyof RegistrationValues;
export type RegistrationFormState =
  | {
      message?: string;
      errors?: Partial<
        Record<
          | "lastname"
          | "firstname"
          | "email"
          | "phone"
          | "password"
          | "acceptTerms",
          string[]
        >
      >;
      value?: {
        lastname?: string;
        firstname?: string;
        email?: string;
        phone?: string;
        acceptTerms?: boolean;
      };
      emailConstraint?: string;
      phoneConstraint?: string;
    }
  | undefined;

export type LoginFormState =
  | {
      message?: string;
      invalidCredentials?: string;
      errors?: Partial<Record<"email" | "password", string[]>>;
      value?: { email?: string };
    }
  | undefined;

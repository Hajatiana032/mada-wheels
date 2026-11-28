"use client";
import { authClient } from "@/app/lib/auth-client";
import { LoginSchema } from "@/app/schemas/login-schema";
import { LoginFormState } from "@/app/state/login-form-state";
import ResetState from "@/app/ui/reset-state";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { z } from "zod";

const initialState: LoginFormState = { value: {} };

export default function LoginForm() {
  return (
    <ResetState>
      <LoginFormInner />
    </ResetState>
  );
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl");

  const callbackUrl =
    rawCallbackUrl?.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/";

  const [password, setPassword] = useState<string>("");
  const [passwordType, setPasswordType] = useState<string>("password");

  const handleSignIn = async (
    _initialState: LoginFormState,
    formData: FormData,
  ): Promise<LoginFormState> => {
    const values = { email: formData.get("email") as string };
    const validatedFields = LoginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!validatedFields.success) {
      return {
        errors: z.flattenError(validatedFields.error).fieldErrors,
        value: values,
      };
    }

    const { email, password } = validatedFields.data;
    const { error } = await authClient.signIn.email({
      email: email,
      password: password,
    });

    if (error) {
      if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
        return { invalidCredentials: "Identifiant invalide", value: values };
      }

      return {
        message: "Une erreur est survenue lors de la tentative de connexion",
        value: values,
      };
    }

    router.replace(callbackUrl);
    router.refresh();
  };

  const [state, formAction, pending] = useActionState(
    handleSignIn,
    initialState,
  );

  useEffect(() => {
    setPassword("");
  }, [state]);

  return (
    <div className="min-h-[70vh] content-center">
      <div className="text-center text-2xl mb-5">MadaWheels</div>
      <div className="card card-border md:w-md rounded-lg m-auto">
        <div className="card-body text-[15px]">
          <div className="card-title text-xl font-semibold">Connexion</div>
          {state?.message && (
            <div className="alert alert-error justify-center text-center">
              {state.message}
            </div>
          )}
          {state?.invalidCredentials && (
            <div className="alert alert-error justify-center text-center">
              {state.invalidCredentials}
            </div>
          )}
          <form action={formAction}>
            <div>
              <label htmlFor="email">Adresse e-mail</label>
              <input
                type="email"
                name="email"
                id="email"
                defaultValue={state?.value?.email}
                className={`input w-full ${state?.errors?.email ? "input-error" : "input-neutral"}`}
              />
              {state?.errors?.email && (
                <p className="text-error">{state.errors.email[0]}</p>
              )}
            </div>
            <div className="mt-5">
              <label htmlFor="password">Mot de passe</label>
              <label
                className={`input outline-0 w-full ${state?.errors?.password ? "input-error" : "input-neutral"}`}
              >
                <input
                  type={passwordType}
                  name="password"
                  id="password"
                  onChange={(e) => {
                    setPassword(e.target.value);
                  }}
                />
                {password && (
                  <i
                    className={`fa-regular ${passwordType === "password" ? "fa-eye" : "fa-eye-slash"} cursor-pointer`}
                    onClick={() =>
                      setPasswordType(
                        passwordType === "text" ? "password" : "text",
                      )
                    }
                  ></i>
                )}
              </label>
              {state?.errors?.password && (
                <p className="text-error">{state.errors.password[0]}</p>
              )}
            </div>
            <div className="mt-2 text-success text-end font-semibold">
              <Link href={"/"}>Mot de passe oublié?</Link>
            </div>
            <div className="mt-5">
              <button
                type="submit"
                disabled={pending}
                className={`btn w-full ${pending ? "btn-secondary" : "btn-success"}`}
              >
                {pending ? (
                  <span className="loading loading-spinner"></span>
                ) : (
                  "Se connecter"
                )}
              </button>
            </div>
          </form>
          <div className="mt-2">
            <p className="text-center">
              Pas encore de compte?{" "}
              <Link
                href={"/inscription"}
                className="link-success font-semibold"
              >
                S'inscrire
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

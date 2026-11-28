"use client";
import { authClient } from "@/app/lib/auth-client";
import { setFlash } from "@/app/lib/flash";
import { registrationSchema } from "@/app/schemas/registration-schema";
import { RegistrationFormState } from "@/app/state/registration-form-state";
import ResetState from "@/app/ui/reset-state";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { z } from "zod";

const initialState: RegistrationFormState = {
  value: {},
};

export default function RegistrationForm() {
  return (
    <ResetState>
      <RegistrationFormInner />
    </ResetState>
  );
}

function RegistrationFormInner() {
  const router = useRouter();
  const handleSignUp = async (
    _initialState: RegistrationFormState,
    formData: FormData,
  ): Promise<RegistrationFormState> => {
    const values = {
      lastname: formData.get("lastname") as string,
      firstname: formData.get("firstname") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
    };

    const acceptTerms = formData.get("acceptTerms") === "on";

    const validatedFields = registrationSchema.safeParse({
      ...values,
      password: formData.get("password"),
      acceptTerms,
    });

    if (!validatedFields.success) {
      return {
        errors: z.flattenError(validatedFields.error).fieldErrors,
        value: { ...values, acceptTerms },
      };
    }

    const { lastname, firstname, email, password, phone } =
      validatedFields.data;
    const { error } = await authClient.signUp.email({
      name: `${firstname} ${lastname}`,
      lastname,
      firstname,
      email,
      password,
      phone,
    });

    if (error) {
      if (error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        return {
          emailConstraint:
            "Cet adresse e-mail est déjà associé à un(e) autre utilisateur(rice)",
          value: { ...values, acceptTerms },
        };
      }

      if (error.code === "PHONE_ALREADY_EXISTS") {
        return {
          phoneConstraint: error.message,
          value: { ...values, acceptTerms },
        };
      }

      return {
        message: "Une erreur est survenue lors de l'inscription",
        value: { ...values, acceptTerms },
      };
    }
    await setFlash("success", "Félicitation, votre compte a été créé");
    router.push("/");
    return { value: {} };
  };

  const [state, formAction, pending] = useActionState(
    handleSignUp,
    initialState,
  );

  return (
    <div className="content-center">
      <div className="text-2xl mb-5 text-center">MadaWheels</div>
      <div className="card card-border md:w-lg rounded-lg m-auto">
        <div className="card-body text-[15px]">
          <div className="card-title text-xl font-semibold">
            Créer un compte
          </div>
          {state?.message && (
            <div className="alert alert-error justify-center text-center">
              {state.message}
            </div>
          )}
          <form action={formAction}>
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="lastname">Nom</label>
                <input
                  type="text"
                  name="lastname"
                  id="lastname"
                  defaultValue={state?.value?.lastname}
                  className={`input w-full ${state?.value?.lastname ? "input-success" : "input-neutral"}`}
                />
              </div>
              <div>
                <label htmlFor="firstname">Prénom</label>
                <input
                  type="text"
                  name="firstname"
                  id="firstname"
                  defaultValue={state?.value?.firstname}
                  className={`input w-full ${state?.errors?.firstname ? "input-error" : state?.value?.firstname ? "input-success" : "input-neutral"}`}
                />
                {state?.errors?.firstname && (
                  <p className="text-error">{state.errors.firstname[0]}</p>
                )}
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                type="text"
                name="email"
                id="email"
                defaultValue={state?.value?.email}
                className={`input w-full ${state?.errors?.email || state?.emailConstraint ? "input-error" : state?.value?.email ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.email && (
                <p className="text-error">{state.errors.email[0]}</p>
              )}
              {state?.emailConstraint && (
                <p className="text-error">{state.emailConstraint}</p>
              )}
            </div>
            <div className="mt-5">
              <label htmlFor="phone">Téléphone</label>
              <input
                type="tel"
                name="phone"
                id="phone"
                defaultValue={state?.value?.phone}
                className={`input w-full ${state?.errors?.phone || state?.phoneConstraint ? "input-error" : state?.value?.phone ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.phone && (
                <p className="text-error">{state.errors.phone[0]}</p>
              )}
              {state?.phoneConstraint && (
                <p className="text-error">{state.phoneConstraint}</p>
              )}
            </div>
            <div className="mt-5">
              <label htmlFor="password">Mot de passe</label>
              <input
                type="password"
                name="password"
                id="password"
                className={`input w-full ${state?.errors?.password ? "input-error" : "input-neutral"}`}
              />
              {state?.errors?.password && (
                <p className="text-error">{state.errors.password[0]}</p>
              )}
            </div>
            <div className="mt-5">
              <input
                type="checkbox"
                name="acceptTerms"
                id="acceptTerms"
                defaultChecked={state?.value?.acceptTerms}
                className={`checkbox rounded-md ${state?.errors?.acceptTerms ? "checkbox-error" : state?.value?.acceptTerms ? "checkbox-success" : "checkbox-neutral"}`}
              />
              <label
                htmlFor="acceptTerms"
                className={`ms-2 ${state?.errors?.acceptTerms ? "text-error" : state?.value?.acceptTerms ? "text-success" : "text-neutral"}`}
              >
                J'accepte les conditions d'utilisation et la politique de
                confidentialité
              </label>
              {state?.errors?.acceptTerms && (
                <div className="text-error">{state.errors.acceptTerms[0]}</div>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-success mt-5 w-full disabled:btn-secondary"
              disabled={pending}
            >
              {pending ? (
                <span className="loading loading-spinner"></span>
              ) : (
                "Créer mon compte"
              )}
            </button>
          </form>
          <div className="mt-2 text-center">
            <p>
              Déjà inscrit?{" "}
              <Link href={"/connexion"} className="link-success font-semibold">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

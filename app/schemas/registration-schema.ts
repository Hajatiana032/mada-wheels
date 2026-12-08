import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";

export const registrationSchema = z.object({
  lastname: z
    .string({ error: "Le nom doit être une chaîne de caractères" })
    .trim(),

  firstname: z
    .string({ error: "Le prénom doit être une chaîne de caractères" })
    .trim()
    .min(1, { error: "Veuillez remplir le champ prénom" }),

  email: z.email({ error: "Veuillez entrer une adresse e-mail valide" }),

  phone: z
    .string()
    .trim()
    .min(1, { error: "Veuillez remplir le champ téléphone" })
    .refine((value) => isValidPhoneNumber(value, "MG"), {
      error:
        "Veuillez entrer un numéro de téléphone valide (ex: 034 xx xxx xx)",
    }),

  password: z.string().min(6, {
    error: "Votre mot de passe doit contenir au moins 6 caractères",
  }),

  acceptTerms: z.literal(true, {
    error: "Vous devez accepter les conditions",
  }),
});

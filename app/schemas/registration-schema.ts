import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";

export const registrationSchema = z.object({
  lastname: z.string({ error: "Le nom doit être une chaîne de caractère" }),
  firstname: z
    .string({ error: "Le prénom doit être une chaîne de caractère" })
    .min(1, { error: "Veuillez remplir le champ prénom" }),
  email: z
    .email({ error: "Entrer un adresse e-mail valide" })
    .min(1, { error: "Veuillez remplir le champ adresse e-mail" }),
  phone: z.string().refine((value) => isValidPhoneNumber(value, "MG"), {
    error: "Entrer un numéro de téléphone valide (ex: 034 xx xxx xx)",
  }),
  password: z.string().min(6, {
    error: "Votre mot de passe doit contenir au moins 6 caractères",
  }),
  acceptTerms: z.literal(true, { error: "Vous devez accepter les conditions" }),
});

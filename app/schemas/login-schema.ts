import { z } from "zod";

export const LoginSchema = z.object({
  email: z
    .email({ error: "Entrer un adresse e-mail valide" })
    .min(1, { error: "Veuillez remplir le champ adresse e-mail" }),
  password: z
    .string({
      error: "Le mot de passe doit être une chaîne de caractère",
    })
    .min(6, {
      error: "Votre mot de passe doit contenir au moins 6 caractères",
    }),
});

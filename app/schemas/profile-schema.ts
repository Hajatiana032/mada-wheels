import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";

export const ProfileSchema = z.object({
  firstname: z
    .string()
    .trim()
    .min(2, "Le prénom doit contenir au moins 2 caractères")
    .max(60, "Le prénom est trop long"),

  lastname: z.string().trim().max(60, "Le nom est trop long"),

  phone: z
    .string()
    .trim()
    .min(1, "Veuillez remplir le champ téléphone")
    .refine((value) => isValidPhoneNumber(value, "MG"), {
      error:
        "Veuillez entrer un numéro de téléphone valide (ex: 034 xx xxx xx)",
    }),
});

export type ProfileInput = z.infer<typeof ProfileSchema>;

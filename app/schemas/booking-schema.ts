import { z } from "zod";

export const BookingSchema = z.object({
  seats: z
    .string()
    .min(1, "Le nombre de places est obligatoire")
    .regex(/^[1-9]\d*$/, "Nombre de places invalide")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, "Choisissez au moins une place")
        .max(2147483647, "Nombre de places invalide"),
    ),

  message: z
    .string()
    .max(500, "Le message ne doit pas dépasser 500 caractères"),
});

export type BookingInput = z.input<typeof BookingSchema>;

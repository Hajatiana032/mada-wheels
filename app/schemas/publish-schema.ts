import { VehicleType } from "@/src/generated/prisma/enums";
import { z } from "zod";

export const MADAGASCAR_OFFSET = "+03:00";
const MIN_LEAD_TIME_MINUTES = 30;

const requiredString = (field: string) =>
  z
    .string({ error: `${field} doit être une chaîne de caractères` })
    .trim()
    .min(1, { error: `${field} ne doit pas être vide` })
    .max(120, `${field} ne doit pas dépasser 120 caractères`);

const requiredInt = (field: string) =>
  z.coerce
    .number({ error: `${field} doit être un nombre` })
    .int({ error: `${field} doit être un entier` })
    .positive({ error: `${field} doit être positif` })
    .max(2147483647, { error: `${field} est trop élevé` });

const optionalField = (field: string, maxLength?: number) => {
  let schema = z
    .string({ error: `${field} doit être une chaîne de caractères` })
    .trim();

  if (maxLength !== undefined) {
    schema = schema.max(
      maxLength,
      `${field} ne doit pas dépasser ${maxLength} caractères`,
    );
  }

  return schema.transform((v) => (v === "" ? undefined : v));
};

export const PublishSchema = z
  .object({
    originCity: requiredString("La ville de départ"),
    destinationCity: requiredString("La ville d'arrivée"),
    departureDate: z.iso.date({
      error: "La date de départ doit être au format AAAA-MM-JJ",
    }),
    departureTime: z.iso.time({
      precision: -1,
      error: "L'heure de départ doit être au format HH:MM",
    }),
    seatsTotal: requiredInt("Les places disponibles").min(1, {
      error: "Le nombre de place minimum disponible est de 1",
    }),
    pricePerSeat: requiredInt("Le prix par place").min(
      2000,
      "Le prix minimum est de 2000 Ariary",
    ),
    vehicleType: z.enum(VehicleType, {
      error: "Le type de véhicule doit faire partie des choix proposés",
    }),
    vehicleBrand: optionalField("La marque du véhicule", 60),
    vehicleModel: optionalField("Le modèle du véhicule", 60),
    vehicleColor: optionalField("La couleur du véhicule", 40),
    description: optionalField("La description"),
  })
  .refine(
    (d) => {
      const departure = toDepartureDate(d.departureDate, d.departureTime);
      const minimum = Date.now() + MIN_LEAD_TIME_MINUTES * 60 * 1000;
      return departure.getTime() >= minimum;
    },
    {
      path: ["departureDate"],
      error: `Le départ doit être prévu au moins ${MIN_LEAD_TIME_MINUTES} minutes à l'avance`,
      when: (payload) =>
        payload.issues.every(
          (i) =>
            i.path?.[0] !== "departureDate" && i.path?.[0] !== "departureTime",
        ),
    },
  );

export function toDepartureDate(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${MADAGASCAR_OFFSET}`);
}

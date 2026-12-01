"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";
import { BookingSchema } from "../schemas/booking-schema";
import { BookingFormState } from "../state/booking-form-state";

export async function createBooking(
  rideId: string,
  _initialState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const values = {
    seats: (formData.get("seats") as string) ?? "",
    message: (formData.get("message") as string) ?? "",
  };

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      message: "Vous devez être connecté pour réserver un trajet.",
      values,
    };
  }

  const validatedFields = BookingSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      values,
    };
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        const ride = await tx.ride.findUnique({
          where: { id: rideId },
          include: {
            bookings: {
              where: { status: "ACCEPTED" },
              select: { seats: true },
            },
          },
        });

        if (!ride) {
          throw new Error("TRAJET_INTROUVABLE");
        }

        if (ride.driverId === session.user.id) {
          throw new Error("PROPRE_TRAJET");
        }

        if (ride.status !== "PUBLISHED" || ride.departureAt <= new Date()) {
          throw new Error("TRAJET_NON_DISPONIBLE");
        }

        const seatsAvailable =
          ride.seatsTotal -
          ride.bookings.reduce((total, booking) => total + booking.seats, 0);

        if (validatedFields.data.seats > seatsAvailable) {
          throw new Error("PLACES_INSUFFISANTES");
        }

        const existingBooking = await tx.booking.findUnique({
          where: {
            rideId_passengerId: {
              rideId,
              passengerId: session.user.id,
            },
          },
        });

        if (
          existingBooking?.status === "PENDING" ||
          existingBooking?.status === "ACCEPTED"
        ) {
          throw new Error("RESERVATION_EXISTANTE");
        }

        if (existingBooking) {
          await tx.booking.update({
            where: { id: existingBooking.id },
            data: {
              seats: validatedFields.data.seats,
              message: validatedFields.data.message || null,
              status: "PENDING",
            },
          });
        } else {
          await tx.booking.create({
            data: {
              rideId,
              passengerId: session.user.id,
              seats: validatedFields.data.seats,
              message: validatedFields.data.message || null,
            },
          });
        }
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return {
      success: true,
      message: "Votre demande de réservation a été envoyée.",
      values,
    };
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        TRAJET_INTROUVABLE: "Ce trajet n'existe pas.",
        PROPRE_TRAJET: "Vous ne pouvez pas réserver votre propre trajet.",
        TRAJET_NON_DISPONIBLE: "Ce trajet n'est plus disponible.",
        PLACES_INSUFFISANTES: "Il ne reste pas assez de places disponibles.",
        RESERVATION_EXISTANTE:
          "Vous avez déjà une demande ou une réservation acceptée pour ce trajet.",
      };

      if (messages[error.message]) {
        return {
          message: messages[error.message],
          values,
        };
      }
    }

    console.error("Erreur de réservation :", error);

    return {
      message: "Une erreur est survenue. Veuillez réessayer.",
      values,
    };
  }
}

type BookingStatusUpdate = {
  success: boolean;
  message: string;
};

export async function updateBookingStatus(
  bookingId: string,
  status: "ACCEPTED" | "REJECTED",
): Promise<BookingStatusUpdate> {
  if (status !== "ACCEPTED" && status !== "REJECTED") {
    return {
      success: false,
      message: "Statut invalide.",
    };
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: {
            ride: {
              include: {
                bookings: {
                  where: { status: "ACCEPTED" },
                  select: { seats: true },
                },
              },
            },
          },
        });

        if (!booking) {
          throw new Error("RESERVATION_INTROUVABLE");
        }

        if (booking.ride.driverId !== session.user.id) {
          throw new Error("ACCES_REFUSE");
        }

        if (booking.status !== "PENDING") {
          throw new Error("DEMANDE_DEJA_TRAITEE");
        }

        if (status === "ACCEPTED") {
          if (
            booking.ride.status !== "PUBLISHED" ||
            booking.ride.departureAt <= new Date()
          ) {
            throw new Error("TRAJET_NON_DISPONIBLE");
          }

          const seatsAvailable =
            booking.ride.seatsTotal -
            booking.ride.bookings.reduce(
              (total, item) => total + item.seats,
              0,
            );

          if (booking.seats > seatsAvailable) {
            throw new Error("PLACES_INSUFFISANTES");
          }
        }

        await tx.booking.update({
          where: { id: bookingId },
          data: { status },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );

    return {
      success: true,
      message:
        status === "ACCEPTED"
          ? "La réservation a été acceptée."
          : "La réservation a été refusée.",
    };
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        RESERVATION_INTROUVABLE: "Cette réservation n'existe pas.",
        ACCES_REFUSE: "Vous ne pouvez pas modifier cette réservation.",
        DEMANDE_DEJA_TRAITEE: "Cette demande a déjà été traitée.",
        TRAJET_NON_DISPONIBLE: "Ce trajet n'est plus disponible.",
        PLACES_INSUFFISANTES:
          "Il ne reste pas assez de places pour accepter cette demande.",
      };

      if (messages[error.message]) {
        return {
          success: false,
          message: messages[error.message],
        };
      }
    }

    console.error("Erreur de modification de réservation :", error);

    return {
      success: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }
}

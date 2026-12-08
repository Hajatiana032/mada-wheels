"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "../lib/auth";
import { createNotification } from "../lib/notification";
import { prisma } from "../lib/prisma";
import { BookingSchema } from "../schemas/booking-schema";
import { BookingFormState } from "../state/booking-form-state";

function isTransactionConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2034"
  );
}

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
    const bookingInfo = await prisma.$transaction(
      async (tx) => {
        const ride = await tx.ride.findUnique({
          where: { id: rideId },
          include: {
            bookings: {
              where: {
                status: {
                  in: ["PENDING", "ACCEPTED"],
                },
              },
              select: { seats: true },
            },
          },
        });

        if (!ride) {
          throw new Error("RIDE_NOT_FOUND");
        }

        if (ride.driverId === session.user.id) {
          throw new Error("OWN_RIDE");
        }

        if (ride.status !== "PUBLISHED" || ride.departureAt <= new Date()) {
          throw new Error("NON_AVAILABLE_RIDE");
        }

        const seatsAvailable =
          ride.seatsTotal -
          ride.bookings.reduce((total, booking) => total + booking.seats, 0);

        if (validatedFields.data.seats > seatsAvailable) {
          throw new Error("INSUFFICIENT_PLACES");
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
          throw new Error("EXISTING_BOOKING");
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

        return {
          driverId: ride.driverId,
          originCity: ride.originCity,
          destinationCity: ride.destinationCity,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );

    await createNotification({
      userId: bookingInfo.driverId,
      type: "BOOKING_REQUEST",
      title: "Nouvelle demande de réservation",
      message: `Un passager souhaite réserver ${validatedFields.data.seats} place(s) pour votre trajet ${bookingInfo.originCity} → ${bookingInfo.destinationCity}.`,
    });

    revalidatePath(`/trajets/${rideId}`);
    revalidatePath("/mes-reservations");
    revalidatePath(`/mes-trajets/${rideId}`);
    revalidatePath("/tableau-de-bord");
    revalidatePath("/notifications");

    return {
      success: true,
      message: "Votre demande de réservation a été envoyée.",
      values,
    };
  } catch (error) {
    if (isTransactionConflict(error)) {
      return {
        message:
          "Les disponibilités viennent d'être modifiées. Veuillez réessayer.",
        values,
      };
    }
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        RIDE_NOT_FOUND: "Ce trajet n'existe pas.",
        OWN_RIDE: "Vous ne pouvez pas réserver votre propre trajet.",
        NON_AVAILABLE_RIDE: "Ce trajet n'est plus disponible.",
        INSUFFICIENT_PLACES: "Il ne reste pas assez de places disponibles.",
        EXISTING_BOOKING:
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
    const bookingInfo = await prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: {
            ride: {
              include: {
                bookings: {
                  where: {
                    status: {
                      in: ["PENDING", "ACCEPTED"],
                    },
                  },
                  select: { seats: true },
                },
              },
            },
          },
        });

        if (!booking) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        if (booking.ride.driverId !== session.user.id) {
          throw new Error("ACCESS_DENIED");
        }

        if (booking.status !== "PENDING") {
          throw new Error("REQUEST_ALREADY_PROCESSED");
        }

        if (status === "ACCEPTED") {
          if (
            booking.ride.status !== "PUBLISHED" ||
            booking.ride.departureAt <= new Date()
          ) {
            throw new Error("RIDE_NOT_AVAILABLE");
          }

          const seatsAlreadyReserved =
            booking.ride.bookings.reduce(
              (total, item) => total + item.seats,
              0,
            ) - booking.seats;

          const seatsAvailable = booking.ride.seatsTotal - seatsAlreadyReserved;

          if (booking.seats > seatsAvailable) {
            throw new Error("INSUFFICIENT_PLACES");
          }
        }
        await tx.booking.update({
          where: { id: bookingId },
          data: { status },
        });

        return {
          rideId: booking.ride.id,
          passengerId: booking.passengerId,
          originCity: booking.ride.originCity,
          destinationCity: booking.ride.destinationCity,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );

    await createNotification({
      userId: bookingInfo.passengerId,
      type: status === "ACCEPTED" ? "BOOKING_ACCEPTED" : "BOOKING_REJECTED",
      title:
        status === "ACCEPTED" ? "Réservation acceptée" : "Réservation refusée",
      message:
        status === "ACCEPTED"
          ? `Votre réservation pour ${bookingInfo.originCity} → ${bookingInfo.destinationCity} a été acceptée.`
          : `Votre réservation pour ${bookingInfo.originCity} → ${bookingInfo.destinationCity} a été refusée.`,
    });

    revalidatePath(`/trajets/${bookingInfo.rideId}`);
    revalidatePath(`/mes-trajets/${bookingInfo.rideId}`);
    revalidatePath("/mes-reservations");
    revalidatePath("/tableau-de-bord");
    revalidatePath("/notifications");

    return {
      success: true,
      message:
        status === "ACCEPTED"
          ? "La réservation a été acceptée."
          : "La réservation a été refusée.",
    };
  } catch (error) {
    if (isTransactionConflict(error)) {
      return {
        success: false,
        message:
          "Les disponibilités viennent d'être modifiées. Veuillez réessayer.",
      };
    }
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        BOOKING_NOT_FOUND: "Cette réservation n'existe pas.",
        ACCESS_DENIED: "Vous ne pouvez pas modifier cette réservation.",
        REQUEST_ALREADY_PROCESSED: "Cette demande a déjà été traitée.",
        RIDE_NOT_AVAILABLE: "Ce trajet n'est plus disponible.",
        INSUFFICIENT_PLACES:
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

type BookingCancellation = {
  success: boolean;
  message: string;
};

export async function cancelBooking(
  bookingId: string,
): Promise<BookingCancellation> {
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
    const bookingInfo = await prisma.$transaction(
      async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: {
            ride: {
              select: {
                departureAt: true,
                driverId: true,
                originCity: true,
                destinationCity: true,
              },
            },
          },
        });

        if (!booking) {
          throw new Error("BOOKING_NOT_FOUND");
        }

        if (booking.passengerId !== session.user.id) {
          throw new Error("ACCESS_DENIED");
        }

        if (booking.status !== "PENDING" && booking.status !== "ACCEPTED") {
          throw new Error("NON_CANCELLABLE_BOOKING");
        }

        if (booking.ride.departureAt <= new Date()) {
          throw new Error("DEPARTURE_INVALID");
        }

        await tx.booking.update({
          where: { id: bookingId },
          data: { status: "CANCELLED" },
        });

        return {
          rideId: booking.rideId,
          driverId: booking.ride.driverId,
          originCity: booking.ride.originCity,
          destinationCity: booking.ride.destinationCity,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );

    await createNotification({
      userId: bookingInfo.driverId,
      type: "BOOKING_CANCELLED",
      title: "Réservation annulée",
      message: `Un passager a annulé sa réservation pour votre trajet ${bookingInfo.originCity} → ${bookingInfo.destinationCity}.`,
    });

    revalidatePath(`/trajets/${bookingInfo.rideId}`);
    revalidatePath("/mes-reservations");
    revalidatePath(`/mes-trajets/${bookingInfo.rideId}`);
    revalidatePath("/tableau-de-bord");
    revalidatePath("/notifications");

    return {
      success: true,
      message: "Votre réservation a été annulée.",
    };
  } catch (error) {
    if (isTransactionConflict(error)) {
      return {
        success: false,
        message:
          "Les disponibilités viennent d'être modifiées. Veuillez réessayer.",
      };
    }
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        BOOKING_NOT_FOUND: "Cette réservation n'existe pas.",
        ACCESS_DENIED: "Vous ne pouvez pas annuler cette réservation.",
        NON_CANCELLABLE_BOOKING: "Cette réservation ne peut plus être annulée.",
        DEPARTURE_INVALID: "Le départ du trajet a déjà eu lieu.",
      };

      if (messages[error.message]) {
        return {
          success: false,
          message: messages[error.message],
        };
      }
    }

    console.error("Erreur d'annulation :", error);

    return {
      success: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }
}

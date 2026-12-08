"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "../lib/auth";
import { setFlash } from "../lib/flash";
import { createNotification } from "../lib/notification";
import { prisma } from "../lib/prisma";
import { PublishSchema, toDepartureDate } from "../schemas/publish-schema";
import { PublishFormState } from "../state/publish-form-state";

function isTransactionConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2034"
  );
}

export async function createPublish(
  _initialState: PublishFormState,
  formData: FormData,
): Promise<PublishFormState> {
  const values = rawFormData(formData);
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return {
      message: "Vous devez être connecté pour publier un trajet",
      values,
    };
  }

  const validatedFields = PublishSchema.safeParse(values);

  if (!validatedFields.success)
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      values: values,
    };

  try {
    const { departureDate, departureTime, ...rest } = validatedFields.data;
    await prisma.ride.create({
      data: {
        ...rest,
        departureAt: toDepartureDate(departureDate, departureTime),
        driverId: session.user.id,
      },
    });
  } catch (error) {
    console.error(error);
    return {
      message: "Une erreur est survenue lors de la création de la publication",
      values: values,
    };
  }

  await setFlash("success", "Trajet publié");
  redirect("/rechercher");
}

function rawFormData(formData: FormData) {
  return {
    originCity: (formData.get("originCity") as string) ?? "",
    destinationCity: (formData.get("destinationCity") as string) ?? "",
    departureDate: (formData.get("departureDate") as string) ?? "",
    departureTime: (formData.get("departureTime") as string) ?? "",
    seatsTotal: (formData.get("seatsTotal") as string) ?? "",
    pricePerSeat: (formData.get("pricePerSeat") as string) ?? "",
    vehicleType: (formData.get("vehicleType") as string) ?? "",
    vehicleBrand: (formData.get("vehicleBrand") as string) ?? "",
    vehicleModel: (formData.get("vehicleModel") as string) ?? "",
    vehicleColor: (formData.get("vehicleColor") as string) ?? "",
    description: (formData.get("description") as string) ?? "",
  };
}

type RideCancellation = {
  success: boolean;
  message: string;
};

export async function cancelRide(rideId: string): Promise<RideCancellation> {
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
    const cancellationInfo = await prisma.$transaction(
      async (tx) => {
        const ride = await tx.ride.findUnique({
          where: { id: rideId },
          select: {
            id: true,
            driverId: true,
            status: true,
            departureAt: true,
            originCity: true,
            destinationCity: true,
            bookings: {
              where: {
                status: {
                  in: ["PENDING", "ACCEPTED"],
                },
              },
              select: {
                passengerId: true,
              },
            },
          },
        });

        if (!ride) {
          throw new Error("RIDE_NOT_FOUND");
        }

        if (ride.driverId !== session.user.id) {
          throw new Error("ACCESS_DENIED");
        }

        if (ride.status !== "PUBLISHED") {
          throw new Error("RIDE_ALREADY_CANCELLED");
        }

        if (ride.departureAt <= new Date()) {
          throw new Error("DEPARTURE_PASSED");
        }

        await tx.ride.update({
          where: { id: rideId },
          data: { status: "CANCELLED" },
        });

        await tx.booking.updateMany({
          where: {
            rideId,
            status: {
              in: ["PENDING", "ACCEPTED"],
            },
          },
          data: {
            status: "CANCELLED",
          },
        });

        return {
          passengerIds: ride.bookings.map((booking) => booking.passengerId),
          originCity: ride.originCity,
          destinationCity: ride.destinationCity,
        };
      },
      {
        isolationLevel: "Serializable",
      },
    );

    await Promise.all(
      cancellationInfo.passengerIds.map((passengerId) =>
        createNotification({
          userId: passengerId,
          type: "RIDE_CANCELLED",
          title: "Trajet annulé",
          message: `Le conducteur a annulé le trajet ${cancellationInfo.originCity} → ${cancellationInfo.destinationCity}.`,
        }),
      ),
    );

    revalidatePath("/mes-trajets");
    revalidatePath(`/mes-trajets/${rideId}`);
    revalidatePath("/mes-reservations");
    revalidatePath(`/trajets/${rideId}`);
    revalidatePath("/rechercher");
    revalidatePath("/notifications");
    revalidatePath("/tableau-de-bord");
    revalidatePath("/");

    return {
      success: true,
      message: "Votre trajet a été annulé avec succès.",
    };
  } catch (error) {
    if (isTransactionConflict(error)) {
      return {
        success: false,
        message:
          "Les données du trajet viennent d'être modifiées. Veuillez réessayer.",
      };
    }

    if (error instanceof Error) {
      const messages: Record<string, string> = {
        RIDE_NOT_FOUND: "Ce trajet n'existe pas.",
        ACCESS_DENIED: "Vous ne pouvez pas annuler ce trajet.",
        RIDE_ALREADY_CANCELLED: "Ce trajet n'est plus publiable.",
        DEPARTURE_PASSED: "Le départ de ce trajet a déjà eu lieu.",
      };

      if (messages[error.message]) {
        return {
          success: false,
          message: messages[error.message],
        };
      }
    }

    console.error("Erreur d'annulation du trajet :", error);

    return {
      success: false,
      message: "Une erreur est survenue. Veuillez réessayer.",
    };
  }
}

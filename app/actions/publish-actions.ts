"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "../lib/auth";
import { setFlash } from "../lib/flash";
import { prisma } from "../lib/prisma";
import { PublishSchema, toDepartureDate } from "../schemas/publish-schema";
import { PublishFormState } from "../state/publish-form-state";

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
  redirect("/");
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

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "../lib/auth";
import { setFlash } from "../lib/flash";
import { prisma } from "../lib/prisma";
import { ProfileSchema } from "../schemas/profile-schema";

export type ProfileFormState = {
  success: boolean;
  message: string;
  errors?: {
    firstname?: string[];
    lastname?: string[];
    phone?: string[];
  };
};
export async function updateProfile(
  _initialState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  const validatedFields = ProfileSchema.safeParse({
    firstname: formData.get("firstname"),
    lastname: formData.get("lastname"),
    phone: formData.get("phone"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      errors: z.flattenError(validatedFields.error).fieldErrors,
      message: "Veuillez vérifier les informations saisies.",
    };
  }

  const { firstname, lastname, phone } = validatedFields.data;

  try {
    const existingPhone = await prisma.user.findUnique({
      where: { phone },
      select: { id: true },
    });

    if (existingPhone && existingPhone.id !== session.user.id) {
      return {
        success: false,
        message: "Ce numéro de téléphone est déjà utilisé.",
      };
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        firstname,
        lastname: lastname || null,
        name: `${firstname} ${lastname}`.trim(),
        phone,
      },
    });

    await setFlash("success", "Votre profil a été mis à jour avec succès.");
    revalidatePath("/mon-profil");
    return {
      success: true,
      message: "Votre profil a été mis à jour avec succès.",
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        message: "Ce numéro de téléphone est déjà utilisé.",
      };
    }

    console.error("Erreur de mise à jour du profil :", error);

    return {
      success: false,
      message: "Une erreur est survenue lors de la mise à jour.",
    };
  }
}

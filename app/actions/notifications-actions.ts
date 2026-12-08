"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";

export async function getUnreadNotificationCount() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return 0;

  return prisma.notification.count({
    where: {
      userId: session.user.id,
      isRead: false,
    },
  });
}

export async function markNotificationAsRead(notificationId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  if (
    typeof notificationId !== "string" ||
    notificationId.length === 0 ||
    notificationId.length > 100
  ) {
    return {
      success: false,
      message: "Identifiant de notification invalide.",
    };
  }

  const result = await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId: session.user.id,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });

  revalidatePath("/notifications");

  return {
    success: result.count > 0,
    message:
      result.count > 0
        ? "Notification marquée comme lue."
        : "Notification introuvable ou déjà lue.",
  };
}

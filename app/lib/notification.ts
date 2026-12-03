import "server-only";

import { prisma } from "@/app/lib/prisma";
import type { NotificationType } from "@/src/generated/prisma/client";

type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
};

export async function createNotification({
  userId,
  type,
  title,
  message,
}: CreateNotificationInput) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Erreur création notification :", error);
    return { success: false };
  }
}

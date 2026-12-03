"use server";

import { headers } from "next/headers";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";

export async function getUnreadNotificationCount(): Promise<number> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return 0;
  }

  return prisma.notification.count({
    where: {
      userId: session.user.id,
      isRead: false,
    },
  });
}

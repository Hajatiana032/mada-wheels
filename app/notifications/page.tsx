import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";
import MarkAsReadButton from "./components/mark-as-read-button";

export default async function Notifications() {
  return (
    <Suspense fallback={<p>Chargement de vos notifications...</p>}>
      <GetNotifications />
    </Suspense>
  );
}

async function GetNotifications() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Mes notifications</h1>

      {notifications.length === 0 ? (
        <p className="mt-6 text-base-content/60">
          Vous n'avez aucune notification pour le moment.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={`card border p-4 ${
                notification.isRead
                  ? "border-base-300 bg-base-100"
                  : "border-primary/30 bg-primary/5"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{notification.title}</h2>
                  <p className="mt-1 text-sm text-base-content/70">
                    {notification.message}
                  </p>
                  <time className="mt-2 block text-xs text-base-content/50">
                    {new Date(notification.createdAt).toLocaleString("fr-FR")}
                  </time>
                </div>

                {!notification.isRead ? (
                  <div className="flex flex-col items-end gap-2">
                    <span className="badge badge-primary badge-sm">
                      Non lue
                    </span>

                    <MarkAsReadButton notificationId={notification.id} />
                  </div>
                ) : (
                  <span className="badge badge-success badge-sm">Lue</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

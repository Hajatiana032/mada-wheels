import { auth } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import BookingCancelButton from "./components/booking-cancel-button";

export default function MyBookingsPage() {
  return (
    <Suspense
      fallback={<p className="p-5">Chargement de vos réservations...</p>}
    >
      <MyBookingsContent />
    </Suspense>
  );
}

async function MyBookingsContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      passengerId: session.user.id,
    },
    include: {
      ride: {
        include: {
          driver: {
            select: {
              name: true,
              phone: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const now = new Date();

  const statusLabels = {
    PENDING: "En attente",
    ACCEPTED: "Acceptée",
    REJECTED: "Refusée",
    CANCELLED: "Annulée",
  };

  const statusColors = {
    PENDING: "badge-warning",
    ACCEPTED: "badge-success",
    REJECTED: "badge-error",
    CANCELLED: "badge-neutral",
  };

  return (
    <main className="container mx-auto p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Mes réservations</h1>
        <p className="text-base-content/60">
          Retrouvez toutes vos demandes de réservation.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="alert alert-info">
          <i className="fa-solid fa-circle-info" />
          <span>Vous n'avez pas encore effectué de réservation.</span>
          <Link href="/rechercher" className="link">
            Rechercher un trajet
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => {
            const totalPrice = booking.seats * booking.ride.pricePerSeat;

            return (
              <div key={booking.id} className="card card-border shadow">
                <div className="card-body space-y-3">
                  {booking.ride.status === "CANCELLED" && (
                    <div className="alert alert-warning justify-center">
                      <i className="fa-solid fa-circle-info" />
                      Ce trajet a été annulé par le conducteur.
                    </div>
                  )}
                  <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <h2 className="min-w-0 wrap-break-word text-lg font-bold">
                      {booking.ride.originCity} → {booking.ride.destinationCity}
                    </h2>

                    <span className={`badge ${statusColors[booking.status]}`}>
                      {statusLabels[booking.status]}
                    </span>
                  </div>

                  <p className="text-sm text-base-content/60">
                    <i className="fa-solid fa-calendar me-1" />
                    {booking.ride.departureAt.toLocaleDateString("fr-FR", {
                      dateStyle: "long",
                      timeZone: "Indian/Antananarivo",
                    })}
                    {" à "}
                    {booking.ride.departureAt.toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Indian/Antananarivo",
                    })}
                  </p>
                  <p className="text-sm text-base-content/60">
                    Statut du trajet :{" "}
                    {booking.ride.status === "PUBLISHED" ? (
                      <span className="badge badge-success">Publié</span>
                    ) : booking.ride.status === "CANCELLED" ? (
                      <span className="badge badge-error">Annulé</span>
                    ) : (
                      <span className="badge badge-neutral">Terminé</span>
                    )}
                  </p>

                  <div className="space-y-1 text-sm">
                    <p>
                      <i className="fa-solid fa-user me-2" />
                      Conducteur : {booking.ride.driver.name}
                    </p>

                    <p>
                      <i className="fa-solid fa-phone me-2" />
                      {booking.ride.driver.phone}
                    </p>

                    <p>
                      <i className="fa-solid fa-users me-2" />
                      {booking.seats} place(s) demandée(s)
                    </p>
                  </div>

                  <div className="bg-base-200 rounded-lg p-3 space-y-2">
                    <div className="flex flex-wrap justify-between gap-2 text-sm">
                      <span>Prix par place</span>
                      <span>
                        {booking.ride.pricePerSeat.toLocaleString("fr")} Ar
                      </span>
                    </div>

                    <div className="divider my-0" />

                    <div className="flex flex-wrap justify-between gap-2 font-bold">
                      <span>Prix total</span>
                      <span className="text-success">
                        {totalPrice.toLocaleString("fr")} Ar
                      </span>
                    </div>
                  </div>

                  <div className="card-actions flex-col sm:flex-row sm:justify-end">
                    {booking.status === "PENDING" ||
                    booking.status === "ACCEPTED"
                      ? booking.ride.departureAt > now && (
                          <BookingCancelButton bookingId={booking.id} />
                        )
                      : null}

                    <Link
                      href={`/trajets/${booking.ride.id}`}
                      className="btn btn-outline btn-sm w-full sm:w-auto"
                    >
                      Voir le trajet
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

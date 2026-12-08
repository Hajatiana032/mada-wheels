import { auth } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import BookingActions from "./components/booking-actions";
import RideCancelButton from "./components/ride-cancel-button";

type Props = {
  params: Promise<{ id: string }>;
};

export default function MyRideDetails({ params }: Props) {
  return (
    <Suspense
      fallback={<p className="text-center p-5">Chargement des demandes...</p>}
    >
      <MyRideContent params={params} />
    </Suspense>
  );
}

async function MyRideContent({ params }: Props) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const ride = await prisma.ride.findFirst({
    where: {
      id,
      driverId: session.user.id,
    },
    include: {
      bookings: {
        include: {
          passenger: {
            select: {
              name: true,
              firstname: true,
              phone: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!ride) {
    notFound();
  }

  const reservedSeats = ride.bookings
    .filter(
      (booking) =>
        booking.status === "PENDING" || booking.status === "ACCEPTED",
    )
    .reduce((total, booking) => total + booking.seats, 0);

  const seatsAvailable = ride.seatsTotal - reservedSeats;

  return (
    <main className="container mx-auto p-5 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestion des réservations</h1>

        <p className="text-base-content/60 mt-1">
          {ride.originCity} → {ride.destinationCity}
        </p>

        <p className="text-sm text-base-content/60 mt-2">
          {ride.departureAt.toLocaleDateString("fr-FR", {
            dateStyle: "long",
            timeZone: "Indian/Antananarivo",
          })}
          {" à "}
          {ride.departureAt.toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Indian/Antananarivo",
          })}
        </p>
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span
            className={`badge ${
              ride.status === "PUBLISHED"
                ? "badge-success"
                : ride.status === "CANCELLED"
                  ? "badge-error"
                  : "badge-neutral"
            }`}
          >
            {ride.status === "PUBLISHED"
              ? "Publié"
              : ride.status === "CANCELLED"
                ? "Annulé"
                : "Terminé"}
          </span>
          {ride.status === "PUBLISHED" && ride.departureAt > new Date() && (
            <div className="flex justify-end">
              <RideCancelButton rideId={ride.id} />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card card-border shadow">
          <div className="card-body">
            <i className="fa-solid fa-users text-success text-xl" />
            <p className="text-sm text-base-content/60">Places disponibles</p>
            <p className="text-xl font-bold">{seatsAvailable}</p>
          </div>
        </div>

        <div className="card card-border shadow">
          <div className="card-body">
            <i className="fa-solid fa-calendar-check text-success text-xl" />
            <p className="text-sm text-base-content/60">Demandes reçues</p>
            <p className="text-xl font-bold">{ride.bookings.length}</p>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Liste des passagers</h2>

        {ride.bookings.length === 0 ? (
          <div className="alert alert-info">
            <i className="fa-solid fa-circle-info" />
            Aucune demande de réservation pour ce trajet.
          </div>
        ) : (
          ride.bookings.map((booking) => (
            <div key={booking.id} className="card card-border shadow">
              <div className="card-body space-y-3">
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-bold break-all">
                      {booking.passenger.name}
                    </h3>

                    <p className="text-sm text-base-content/60">
                      {booking.passenger.phone}
                    </p>
                  </div>

                  <span
                    className={`badge ${
                      booking.status === "PENDING"
                        ? "badge-warning"
                        : booking.status === "ACCEPTED"
                          ? "badge-success"
                          : "badge-error"
                    }`}
                  >
                    {booking.status === "PENDING"
                      ? "En attente"
                      : booking.status === "ACCEPTED"
                        ? "Acceptée"
                        : booking.status === "REJECTED"
                          ? "Refusée"
                          : "Annulée"}
                  </span>
                </div>

                <div className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-4">
                  <p>
                    <i className="fa-solid fa-users me-1" />
                    {booking.seats} place(s) demandée(s)
                  </p>

                  <p>
                    <i className="fa-solid fa-calendar me-1" />
                    {booking.createdAt.toLocaleDateString("fr-FR", {
                      dateStyle: "medium",
                      timeZone: "Indian/Antananarivo",
                    })}
                  </p>
                </div>
                {booking.message && (
                  <div className="bg-base-200 rounded-lg p-3">
                    <p className="text-sm font-semibold mb-1">
                      Message du passager
                    </p>
                    <p className="text-sm whitespace-pre-line">
                      {booking.message}
                    </p>
                  </div>
                )}
                {booking.status === "PENDING" && (
                  <BookingActions
                    bookingId={booking.id}
                    disabled={
                      ride.status !== "PUBLISHED" ||
                      ride.departureAt <= new Date()
                    }
                  />
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}

import { auth } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default function MyRidesPage() {
  return (
    <Suspense fallback={<p className="p-5">Chargement de vos trajets...</p>}>
      <MyRidesContent />
    </Suspense>
  );
}

async function MyRidesContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const rides = await prisma.ride.findMany({
    where: {
      driverId: session.user.id,
    },
    include: {
      bookings: {
        select: {
          seats: true,
          status: true,
        },
      },
    },
    orderBy: {
      departureAt: "desc",
    },
  });

  return (
    <main className="container mx-auto p-5 space-y-5">
      <h1 className="text-2xl font-bold">Mes trajets</h1>

      {rides.length === 0 ? (
        <div className="alert alert-info">
          Vous n'avez pas encore publié de trajet.
          <Link href="/publier" className="link">
            Publier un trajet
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {rides.map((ride) => {
            const acceptedSeats = ride.bookings
              .filter((booking) => booking.status === "ACCEPTED")
              .reduce((total, booking) => total + booking.seats, 0);

            const pendingBookings = ride.bookings.filter(
              (booking) => booking.status === "PENDING",
            ).length;

            const seatsAvailable =
              ride.seatsTotal -
              acceptedSeats -
              ride.bookings
                .filter((booking) => booking.status === "PENDING")
                .reduce((total, booking) => total + booking.seats, 0);

            const acceptedBookings = ride.bookings.filter(
              (booking) => booking.status === "ACCEPTED",
            ).length;

            const status = getRideStatus(ride.status);
            return (
              <div key={ride.id} className="card card-border shadow">
                <div className="card-body">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="min-w-0 wrap-break-word text-lg font-bold">
                      {ride.originCity} → {ride.destinationCity}
                    </h2>
                    <span className={`badge ${status.className} badge-soft`}>
                      {status.label}
                    </span>
                  </div>

                  <p className="text-sm text-base-content/60">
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

                  <div className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-4">
                    <p>
                      <i className="fa-solid fa-users me-1"></i>
                      {seatsAvailable} place(s) disponible(s)
                    </p>

                    <p>
                      <i className="fa-solid fa-clock me-1"></i>
                      {pendingBookings} demande(s) en attente
                    </p>
                    <p>
                      <i className="fa-solid fa-circle-check text-success me-1"></i>
                      {acceptedBookings} réservation(s) acceptée(s)
                    </p>
                  </div>

                  <div className="card-actions flex-col sm:flex-row sm:justify-end">
                    <Link
                      href={`/trajets/${ride.id}`}
                      className="btn btn-outline btn-sm w-full sm:w-auto"
                    >
                      Voir le trajet
                    </Link>

                    <Link
                      href={`/mes-trajets/${ride.id}`}
                      className="btn btn-success btn-sm w-full sm:w-auto"
                    >
                      <i className="fa-solid fa-users"></i>
                      Gérer les demandes
                      {pendingBookings > 0 && (
                        <span className="badge badge-sm">
                          {pendingBookings}
                        </span>
                      )}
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

function getRideStatus(status: string) {
  switch (status) {
    case "PUBLISHED":
      return {
        label: "Publié",
        className: "badge-success",
      };

    case "CANCELLED":
      return {
        label: "Annulé",
        className: "badge-error",
      };

    case "COMPLETED":
      return {
        label: "Terminé",
        className: "badge-neutral",
      };

    default:
      return {
        label: "Inconnu",
        className: "badge-warning",
      };
  }
}

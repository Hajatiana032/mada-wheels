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

            const seatsAvailable = ride.seatsTotal - acceptedSeats;

            const acceptedBookings = ride.bookings.filter(
              (booking) => booking.status === "ACCEPTED",
            ).length;

            return (
              <div key={ride.id} className="card card-border shadow">
                <div className="card-body">
                  <div className="flex justify-between gap-3">
                    <h2 className="font-bold text-lg">
                      {ride.originCity} → {ride.destinationCity}
                    </h2>
                    <span className="badge badge-success badge-soft">
                      {ride.status}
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

                  <div className="flex flex-wrap gap-4 text-sm">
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

                  <div className="card-actions justify-end">
                    <Link
                      href={`/trajets/${ride.id}`}
                      className="btn btn-outline btn-sm"
                    >
                      Voir le trajet
                    </Link>

                    <Link
                      href={`/mes-trajets/${ride.id}`}
                      className="btn btn-success btn-sm"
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

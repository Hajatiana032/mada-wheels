import { auth } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import BookingActions from "../mes-trajets/[id]/components/booking-actions";

export default function Dashboard() {
  return (
    <Suspense
      fallback={<p className="p-5">Chargement du tableau de bord...</p>}
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { firstname: true },
  });

  const firstname = user?.firstname ?? "utilisateur";

  const userId = session.user.id;
  const now = new Date();

  const [
    publishedRides,
    myBookings,
    pendingRequests,
    unreadNotifications,
    upcomingRides,
    latestBookings,
    pendingBookings,
  ] = await Promise.all([
    prisma.ride.count({
      where: {
        driverId: userId,
        status: "PUBLISHED",
        departureAt: { gt: now },
      },
    }),

    prisma.booking.count({
      where: {
        passengerId: userId,
      },
    }),

    prisma.booking.count({
      where: {
        ride: {
          driverId: userId,
        },
        status: "PENDING",
      },
    }),

    prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    }),

    prisma.ride.findMany({
      where: {
        driverId: userId,
        status: "PUBLISHED",
        departureAt: { gt: now },
      },
      orderBy: {
        departureAt: "asc",
      },
      take: 5,
    }),

    prisma.booking.findMany({
      where: {
        passengerId: userId,
      },
      include: {
        ride: {
          include: {
            driver: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),
    prisma.booking.findMany({
      where: {
        ride: {
          driverId: userId,
          status: "PUBLISHED",
          departureAt: { gt: now },
        },
        status: "PENDING",
      },
      include: {
        passenger: {
          select: {
            name: true,
            phone: true,
          },
        },
        ride: {
          select: {
            id: true,
            originCity: true,
            destinationCity: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),
  ]);

  return (
    <main className="space-y-6">
      <div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold">Bonjour, {firstname} !</h1>
            <p className="mt-1 text-sm text-base-content/60">
              Bienvenue dans votre espace MadaWheels.
            </p>
          </div>

          <Link href="/publier" className="btn btn-primary">
            <i className="fa-solid fa-plus" />
            Publier un trajet
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-base-content/60">
                Trajets à venir
              </span>
              <i className="fa-solid fa-car text-xl text-primary" />
            </div>
            <p className="text-3xl font-bold">{publishedRides}</p>
            <Link href="/mes-trajets" className="link link-primary text-sm">
              Voir mes trajets
            </Link>
          </div>
        </div>

        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-base-content/60">
                Mes réservations
              </span>
              <i className="fa-solid fa-ticket text-xl text-primary" />
            </div>
            <p className="text-3xl font-bold">{myBookings}</p>
            <Link
              href="/mes-reservations"
              className="link link-primary text-sm"
            >
              Voir mes réservations
            </Link>
          </div>
        </div>

        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-base-content/60">
                Demandes en attente
              </span>
              <i className="fa-solid fa-clock text-xl text-warning" />
            </div>
            <p className="text-3xl font-bold">{pendingRequests}</p>
            <Link href="/mes-trajets" className="link link-primary text-sm">
              Gérer les demandes
            </Link>
          </div>
        </div>

        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-base-content/60">
                Notifications non lues
              </span>
              <i className="fa-solid fa-bell text-xl text-primary" />
            </div>
            <p className="text-3xl font-bold">{unreadNotifications}</p>
            <Link href="/notifications" className="link link-primary text-sm">
              Voir les notifications
            </Link>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Actions rapides</h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/publier"
            className="card border border-base-300 bg-base-100 shadow-sm transition hover:border-primary hover:shadow-md"
          >
            <div className="card-body flex-row items-center gap-3 p-4">
              <i className="fa-solid fa-plus-circle text-2xl text-primary" />
              <div>
                <p className="font-semibold">Publier un trajet</p>
                <p className="text-xs text-base-content/60">
                  Proposer un trajet
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/rechercher"
            className="card border border-base-300 bg-base-100 shadow-sm transition hover:border-primary hover:shadow-md"
          >
            <div className="card-body flex-row items-center gap-3 p-4">
              <i className="fa-solid fa-search text-2xl text-primary" />
              <div>
                <p className="font-semibold">Rechercher</p>
                <p className="text-xs text-base-content/60">
                  Trouver un trajet
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/mes-reservations"
            className="card border border-base-300 bg-base-100 shadow-sm transition hover:border-primary hover:shadow-md"
          >
            <div className="card-body flex-row items-center gap-3 p-4">
              <i className="fa-solid fa-ticket text-2xl text-primary" />
              <div>
                <p className="font-semibold">Mes réservations</p>
                <p className="text-xs text-base-content/60">
                  Suivre mes demandes
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/mon-profil"
            className="card border border-base-300 bg-base-100 shadow-sm transition hover:border-primary hover:shadow-md"
          >
            <div className="card-body flex-row items-center gap-3 p-4">
              <i className="fa-solid fa-user text-2xl text-primary" />
              <div>
                <p className="font-semibold">Mon profil</p>
                <p className="text-xs text-base-content/60">
                  Modifier mes informations
                </p>
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Mes prochains trajets</h2>
          <Link href="/mes-trajets" className="link link-primary text-sm">
            Tout voir
          </Link>
        </div>

        {upcomingRides.length === 0 ? (
          <div className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body items-center py-8 text-center">
              <i className="fa-solid fa-car text-3xl text-base-content/30" />
              <p className="font-medium">Aucun trajet à venir</p>
              <p className="text-sm text-base-content/60">
                Vous n'avez pas encore publié de prochain trajet.
              </p>
              <Link href="/publier" className="btn btn-primary btn-sm mt-2">
                Publier un trajet
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {upcomingRides.map((ride) => (
              <div
                key={ride.id}
                className="card border border-base-300 bg-base-100 shadow-sm"
              >
                <div className="card-body flex-col items-stretch gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {ride.originCity}{" "}
                      <i className="fa-solid fa-arrow-right mx-2 text-primary" />{" "}
                      {ride.destinationCity}
                    </p>
                    <p className="mt-1 text-sm text-base-content/60">
                      {new Date(ride.departureAt).toLocaleDateString("fr-FR", {
                        dateStyle: "medium",
                        timeZone: "Indian/Antananarivo",
                      })}
                      {" à "}
                      {new Date(ride.departureAt).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Indian/Antananarivo",
                      })}
                    </p>
                    <p className="mt-1 text-sm">
                      {ride.pricePerSeat.toLocaleString("fr-FR")} Ar / place
                    </p>
                  </div>

                  <Link
                    href={`/mes-trajets/${ride.id}`}
                    className="btn btn-outline btn-sm shrink-0"
                  >
                    Gérer
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Mes dernières réservations</h2>
          <Link href="/mes-reservations" className="link link-primary text-sm">
            Tout voir
          </Link>
        </div>

        {latestBookings.length === 0 ? (
          <div className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body items-center py-8 text-center">
              <i className="fa-solid fa-ticket text-3xl text-base-content/30" />
              <p className="font-medium">Aucune réservation</p>
              <p className="text-sm text-base-content/60">
                Vos réservations apparaîtront ici.
              </p>
              <Link href="/rechercher" className="btn btn-primary btn-sm mt-2">
                Rechercher un trajet
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {latestBookings.map((booking) => {
              const status = {
                PENDING: { label: "En attente", className: "badge-warning" },
                ACCEPTED: { label: "Acceptée", className: "badge-success" },
                REJECTED: { label: "Refusée", className: "badge-error" },
                CANCELLED: { label: "Annulée", className: "badge-neutral" },
              }[booking.status];

              return (
                <div
                  key={booking.id}
                  className="card border border-base-300 bg-base-100 shadow-sm"
                >
                  <div className="card-body gap-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">
                        {booking.ride.originCity}
                        <i className="fa-solid fa-arrow-right mx-2 text-primary" />
                        {booking.ride.destinationCity}
                      </p>

                      <span className={`badge badge-soft ${status.className}`}>
                        {status.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 text-sm text-base-content/60">
                      <span>Conducteur : {booking.ride.driver.name}</span>
                      <span>
                        {new Date(booking.ride.departureAt).toLocaleDateString(
                          "fr-FR",
                          {
                            dateStyle: "medium",
                            timeZone: "Indian/Antananarivo",
                          },
                        )}
                      </span>
                    </div>

                    <div className="md:flex items-center justify-between gap-2">
                      <span className="text-sm">
                        {booking.seats} place(s) ·{" "}
                        {(
                          booking.ride.pricePerSeat * booking.seats
                        ).toLocaleString("fr-FR")}{" "}
                        Ar
                      </span>

                      <Link
                        href={`/trajets/${booking.ride.id}`}
                        className="btn btn-outline btn-sm w-full md:w-auto"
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
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Demandes reçues</h2>
          <Link href="/mes-trajets" className="link link-primary text-sm">
            Tout voir
          </Link>
        </div>

        {pendingBookings.length === 0 ? (
          <div className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body items-center py-8 text-center">
              <i className="fa-solid fa-inbox text-3xl text-base-content/30" />
              <p className="font-medium">Aucune demande en attente</p>
              <p className="text-sm text-base-content/60">
                Les nouvelles demandes de réservation apparaîtront ici.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {pendingBookings.map((booking) => (
              <div
                key={booking.id}
                className="card border border-base-300 bg-base-100 shadow-sm"
              >
                <div className="card-body gap-3 p-4">
                  <div>
                    <p className="font-semibold">
                      {booking.ride.originCity}
                      <i className="fa-solid fa-arrow-right mx-2 text-primary" />
                      {booking.ride.destinationCity}
                    </p>

                    <p className="mt-1 text-sm text-base-content/60">
                      Demande de {booking.passenger.name}
                    </p>

                    <p className="text-sm text-base-content/60">
                      {booking.passenger.phone}
                    </p>

                    <p className="mt-2 text-sm">
                      {booking.seats} place(s) demandée(s)
                    </p>

                    <p className="text-xs text-base-content/50">
                      Reçue le{" "}
                      {booking.createdAt.toLocaleDateString("fr-FR", {
                        dateStyle: "medium",
                        timeZone: "Indian/Antananarivo",
                      })}
                    </p>
                  </div>

                  <BookingActions bookingId={booking.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

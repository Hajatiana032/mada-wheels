import { prisma } from "@/app/lib/prisma";
import { getInitials } from "@/app/utils/initials";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BookingForm from "./components/booking-form";

type Props = {
  params: Promise<{ id: string }>;
};

export default function RideDetails({ params }: Props) {
  return (
    <Suspense
      fallback={<p className="text-center p-5">Chargement du trajet...</p>}
    >
      <RideContent params={params} />
    </Suspense>
  );
}

async function RideContent({ params }: Props) {
  const { id } = await params;

  const ride = await prisma.ride.findUnique({
    where: { id },
    include: {
      bookings: {
        where: {
          status: {
            in: ["PENDING", "ACCEPTED"],
          },
        },
        select: {
          seats: true,
        },
      },
      driver: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!ride) {
    notFound();
  }

  const seatsAvailable =
    ride.seatsTotal -
    ride.bookings.reduce((total, booking) => total + booking.seats, 0);

  const canBook =
    ride.status === "PUBLISHED" &&
    ride.departureAt > new Date() &&
    seatsAvailable > 0;

  return (
    <div className="container mx-auto p-5 space-y-6">
      <div className="card card-border shadow">
        <div className="card-body">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="badge badge-success badge-soft">
              {ride.status === "PUBLISHED"
                ? "Publié"
                : ride.status === "CANCELLED"
                  ? "Annulé"
                  : "Terminé"}
            </span>

            <span className="text-sm text-base-content/60">
              {ride.departureAt.toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "Indian/Antananarivo",
              })}
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 py-5">
            <h1 className="text-2xl font-bold">{ride.originCity}</h1>

            <i className="fa-solid fa-arrow-down text-success text-xl"></i>

            <h2 className="text-2xl font-bold">{ride.destinationCity}</h2>

            <p className="font-semibold">
              Départ à{" "}
              {ride.departureAt.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Indian/Antananarivo",
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card card-border shadow">
          <div className="card-body">
            <i className="fa-solid fa-users text-success text-xl"></i>
            <p className="text-sm text-base-content/60">Places disponibles</p>
            <p className="text-xl font-bold">{seatsAvailable}</p>
          </div>
        </div>

        <div className="card card-border shadow">
          <div className="card-body">
            <i className="fa-solid fa-money-bill-wave text-success text-xl"></i>
            <p className="text-sm text-base-content/60">Prix par place</p>
            <p className="text-xl font-bold text-success">
              {ride.pricePerSeat.toLocaleString("fr")} Ar
            </p>
          </div>
        </div>
      </div>

      <div className="card card-border shadow">
        <div className="card-body">
          <h3 className="text-lg font-bold">Conducteur</h3>

          <div className="flex items-center gap-3 mt-3">
            <div className="avatar placeholder">
              <div className="bg-neutral text-neutral-content content-center text-center rounded-full w-14">
                <span>{getInitials(ride.driver.name)}</span>
              </div>
            </div>

            <div>
              <p className="font-semibold">{ride.driver.name}</p>
              <p className="text-sm text-base-content/60">Conducteur</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card card-border shadow">
        <div className="card-body">
          <h3 className="text-lg font-bold">Véhicule</h3>

          <p>
            {[ride.vehicleBrand, ride.vehicleModel].filter(Boolean).join(" ") ||
              "Non renseigné"}
          </p>

          {ride.vehicleColor && (
            <p className="text-sm text-base-content/60">
              Couleur : {ride.vehicleColor}
            </p>
          )}

          <p className="text-sm text-base-content/60">
            Type : {ride.vehicleType}
          </p>
        </div>
      </div>

      {ride.description && (
        <div className="card card-border shadow">
          <div className="card-body">
            <h3 className="text-lg font-bold">Description du trajet</h3>
            <p className="whitespace-pre-line">{ride.description}</p>
          </div>
        </div>
      )}
      {canBook ? (
        <BookingForm
          rideId={ride.id}
          pricePerSeat={ride.pricePerSeat}
          seatsAvailable={seatsAvailable}
        />
      ) : (
        <div className="alert alert-warning">
          <i className="fa-solid fa-circle-info" />
          <span>
            Ce trajet n'est actuellement pas disponible à la réservation.
          </span>
        </div>
      )}
    </div>
  );
}

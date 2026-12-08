import { prisma } from "@/app/lib/prisma";
import { getInitials } from "@/app/utils/initials";
import { VehicleType } from "@/src/generated/prisma/client";
import { DateTime } from "luxon";
import Link from "next/link";
import { connection } from "next/server";
import type { SearchParams } from "../page";
import SortSelect from "./sort-select";

export const vehicleTypes = [
  { value: "CITY_CAR", label: "Citadine" },
  { value: "SEDAN", label: "Berline" },
  { value: "SUV", label: "SUV / 4x4" },
  { value: "MINIVAN", label: "Monospace" },
  { value: "MINIBUS", label: "Minibus" },
  { value: "OTHER", label: "Autre" },
] satisfies { value: VehicleType; label: string }[];

export function getVehicleTypeLabel(type: VehicleType) {
  return (
    vehicleTypes.find((vehicle) => vehicle.value === type)?.label ?? "Autre"
  );
}

export async function RideResult({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  await connection();
  const params = await searchParams;

  const sort = params?.sort;
  const orderBy =
    sort === "price-asc"
      ? { pricePerSeat: "asc" as const }
      : sort === "price-desc"
        ? { pricePerSeat: "desc" as const }
        : { departureAt: "asc" as const };

  const requestedSeats = Math.max(
    1,
    Number.parseInt(params?.places ?? "1", 10) || 1,
  );
  const selectedVehicleTypes = Array.isArray(params?.vehicleType)
    ? params.vehicleType
    : params?.vehicleType
      ? [params.vehicleType]
      : [];
  const rides = await prisma.ride.findMany({
    include: {
      driver: true,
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
    },
    where: {
      status: "PUBLISHED",
      ...(params?.originCity?.trim() && {
        originCity: { contains: params.originCity.trim(), mode: "insensitive" },
      }),
      ...(params?.destinationCity?.trim() && {
        destinationCity: {
          contains: params.destinationCity.trim(),
          mode: "insensitive",
        },
      }),
      departureAt: params?.date?.trim()
        ? getDayRange(params.date)
        : {
            gte: DateTime.now().setZone("Indian/Antananarivo").toJSDate(),
          },
      ...(params?.maxPrice?.trim() && {
        pricePerSeat: { lte: parseInt(`${params.maxPrice}`) },
      }),
      ...(selectedVehicleTypes.length > 0 && {
        vehicleType: {
          in: selectedVehicleTypes as VehicleType[],
        },
      }),
    },
    orderBy,
  });
  const availableRides = rides
    .map((ride) => {
      const seatsAvailable =
        ride.seatsTotal -
        ride.bookings.reduce((total, booking) => total + booking.seats, 0);

      return { ...ride, seatsAvailable };
    })
    .filter((ride) => ride.seatsAvailable >= requestedSeats);

  return (
    <div className="w-full min-w-0">
      <SortSelect />
      <h3 className="font-semibold mt-5">Trajets trouvés</h3>
      {availableRides.length === 0 && (
        <div className="alert alert-error justify-center">
          Aucun trajet disponible.
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-3">
        {availableRides.map((ride) => {
          const vehicleInfo = [
            getVehicleTypeLabel(ride.vehicleType),
            ride.vehicleBrand,
            ride.vehicleModel,
            ride.vehicleColor,
          ].filter(Boolean);
          return (
            <div
              key={ride.id}
              className="card card-border min-w-0 w-full overflow-hidden rounded-xl shadow-lg"
            >
              <div className="card-body min-w-0 p-4 sm:p-6">
                <div className="flex justify-between">
                  <div className="badge badge-soft badge-success">
                    Disponible
                  </div>
                  <div className="text-accent/50">
                    {ride.departureAt.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      timeZone: "Indian/Antananarivo",
                    })}
                  </div>
                </div>
                <div className="flex flex-col justify-center items-center space-y-2">
                  <p className="text-lg break-all font-semibold">
                    {ride.originCity}
                  </p>
                  <p className="text-sm text-accent/50">
                    <i className="fa-solid fa-location-dot text-success"></i>{" "}
                    Trajet direct
                    <i className="fa-solid fa-arrow-down"></i>
                  </p>
                  <p className="text-lg break-all font-semibold">
                    {ride.destinationCity}
                  </p>
                  <p className="font-semibold">
                    {ride.departureAt.toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Indian/Antananarivo",
                    })}
                  </p>
                </div>
                <span className="divider"></span>
                <div>
                  <p className="text-lg font-semibold">Conducteur</p>
                  <div className="flex items-center space-x-2 mt-5">
                    <div className="size-12 bg-accent/50 text-neutral-content content-center text-center text-lg rounded-full">
                      {getInitials(ride.driver.name)}
                    </div>
                    <div>
                      <p className="text-lg break-all">{ride.driver.name}</p>
                      <span className="text-accent/50">Conducteur</span>
                    </div>
                  </div>
                </div>
                <span className="divider"></span>
                <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:justify-between">
                  <div>
                    <p className="text-lg font-semibold">
                      <i className="fa-solid fa-car-side me-2"></i>
                      Véhicule
                    </p>
                    <p>{vehicleInfo.join(" - ")}</p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold">
                      <i className="fa-solid fa-users me-2"></i>
                      Places restantes
                    </p>
                    <p>
                      <span className="badge badge-accent">
                        {ride.seatsAvailable}/{ride.seatsTotal} places
                      </span>
                    </p>
                  </div>
                </div>
                <span className="divider"></span>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-accent/50">
                    Prix par place
                    <p className="text-success text-xl font-semibold">
                      {ride.pricePerSeat.toLocaleString("fr")} Ariary
                    </p>
                  </div>
                  <div className="badge badge-accent">
                    Départ à{" "}
                    {ride.departureAt.toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Indian/Antananarivo",
                    })}
                  </div>
                </div>
                <div className="card-actions">
                  <Link
                    href={`/trajets/${ride.id}`}
                    className="btn btn-success w-full"
                  >
                    Voir le trajet
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getDayRange(date?: string) {
  if (!date) return undefined;
  const start = DateTime.fromISO(date, { zone: "Indian/Antananarivo" }).startOf(
    "day",
  );

  if (!start.isValid) return undefined;

  const now = DateTime.now().setZone("Indian/Antananarivo");

  return {
    gte: start < now ? now.toJSDate() : start.toJSDate(),
    lt: start.plus({ days: 1 }).toJSDate(),
  };
}

"use client";

import { createBooking } from "@/app/actions/booking-actions";
import type { BookingFormState } from "@/app/state/booking-form-state";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

type Props = {
  rideId: string;
  seatsAvailable: number;
  pricePerSeat: number;
};

const initialState: BookingFormState = {
  values: {
    seats: "1",
    message: "",
  },
};

export default function BookingForm({
  rideId,
  seatsAvailable,
  pricePerSeat,
}: Props) {
  const [seats, setSeats] = useState<string>("1");
  const createBookingWithId = createBooking.bind(null, rideId);

  const [state, formAction, isPending] = useActionState(
    createBookingWithId,
    initialState,
  );

  const numericSeats = Number(seats);

  const totalPrice =
    Number.isInteger(numericSeats) &&
    numericSeats >= 1 &&
    numericSeats <= seatsAvailable
      ? numericSeats * pricePerSeat
      : 0;

  useEffect(() => {
    if (!state.message) return;

    if (state.success) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  if (seatsAvailable <= 0) {
    return (
      <div className="alert alert-warning">
        <i className="fa-solid fa-circle-exclamation"></i>
        Aucune place disponible pour ce trajet.
      </div>
    );
  }

  return (
    <div className="card card-border shadow">
      <div className="card-body">
        <h3 className="text-lg font-bold">Réserver ce trajet</h3>

        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="seats" className="label">
              Nombre de places
            </label>

            <input
              type="number"
              id="seats"
              name="seats"
              min={1}
              max={seatsAvailable}
              value={seats}
              required
              onChange={(e) => setSeats(e.target.value)}
              className={`input  ${state.errors?.seats ? "input-error" : "input-neutral"} w-full`}
              disabled={isPending || state.success === true}
            />

            {state.errors?.seats && (
              <p className="text-error text-sm mt-1">{state.errors.seats[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="message" className="label">
              Message au conducteur (facultatif)
            </label>

            <textarea
              id="message"
              name="message"
              rows={3}
              maxLength={500}
              defaultValue={state.values?.message ?? ""}
              placeholder="Présentez-vous ou précisez votre demande..."
              className={`textarea ${state.errors?.message ? "textarea-error" : state.values?.message ? "textarea-success" : " textarea-neutral"} outline-0 w-full`}
              disabled={isPending || state.success === true}
            />

            {state.errors?.message && (
              <p className="text-error text-sm mt-1">
                {state.errors.message[0]}
              </p>
            )}
          </div>

          <div className="bg-base-200 rounded-lg p-4">
            <p className="text-sm text-base-content/60">Prix par place</p>

            <p className="font-semibold">
              {pricePerSeat.toLocaleString("fr")} Ar
            </p>

            <div className="divider my-1"></div>

            <p className="text-sm text-base-content/60">Prix total estimé</p>

            <p className="text-xl font-bold text-success">
              {totalPrice.toLocaleString("fr")} Ar
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-success w-full"
            disabled={isPending || state.success === true}
          >
            {isPending ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Envoi en cours...
              </>
            ) : (
              <>
                <i className="fa-solid fa-calendar-check"></i>
                Envoyer ma demande
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

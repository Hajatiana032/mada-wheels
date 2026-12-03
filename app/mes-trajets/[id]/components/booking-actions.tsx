"use client";

import { updateBookingStatus } from "@/app/actions/booking-actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  bookingId: string;
  disabled?: boolean;
};

export default function BookingActions({ bookingId, disabled }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleStatusUpdate(status: "ACCEPTED" | "REJECTED") {
    const confirmed = window.confirm(
      status === "ACCEPTED"
        ? "Voulez-vous accepter cette réservation ?"
        : "Voulez-vous refuser cette réservation ?",
    );

    if (!confirmed) return;

    setIsPending(true);

    try {
      const result = await updateBookingStatus(bookingId, status);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="card-actions justify-end">
      <button
        type="button"
        className="btn btn-success btn-sm"
        disabled={isPending || disabled}
        onClick={() => handleStatusUpdate("ACCEPTED")}
      >
        {isPending ? (
          <span className="loading loading-spinner loading-xs" />
        ) : (
          <i className="fa-solid fa-check" />
        )}
        Accepter
      </button>

      <button
        type="button"
        className="btn btn-error btn-outline btn-sm"
        disabled={isPending || disabled}
        onClick={() => handleStatusUpdate("REJECTED")}
      >
        <i className="fa-solid fa-xmark" />
        Refuser
      </button>
    </div>
  );
}

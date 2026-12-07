"use client";

import { cancelBooking } from "@/app/actions/booking-actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  bookingId: string;
};

export default function BookingCancelButton({ bookingId }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleCancel() {
    const confirmed = window.confirm(
      "Voulez-vous vraiment annuler cette réservation ?",
    );

    if (!confirmed) return;

    setIsPending(true);

    try {
      const result = await cancelBooking(bookingId);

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
    <button
      type="button"
      className="btn btn-outline btn-error btn-sm w-full sm:w-auto"
      onClick={handleCancel}
      disabled={isPending}
    >
      {isPending ? (
        <span className="loading loading-spinner loading-xs" />
      ) : (
        <i className="fa-solid fa-xmark" />
      )}
      Annuler ma réservation
    </button>
  );
}

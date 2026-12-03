"use client";

import { cancelRide } from "@/app/actions/publish-actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  rideId: string;
};

export default function RideCancelButton({ rideId }: Props) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleCancel() {
    const confirmed = window.confirm(
      "Voulez-vous vraiment annuler ce trajet ? Les réservations associées seront également annulées.",
    );

    if (!confirmed) return;

    setIsPending(true);

    try {
      const result = await cancelRide(rideId);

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
      className="btn btn-error"
      onClick={handleCancel}
      disabled={isPending}
    >
      {isPending ? (
        <span className="loading loading-spinner loading-xs" />
      ) : (
        <i className="fa-solid fa-ban" />
      )}
      Annuler ce trajet
    </button>
  );
}

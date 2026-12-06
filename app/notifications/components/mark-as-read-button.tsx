"use client";

import { markNotificationAsRead } from "@/app/actions/notifications-actions";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Props = {
  notificationId: string;
};

export default function MarkAsReadButton({ notificationId }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    startTransition(async () => {
      const result = await markNotificationAsRead(notificationId);
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="btn btn-sm btn-primary"
    >
      {isPending ? (
        <span className="loading loading-spinner loading-xs" />
      ) : (
        "Marquer comme lue"
      )}
    </button>
  );
}

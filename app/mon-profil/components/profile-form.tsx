"use client";

import { ProfileFormState, updateProfile } from "@/app/actions/profile-actions";
import { useRouter } from "next/navigation";
import { useActionState, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { EditModeContext } from "../context/edit-mode-context";

export type ProfileFormProps = {
  user: {
    firstname: string;
    lastname: string | null;
    phone: string;
  };
};

const initialState: ProfileFormState = {
  success: false,
  message: "",
};

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const edit = useContext(EditModeContext);
  const [state, formAction, isPending] = useActionState(
    updateProfile,
    initialState,
  );
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      edit?.stopEditing();
      router.refresh();
    }
  }, [state]);

  useEffect(() => {
    if (!edit?.isEditing) {
      setFormKey((previous) => previous + 1);
    }
  }, [edit?.isEditing]);

  return (
    <form key={formKey} action={formAction} className="space-y-5">
      <div className="form-control">
        <label htmlFor="firstname" className="label">
          <span className="label-text font-medium">Prénom</span>
        </label>
        <input
          id="firstname"
          name="firstname"
          type="text"
          defaultValue={user.firstname}
          required
          minLength={2}
          maxLength={60}
          disabled={!edit?.isEditing}
          className={`w-full text-neutral ${
            state.errors?.firstname
              ? "input input-error"
              : "input input-neutral"
          }`}
        />
        {state.errors?.firstname && (
          <p className="mt-1 text-sm text-error">{state.errors.firstname[0]}</p>
        )}
      </div>

      <div className="form-control">
        <label htmlFor="lastname" className="label">
          <span className="label-text font-medium">Nom</span>
        </label>
        <input
          id="lastname"
          name="lastname"
          type="text"
          defaultValue={user.lastname ?? ""}
          className={`w-full text-neutral ${
            state.errors?.lastname ? "input input-error" : "input input-neutral"
          }`}
          maxLength={60}
          disabled={!edit?.isEditing}
        />
        {state.errors?.lastname && (
          <p className="mt-1 text-sm text-error">{state.errors.lastname[0]}</p>
        )}
      </div>

      <div className="form-control">
        <label htmlFor="phone" className="label">
          <span className="label-text font-medium">Téléphone</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          defaultValue={user.phone}
          className={`w-full text-neutral ${
            state.errors?.phone ? "input input-error" : "input input-neutral"
          }`}
          required
          disabled={!edit?.isEditing}
        />
        {state.errors?.phone && (
          <p className="mt-1 text-sm text-error">{state.errors.phone[0]}</p>
        )}
      </div>

      {edit?.isEditing && (
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-success w-full"
        >
          {isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            "Enregistrer les modifications"
          )}
        </button>
      )}
    </form>
  );
}

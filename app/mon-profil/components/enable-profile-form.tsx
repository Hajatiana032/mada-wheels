"use client";
import { useContext } from "react";
import { EditModeContext } from "../context/edit-mode-context";

export default function EnableProfileButton() {
  const edit = useContext(EditModeContext);
  if (!edit) return null;
  return !edit.isEditing ? (
    <button
      type="button"
      onClick={edit.startEditing}
      className="btn btn-warning"
      aria-label="Modifier mon profil"
    >
      <i className="fa-regular fa-edit" />
    </button>
  ) : (
    <button
      type="button"
      onClick={edit.stopEditing}
      className="btn btn-error"
      aria-label="Annuler la modification"
    >
      <i className="fa-solid fa-ban" />
    </button>
  );
}

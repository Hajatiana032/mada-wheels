"use client";
import React, { createContext, useState } from "react";

type EditModeContextType = {
  isEditing: boolean;
  startEditing: () => void;
  stopEditing: () => void;
};

export const EditModeContext = createContext<EditModeContextType | null>(null);

export function EditModeProvider({ children }: { children: React.ReactNode }) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  return (
    <EditModeContext.Provider
      value={{
        isEditing,
        startEditing: () => setIsEditing(true),
        stopEditing: () => setIsEditing(false),
      }}
    >
      {children}
    </EditModeContext.Provider>
  );
}

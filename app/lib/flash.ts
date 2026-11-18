"use server";
import { cookies } from "next/headers";
import { Flash, FlashType, TYPES } from "../types/flash";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60,
} as const;

export async function setFlash(type: FlashType, message: string) {
  const cookieStore = await cookies();
  cookieStore.set("flash-type", type, cookieOptions);
  cookieStore.set("flash-message", message, cookieOptions);
}

export async function consumeFlash(): Promise<Flash | null> {
  const cookieStore = await cookies();
  const type = cookieStore.get("flash-type")?.value;
  const message = cookieStore.get("flash-message")?.value;

  cookieStore.delete("flash-type");
  cookieStore.delete("flash-message");

  if (TYPES.includes(type as FlashType) && message) {
    return { type: type as FlashType, message: message };
  }

  return null;
}

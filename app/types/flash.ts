export const TYPES = ["success", "error", "info", "warning"] as const;
export type FlashType = (typeof TYPES)[number];
export type Flash = { type: FlashType; message: string };

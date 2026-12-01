import { BookingInput } from "../schemas/booking-schema";

export type BookingFormState = {
  success?: boolean;
  errors?: {
    seats?: string[];
    message?: string[];
  };
  message?: string;
  values?: BookingInput;
};

export type PublishField =
  | "originCity"
  | "destinationCity"
  | "departureDate"
  | "departureTime"
  | "seatsTotal"
  | "pricePerSeat"
  | "vehicleType"
  | "vehicleBrand"
  | "vehicleModel"
  | "vehicleColor"
  | "description";

export type PublishFormState =
  | {
      message?: string;
      errors?: Partial<Record<PublishField, string[]>>;
      values?: Partial<Record<PublishField, string>>; // pour garder les saisies
    }
  | undefined;

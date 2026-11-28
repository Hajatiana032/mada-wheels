"use client";

import { createPublish } from "@/app/actions/publish-actions";
import { vehicleTypes } from "@/app/constants/vehicle-type";
import { PublishFormState } from "@/app/state/publish-form-state";
import { useActionState } from "react";

const initialState: PublishFormState = {};

export default function PublishRideForm() {
  const [state, formAction, pending] = useActionState(
    createPublish,
    initialState,
  );
  return (
    <div className="text-[15px]">
      {state?.message && (
        <div role="alert" className="alert alert-error mb-4">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{state.message}</span>
        </div>
      )}
      <form action={formAction}>
        {/* Itinerary */}
        <div>
          <p className="text-lg">1. Itinéraire</p>
          <div className="grid md:grid-cols-2 gap-x-2 gap-y-4 mt-3">
            <div>
              <label htmlFor="originCity">Ville de départ*</label>
              <input
                type="text"
                name="originCity"
                id="originCity"
                defaultValue={state?.values?.originCity ?? ""}
                required
                maxLength={120}
                className={`input w-full ${state?.errors?.originCity ? "input-error" : state?.values?.originCity ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.originCity && (
                <p className="text-error">{state.errors.originCity[0]}</p>
              )}
            </div>
            <div>
              <label htmlFor="destinationCity">Ville de d'arrivée*</label>
              <input
                type="text"
                name="destinationCity"
                id="destinationCity"
                defaultValue={state?.values?.destinationCity}
                required
                maxLength={120}
                className={`input w-full ${state?.errors?.destinationCity ? "input-error" : state?.values?.destinationCity ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.destinationCity && (
                <p className="text-error">{state.errors.destinationCity[0]}</p>
              )}
            </div>
            <div>
              <label htmlFor="departureDate">Date de départ*</label>
              <input
                type="date"
                name="departureDate"
                id="departureDate"
                defaultValue={state?.values?.departureDate}
                required
                className={`input w-full ${state?.errors?.departureDate ? "input-error" : state?.values?.departureDate ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.departureDate && (
                <p className="text-error">{state.errors.departureDate[0]}</p>
              )}
            </div>
            <div>
              <label htmlFor="departureTime">Heure de départ*</label>
              <input
                type="time"
                name="departureTime"
                id="departureTime"
                defaultValue={state?.values?.departureTime}
                required
                className={`input w-full ${state?.errors?.departureTime ? "input-error" : state?.values?.departureTime ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.departureTime && (
                <p className="text-error">{state.errors.departureTime[0]}</p>
              )}
            </div>
          </div>
        </div>
        <span className="divider"></span>
        {/* Place and price */}
        <div>
          <p className="text-lg">2. Places et tarif</p>
          <div className="grid md:grid-cols-2 gap-x-2 gap-y-4 mt-3">
            <div>
              <label htmlFor="seatsTotal">Places disponible*</label>
              <input
                type="number"
                name="seatsTotal"
                id="seatsTotal"
                defaultValue={state?.values?.seatsTotal ?? 1}
                required
                min={1}
                className={`input w-full ${state?.errors?.seatsTotal ? "input-error" : state?.values?.seatsTotal ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.seatsTotal && (
                <p className="text-error">{state.errors.seatsTotal[0]}</p>
              )}
            </div>
            <div>
              <label htmlFor="pricePerSeat">Prix par place(en Ariary)*</label>
              <input
                type="number"
                name="pricePerSeat"
                id="pricePerSeat"
                defaultValue={state?.values?.pricePerSeat ?? 2000}
                required
                min={2000}
                className={`input w-full ${state?.errors?.pricePerSeat ? "input-error" : state?.values?.pricePerSeat ? "input-success" : "input-neutral"}`}
              />
              {state?.errors?.pricePerSeat && (
                <p className="text-error">{state.errors.pricePerSeat[0]}</p>
              )}
            </div>
          </div>
        </div>
        <span className="divider divider-vertical text-lg"></span>
        {/* Vehicle */}
        <div>
          <p className="text-lg">3. Véhicule</p>
          <div className="mt-3">
            <div>
              <label htmlFor="vehicleType">Type de véhicule</label>
              <select
                key={state?.values?.vehicleType ?? "default"}
                name="vehicleType"
                id="vehicleType"
                defaultValue={state?.values?.vehicleType}
                required
                className={`select w-full ${state?.errors?.vehicleType ? "select-error" : state?.values?.vehicleType ? "select-success" : "select-neutral"}`}
              >
                <option value="">Choisissez votre type de voiture</option>
                {vehicleTypes.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {state?.errors?.vehicleType && (
                <p className="text-error">{state.errors.vehicleType[0]}</p>
              )}
            </div>
            <div className="grid md:grid-cols-3 gap-x-2 gap-y-4 mt-4">
              <div>
                <label htmlFor="vehicleBrand">Marque</label>
                <input
                  type="text"
                  name="vehicleBrand"
                  id="vehicleBrand"
                  defaultValue={state?.values?.vehicleBrand}
                  className={`input w-full ${state?.errors?.vehicleBrand ? "input-error" : state?.values?.vehicleBrand ? "input-success" : "input-neutral"}`}
                />
                {state?.errors?.vehicleBrand && (
                  <p className="text-error">{state?.errors?.vehicleBrand[0]}</p>
                )}
              </div>
              <div>
                <label htmlFor="vehicleModel">Modèle</label>
                <input
                  type="text"
                  name="vehicleModel"
                  id="vehicleModel"
                  defaultValue={state?.values?.vehicleModel}
                  className={`input w-full ${state?.errors?.vehicleModel ? "input-error" : state?.values?.vehicleModel ? "input-success" : "input-neutral"}`}
                />
                {state?.errors?.vehicleModel && (
                  <p className="text-error">{state?.errors?.vehicleModel[0]}</p>
                )}
              </div>
              <div>
                <label htmlFor="vehicleColor">Couleur</label>
                <input
                  type="text"
                  name="vehicleColor"
                  id="vehicleColor"
                  defaultValue={state?.values?.vehicleColor}
                  className={`input w-full ${state?.errors?.vehicleColor ? "input-error" : state?.values?.vehicleColor ? "input-success" : "input-neutral"}`}
                />
                {state?.errors?.vehicleColor && (
                  <p className="text-error">{state?.errors?.vehicleColor[0]}</p>
                )}
              </div>
            </div>
          </div>
          <span className="divider"></span>
          {/* More informations */}
          <div>
            <p className="text-lg">4. Informations complémentaires</p>
            <div className="mt-3">
              <label htmlFor="description">Description</label>
              <textarea
                name="description"
                id="description"
                defaultValue={state?.values?.description}
                className={`textarea w-full resize-none h-52 ${state?.errors?.description ? "textarea-error" : state?.values?.description ? "textarea-success" : "input-neutral"}`}
              ></textarea>
              {state?.errors?.description && (
                <p className="text-error">{state.errors.description[0]}</p>
              )}
            </div>
          </div>
          <div className="mt-5">
            <p className="text-lg">
              <i className="fa-solid fa-circle-info"></i> À savoir
            </p>
            <p>
              Vérifiez les informations avant de publier. Les voyageurs pourront
              consulter votre annonce et envoyer une demande de réservation.
            </p>
          </div>
          <div className="text-end">
            <button
              type="submit"
              disabled={pending}
              className="btn btn-success w-full md:w-auto mt-3"
            >
              {pending ? (
                <span className="loading loading-spinner"></span>
              ) : (
                <>
                  <i className="fa-regular fa-paper-plane"></i>
                  Publier mon trajet
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

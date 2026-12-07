"use client";
import ResetState from "@/app/ui/reset-state";
import Form from "next/form";

export default function SearchForm() {
  return (
    <ResetState>
      <SearchFormInner />
    </ResetState>
  );
}

function SearchFormInner() {
  return (
    <Form action="/rechercher">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor="originCity" className="label">
            Départ
          </label>
          <input
            type="text"
            name="originCity"
            id="originCity"
            required
            className="input w-full min-w-0"
          />
        </div>
        <div>
          <label htmlFor="destinationCity" className="label">
            Destination
          </label>
          <input
            type="text"
            name="destinationCity"
            id="destinationCity"
            required
            className="input w-full min-w-0"
          />
        </div>
        <div>
          <label htmlFor="date" className="label">
            Date du trajet
          </label>
          <input
            type="date"
            name="date"
            id="date"
            className="input w-full min-w-0"
          />
        </div>
        <div>
          <label htmlFor="places" className="label">
            Nombre de places
          </label>
          <input
            type="number"
            name="places"
            id="places"
            min={1}
            defaultValue={1}
            required
            className="input w-full min-w-0"
          />
        </div>
      </div>
      <button type="submit" className="btn btn-success mt-5 w-full">
        <i className="fa-solid fa-search"></i> Rechercher des trajets
      </button>
    </Form>
  );
}

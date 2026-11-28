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
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="originCity">Départ</label>
          <input
            type="text"
            name="originCity"
            id="originCity"
            required
            className="input w-full"
          />
        </div>
        <div>
          <label htmlFor="destinationCity">Destination</label>
          <input
            type="text"
            name="destinationCity"
            id="destinationCity"
            required
            className="input w-full"
          />
        </div>
        <div>
          <label htmlFor="date">Date du trajet</label>
          <input type="date" name="date" id="date" className="input w-full" />
        </div>
        <div>
          <label htmlFor="places">Nombre de places</label>
          <input
            type="number"
            name="places"
            id="places"
            min={1}
            defaultValue={1}
            required
            className="input w-full"
          />
        </div>
      </div>
      <button type="submit" className="btn btn-success mt-5 w-full">
        <i className="fa-solid fa-search"></i> Rechercher des trajets
      </button>
    </Form>
  );
}

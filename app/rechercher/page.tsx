import { Suspense } from "react";
import { RideResult } from "./components/ride-results";
import SearchFilters from "./components/search-filters";
import SearchForm from "./components/search-form";

export type SearchParams = {
  originCity?: string;
  destinationCity?: string;
  date?: string;
  places?: string;
  maxPrice?: string;
  vehicleType?: string | string[];
  sort?: string;
};
type RideProps = { searchParams: Promise<SearchParams> };

export default function Ride({ searchParams }: RideProps) {
  return (
    <div>
      <h1>Rechercher un trajet</h1>
      <p>Trouvez facilement un trajet et voyagez ensemble.</p>
      <div className="p-5">
        <h2>Votre recherche</h2>
        <div className="card card-border rounded-xl shadow mt-5">
          <div className="card-body">
            <SearchForm />
          </div>
        </div>
      </div>
      <div className="md:hidden block mb-3">
        <div className="collapse bg-base-100 border-base-300 border collapse-plus">
          <input type="checkbox" />
          <div className="collapse-title font-semibold">
            <h2>Filtres</h2>
          </div>
          <Suspense fallback={<p>Chargement des filtres</p>}>
            <div className="collapse-content">
              <SearchFilters />
            </div>
          </Suspense>
        </div>
      </div>
      <div className="grid md:grid-cols-12 md:p-5 gap-5">
        {/* Filters */}
        <div className="hidden md:block md:col-span-5 lg:col-span-3">
          <p>Trier par</p>
          <h3 className="text-lg font-semibold">Filtres</h3>
          <Suspense fallback={<p>Chargement des filtres</p>}>
            <SearchFilters />
          </Suspense>
        </div>
        {/* Results */}
        <div className="md:col-span-7 lg:col-span-9">
          <Suspense
            fallback={
              <p className="text-center text-lg font-semibold">
                Chargement des trajets...
              </p>
            }
          >
            <RideResult searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

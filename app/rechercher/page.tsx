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
    <div className="container mx-auto space-y-6 px-4 py-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Rechercher un trajet</h1>
      <p className="mt-2 text-sm text-base-content/60 sm:text-base">
        Trouvez facilement un trajet et voyagez ensemble.
      </p>
      <div className="px-0 sm:px-2">
        <h2 className="text-lg font-semibold">Votre recherche</h2>
        <div className="card card-border rounded-xl shadow mt-5">
          <div className="card-body p-4 sm:p-6">
            <SearchForm />
          </div>
        </div>
      </div>
      <div className="block md:hidden">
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
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:p-5">
        <div className="hidden md:block md:col-span-5 lg:col-span-3">
          <p>Trier par</p>
          <h3 className="text-lg font-semibold">Filtres</h3>
          <Suspense fallback={<p>Chargement des filtres</p>}>
            <SearchFilters />
          </Suspense>
        </div>
        <div className="min-w-0 md:col-span-7 lg:col-span-9">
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

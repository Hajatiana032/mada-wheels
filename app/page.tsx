"use client";
import Link from "next/link";

export default function Home() {
  return (
    <main className="space-y-20 pb-16">
      {/* HERO */}
      <section className="bg-success text-success-content rounded-3xl p-6 md:p-12 lg:p-16">
        <div className="max-w-3xl">
          <span className="badge badge-outline mb-5">
            Le covoiturage à Madagascar
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
            Voyagez ensemble,
            <br />
            partagez le trajet.
          </h1>

          <p className="mt-5 text-base md:text-lg opacity-90">
            Trouvez des conducteurs ou partagez les frais de votre prochain
            voyage partout à Madagascar.
          </p>
        </div>

        <div className="card bg-base-100 text-base-content shadow-xl mt-10">
          <div className="card-body p-4 sm:p-6">
            <h2 className="card-title mb-3">Trouvez votre prochain trajet</h2>

            <form action="/rechercher" method="GET">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <label>
                  <span className="label-text mb-2">Départ</span>
                  <div className="input input-bordered flex items-center gap-2">
                    <i className="fa-solid fa-map-pin"></i>
                    <input
                      type="text"
                      name="depart"
                      placeholder="Ex : Antananarivo"
                      className="grow min-w-0"
                      required
                    />
                  </div>
                </label>

                <label>
                  <span className="label-text mb-2">Destination</span>
                  <div className="input input-bordered flex items-center gap-2">
                    <i className="fa-solid fa-map-pin"></i>
                    <input
                      type="text"
                      name="destination"
                      placeholder="Ex : Toamasina"
                      className="grow min-w-0"
                      required
                    />
                  </div>
                </label>

                <label>
                  <span className="label-text mb-2">Date</span>
                  <div className="input input-bordered flex items-center gap-2">
                    <i className="fa-regular fa-calendar-days"></i>
                    <input
                      type="date"
                      name="date"
                      className="grow min-w-0"
                      required
                    />
                  </div>
                </label>

                <label>
                  <span className="label-text mb-2">Passagers</span>
                  <div className="input input-bordered flex items-center gap-2">
                    <i className="fa-regular fa-user"></i>
                    <input
                      type="number"
                      name="places"
                      min="1"
                      max="8"
                      defaultValue="1"
                      className="grow min-w-0"
                    />
                  </div>
                </label>

                <div className="flex items-end">
                  <button type="submit" className="btn btn-success w-full">
                    <i className="fa-solid fa-car-side"></i>
                    Rechercher
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section>
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold">
            Pourquoi choisir MadaWheels ?
          </h2>
          <p className="text-base-content/60 mt-3">
            Le voyage devient plus simple quand on le partage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-base-200">
            <div className="card-body p-4 sm:p-6">
              <i className="fa-solid fa-map-pin"></i>
              <h3 className="card-title">Trouvez votre trajet</h3>
              <p>
                Découvrez facilement les trajets disponibles entre les villes de
                Madagascar.
              </p>
            </div>
          </div>

          <div className="card bg-base-200">
            <div className="card-body p-4 sm:p-6">
              <i className="fa-solid fa-wallet"></i>
              <h3 className="card-title">Partagez les frais</h3>
              <p>
                Voyagez en partageant les dépenses du trajet avec les autres
                passagers.
              </p>
            </div>
          </div>

          <div className="card bg-base-200">
            <div className="card-body p-4 sm:p-6">
              <i className="fa-solid fa-shield-halved"></i>
              <h3 className="card-title">Voyagez sereinement</h3>
              <p>
                Consultez les informations du conducteur et les détails de
                chaque trajet.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="text-center bg-base-200 rounded-3xl p-8 md:p-12">
        <h2 className="text-2xl md:text-3xl font-bold">
          Vous avez une place libre dans votre voiture ?
        </h2>
        <p className="mt-3 text-base-content/60">
          Publiez votre trajet et partagez-le avec d'autres voyageurs.
        </p>

        <Link href="/publier" className="btn btn-success mt-6 w-full sm:w-auto">
          Publier un trajet
          <i className="fa-solid fa-arrow-right-long"></i>
        </Link>
      </section>
    </main>
  );
}

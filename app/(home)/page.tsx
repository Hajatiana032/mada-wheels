"use client";
import { authClient } from "../lib/auth-client";

export default function Home() {
  const { data: session } = authClient.useSession();
  return (
    <div>
      <div className="bg-success text-success-content p-10 rounded-2xl">
        <h1 className="font-semibold">Où allez-vous ?</h1>
        <div className="card bg-base-100 rounded-2xl text-base-content mt-10">
          <div className="card-body">
            <form action="">
              <div className="grid grid-cols-12 gap-2 h-auto items-end">
                <div className="col-span-3">
                  <label htmlFor="departure">Départ</label>
                  <input
                    type="text"
                    name="departure"
                    id="departure"
                    className="input input-lg input-neutral w-full"
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor="arrival">Arrivée</label>
                  <input
                    type="text"
                    name="arrival"
                    id="arrival"
                    className="input input-lg input-neutral w-full"
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor="date">Date</label>
                  <input
                    type="date"
                    name="date"
                    id="date"
                    className="input input-lg input-neutral w-full"
                  />
                </div>
                <div className="col-span-1">
                  <label htmlFor="place">Place</label>
                  <input
                    type="number"
                    name="place"
                    id="place"
                    defaultValue={1}
                    className="input input-lg input-neutral w-full"
                  />
                </div>
                <div className="col-span-2">
                  <button className="btn btn-lg btn-success w-full">
                    <i className="fa-solid fa-search"></i> Rechercher
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

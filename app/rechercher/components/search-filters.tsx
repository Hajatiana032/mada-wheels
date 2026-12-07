"use client";
import { vehicleTypes } from "@/app/constants/vehicle-type";
import Form from "next/form";
import { useRouter, useSearchParams } from "next/navigation";

export default function SearchFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();

  return (
    <div className="card w-full min-w-0 shadow">
      <div className="card-body min-w-0 p-4 sm:p-5">
        <Form action="/rechercher">
          <label htmlFor="maxPrice">Prix maximum (Ariary)</label>
          {["originCity", "destinationCity", "date", "places"].map((name) => {
            const value = searchParams.get(name);
            return value ? (
              <input key={name} type="hidden" name={name} value={value} />
            ) : null;
          })}
          <input
            type="number"
            name="maxPrice"
            id="maxPrice"
            defaultValue={searchParams.get("maxPrice") ?? ""}
            className="input input-neutral w-full min-w-0 mt-2"
            placeholder="Ex : 30000"
          />
          <div className="mt-3">
            <label>Type de véhicule</label>
            <div className="mt-3 flex flex-col gap-3">
              {vehicleTypes.map((vehicleType) => (
                <div key={vehicleType.label}>
                  <label htmlFor={vehicleType.label}>
                    <input
                      type="checkbox"
                      name="vehicleType"
                      id={vehicleType.label}
                      value={vehicleType.value}
                      defaultChecked={searchParams
                        .getAll("vehicleType")
                        .includes(vehicleType.value)}
                      className="checkbox checkbox-sm rounded-sm me-2"
                    />
                    {vehicleType.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="card-actions mt-4 flex-col gap-2">
            <button type="submit" className="btn btn-success w-full">
              Appliquer
            </button>
            <button
              type="reset"
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());

                params.delete("maxPrice");
                params.delete("vehicleType");

                router.push(`/rechercher?${params.toString()}`);
              }}
              className="btn btn-neutral w-full"
            >
              Réinitialiser
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
}

import { vehicleTypes } from "@/app/constants/vehicle-type";

const seats = [
  { value: 1, label: "1 place" },
  { value: 2, label: "2 places" },
  { value: 3, label: "3 places" },
  { value: 4, label: "4 places" },
];
export default function SearchFilters() {
  return (
    <div className="card shadow">
      <div className="card-body">
        <form action="" method="get">
          <label htmlFor="maxPrice">Prix maximum (Ariary)</label>
          <input
            type="number"
            name="maxPrice"
            id="maxPrice"
            className="input input-neutral"
            placeholder="Ex: 30 000"
          />
          <div className="mt-3">
            <label>Type de véhicule</label>
            <div className="space-y-2 flex-col">
              {vehicleTypes.map((vehicleType) => (
                <div key={vehicleType.label}>
                  <label htmlFor={vehicleType.label}>
                    <input
                      type="checkbox"
                      name={vehicleType.value}
                      id={vehicleType.label}
                      className="checkbox checkbox-sm rounded-sm me-2"
                    />
                    {vehicleType.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="seats">Place minimum</label>
            <select name="seats" id="seats" className="select select-neutral">
              {seats.map((seat) => (
                <option key={seat.label} value={seat.value}>
                  {seat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="card-actions space-y-1 mt-2">
            <button type="submit" className="btn btn-success w-full">
              Appliquer
            </button>
            <button type="reset" className="btn btn-neutral w-full">
              Réinitialiser
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

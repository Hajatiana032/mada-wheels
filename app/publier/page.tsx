import { Metadata } from "next";
import PublishRideForm from "./components/publish-ride-form";

export const metadata: Metadata = { title: "MadaWheels-Publier" };

export default async function Publish() {
  return (
    <div className="card card-border rounded-lg xl:w-2xl m-auto">
      <div className="card-body">
        <div className="card-title">Publier un trajet</div>
        <p>Proposez vos places disponibles et partagez votre voyage.</p>
        <span className="divider"></span>
        <PublishRideForm />
      </div>
    </div>
  );
}

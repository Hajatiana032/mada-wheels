import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "./ui/navbar";
import Toast from "./ui/toast";

const roboto = Roboto({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MadaWheels | Covoiturage à Madagascar",
  description:
    "Trouvez un trajet, partagez vos déplacements et publiez vos annonces de covoiturage à Madagascar avec MadaWheels.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${roboto.className} h-full antialiased`}
      data-theme="custom-theme"
    >
      <body className=" bg-white">
        <Toaster
          position="top-right"
          duration={5000}
          richColors
          closeButton
          className="text-center"
        />
        <Suspense fallback={null}>
          <Toast />
          <Navbar>{children}</Navbar>
        </Suspense>
      </body>
    </html>
  );
}

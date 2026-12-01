import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "./ui/navbar";
import Toast from "./ui/toast";

const roboto = Roboto({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MadaWheels",
  description: "Application de covoiturage",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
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

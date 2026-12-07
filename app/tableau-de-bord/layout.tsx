import type { ReactNode } from "react";
import DashboardSidebar from "./components/dashboard-sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <DashboardSidebar />

        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </div>
  );
}

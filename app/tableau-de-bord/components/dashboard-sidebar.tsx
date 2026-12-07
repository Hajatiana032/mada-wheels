"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    label: "Vue générale",
    href: "/tableau-de-bord",
    icon: "fa-solid fa-house",
  },
  {
    label: "Mes trajets",
    href: "/mes-trajets",
    icon: "fa-solid fa-car",
  },
  {
    label: "Mes réservations",
    href: "/mes-reservations",
    icon: "fa-solid fa-ticket",
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: "fa-solid fa-bell",
  },
  {
    label: "Mon profil",
    href: "/mon-profil",
    icon: "fa-solid fa-user",
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="mb-4 w-full shrink-0 lg:mb-0 lg:sticky lg:top-24 lg:h-[calc(100vh-6rem)] lg:w-64 lg:overflow-y-auto">
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body p-4">
          <h2 className="mb-3 text-lg font-bold">Mon espace</h2>

          <nav
            className="flex flex-col gap-1"
            aria-label="Navigation de mon espace"
          >
            {menuItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/tableau-de-bord" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-success text-primary-content"
                      : "hover:bg-base-200"
                  }`}
                >
                  <i className={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}

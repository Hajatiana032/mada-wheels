"use client";
import { User } from "better-auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getInitials } from "../utils/initials";

type MenuProps = {
  user?: User;
  isPending?: boolean;
  handleClose: () => void;
  handleSignOut: () => void;
  mobile?: boolean;
  unreadCount?: number;
};

export function MenuCenter({
  user,
  isPending,
  handleClose,
  handleSignOut,
  mobile,
  unreadCount = 0,
}: MenuProps) {
  const pathname = usePathname();
  const className = (href: string) =>
    `bg-white hover:bg-success hover:text-success-content transition ease-in-out duration-700 ${href === pathname ? "link-success font-semibold" : ""}`;
  const links = [
    {
      label: "Accueil",
      href: "/",
      icon: "fa-solid fa-home",
    },
    {
      label: "Rechercher",
      href: "/rechercher",
      icon: "fa-solid fa-search",
    },
    {
      label: "Publier",
      href: "/publier",
      icon: "fa-solid fa-plus",
    },
    ...(user
      ? [
          {
            label: "Mes trajets",
            href: "/mes-trajets",
            icon: "fa-solid fa-car-side",
          },
          {
            label: "Mes réservations",
            href: "/mes-reservations",
            icon: "fa-solid fa-ticket",
          },
          ...(mobile
            ? [
                {
                  label: "Tableau de bord",
                  href: "/tableau-de-bord",
                  icon: "fa-solid fa-gauge-high",
                },
                {
                  label: "Mon profil",
                  href: "/mon-profil",
                  icon: "fa-regular fa-user",
                },
                {
                  label: "Notifications",
                  href: "/notifications",
                  icon: "fa-regular fa-bell",
                },
              ]
            : []),
        ]
      : []),
  ];

  if (isPending) {
    return <span className="loading loading-dots loading-md" />;
  }

  return (
    <>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            onClick={handleClose}
            className={className(link.href)}
          >
            {mobile && <i className={link.icon} />}
            <span>{link.label}</span>

            {link.href === "/notifications" && unreadCount > 0 && (
              <span className="badge badge-error badge-sm">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
        </li>
      ))}

      {mobile && (
        <>
          <li className="menu-title">
            <span className="divider my-2" />
          </li>

          {user ? (
            <li>
              <button
                onClick={() => {
                  handleClose();
                  handleSignOut();
                }}
                className="text-error"
              >
                <i className="fa-solid fa-right-from-bracket" />
                Déconnexion
              </button>
            </li>
          ) : (
            <>
              <li>
                <Link
                  href="/connexion"
                  onClick={handleClose}
                  className={className("/connexion")}
                >
                  Connexion
                </Link>
              </li>
              <li>
                <Link
                  href="/inscription"
                  onClick={handleClose}
                  className={className("/inscription")}
                >
                  Inscription
                </Link>
              </li>
            </>
          )}
        </>
      )}
    </>
  );
}

export function MenuRight({ user, isPending, handleSignOut }: MenuProps) {
  const pathname = usePathname();
  return isPending ? (
    <span className="loading loading-dots loading-md" />
  ) : user ? (
    <>
      <li className="shrink-0">
        <Link
          href="/tableau-de-bord"
          className="btn btn-success whitespace-nowrap"
        >
          Tableau de bord
        </Link>
      </li>
      <li className="dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          aria-label="Ouvrir le menu du profil"
          className="btn btn-soft btn-success btn-circle shrink-0"
        >
          {getInitials(user.name)}
        </div>
        <ul
          tabIndex={-1}
          className="dropdown-content menu bg-base-100 rounded-xl z-1 w-52 p-2 mt-5 space-y-2 shadow-lg"
        >
          <li>
            <Link
              href="/mon-profil"
              className={`${pathname.startsWith("/mon-profil") ? "link-success font-semibold" : ""}`}
            >
              <i className="fa-regular fa-user" />
              Mon profil
            </Link>
          </li>
          <li>
            <button onClick={handleSignOut} className="btn btn-error">
              <i className="fa-solid fa-right-from-bracket" />
              Se déconnecter
            </button>
          </li>
        </ul>
      </li>
    </>
  ) : (
    <>
      <li>
        <Link href="/inscription" className="btn btn-success">
          Inscription
        </Link>
      </li>
      <li>
        <Link href={"/connexion"} className="btn btn-outline btn-success">
          Connexion
        </Link>
      </li>
    </>
  );
}

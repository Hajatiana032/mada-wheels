"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useRef } from "react";
import { authClient } from "../lib/auth-client";
import { getInitials } from "../utils/initials";
import Menu from "./menu";

type NavbarProps = {
  children: ReactNode;
};
export default function Navbar({ children }: NavbarProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const sidebarRef = useRef<HTMLInputElement>(null);
  const handleClose = () => {
    if (sidebarRef.current) {
      sidebarRef.current.checked = false;
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/connexion");
        },
      },
    });
  };

  return (
    <div className="drawer">
      <input
        ref={sidebarRef}
        id="my-drawer-2"
        type="checkbox"
        className="drawer-toggle lg:hidden"
      />
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <div className="mx-2 sticky top-0 z-10">
          <div className="navbar bg-white">
            <div className="navbar-start">
              <div className="font-semibold text-2xl">MadaWheels</div>
            </div>
            <div className="hidden md:flex navbar-center">
              <ul className="menu menu-horizontal text-[16px]">
                {/* Navbar menu content here */}
                <Menu />
              </ul>
            </div>
            <div className="navbar-end hidden md:flex">
              {isPending ? (
                <span className="skeleton skeleton-text">Chargement...</span>
              ) : user ? (
                <div className="space-x-1">
                  <Link href="/" className="btn btn-outline btn-success">
                    Publier un trajet
                  </Link>
                  <div className="dropdown dropdown-end">
                    <div
                      tabIndex={0}
                      className="btn btn-soft btn-success btn-circle"
                    >
                      {getInitials(user.name)}
                    </div>
                    <ul
                      tabIndex={-1}
                      className="menu dropdown-content bg-base-100 rounded-box z-1 w-56 p-2 shadow-sm"
                    >
                      <li>
                        <button
                          onClick={handleSignOut}
                          className="btn btn-error"
                        >
                          Se déconnecter
                        </button>
                      </li>
                      <li>
                        <a>Item 2</a>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <Link href="/connexion" className="btn btn-outline btn-success">
                  Connexion
                </Link>
              )}
            </div>
            <div className="navbar-end flex md:hidden">
              <label
                htmlFor="my-drawer-2"
                aria-label="open sidebar"
                className="btn btn-square drawer-button"
              >
                <i className="fa-solid fa-bars"></i>
              </label>
            </div>
          </div>
        </div>
        {/* Page content here */}
        <div className="mx-2 px-2">{children}</div>
      </div>
      <div className="drawer-side">
        <label
          htmlFor="my-drawer-2"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <ul className="menu bg-white min-h-full w-full p-4">
          <div className="text-lg font-semibold flex justify-between">
            <Link href={"/"} onClick={handleClose}>
              MadaWheels
            </Link>
            <button className="btn btn-circle btn-sm" onClick={handleClose}>
              <i className="fa-solid fa-close"></i>
            </button>
          </div>
          {/* Sidebar content here */}
          <Menu handleClose={handleClose} />
          {isPending ? (
            <span className="skeleton skeleton-text text-center">
              Chargement...
            </span>
          ) : (
            <li>
              {user ? (
                <button
                  onClick={() => {
                    handleSignOut();
                    handleClose();
                  }}
                  className="btn btn-error"
                  aria-label="close menu"
                >
                  Se déconnecter
                </button>
              ) : (
                <Link
                  href="/connexion"
                  onClick={handleClose}
                  className="btn btn-outline btn-success"
                >
                  Connexion
                </Link>
              )}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

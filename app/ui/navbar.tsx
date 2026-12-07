"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { getUnreadNotificationCount } from "../actions/notifications-actions";
import { authClient } from "../lib/auth-client";
import { MenuCenter, MenuRight } from "./menu";

type NavbarProps = {
  children: ReactNode;
};
export default function Navbar({ children }: NavbarProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    let active = true;

    const loadNotifications = async () => {
      try {
        const count = await getUnreadNotificationCount();

        if (active) {
          setUnreadCount(count);
        }
      } catch (error) {
        console.error("Erreur de récupération des notifications :", error);
      }
    };

    loadNotifications();

    const interval = setInterval(loadNotifications, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user?.id]);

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
            <div className="hidden navbar-center lg:flex">
              <ul className="menu menu-horizontal text-[16px]">
                {/* Navbar menu content here */}
                <MenuCenter
                  handleClose={handleClose}
                  handleSignOut={handleSignOut}
                  user={user}
                  unreadCount={unreadCount}
                />
              </ul>
            </div>
            <div className="navbar-end hidden lg:flex flex-nowrap items-center gap-2 min-w-0">
              {user && (
                <Link
                  href="/notifications"
                  className="btn btn-soft btn-circle relative"
                  aria-label="Notifications"
                >
                  <i className="fa-regular fa-bell text-xl"></i>

                  {unreadCount > 0 && (
                    <span className="badge badge-error badge-xs absolute top-1 right-1">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              )}
              <ul className="menu menu-horizontal flex-nowrap items-center gap-2 p-0">
                <MenuRight
                  isPending={isPending}
                  handleClose={handleClose}
                  handleSignOut={handleSignOut}
                  user={user}
                  unreadCount={unreadCount}
                />
              </ul>
            </div>
            <div className="navbar-end flex lg:hidden space-x-2">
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
            <div>
              <button className="btn btn-circle btn-sm" onClick={handleClose}>
                <i className="fa-solid fa-close"></i>
              </button>
            </div>
          </div>

          {/* Sidebar content here */}
          <MenuCenter
            user={user}
            mobile={true}
            isPending={isPending}
            handleSignOut={handleSignOut}
            handleClose={handleClose}
            unreadCount={unreadCount}
          />
        </ul>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { link: "Rechercher", href: "/" },
  { link: "Mes trajets", href: "/mes-trajets" },
  { link: "Mes réservations", href: "/mes-reservations" },
];
type MenuProps = {
  handleClose?: () => void;
};

export default function Menu({ handleClose }: MenuProps) {
  const pathname = usePathname();
  return links.map((link) => (
    <li key={link.link}>
      <Link
        href={link.href}
        onClick={handleClose}
        className={`bg-white hover:bg-success hover:text-success-content transition ease-in-out duration-700 ${link.href === pathname && "link-success"}`}
      >
        {link.link}
      </Link>
    </li>
  ));
}

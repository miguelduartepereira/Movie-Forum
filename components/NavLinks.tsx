"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Favorites", href: "/favorites" },
  { label: "Popular", href: "/popular" },
  { label: "All", href: "/all" },
  { label: "Users", href: "/users" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-6 text-sm font-medium text-neutral-500 dark:text-neutral-400 md:flex">
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href;

        return (
          <Link
            key={link.label}
            href={link.href}
            className={
              active
                ? "border-b-2 border-orange-500 pb-[18px] pt-[18px] text-neutral-900 dark:text-neutral-100"
                : "pb-[18px] pt-[18px] hover:text-neutral-900 dark:hover:text-neutral-100"
            }
          >
            {link.label.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}

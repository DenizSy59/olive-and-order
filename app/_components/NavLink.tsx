"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** A sidebar entry that lights up for the page you are on. */
export default function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const active = exact ? path === href : path === href || path.startsWith(`${href}/`);
  return (
    <li className={active ? "active" : undefined}>
      <Link href={href} aria-current={active ? "page" : undefined}>
        <span>{children}</span>
      </Link>
    </li>
  );
}

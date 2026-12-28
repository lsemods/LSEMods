"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAV_LINKS } from "./appNav";

export function MobileNav() {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 w-full border-t border-line bg-surface/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label="Mobile"
    >
      <ul className="grid w-full grid-cols-4">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const short =
            href === "/builder" ? "Planner" : href === "/support" ? "Support" : label;
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                className={cn(
                  "relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium",
                  active(href)
                    ? "text-indigo after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:rounded-full after:bg-indigo"
                    : "text-muted",
                )}
                aria-current={active(href) ? "page" : undefined}
                aria-label={label}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="max-w-full truncate" aria-hidden>
                  {short}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

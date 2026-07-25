"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cx } from "@/components/ui";

/**
 * Icon-first bottom bar. Children navigate by recognising shapes and position,
 * not by reading link text in a header — and the thumb reaches the bottom of an
 * iPad far more easily than the top corner.
 *
 * Hidden inside a mission so the only thing on screen is the activity.
 */
const TABS = [
  { href: "/parcours", label: "Parcours", icon: PathIcon },
  { href: "/portfolio", label: "Mes projets", icon: StarIcon },
  { href: "/parent", label: "Parent", icon: LockIcon },
];

export function BottomNav() {
  const pathname = usePathname();

  // The mission runner and onboarding are full-focus screens.
  if (
    pathname.startsWith("/mission") ||
    pathname === "/bienvenue" ||
    pathname === "/"
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line-strong bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-3xl">
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center gap-1 px-2 py-3 transition",
                  active ? "text-accent" : "text-ink-muted",
                )}
              >
                <span
                  className={cx(
                    "flex h-11 w-16 items-center justify-center rounded-2xl border-2",
                    active
                      ? "border-accent bg-accent-wash"
                      : "border-transparent",
                  )}
                >
                  <Icon />
                </span>
                <span className="font-display text-[0.8rem] font-semibold">
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PathIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="6" cy="18" r="3" fill="currentColor" />
      <circle cx="12" cy="11" r="3" fill="currentColor" />
      <circle cx="18" cy="4" r="3" fill="currentColor" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3z"
        fill="currentColor"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" />
      <path
        d="M8 10V7a4 4 0 118 0v3"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
      />
    </svg>
  );
}

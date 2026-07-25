"use client";

import { cx } from "@/components/ui";

/**
 * Bit — the guide. A simple flat character built from primitives so it inherits
 * the universe accent and never needs an image asset.
 *
 * A child reads a face far faster than a label: Bit's expression carries the
 * state of the screen (asking, pleased, thinking) before any text is read.
 */
export type MascotMood = "idle" | "happy" | "thinking" | "oops" | "cheer";

export function Mascot({
  mood = "idle",
  size = 72,
  className,
}: {
  mood?: MascotMood;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Bit, ton guide"
      className={cx("shrink-0", className)}
    >
      {/* antenna */}
      <line x1="50" y1="16" x2="50" y2="6" stroke="var(--accent-deep)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="6" r="6" fill="var(--accent)" stroke="var(--accent-deep)" strokeWidth="3" />

      {/* head */}
      <rect
        x="12"
        y="16"
        width="76"
        height="66"
        rx="24"
        fill="var(--accent)"
        stroke="var(--accent-deep)"
        strokeWidth="4"
      />

      {/* face plate */}
      <rect x="22" y="28" width="56" height="40" rx="16" fill="#FFFFFF" />

      {mood === "happy" || mood === "cheer" ? (
        <>
          {/* closed, upturned eyes */}
          <path d="M32 44 q6 -8 12 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
          <path d="M56 44 q6 -8 12 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
          <path d="M40 55 q10 9 20 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : mood === "thinking" ? (
        <>
          <circle cx="38" cy="44" r="5" fill="#2B2A33" />
          <circle cx="62" cy="42" r="5" fill="#2B2A33" />
          <path d="M42 58 q8 -5 16 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : mood === "oops" ? (
        <>
          <circle cx="38" cy="44" r="5" fill="#2B2A33" />
          <circle cx="62" cy="44" r="5" fill="#2B2A33" />
          <path d="M40 60 q10 -8 20 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="38" cy="44" r="6" fill="#2B2A33" />
          <circle cx="62" cy="44" r="6" fill="#2B2A33" />
          <path d="M41 57 q9 7 18 0" fill="none" stroke="#2B2A33" strokeWidth="5" strokeLinecap="round" />
        </>
      )}

      {/* ears */}
      <rect x="4" y="38" width="10" height="20" rx="5" fill="var(--accent-deep)" />
      <rect x="86" y="38" width="10" height="20" rx="5" fill="var(--accent-deep)" />
    </svg>
  );
}

/** Bit with a speech bubble — the standard way content talks to Andy. */
export function MascotSays({
  children,
  mood = "idle",
}: {
  children: React.ReactNode;
  mood?: MascotMood;
}) {
  return (
    <div className="flex items-start gap-3">
      <Mascot mood={mood} size={64} />
      <div className="relative flex-1 rounded-xl3 border-2 border-line-strong bg-card p-5 shadow-flat">
        {/* bubble tail */}
        <span
          aria-hidden
          className="absolute -left-2 top-7 h-4 w-4 rotate-45 border-b-2 border-l-2 border-line-strong bg-card"
        />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

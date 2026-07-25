"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Shared visual primitives — flat design, no pedagogical logic in here.
 *
 * Depth is a solid offset edge, never a blurred shadow. Buttons physically
 * press down onto that edge, which reads as tactile on a touch screen.
 */

function cx(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// --- Button -----------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

/**
 * `--shadow-color` drives the solid bottom edge, so each variant sets its own.
 * Primary uses the darker accent; the rest use the neutral line colour.
 */
const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white border-2 border-accent-deep [--shadow-color:var(--accent-deep)]",
  secondary: "bg-card text-ink border-2 border-line-strong",
  quiet:
    "bg-transparent text-ink-muted border-2 border-transparent shadow-none hover:bg-black/[0.04]",
  danger: "bg-wrong-wash text-wrong border-2 border-wrong/40",
};

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  className,
  full,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  full?: boolean;
  ariaLabel?: string;
}) {
  const flat = variant !== "quiet";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cx(
        "tap pressable inline-flex items-center justify-center gap-2 rounded-2xl px-7",
        "font-display text-[1.05rem] font-semibold",
        flat && "shadow-flat",
        "disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-flat",
        BUTTON_STYLES[variant],
        full && "w-full",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  children,
  href,
  variant = "primary",
  full,
}: {
  children: ReactNode;
  href: string;
  variant?: ButtonVariant;
  full?: boolean;
}) {
  const flat = variant !== "quiet";
  return (
    <Link
      href={href}
      className={cx(
        "tap pressable inline-flex items-center justify-center gap-2 rounded-2xl px-7",
        "font-display text-[1.05rem] font-semibold",
        flat && "shadow-flat",
        BUTTON_STYLES[variant],
        full && "w-full",
      )}
    >
      {children}
    </Link>
  );
}

// --- Card -------------------------------------------------------------------

export function Card({
  children,
  className,
  animate = true,
  tone = "plain",
}: {
  children: ReactNode;
  className?: string;
  animate?: boolean;
  tone?: "plain" | "accent" | "correct" | "warn";
}) {
  const tones = {
    plain: "bg-card border-line-strong",
    accent: "bg-accent-wash border-accent/35",
    correct: "bg-correct-wash border-correct/35",
    warn: "bg-warn-wash border-warn/35",
  };
  return (
    <div
      className={cx(
        "rounded-xl3 border-2 p-6 shadow-flat sm:p-7",
        tones[tone],
        animate && "animate-pop-in",
        className,
      )}
    >
      {children}
    </div>
  );
}

// --- Pill -------------------------------------------------------------------

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "success" | "warning";
}) {
  const tones = {
    neutral: "bg-snow text-ink-muted border-line-strong",
    accent: "bg-accent text-white border-accent-deep",
    success: "bg-correct-wash text-correct border-correct/40",
    warning: "bg-warn-wash text-warn border-warn/40",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border-2 px-3.5 py-1",
        "font-display text-[0.9rem] font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

// --- ProgressBar ------------------------------------------------------------

export function ProgressBar({
  value,
  label,
}: {
  value: number; // 0..1
  label?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="w-full">
      {label && (
        <div className="mb-2 flex justify-between font-display text-[0.95rem] font-semibold text-ink-muted">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        className="h-4 w-full overflow-hidden rounded-full border-2 border-line-strong bg-snow"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progression"}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// --- Page header ------------------------------------------------------------

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

// --- Loading / error --------------------------------------------------------

export function LoadingState({ label = "Chargement…" }: { label?: string }) {
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-ink-muted"
      role="status"
      aria-live="polite"
    >
      <div className="h-12 w-12 rounded-2xl border-2 border-line-strong bg-accent-wash" />
      <p className="font-display font-semibold">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = "Quelque chose n'a pas fonctionné",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card tone="warn">
      <h2 className="text-xl font-bold text-warn">{title}</h2>
      <p className="mt-2 text-ink">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="secondary" onClick={onRetry}>
            Réessayer
          </Button>
        </div>
      )}
    </Card>
  );
}

export { cx };

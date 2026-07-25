"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/** Shared visual primitives. No pedagogical logic lives in here. */

function cx(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// --- Button -----------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-surface font-semibold shadow-glow hover:brightness-110 active:scale-[0.98]",
  secondary:
    "bg-white/10 text-paper border border-white/15 hover:bg-white/15 active:scale-[0.98]",
  ghost: "text-paper/70 hover:text-paper hover:bg-white/5",
  danger:
    "bg-red-500/15 text-red-200 border border-red-400/30 hover:bg-red-500/25",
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
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cx(
        "tap inline-flex items-center justify-center gap-2 rounded-2xl px-6 text-[1.02rem] transition",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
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
  return (
    <Link
      href={href}
      className={cx(
        "tap inline-flex items-center justify-center gap-2 rounded-2xl px-6 text-[1.02rem] transition",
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
}: {
  children: ReactNode;
  className?: string;
  animate?: boolean;
}) {
  return (
    <div
      className={cx(
        "card-surface rounded-xl2 p-6 sm:p-7",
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
    neutral: "bg-white/10 text-paper/75",
    accent: "bg-accent/15 text-accent",
    success: "bg-emerald-400/15 text-emerald-300",
    warning: "bg-amber-400/15 text-amber-200",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium",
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
        <div className="mb-2 flex justify-between text-sm text-paper/60">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-white/10"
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
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-paper/65">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

// --- Loading / empty --------------------------------------------------------

export function LoadingState({ label = "Chargement…" }: { label?: string }) {
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-paper/60"
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-soft-pulse rounded-full bg-accent/40" />
      <p>{label}</p>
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
    <Card className="border-amber-400/25">
      <h2 className="text-xl font-semibold text-amber-200">{title}</h2>
      <p className="mt-2 text-paper/75">{message}</p>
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

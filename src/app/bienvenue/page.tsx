"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { UNIVERSE_LIST } from "@/content/universes";
import type { UniverseId } from "@/domain/types";
import { Button, Card, LoadingState, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * Onboarding — deliberately short. Two screens: why you're here, and which
 * world you want. Andy must be able to start without a long explanation.
 */
export default function WelcomePage() {
  const { ready, completeOnboarding, setUniverse } = useAppState();
  const router = useRouter();
  const [screen, setScreen] = useState<0 | 1>(0);
  const [picked, setPicked] = useState<UniverseId | null>(null);

  if (!ready) return <LoadingState />;

  if (screen === 0) {
    return (
      <main className="flex min-h-[80vh] flex-col justify-center">
        <Card className="text-center">
          <p className="text-5xl" aria-hidden>
            ⚡
          </p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            Salut Andy.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-ink-muted">
            Ici, tu n&apos;apprends pas à « utiliser une IA ». Tu apprends à la{" "}
            <strong className="text-accent">diriger</strong>.
          </p>
          <p className="mx-auto mt-3 max-w-xl text-ink-muted">
            12 missions. Environ 20 minutes chacune. À la fin, tu auras construit
            un vrai projet — et tu sauras exactement ce qui vient de toi.
          </p>
          <div className="mt-8">
            <Button onClick={() => setScreen(1)}>Choisir mon univers</Button>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main>
      <header className="mb-7 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">Choisis ton univers</h1>
        <p className="mt-3 text-ink-muted">
          Le programme est le même partout. C&apos;est l&apos;ambiance et les
          exemples qui changent. Tu pourras en changer plus tard.
        </p>
      </header>

      {/* One card per row: five universes in a 2-column grid always leave an
          orphan cell and ragged heights. A single column keeps every card
          identical and puts the emoji, name and tagline on one clean line. */}
      <div className="grid gap-3">
        {UNIVERSE_LIST.map((universe) => {
          const isPicked = picked === universe.id;
          return (
            <button
              key={universe.id}
              type="button"
              aria-pressed={isPicked}
              onClick={() => {
                setPicked(universe.id);
                setUniverse(universe.id);
              }}
              style={
                // Preview the universe's own colour on its card, so the choice
                // is visible rather than described.
                { "--accent": universe.accent, "--accent-wash": universe.accentWash } as React.CSSProperties
              }
              className={cx(
                "pressable flex items-center gap-4 rounded-xl2 border-2 p-5 text-left shadow-flat",
                isPicked
                  ? "border-accent bg-accent-wash"
                  : "border-line-strong bg-card",
              )}
            >
              <span
                aria-hidden
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-line-strong bg-snow text-3xl"
              >
                {universe.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold">
                  {universe.name}
                </span>
                <span className="mt-0.5 block text-ink-muted">{universe.tagline}</span>
              </span>
              {isPicked && (
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-white"
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <Button
          disabled={!picked}
          onClick={() => {
            if (!picked) return;
            completeOnboarding(picked);
            router.push("/parcours");
          }}
        >
          Commencer la mission 1
        </Button>
      </div>
    </main>
  );
}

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
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-paper/80">
            Ici, tu n&apos;apprends pas à « utiliser une IA ». Tu apprends à la{" "}
            <strong className="text-accent">diriger</strong>.
          </p>
          <p className="mx-auto mt-3 max-w-xl text-paper/65">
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
        <p className="mt-3 text-paper/65">
          Le programme est le même partout. C&apos;est l&apos;ambiance et les
          exemples qui changent. Tu pourras en changer plus tard.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {UNIVERSE_LIST.map((universe) => (
          <button
            key={universe.id}
            type="button"
            aria-pressed={picked === universe.id}
            onClick={() => {
              setPicked(universe.id);
              setUniverse(universe.id);
            }}
            className={cx(
              "card-surface tap rounded-xl2 p-6 text-left transition",
              picked === universe.id
                ? "border-accent ring-2 ring-accent/50"
                : "hover:bg-white/[0.08]",
            )}
          >
            <span className="text-4xl" aria-hidden>
              {universe.emoji}
            </span>
            <h2 className="mt-3 text-xl font-semibold">{universe.name}</h2>
            <p className="mt-1.5 text-paper/65">{universe.tagline}</p>
          </button>
        ))}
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

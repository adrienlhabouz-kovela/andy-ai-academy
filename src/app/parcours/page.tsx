"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CHAPTERS } from "@/content/missions";
import { UNIVERSES } from "@/content/universes";
import { buildPath, completionRatio, nextMission } from "@/engine/progression";
import { Button, Card, LinkButton, LoadingState, Pill, ProgressBar, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * The map: one clear main action (continue the next mission), the whole path
 * visible, and nothing that shames Andy for missions not yet done.
 */
export default function PathPage() {
  const { state, ready, startMission, createParentRequest } = useAppState();
  const router = useRouter();

  if (!ready) return <LoadingState />;

  const path = buildPath(state.progress);
  const next = nextMission(state.progress);
  const ratio = completionRatio(state.progress);
  const universe = state.child.universeId ? UNIVERSES[state.child.universeId] : null;
  const allDone = !next;
  const firstLockedId = path.find((p) => p.status === "locked")?.mission.id;

  // Andy may ask for one extra mission; the parent decides (never the app).
  const pendingExtra = state.parentRequests.find(
    (r) => r.type === "extra_mission" && r.status === "pending",
  );

  function open(missionId: string) {
    startMission(missionId);
    router.push(`/mission/${missionId}`);
  }

  return (
    <main>
      <header className="mb-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-widest text-accent/80">
              {universe ? `${universe.emoji} ${universe.name}` : "Ton parcours"}
            </p>
            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
              Bonjour {state.child.displayName}
            </h1>
          </div>
          <div className="flex gap-2">
            <LinkButton href="/portfolio" variant="secondary">
              Portfolio
            </LinkButton>
            <LinkButton href="/parent" variant="ghost">
              Espace parent
            </LinkButton>
          </div>
        </div>
        <div className="mt-6">
          <ProgressBar value={ratio} label="Progression du parcours" />
        </div>
      </header>

      {next && (
        <Card className="mb-8 border-accent/30">
          <p className="text-sm uppercase tracking-widest text-accent/80">
            Ta prochaine mission
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {next.order}. {next.title}
          </h2>
          <p className="mt-2 text-paper/70">{next.intro}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={() => open(next.id)}>
              {state.progress[next.id]?.status === "in_progress"
                ? "Reprendre"
                : "Commencer"}
            </Button>
            <span className="text-sm text-paper/50">
              ≈ {next.targetMinutes} minutes
            </span>
          </div>
        </Card>
      )}

      {allDone && (
        <Card className="mb-8 border-accent/30 text-center">
          <p className="text-4xl" aria-hidden>
            🎓
          </p>
          <h2 className="mt-3 text-2xl font-bold">Parcours terminé.</h2>
          <p className="mt-2 text-paper/70">
            Les 12 missions sont faites, et ton projet est dans ton portfolio.
            Tu peux le relire, ou reprendre une mission quand tu veux.
          </p>
          <div className="mt-5">
            <LinkButton href="/portfolio">Voir mon projet</LinkButton>
          </div>
        </Card>
      )}

      {CHAPTERS.map((chapter) => {
        const missions = path.filter((p) => p.mission.chapter === chapter.chapter);
        return (
          <section key={chapter.chapter} className="mb-9">
            <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold">
              <span className="text-paper/40">Chapitre {chapter.chapter}</span>
              {chapter.title}
            </h2>
            <ul className="grid gap-3">
              {missions.map(({ mission, status }) => {
                const locked = status === "locked";
                const done = status === "completed";
                // Explain the lock once, on the first locked mission only —
                // repeating it on all eleven rows is noise, not guidance.
                const isFirstLocked = locked && mission.id === firstLockedId;
                return (
                  <li key={mission.id}>
                    <div
                      className={cx(
                        "card-surface flex flex-wrap items-center gap-4 rounded-xl2 p-5",
                        locked && "opacity-45",
                        done && "border-emerald-400/25",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cx(
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold",
                          done
                            ? "bg-emerald-400/20 text-emerald-300"
                            : locked
                              ? "bg-white/5 text-paper/40"
                              : "bg-accent/20 text-accent",
                        )}
                      >
                        {done ? "✓" : locked ? "🔒" : mission.order}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{mission.title}</p>
                        <p className="mt-0.5 text-sm text-paper/55">
                          ≈ {mission.targetMinutes} min
                          {done && " · terminée"}
                          {isFirstLocked && " · se débloque après la précédente"}
                        </p>
                      </div>
                      {!locked && (
                        <Button
                          variant={done ? "ghost" : "secondary"}
                          onClick={() => open(mission.id)}
                        >
                          {done ? "Revoir" : status === "in_progress" ? "Reprendre" : "Ouvrir"}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <Card className="mt-4">
        <h2 className="text-lg font-semibold">Envie d&apos;une mission en plus ?</h2>
        <p className="mt-2 text-paper/65">
          Trois séances par semaine, c&apos;est déjà beaucoup. Si tu veux aller
          plus loin aujourd&apos;hui, ton parent doit être d&apos;accord.
        </p>
        <div className="mt-4">
          {pendingExtra ? (
            <Pill tone="warning">Demande envoyée — en attente de ton parent</Pill>
          ) : (
            <Button
              variant="secondary"
              onClick={() =>
                createParentRequest("extra_mission", {
                  requestedAt: new Date().toISOString(),
                })
              }
            >
              Demander à mon parent
            </Button>
          )}
        </div>
      </Card>

      <p className="mt-8 text-center text-sm text-paper/40">
        <Link href="/parent" className="underline underline-offset-4">
          Espace parent
        </Link>
      </p>
    </main>
  );
}

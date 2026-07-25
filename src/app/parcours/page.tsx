"use client";

import { useRouter } from "next/navigation";

import { CHAPTERS } from "@/content/missions";
import { UNIVERSES } from "@/content/universes";
import { buildPath, nextMission } from "@/engine/progression";
import type { MissionStatus } from "@/domain/types";
import { Mascot } from "@/components/Mascot";
import { Button, LoadingState, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * The path. Not a list of cards — a road Andy walks along.
 *
 * Big circular nodes, alternating left/right so the eye follows a route.
 * A child should understand "I am here, that is next, those are locked"
 * without reading a single word.
 */
export default function PathPage() {
  const { state, ready, startMission, createParentRequest } = useAppState();
  const router = useRouter();

  if (!ready) return <LoadingState />;

  const path = buildPath(state.progress);
  const next = nextMission(state.progress);
  const universe = state.child.universeId ? UNIVERSES[state.child.universeId] : null;
  const done = path.filter((p) => p.status === "completed").length;
  const pendingExtra = state.parentRequests.find(
    (r) => r.type === "extra_mission" && r.status === "pending",
  );

  function open(missionId: string) {
    startMission(missionId);
    router.push(`/mission/${missionId}`);
  }

  return (
    <main className="pb-8">
      {/* Header: who you are, where you are. Two facts, no more. */}
      <header className="mb-8 flex items-center gap-4">
        <Mascot mood={next ? "idle" : "cheer"} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-bold">
            Salut {state.child.displayName} !
          </h1>
          <p className="text-ink-muted">
            {done === 0
              ? "Ta première mission t'attend."
              : `${done} mission${done > 1 ? "s" : ""} sur ${path.length} — continue !`}
          </p>
        </div>
        <div
          className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-line-strong bg-card shadow-flat"
          aria-label={`${done} missions terminées sur ${path.length}`}
        >
          <span className="font-display text-xl font-bold text-accent">{done}</span>
          <span className="text-xs text-ink-muted">/ {path.length}</span>
        </div>
      </header>

      {universe && (
        <p className="mb-6 text-center font-display text-sm font-semibold uppercase tracking-widest text-ink-muted">
          {universe.emoji} {universe.name}
        </p>
      )}

      {/* The road */}
      {CHAPTERS.map((chapter) => {
        const missions = path.filter((p) => p.mission.chapter === chapter.chapter);
        const chapterDone = missions.every((m) => m.status === "completed");

        return (
          <section key={chapter.chapter} className="mb-4">
            <div className="mb-4 flex items-center gap-3">
              <span
                className={cx(
                  "flex h-9 w-9 items-center justify-center rounded-xl border-2 font-display text-sm font-bold",
                  chapterDone
                    ? "border-correct bg-correct-wash text-correct"
                    : "border-line-strong bg-card text-ink-muted",
                )}
              >
                {chapterDone ? "★" : chapter.chapter}
              </span>
              <h2 className="font-display text-lg font-bold">{chapter.title}</h2>
            </div>

            <ol className="relative">
              {missions.map(({ mission, status }, index) => {
                const isNext = next?.id === mission.id;
                // Alternate the nodes so the path visibly winds.
                const side = index % 2 === 0 ? "left" : "right";
                return (
                  <li
                    key={mission.id}
                    className={cx(
                      "relative flex items-center gap-4 py-3",
                      side === "right" && "flex-row-reverse text-right",
                    )}
                  >
                    {/* The road: a solid segment linking this node to the one
                        above, so the screen reads as a route, not a list. */}
                    {index > 0 && (
                      <span
                        aria-hidden
                        className={cx(
                          "absolute top-0 h-6 w-1.5 rounded-full",
                          side === "left" ? "left-[2.35rem]" : "right-[2.35rem]",
                          status === "locked" ? "bg-line-strong" : "bg-accent",
                        )}
                      />
                    )}
                    <MissionNode
                      order={mission.order}
                      status={status}
                      isNext={isNext}
                      title={mission.title}
                      onClick={() => open(mission.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={cx(
                          "font-display font-semibold leading-tight",
                          status === "locked" ? "text-ink-muted" : "text-ink",
                        )}
                      >
                        {mission.title}
                      </p>
                      {isNext && (
                        <Button
                          className="mt-2"
                          onClick={() => open(mission.id)}
                        >
                          {status === "in_progress" ? "Reprendre" : "C'est parti !"}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {!next && (
        <div className="mt-6 rounded-xl3 border-2 border-accent bg-accent-wash p-6 text-center shadow-flat">
          <Mascot mood="cheer" size={80} className="mx-auto" />
          <h2 className="mt-3 font-display text-2xl font-bold">Bravo, tu as tout fini !</h2>
          <p className="mt-2 text-ink">
            Ton projet t&apos;attend dans « Mes projets ».
          </p>
        </div>
      )}

      {/* Asking for more is a small, calm affordance — never a nag. */}
      <div className="mt-10 text-center">
        {pendingExtra ? (
          <p className="font-display font-semibold text-ink-muted">
            ⏳ Ton parent doit répondre à ta demande.
          </p>
        ) : (
          <Button
            variant="quiet"
            onClick={() =>
              createParentRequest("extra_mission", {
                requestedAt: new Date().toISOString(),
              })
            }
          >
            Demander une mission en plus
          </Button>
        )}
      </div>
    </main>
  );
}

/** A big round tap target: the single most important control on the screen. */
function MissionNode({
  order,
  status,
  isNext,
  title,
  onClick,
}: {
  order: number;
  status: MissionStatus;
  isNext: boolean;
  title: string;
  onClick: () => void;
}) {
  const locked = status === "locked";
  const completed = status === "completed";

  return (
    <button
      type="button"
      disabled={locked}
      onClick={onClick}
      aria-label={
        locked
          ? `Mission ${order}, ${title}, verrouillée`
          : `Mission ${order}, ${title}`
      }
      className={cx(
        "pressable relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4",
        "font-display text-2xl font-bold",
        completed && "border-correct bg-correct-wash text-correct [--shadow-color:#15803D]",
        !completed && !locked && "border-accent-deep bg-accent text-white [--shadow-color:var(--accent-deep)]",
        locked && "border-line-strong bg-snow text-ink-muted",
        !locked && "shadow-flat-lg",
        isNext && "ring-4 ring-accent/35",
      )}
    >
      {completed ? "✓" : locked ? <LockGlyph /> : order}
    </button>
  );
}

function LockGlyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" />
      <path d="M8 10V7a4 4 0 118 0v3" stroke="currentColor" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

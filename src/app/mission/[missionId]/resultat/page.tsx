"use client";

import { useParams, useRouter } from "next/navigation";

import { getMission } from "@/content/missions";
import { SKILLS } from "@/content/skills";
import { describeMastery } from "@/engine/mastery";
import { nextMission } from "@/engine/progression";
import { Button, Card, ErrorState, LinkButton, LoadingState, Pill } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * End-of-mission screen. Celebrates mastery and creation — never a streak, a
 * score to protect, or pressure to keep going.
 */
export default function MissionResultPage() {
  const params = useParams<{ missionId: string }>();
  const router = useRouter();
  const { state, ready } = useAppState();

  const mission = getMission(params.missionId);
  if (!ready) return <LoadingState />;

  if (!mission) {
    return (
      <main className="pt-10">
        <ErrorState
          message="Mission introuvable."
          onRetry={() => router.push("/parcours")}
        />
      </main>
    );
  }

  const next = nextMission(state.progress);
  const progress = state.progress[mission.id];
  const hints = progress?.hintsUsed ?? 0;

  return (
    <main className="pt-6">
      <Card className="text-center">
        <p className="text-5xl" aria-hidden>
          🏅
        </p>
        <h1 className="mt-4 text-3xl font-bold">Mission {mission.order} terminée</h1>
        <p className="mt-2 text-lg text-ink-muted">{mission.title}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Pill tone="accent">{mission.reward.label}</Pill>
          {hints > 0 && (
            <Pill>
              {hints} échange{hints > 1 ? "s" : ""} avec le tuteur
            </Pill>
          )}
        </div>
      </Card>

      <Card className="mt-5">
        <h2 className="text-lg font-semibold">Ce que tu as travaillé</h2>
        <ul className="mt-4 space-y-3">
          {mission.skills.map((skillId) => (
            <li key={skillId} className="flex flex-col gap-1">
              <span className="font-medium">{SKILLS[skillId].label}</span>
              <span className="text-sm text-ink-muted">
                {describeMastery(state.mastery[skillId])}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-5">
        <h2 className="text-lg font-semibold">Et maintenant ?</h2>
        <p className="mt-2 text-ink-muted">
          Tu as fait une bonne séance. Tu peux t&apos;arrêter là — c&apos;est
          souvent le meilleur moment pour laisser reposer ce que tu viens
          d&apos;apprendre.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <LinkButton href="/parcours">Retour au parcours</LinkButton>
          {next && (
            <Button variant="secondary" onClick={() => router.push(`/mission/${next.id}`)}>
              Enchaîner la mission {next.order}
            </Button>
          )}
        </div>
      </Card>
    </main>
  );
}

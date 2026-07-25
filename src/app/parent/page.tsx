"use client";

import { useEffect, useMemo, useState } from "react";

import { MISSIONS, getMission } from "@/content/missions";
import { SKILL_LIST } from "@/content/skills";
import { describeMastery } from "@/engine/mastery";
import { completionRatio } from "@/engine/progression";
import { hashPin, isValidPinFormat } from "@/lib/pin";
import { formatDateTime, formatDuration } from "@/lib/format";
import { PinGate } from "@/components/PinGate";
import {
  Button,
  Card,
  LinkButton,
  LoadingState,
  PageHeader,
  Pill,
  ProgressBar,
} from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * Parent dashboard. Everything shown here is factual and observation-based —
 * no diagnosis, no psychological label, no score about the child himself
 * (docs/pedagogy.md, docs/safety.md).
 */
export default function ParentPage() {
  const {
    state,
    ready,
    resolveParentRequest,
    setTutorEnabled,
    setParentPin,
    resetMission,
    markSafetyEventsSeen,
    exportData,
    deleteAllData,
  } = useAppState();
  const [unlocked, setUnlocked] = useState(false);

  // Mark safety events as seen once the parent has actually opened the space.
  useEffect(() => {
    if (unlocked) markSafetyEventsSeen();
  }, [unlocked, markSafetyEventsSeen]);

  const completed = useMemo(
    () => MISSIONS.filter((m) => state.progress[m.id]?.status === "completed"),
    [state.progress],
  );

  const totalMinutes = useMemo(
    () => completed.reduce((sum, m) => sum + m.targetMinutes, 0),
    [completed],
  );

  const totalHints = useMemo(
    () => Object.values(state.progress).reduce((sum, p) => sum + p.hintsUsed, 0),
    [state.progress],
  );

  const observedSkills = SKILL_LIST.filter(
    (skill) => (state.mastery[skill.id]?.observationCount ?? 0) > 0,
  );
  const notYetSkills = SKILL_LIST.filter(
    (skill) => (state.mastery[skill.id]?.observationCount ?? 0) === 0,
  );

  if (!ready) return <LoadingState />;
  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />;

  const pending = state.parentRequests.filter((r) => r.status === "pending");
  const project = state.projects[0];

  return (
    <main>
      <PageHeader
        title="Espace parent"
        subtitle="Ce qu'Andy a travaillé, ce qu'il a produit, et ce qui attend votre décision."
        action={<LinkButton href="/parcours" variant="secondary">Vue d&apos;Andy</LinkButton>}
      />

      {/* --- Decisions first: they are the only things that block Andy. --- */}
      {pending.length > 0 && (
        <Card className="mb-6 border-accent">
          <h2 className="text-lg font-semibold">Demandes en attente</h2>
          <ul className="mt-4 space-y-4">
            {pending.map((request) => (
              <li key={request.id} className="rounded-2xl bg-snow p-4">
                <p className="font-medium">
                  {request.type === "extra_mission"
                    ? "Andy demande une mission supplémentaire aujourd'hui."
                    : "Andy demande à partager son projet."}
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Demandé le{" "}
                  {formatDateTime(request.createdAt)}
                </p>

                {request.type === "publish_share" && project && (
                  <div className="mt-3 rounded-xl bg-snow p-4 text-sm text-ink-muted">
                    <p className="mb-2 font-medium text-ink">
                      Contenu à relire avant décision :
                    </p>
                    <p className="mb-1">
                      <strong>{project.title}</strong> (version{" "}
                      {project.currentVersion})
                    </p>
                    <p>
                      {project.versions[project.versions.length - 1]?.whatAndyMade}
                    </p>
                    <p className="mt-3 text-ink-muted">
                      Aucun partage réel n&apos;a lieu dans cette version : approuver
                      enregistre simplement votre accord.
                    </p>
                  </div>
                )}

                {/* Both options carry equal visual weight. Styling "Autoriser"
                    as the bright primary would nudge the parent toward more
                    screen time, which the constitution forbids (Principle 7). */}
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => resolveParentRequest(request.id, true)}
                  >
                    Autoriser
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => resolveParentRequest(request.id, false)}
                  >
                    Refuser
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* --- Overview --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Vue d&apos;ensemble</h2>
        <div className="mt-4">
          <ProgressBar value={completionRatio(state.progress)} label="Parcours" />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Missions terminées" value={`${completed.length} / ${MISSIONS.length}`} />
          <Stat label="Durée cumulée (estimée)" value={formatDuration(totalMinutes)} />
          <Stat label="Échanges avec le tuteur" value={String(totalHints)} />
          <Stat
            label="Projet en cours"
            value={project ? project.title : "Pas encore"}
          />
        </dl>
        <p className="mt-4 text-sm text-ink-muted">
          Les durées sont des estimations basées sur la durée cible de chaque
          mission, pas une mesure du temps réellement passé.
        </p>
      </Card>

      {/* --- Skills, phrased factually --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Compétences observées</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Ces phrases décrivent des comportements observés dans l&apos;application.
          Elles ne constituent ni un diagnostic, ni une évaluation de l&apos;enfant.
        </p>
        {/* Only skills with real observations get a row. Ten identical
            "nothing yet" lines would bury the signal on an early visit. */}
        {observedSkills.length === 0 ? (
          <p className="mt-4 text-ink-muted">
            Rien à signaler pour l&apos;instant : les compétences apparaissent ici
            au fur et à mesure qu&apos;Andy les met en pratique.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {observedSkills.map((skill) => (
              <li key={skill.id} className="rounded-2xl bg-snow p-4">
                <p className="font-medium">{skill.label}</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {describeMastery(state.mastery[skill.id])}
                </p>
              </li>
            ))}
          </ul>
        )}
        {notYetSkills.length > 0 && observedSkills.length > 0 && (
          <p className="mt-4 text-sm text-ink-muted">
            Pas encore travaillées : {notYetSkills.map((s) => s.label).join(", ")}.
          </p>
        )}
      </Card>

      {/* --- Missions detail --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Missions</h2>
        <ul className="mt-4 space-y-2">
          {MISSIONS.map((mission) => {
            const progress = state.progress[mission.id];
            return (
              <li
                key={mission.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-snow p-4"
              >
                <span className="w-7 text-ink-muted">{mission.order}</span>
                <span className="min-w-0 flex-1 font-medium">{mission.title}</span>
                <Pill
                  tone={
                    progress?.status === "completed"
                      ? "success"
                      : progress?.status === "in_progress"
                        ? "accent"
                        : "neutral"
                  }
                >
                  {progress?.status === "completed"
                    ? "Terminée"
                    : progress?.status === "in_progress"
                      ? "En cours"
                      : "Pas commencée"}
                </Pill>
                {progress && (
                  <Button variant="quiet" onClick={() => resetMission(mission.id)}>
                    Réinitialiser
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      {/* --- Safety --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Sécurité</h2>
        {state.safetyEvents.length === 0 ? (
          <p className="mt-2 text-ink-muted">
            Aucun signalement. Le tuteur bloque par défaut les données
            personnelles, les sujets dangereux, les liens externes et tout
            partage sans votre accord.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {state.safetyEvents
              .slice()
              .reverse()
              .map((event) => (
                <li key={event.id} className="rounded-2xl bg-warn-wash p-4">
                  <p className="font-medium text-warn">{event.kind}</p>
                  <p className="mt-1 text-sm text-ink-muted">{event.detail}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDateTime(event.createdAt)}
                    {event.missionId && ` · ${getMission(event.missionId)?.title ?? ""}`}
                  </p>
                </li>
              ))}
          </ul>
        )}
      </Card>

      {/* --- Tutor exchanges (summaries only) --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Échanges pédagogiques</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Nous n&apos;enregistrons pas les conversations complètes — seulement le
          type d&apos;aide apportée, pour limiter les données collectées.
        </p>
        {state.tutorInteractions.length === 0 ? (
          <p className="mt-3 text-ink-muted">Aucun échange pour le moment.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {state.tutorInteractions
              .slice(-12)
              .reverse()
              .map((interaction) => (
                <li
                  key={interaction.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl bg-snow p-3 text-sm"
                >
                  <span className="flex-1">
                    {getMission(interaction.missionId)?.title ?? interaction.missionId}
                  </span>
                  <Pill>{INTENT_LABELS[interaction.pedagogicalIntent] ?? interaction.pedagogicalIntent}</Pill>
                  <span className="text-ink-muted">
                    niveau d&apos;aide {interaction.helpLevel}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </Card>

      {/* --- Controls --- */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold">Réglages</h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-snow p-4">
          <div>
            <p className="font-medium">Tuteur IA</p>
            <p className="text-sm text-ink-muted">
              Désactiver le tuteur n&apos;empêche pas Andy de continuer ses missions.
            </p>
          </div>
          <Button
            variant={state.parent.tutorEnabled ? "secondary" : "primary"}
            onClick={() => setTutorEnabled(!state.parent.tutorEnabled)}
          >
            {state.parent.tutorEnabled ? "Désactiver" : "Réactiver"}
          </Button>
        </div>
        <ChangePin onSave={setParentPin} />
      </Card>

      {/* --- Data --- */}
      <Card>
        <h2 className="text-lg font-semibold">Données</h2>
        <p className="mt-2 text-ink-muted">
          Toutes les données restent sur cet appareil. Vous pouvez les exporter ou
          les supprimer à tout moment.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              const blob = new Blob([exportData()], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "andy-ai-academy-donnees.json";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            Exporter (JSON)
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (
                window.confirm(
                  "Supprimer définitivement toutes les données (progression, projet, réglages) ? Cette action est irréversible.",
                )
              ) {
                deleteAllData();
                setUnlocked(false);
              }
            }}
          >
            Supprimer toutes les données
          </Button>
        </div>
      </Card>
    </main>
  );
}

const INTENT_LABELS: Record<string, string> = {
  ask_for_hypothesis: "a demandé son hypothèse",
  give_hint: "a donné un indice",
  give_example: "a donné un autre exemple",
  explain_directly: "a expliqué directement",
  ask_reformulation: "a demandé une reformulation",
  check_transfer: "a vérifié le transfert",
  encourage: "a encouragé",
  safety_redirect: "a redirigé (sécurité)",
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-snow p-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function ChangePin({ onSave }: { onSave: (hash: string) => void }) {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);
  const valid = isValidPinFormat(value);

  return (
    <div className="mt-4 flex flex-wrap items-end gap-4 rounded-2xl bg-snow p-4">
      <div className="flex-1">
        <label htmlFor="new-pin" className="block font-medium">
          Changer le code parent
        </label>
        <input
          id="new-pin"
          inputMode="numeric"
          maxLength={4}
          value={value}
          onChange={(e) => {
            setValue(e.target.value.replace(/\D/g, ""));
            setSaved(false);
          }}
          placeholder="4 chiffres"
          className="mt-2 w-full max-w-[10rem] rounded-2xl border border-line-strong bg-snow p-3 tracking-[0.4em]"
        />
      </div>
      <Button
        variant="secondary"
        disabled={!valid}
        onClick={async () => {
          onSave(await hashPin(value));
          setValue("");
          setSaved(true);
        }}
      >
        Enregistrer
      </Button>
      {saved && <span className="text-sm text-correct">Code mis à jour.</span>}
    </div>
  );
}

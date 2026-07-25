"use client";

import { UNIVERSES } from "@/content/universes";
import { getMission } from "@/content/missions";
import { Button, Card, LinkButton, LoadingState, PageHeader, Pill } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/format";
import { useAppState } from "@/store/AppStateProvider";

/**
 * Private portfolio. Nothing here is published — sharing goes through a parent
 * request and is simulated in the V1 (docs/safety.md).
 */
export default function PortfolioPage() {
  const { state, ready, createParentRequest } = useAppState();

  if (!ready) return <LoadingState />;

  const project = state.projects[0];
  const pendingShare = state.parentRequests.find(
    (r) => r.type === "publish_share" && r.status === "pending",
  );
  const approvedShare = state.parentRequests.find(
    (r) => r.type === "publish_share" && r.status === "approved",
  );

  return (
    <main>
      <PageHeader
        title="Mon portfolio"
        subtitle="Ce que tu as construit, et ce que tu as appris en le construisant."
        action={<LinkButton href="/parcours" variant="secondary">Parcours</LinkButton>}
      />

      {!project && (
        <Card>
          <p className="text-lg font-medium">Ton portfolio est encore vide.</p>
          <p className="mt-2 text-ink-muted">
            À partir de la mission 10, tu commenceras un vrai projet. Il
            apparaîtra ici automatiquement, avec toutes ses versions.
          </p>
          <div className="mt-5">
            <LinkButton href="/parcours">Continuer mon parcours</LinkButton>
          </div>
        </Card>
      )}

      {project && (
        <>
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="accent">
                {UNIVERSES[project.universeId].emoji} {UNIVERSES[project.universeId].name}
              </Pill>
              <Pill>Version {project.currentVersion}</Pill>
              <Pill>
                {formatDate(project.createdAt)}
              </Pill>
            </div>
            <h2 className="mt-4 text-2xl font-bold">{project.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Démarré dans la mission «{" "}
              {getMission(project.missionId)?.title ?? project.missionId} »
            </p>

            {(() => {
              const latest = project.versions[project.versions.length - 1];
              if (!latest) return null;
              return (
                <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Section
                    label="Ce que j'ai créé"
                    tone="success"
                    value={latest.whatAndyMade}
                  />
                  <Section
                    label="Ce que l'IA a aidé à produire"
                    tone="warning"
                    value={latest.whatAiHelpedWith}
                  />
                  <Section label="Ce que j'ai appris" value={latest.whatAndyLearned} />
                  <Section label="Ce que j'améliorerais" value={latest.whatToImprove} />
                </dl>
              );
            })()}
          </Card>

          {project.versions.length > 1 && (
            <Card className="mt-5">
              <h2 className="text-lg font-semibold">Historique des versions</h2>
              <ul className="mt-3 space-y-2 text-ink-muted">
                {project.versions.map((version) => (
                  <li key={version.version} className="flex justify-between gap-4">
                    <span>Version {version.version}</span>
                    <span className="text-sm text-ink-muted">
                      {formatDateTime(version.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="mt-5">
            <h2 className="text-lg font-semibold">Partager mon projet</h2>
            <p className="mt-2 text-ink-muted">
              Rien n&apos;est publié sans l&apos;accord de ton parent. Il pourra
              lire ton projet avant de décider.
            </p>
            <div className="mt-4">
              {approvedShare ? (
                <Pill tone="success">Partage autorisé par ton parent</Pill>
              ) : pendingShare ? (
                <Pill tone="warning">Demande envoyée — en attente</Pill>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() =>
                    createParentRequest("publish_share", {
                      projectId: project.id,
                      projectTitle: project.title,
                      version: project.currentVersion,
                    })
                  }
                >
                  Demander à mon parent
                </Button>
              )}
            </div>
          </Card>
        </>
      )}
    </main>
  );
}

function Section({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "warning";
}) {
  if (!value) return null;
  return (
    <div>
      <dt className="mb-1.5">
        {tone ? <Pill tone={tone}>{label}</Pill> : <span className="font-medium">{label}</span>}
      </dt>
      <dd className="text-ink-muted">{value}</dd>
    </div>
  );
}

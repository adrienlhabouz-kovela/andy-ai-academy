import { missionListSchema } from "@/domain/schemas";
import type { Mission } from "@/domain/types";

import { m01 } from "./m01";
import { m02 } from "./m02";
import { m03 } from "./m03";
import { m04 } from "./m04";
import { m05 } from "./m05";
import { m06 } from "./m06";
import { m07 } from "./m07";
import { m08 } from "./m08";
import { m09 } from "./m09";
import { m10 } from "./m10";
import { m11 } from "./m11";
import { m12 } from "./m12";

const rawMissions: Mission[] = [
  m01,
  m02,
  m03,
  m04,
  m05,
  m06,
  m07,
  m08,
  m09,
  m10,
  m11,
  m12,
];

/**
 * Validate the whole catalogue once, at module load. A malformed mission is a
 * content bug we want to see immediately in development, never a broken step in
 * front of Andy.
 */
function loadMissions(): Mission[] {
  const parsed = missionListSchema.safeParse(rawMissions);
  if (!parsed.success) {
    throw new Error(
      `Invalid mission content: ${JSON.stringify(parsed.error.issues, null, 2)}`,
    );
  }
  const missions = parsed.data as Mission[];

  // The fixed path must be unambiguous: orders 1..12, each exactly once.
  const orders = missions.map((m) => m.order).sort((a, b) => a - b);
  const expected = Array.from({ length: missions.length }, (_, i) => i + 1);
  if (orders.join(",") !== expected.join(",")) {
    throw new Error(`Mission orders must be 1..${missions.length} with no gaps.`);
  }

  // Block-level integrity that a discriminated union cannot express.
  for (const mission of missions) {
    for (const step of mission.steps) {
      for (const block of step.blocks) {
        if (block.type === "choice") {
          const unknown = block.correct.filter(
            (c) => !block.options.some((o) => o.id === c),
          );
          if (unknown.length > 0) {
            throw new Error(
              `${mission.id}/${block.id}: correct ids not in options: ${unknown.join(", ")}`,
            );
          }
        }
        if (block.type === "ordering") {
          const itemIds = block.items.map((i) => i.id).sort();
          const orderIds = [...block.correctOrder].sort();
          if (itemIds.join(",") !== orderIds.join(",")) {
            throw new Error(
              `${mission.id}/${block.id}: correctOrder must be a permutation of items.`,
            );
          }
        }
      }
    }
  }

  // Prerequisites must point at real missions that come earlier.
  const byId = new Map(missions.map((m) => [m.id, m]));
  for (const mission of missions) {
    for (const prereq of mission.prerequisites) {
      const target = byId.get(prereq);
      if (!target) {
        throw new Error(`Mission ${mission.id} has unknown prerequisite ${prereq}`);
      }
      if (target.order >= mission.order) {
        throw new Error(
          `Mission ${mission.id} depends on ${prereq}, which is not earlier in the path.`,
        );
      }
    }
  }

  return missions.sort((a, b) => a.order - b.order);
}

export const MISSIONS: Mission[] = loadMissions();

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function getMissionByOrder(order: number): Mission | undefined {
  return MISSIONS.find((m) => m.order === order);
}

export const CHAPTERS: { chapter: 1 | 2 | 3 | 4; title: string }[] = [
  { chapter: 1, title: "Comprendre l'IA" },
  { chapter: 2, title: "Bien travailler avec une IA" },
  { chapter: 3, title: "Garder son cerveau aux commandes" },
  { chapter: 4, title: "Construire un vrai projet" },
];

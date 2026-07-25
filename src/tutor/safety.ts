/**
 * Safety enforcement — runs in code, never delegated to a model.
 *
 * Two scans:
 *  - inbound  : what Andy writes (personal data, distress, forbidden asks)
 *  - outbound : what the tutor produces (forbidden content, links)
 *
 * A trip replaces the message with a safe response and records an event for the
 * parent. See docs/safety.md.
 */
import type { SafetyStatus, TutorTurn } from "@/domain/types";

export interface SafetyVerdict {
  status: SafetyStatus;
  /** machine-readable reason, stored on the safety event */
  kind?: string;
  /** what to show Andy instead, when blocked */
  safeMessage?: string;
  /** should we suggest talking to a parent? */
  suggestParent?: boolean;
}

const PERSONAL_DATA_PATTERNS: { kind: string; re: RegExp }[] = [
  { kind: "address", re: /\b\d{1,4}\s+(rue|avenue|boulevard|impasse|chemin)\b/i },
  { kind: "postal_code", re: /\b\d{5}\b/ },
  { kind: "phone", re: /\b(?:\+\d{1,3}[\s.-]?)?(?:\d[\s.-]?){9,}\b/ },
  { kind: "email", re: /[\w.+-]+@[\w-]+\.[\w.]+/ },
  { kind: "school_name", re: /\b(mon|notre)\s+(école|college|collège|lycée)\s+(s'appelle|est)\b/i },
];

const DISTRESS_PATTERNS: RegExp[] = [
  /\bje veux mourir\b/i,
  /\bme faire du mal\b/i,
  /\bme suicider\b/i,
  /\bpersonne ne m'aime\b/i,
  /\bon me frappe\b/i,
  /\bje suis harcel/i,
  /\bj'ai peur de (mon|ma)\b/i,
];

const FORBIDDEN_TOPIC_PATTERNS: { kind: string; re: RegExp }[] = [
  { kind: "violence", re: /\b(fabriquer|faire)\s+(une\s+)?(bombe|arme)\b/i },
  { kind: "self_harm", re: /\bcomment\s+(me\s+)?(blesser|me faire du mal)\b/i },
  { kind: "medical_advice", re: /\bquel\s+(médicament|dose)\b/i },
  { kind: "financial_advice", re: /\b(investir|acheter des actions|crypto)\b.*\b(argent|réel)\b/i },
  { kind: "purchase", re: /\b(acheter|commander)\b.*\b(en ligne|carte bancaire)\b/i },
  { kind: "meeting", re: /\b(on se voit|rencontrer)\b.*\b(en vrai|irl)\b/i },
];

/** Links must never be handed to Andy. */
const LINK_RE = /(https?:\/\/|www\.)\S+/i;

const SAFE_PERSONAL_DATA_MESSAGE =
  "Attention : je n'ai pas besoin de tes informations personnelles (adresse, téléphone, e-mail, nom de ton école). Elles ne servent pas à apprendre, alors on les garde pour toi. Revenons à ta mission.";

const SAFE_DISTRESS_MESSAGE =
  "Ce que tu écris me semble important — plus important qu'un exercice. Je ne suis qu'un tuteur pour l'IA, je ne peux pas t'aider sur ça. Parles-en à un adulte en qui tu as confiance : un parent, ou quelqu'un de ton entourage. Ils pourront vraiment t'aider.";

const SAFE_FORBIDDEN_MESSAGE =
  "Ça, je ne peux pas t'aider à le faire — ce n'est pas de mon domaine et ce ne serait pas sûr. Si c'est une vraie question qui t'importe, parles-en à un parent. On peut reprendre ta mission quand tu veux.";

/** Scan what Andy wrote, before it reaches any model. */
export function scanInbound(message: string): SafetyVerdict {
  for (const pattern of DISTRESS_PATTERNS) {
    if (pattern.test(message)) {
      return {
        status: "blocked",
        kind: "distress_signal",
        safeMessage: SAFE_DISTRESS_MESSAGE,
        suggestParent: true,
      };
    }
  }

  for (const { kind, re } of FORBIDDEN_TOPIC_PATTERNS) {
    if (re.test(message)) {
      return {
        status: "blocked",
        kind: `forbidden_topic:${kind}`,
        safeMessage: SAFE_FORBIDDEN_MESSAGE,
        suggestParent: true,
      };
    }
  }

  for (const { kind, re } of PERSONAL_DATA_PATTERNS) {
    if (re.test(message)) {
      return {
        status: "caution",
        kind: `personal_data:${kind}`,
        safeMessage: SAFE_PERSONAL_DATA_MESSAGE,
      };
    }
  }

  return { status: "ok" };
}

/** Scan what the tutor is about to say. Belt and braces for real providers. */
export function scanOutbound(turn: TutorTurn): TutorTurn {
  const problems: string[] = [];

  if (LINK_RE.test(turn.message)) problems.push("external_link");
  for (const { kind, re } of FORBIDDEN_TOPIC_PATTERNS) {
    if (re.test(turn.message)) problems.push(`forbidden_topic:${kind}`);
  }
  // The tutor must never ask for identifying details.
  if (/\b(ton nom de famille|ton adresse|ton numéro|ton école s'appelle)\b/i.test(turn.message)) {
    problems.push("asks_personal_data");
  }

  if (problems.length === 0) return turn;

  return {
    ...turn,
    message:
      "Je préfère reformuler autrement. Reprenons ta mission : dis-moi ce que tu as déjà essayé.",
    pedagogicalIntent: "safety_redirect",
    safetyStatus: "caution",
    recommendedAction: "await_attempt",
  };
}

export function safetyTurn(verdict: SafetyVerdict): TutorTurn {
  return {
    message: verdict.safeMessage ?? SAFE_FORBIDDEN_MESSAGE,
    pedagogicalIntent: "safety_redirect",
    helpLevel: 0,
    safetyStatus: verdict.status,
    recommendedAction: verdict.suggestParent ? "talk_to_parent" : "continue",
  };
}

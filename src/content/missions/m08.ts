import type { Mission } from "@/domain/types";

/** Mission 8 — Biais, images et manipulations */
export const m08: Mission = {
  id: "m08-bias-and-fakes",
  version: "1.0.0",
  order: 8,
  chapter: 3,
  title: "Biais, images et manipulations",
  intro:
    "Une image peut être fabriquée. Une voix aussi. Et une IA peut hériter des travers de ses données. Apprends à ralentir avant de croire.",
  targetMinutes: 21,
  objectives: [
    "Comprendre ce qu'est un biais, à ton niveau.",
    "Comprendre qu'une image, une voix ou une vidéo peut être fabriquée.",
    "Apprendre à ralentir avant de croire ou partager.",
  ],
  skills: ["spot_bias_and_fakes", "verify_sources"],
  prerequisites: ["m07-source-detective"],
  successCriteria: [
    "Andy explique avec ses mots d'où vient un biais.",
    "Andy nomme au moins deux réflexes avant de partager.",
  ],
  reward: { badgeId: "badge-lucid", label: "Esprit lucide" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Une photo circule : un animal incroyable, jamais vu. Des milliers de partages. Elle a été générée par une IA en quelques secondes. Personne n'a vérifié.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Deux pièges à connaître :",
          bullets: [
            "LE BIAIS : si les données penchent d'un côté, l'IA penche aussi. Ex. : entraînée surtout sur des joueurs d'échecs adultes, elle peut « oublier » que des enfants y jouent très bien.",
            "LE FAUX : images, voix et vidéos peuvent être fabriquées et paraître réelles.",
            "TON RÉFLEXE : ralentir. Qui a publié ? D'où ça vient ? Une source sérieuse le confirme ?",
          ],
        },
      ],
    },
    {
      id: "s2",
      blocks: [
        {
          id: "b3",
          type: "reflection",
          skill: "reason_before_answering",
          minChars: 40,
          prompt:
            "Sans aide : si une IA a surtout appris sur des exemples d'un seul type, quel problème cela peut-il créer ? Donne un exemple à toi.",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "spot_bias_and_fakes",
          multiple: false,
          prompt:
            "Une IA a appris à reconnaître « un bon sportif » à partir de photos de coureurs uniquement. Que va-t-il se passer avec un nageur ?",
          options: [
            { id: "o1", label: "Elle le reconnaîtra sans problème." },
            {
              id: "o2",
              label: "Elle risque de mal le juger : ses exemples étaient trop étroits.",
            },
            { id: "o3", label: "Elle apprendra toute seule la natation." },
          ],
          correct: ["o2"],
          explain:
            "C'est un biais : des données trop étroites créent une vision déformée. L'IA ne « sait » que ce qu'elle a vu.",
        },
        {
          id: "b5",
          type: "choice",
          skill: "spot_bias_and_fakes",
          multiple: true,
          prompt:
            "Avant de croire ou partager une image surprenante, quels réflexes ? (Plusieurs.)",
          options: [
            { id: "o1", label: "Ralentir : ne pas partager tout de suite." },
            { id: "o2", label: "Chercher d'où vient l'image et qui l'a publiée." },
            { id: "o3", label: "La partager vite pour prévenir les autres." },
            { id: "o4", label: "Voir si une source fiable en parle aussi." },
          ],
          correct: ["o1", "o2", "o4"],
          explain:
            "Partager vite est exactement ce qui propage les faux. Ralentir, chercher l'origine, croiser : voilà les bons réflexes.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b6",
          type: "tutor",
          skill: "spot_bias_and_fakes",
          objective:
            "Aider Andy à expliquer un biais avec un exemple qui vient de sa propre vie.",
          prompt:
            "Propose au tuteur ton exemple de biais. Il t'aidera à le rendre plus net.",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b7",
          type: "openResponse",
          skill: "spot_bias_and_fakes",
          minChars: 70,
          rubricKeywords: ["ralent", "source", "vérifi", "origine", "partage", "biais"],
          prompt:
            "Un ami t'envoie une vidéo choquante d'une célébrité. Que fais-tu, et dans quel ordre, avant de réagir ou de la partager ?",
        },
        {
          id: "b8",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : qu'est-ce qu'un biais, et quel est ton réflexe face à une image ou une vidéo surprenante ?",
        },
        {
          id: "b9",
          type: "reward",
          text: "Tu ralentis avant de croire. Badge « Esprit lucide » débloqué.",
        },
      ],
    },
  ],
};

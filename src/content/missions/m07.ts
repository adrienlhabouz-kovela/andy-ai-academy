import type { Mission } from "@/domain/types";

/** Mission 7 — Le détective des sources */
export const m07: Mission = {
  id: "m07-source-detective",
  version: "1.0.0",
  order: 7,
  chapter: 3,
  title: "Le détective des sources",
  intro:
    "Fait, opinion, hypothèse ou invention ? Quatre choses très différentes qui se ressemblent beaucoup à l'écrit. Enfile ta loupe.",
  targetMinutes: 20,
  objectives: [
    "Distinguer fait, opinion, hypothèse et invention.",
    "Chercher une origine.",
    "Recouper une information.",
  ],
  skills: ["verify_sources", "reason_before_answering"],
  prerequisites: ["m06-iterate"],
  successCriteria: [
    "Andy classe correctement fait / opinion / hypothèse.",
    "Andy explique comment retrouver l'origine d'une info.",
  ],
  reward: { badgeId: "badge-detective", label: "Détective des sources" },
  steps: [
    {
      id: "s1",
      blocks: [
        {
          id: "b1",
          type: "narration",
          speaker: "Mission",
          text: "Quatre phrases s'affichent, toutes écrites avec la même assurance. Une seule est un fait vérifiable. Les autres se déguisent.",
        },
        {
          id: "b2",
          type: "explanation",
          text: "Les quatre familles :",
          bullets: [
            "FAIT : vérifiable, avec une source. « L'eau bout à 100 °C au niveau de la mer. »",
            "OPINION : un avis personnel. « Le foot est le meilleur sport. »",
            "HYPOTHÈSE : une supposition à tester. « Il pleuvra peut-être demain. »",
            "INVENTION : présenté comme vrai mais fabriqué. Aucune source ne tient.",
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
            "Sans aide : comment ferais-tu la différence entre une opinion très bien écrite et un fait ? Quel test appliques-tu ?",
        },
      ],
    },
    {
      id: "s3",
      blocks: [
        {
          id: "b4",
          type: "choice",
          skill: "verify_sources",
          multiple: false,
          prompt: "« Les chats sont plus intelligents que les chiens. » C'est…",
          options: [
            { id: "o1", label: "Un fait vérifiable" },
            { id: "o2", label: "Une opinion" },
            { id: "o3", label: "Une hypothèse testée" },
          ],
          correct: ["o2"],
          explain:
            "« Plus intelligent » n'a pas de définition unique ici : c'est un avis, pas un fait mesurable.",
        },
        {
          id: "b5",
          type: "choice",
          skill: "verify_sources",
          multiple: false,
          prompt:
            "« La Terre tourne autour du Soleil en environ 365 jours. » C'est…",
          options: [
            { id: "o1", label: "Une opinion" },
            { id: "o2", label: "Un fait vérifiable" },
            { id: "o3", label: "Une invention" },
          ],
          correct: ["o2"],
          explain:
            "C'est mesurable, documenté et vérifiable dans de nombreuses sources fiables : un fait.",
        },
        {
          id: "b6",
          type: "choice",
          skill: "verify_sources",
          multiple: true,
          prompt:
            "Comment retrouver l'origine d'une information ? (Plusieurs.)",
          options: [
            { id: "o1", label: "Chercher qui l'a dit en premier." },
            { id: "o2", label: "Regarder si une source sérieuse la confirme." },
            { id: "o3", label: "Compter combien de fois elle est répétée en ligne." },
            { id: "o4", label: "Vérifier la date : est-elle encore d'actualité ?" },
          ],
          correct: ["o1", "o2", "o4"],
          explain:
            "Répétée ≠ vraie ! Une info fausse peut être copiée mille fois. Cherche l'origine, la fiabilité et la date.",
        },
      ],
    },
    {
      id: "s4",
      blocks: [
        {
          id: "b7",
          type: "tutor",
          skill: "verify_sources",
          objective:
            "Aider Andy à formuler le test qui distingue fait et opinion.",
          prompt:
            "Propose ton test au tuteur : « Comment je sais si c'est un fait ou une opinion ? »",
        },
      ],
    },
    {
      id: "s5",
      blocks: [
        {
          id: "b8",
          type: "openResponse",
          skill: "verify_sources",
          minChars: 70,
          rubricKeywords: ["source", "origine", "vérifi", "date", "fiable", "croise"],
          prompt:
            "Tu lis en ligne : « Un nouveau record du monde a été battu hier. » Décris comment tu enquêtes avant de le croire.",
        },
        {
          id: "b9",
          type: "summary",
          minChars: 50,
          prompt:
            "En tes mots : quelle est la différence entre un fait et une opinion, et comment tu la testes ?",
        },
        {
          id: "b10",
          type: "reward",
          text: "Ta loupe fonctionne. Badge « Détective des sources » débloqué.",
        },
      ],
    },
  ],
};

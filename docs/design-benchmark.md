# Benchmark design — couleur et typographie pour enfants

> **Source note.** Contrairement à `benchmark.md` (écrit de mémoire), ce document
> s'appuie sur une recherche en ligne réelle menée en juillet 2026. Les sources
> sont listées en fin de document. Les valeurs de marque citées (Duolingo) sont
> des **références documentaires**, pas des valeurs à copier : le brief interdit
> explicitement de copier une marque existante.

## Ce que fait le marché

### Duolingo — la référence mondiale de l'apprentissage grand public
- **Couleur** : Feather Green `#58CC02` en couleur de marque unique et
  omniprésente ; Eel `#4B4B4B` pour le texte ; Snow `#FFFFFF` pour le fond.
  Palette secondaire vive et **à plat** : jaune `#FFC800`, rouge `#FF4B4B`,
  bleu `#1CB0F6`.
- **Typo** : *Feather Bold*, une police sur mesure, dérivée des courbes de la
  mascotte — terminaisons arrondies, formes douces. Associée à *DIN Next Rounded*.
- **Ce qu'on en retient** : une couleur de marque forte, des aplats saturés,
  une typo **arrondie mais assumée**, un fond clair.

### Khan Academy — refonte du système de couleur (2025)
- Palette organisée numériquement sur l'échelle de luminosité HSL (0 = plus
  sombre, 100 = plus clair).
- **Chaque teinte a été testée en contraste** contre blanc, noir et surfaces
  neutres, et ajustée pour atteindre le **ratio 4,5:1** requis pour le texte
  courant.
- **Ce qu'on en retient** : le contraste n'est pas une vérification finale, c'est
  une **contrainte de construction** de la palette. C'est la leçon la plus utile
  du benchmark.

### Segmentation par âge
- **Khan Academy Kids** vise 2–8 ans : « touch and play », très illustratif.
- **Prodigy Math** vise 6–12 ans, **Scratch** est recommandé pour le CE2–CM2.
- **Ce qu'on en retient** : Andy (10 ans) est dans la tranche haute. Le registre
  visuel de Khan Academy Kids serait **infantilisant** pour lui. La bonne
  référence est Prodigy/Scratch, pas les apps pour maternelle.

## Ce que dit la recherche sur la typographie enfant

- **Sans-serif** pour le numérique : une étude de 2016 en eye-tracking montre une
  meilleure lisibilité à l'écran que les serif.
- **Grande hauteur d'x** : les typographies à hauteur d'x élevée sont plus
  lisibles, particulièrement pour les enfants.
- **Formes généreuses et contreformes arrondies**.
- Les `a` et `g` à un seul étage (« infant characters ») aident les **jeunes**
  lecteurs qui apprennent à écrire — pertinent en maternelle/CP, **pas
  nécessaire à 10 ans**.
- **À éviter** : lettres déformées, décoratives ou cursives.
- **Fredoka** : « pour les préadolescents, des polices légèrement plus stylisées
  comme Fredoka ajoutent de la personnalité sans nuire à la lisibilité » — et
  **sans être trop bébé**.
- **Nunito** : terminaisons arrondies, plus sobre, très lisible en interface.
- **Lexend** : conçue pour réduire le stress visuel ; excellente en accessibilité
  (dyslexie), mais orientée remédiation plutôt que personnalité.

## Décisions appliquées à Andy AI Academy

### Typographie
| Rôle | Police | Pourquoi |
|---|---|---|
| Titres, boutons, chiffres | **Fredoka** (500/600/700) | Arrondie et affirmée. Le registre « préado » identifié par la recherche : de la personnalité sans infantiliser. |
| Texte courant | **Nunito** (400–800) | Terminaisons arrondies, grande hauteur d'x, faite pour l'interface. Cohérente avec Fredoka sans la répéter. |

Base portée à **18 px** (au lieu de 17). Les deux polices sont **auto-hébergées
au build** via `next/font` : aucune requête externe à l'exécution, aucun décalage
de mise en page, et l'app reste utilisable hors ligne.

**Ce qu'on refuse** : les `a`/`g` à un étage (utile à 6 ans, condescendant à 10),
Comic Sans et toute police « cartoon », les fontes décoratives.

### Couleur — à plat, clair, chaud
Le thème sombre avec dégradés, flou et halos a été **entièrement supprimé**. Il
appartenait à un registre « SaaS premium », pas à un produit pour enfant.

| Rôle | Valeur | Contraste vérifié |
|---|---|---|
| Fond de page | `#FFFCF7` (blanc chaud) | — |
| Carte | `#FFFFFF` | — |
| Texte principal | `#2B2A33` | **13,85:1** sur le fond |
| Texte secondaire | `#63616F` | **5,91:1** — passe AA en texte courant, pas seulement en grand |
| Traits / bordures | `#E7E1D8` / `#D6CEC1` | structure visible, jamais un filet à 1 px |

**Accents par univers** — aplats saturés, chacun vérifié **dans les deux sens**
(texte blanc sur l'accent *et* accent sur blanc) :

| Univers | Couleur | Blanc sur accent |
|---|---|---|
| Laboratoire | `#0D8079` | 4,79:1 |
| Expédition | `#2563EB` | 5,17:1 |
| Studio | `#C2417F` | 4,82:1 |
| Quartier | `#C2410C` | 5,18:1 |
| Arène | `#6D3DE8` | 6,03:1 |

Le premier teal choisi (`#0F8A84`) atteignait 4,21:1 : **rejeté et corrigé**, en
appliquant la leçon de Khan Academy. Le script de vérification est reproductible.

### Profondeur : une seule primitive
Toute la profondeur vient d'un **bord plein décalé** (`0 4px 0`), jamais d'une
ombre floue. Les boutons **s'enfoncent physiquement** sur ce bord au toucher
(`translateY(2px)`). C'est à plat, c'est tactile, et c'est lisible sur un écran
brillant en plein jour — ce qu'un dégradé sombre n'est pas.

### Deux corrections de fond obtenues au passage
- **Suppression de `background-attachment: fixed`**, qui était le risque iPad
  n° 1 signalé dans l'audit précédent. Le fond est désormais un aplat uni : le
  bug ne peut plus se produire.
- **Suppression de `backdrop-filter`** (glassmorphism) : le problème de préfixe
  `-webkit-` sur iPadOS < 18 disparaît de lui-même.

Le design à plat n'était pas seulement une préférence esthétique : il a éliminé
deux risques Safari réels.

## Sources

- [Duolingo — Typography](https://design.duolingo.com/identity/typography)
- [Duolingo — Color](https://design.duolingo.com/identity/color)
- [Khan Academy — How We Rebuilt Khan Academy's Color System](https://blog.khanacademy.org/how-we-rebuilt-khan-academys-color-system-from-the-ground-up/)
- [UXmatters — Effective Use of Typography in Applications for Children](https://www.uxmatters.com/mt/archives/2011/06/effective-use-of-typography-in-applications-for-children-3.php)
- [Typography in digital products for kids — Rubens Cantuni](https://medium.com/ux-of-edtech/typography-in-digital-products-for-kids-f10ce0588555)
- [Colour My Learning — Best Child-Friendly Print Fonts from Google Fonts](https://www.colourmylearning.com/2025/08/best-child-friendly-print-fonts-from-google-fonts-for-early-readers/)
- [Fredoka — Google Fonts](https://fonts.google.com/specimen/Fredoka)
- [Lexend — Google Fonts](https://fonts.google.com/specimen/Lexend)
- [Nunito vs Fredoka — FontDiff](https://fontdiff.com/compare/nunito-vs-fredoka/)

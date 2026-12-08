// Demo department texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DEMO_UNIT: Messages<typeof en.DEMO_UNIT> = { code: "demo", name: "Département de démonstration" } as const;

export const DEMO_SPACE: Messages<typeof en.DEMO_SPACE> = {
  slug: "demo-showcase",
  name: "Vitrine de la mémoire (démo)",
  description: "Espace de formation pour la vitrine des rôles : documents fictifs du département de démonstration. Les fiches ouvertes permettent à l’aperçu d’afficher l’exemple.",
} as const;

export const DEMO_PEOPLE: Messages<typeof en.DEMO_PEOPLE> = {
  head: { login: "demo.head@corp.test", display_name: "Responsable démo", role: "responsable du département de démonstration" },
  employee: { login: "demo.employee@corp.test", display_name: "Collègue démo", role: "spécialiste du département de démonstration" },
} as const;

export const DEMO_ROLE_TITLES: Messages<typeof en.DEMO_ROLE_TITLES> = { head: "Responsable", employee: "Collègue" };

export const DEMO_SAMPLES: Messages<typeof en.DEMO_SAMPLES> = [
  {
    "who": "head",
    "kind": "upload",
    "space": "showcase",
    "title": "Règlement du département de démonstration : approbation des propositions commerciales",
    "filename": "reglement-approbation-propositions-demo.md",
    "text": "---\ntitle: Règlement d’approbation des propositions (démo)\nversion: 1.0\n---\n<!-- page: 1 -->\n# Règlement d’approbation des propositions commerciales (démo)\n\n## 1. Champ d’application\n\nCe règlement décrit comment le département de démonstration prépare et approuve les propositions commerciales. Il s’agit d’un document de formation : les données sont fictives.\n\n## 2. Délais\n\n| Étape | Délai | Rôle responsable |\n|---|---|---|\n| Préparer le chiffrage | 2 jours ouvrés | spécialiste |\n| Vérifier la marge | 1 jour ouvré | responsable |\n| Envoyer au client | le jour de l’approbation | spécialiste |\n\n<!-- page: 2 -->\n## 3. Seuil de marge\n\nLa personne responsable du département approuve les propositions avec une remise supérieure à 10 % ; le seuil de marge est de 18 %.\n\n## 4. Conservation\n\nLes propositions approuvées sont importées dans la mémoire du département le jour de leur envoi.\n"
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "decision",
    "title": "Décision : points d’avancement hebdomadaires pour le projet Vitrine",
    "text": "Il a été décidé de tenir un point d’avancement hebdomadaire pour le projet Vitrine, le lundi à 11 h. Motif : deux changements d’échéance en septembre. Des appels quotidiens courts ont été envisagés, puis écartés comme excessifs."
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "me",
    "eventKind": "note",
    "title": "Questions pour la réunion avec le fournisseur Demo Stand",
    "text": "Préciser les délais de livraison des poutres, les conditions de paiement différé et la disponibilité des certificats du lot. Demander un tarif à jour d’ici la fin de la semaine."
  },
  {
    "who": "employee",
    "kind": "upload",
    "space": "showcase",
    "title": "Rapport de livraison test (démo)",
    "filename": "rapport-livraison-test-demo.md",
    "text": "# Rapport de livraison test (démo)\n\n<!-- page: 1 -->\n## Résultats\n\nLe client Alpha Test a accepté sans remarque un lot test de 12 étagères. L’installation a pris 3 jours au lieu des 4 prévus.\n\n## Écarts\n\n- La livraison a été retardée d’un jour à cause de la charge de l’entrepôt du fournisseur.\n- Un jeu de fixations a été remplacé sur place.\n\n<!-- page: 2 -->\n## Propositions\n\n1. Prévoir 1 jour de marge pour la livraison dans les prochaines propositions.\n2. Vérifier que les fixations sont complètes à l’expédition.\n"
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "action",
    "title": "Tâche : comparer deux options d’étagères",
    "text": "Préparer d’ici vendredi une comparaison de deux options d’étagères pour Omega Retail : prix, délai de livraison et charge admissible par étagère. Rôle responsable : spécialiste du département de démonstration."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "fact",
    "title": "Fait : horaires de l’entrepôt du client de démonstration",
    "text": "L’entrepôt du client de démonstration reçoit les livraisons de 8 h à 20 h en semaine ; le samedi, uniquement sur demande préalable."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "decision",
    "title": "Décision : prévoir une marge de livraison dans les chiffrages",
    "text": "Il a été décidé de prévoir 1 jour de marge pour la livraison dans les chiffrages des propositions commerciales du département de démonstration, d’après le rapport de livraison test."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "question_risk",
    "title": "Risque : un seul fournisseur de fixations",
    "text": "Les fixations viennent d’un seul fournisseur : un retard arrêterait l’installation. Un second fournisseur est nécessaire d’ici le trimestre prochain."
  }
];

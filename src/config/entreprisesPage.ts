/**
 * Libellés de la page Entreprises qui ne sont pas des contenus éditoriaux : intitulés des champs du formulaire, titres de blocs ajoutés par la
 * refonte et mentions d'action. Les textes de la page (promesse, offres, méthode, services, étude de cas, formulaire) restent pilotés par le
 * contenu `page.entreprises` (administration) ; les coordonnées viennent de `site.company`.
 */
export const ENTREPRISES_UI = {
  form: {
    name: "Nom et prénom",
    role: "Fonction",
    company: "Entreprise",
    people: "Personnes à former",
    email: "E-mail professionnel",
    phone: "Téléphone / WhatsApp",
    need: "Besoin principal",
    context: "Votre contexte",
    optional: "facultatif",
    requiredNote: "* Champs obligatoires",
  },
  trust: { alumni: "Nos alumni travaillent chez" },
  programCta: "Demander ce programme",
  /** Programme type (nom saisi dans l'administration) → besoin du formulaire, pour le préremplir. Un nom inconnu laisse le choix au visiteur. */
  programNeeds: {
    "socle excel commun": "EXCEL_UPGRADE",
    "power bi pour les métiers": "POWER_BI_CUSTOM",
    "de la donnée à la décision": "DATA_PATH_CUSTOM",
    "prompt engineering": "PROMPT_ENGINEERING",
  } as Record<string, string>,
  testimonialsTitle: "Des professionnels formés chez nous",
  methodCta: "Demander mon diagnostic gratuit",
  closing: {
    title: "Un premier échange suffit pour cadrer votre besoin.",
    apply: "Demander un diagnostic",
    call: "Appeler",
    whatsapp: "WhatsApp",
    write: "Écrire",
  },
} as const;

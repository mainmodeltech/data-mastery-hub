/**
 * Photos réelles posées en dur dans les pages (les autres viennent du contenu du site, modifiable dans l'administration).
 * Règle : une photo = un seul emplacement. Avant d'en ajouter une, vérifier qu'elle n'est utilisée nulle part.
 */
export interface Photo {
  src: string;
  alt: string;
}

const photo = (id: string, alt: string): Photo => ({ src: `/images/photos/reelles/mt-${id}.jpg`, alt });

/** Dernier appel de chaque page. */
export const PHOTOS_FIN = {
  formations: photo("a0833", "Quatre diplômés d'un bootcamp Model Technologie avec un certificat"),
  coaching: photo("a0675", "Alumni et formateurs réunis à l'issue d'une demo day"),
  entreprises: photo("m050", "Remise de certificats lors d'une demo day"),
  simulateur: photo("a0704", "Des diplômés posent dans un cadre aux couleurs de Model Technologie"),
} satisfies Record<string, Photo>;

export const PHOTOS_CATALOGUE = {
  large: photo("c9950", "Une salle de bootcamp pendant un cours, ordinateurs ouverts"),
  cote: photo("c9948", "Des apprenants suivent une démonstration projetée à l'écran"),
};

export const PHOTO_SEANCE = photo("c0159", "Deux apprenants travaillent sur le même ordinateur");

export const PHOTOS_SIMULATEUR = {
  ecran: photo("c0116", "Des données affichées à l'écran pendant un exercice"),
  cote: photo("m074", "Deux apprenantes présentent leur travail au pupitre"),
};

/** Chaque fiche formation a ses trois photos : la salle, son complément, l'encadrement. */
interface PhotosFiche {
  salle: Photo;
  cote: Photo;
  equipe: Photo;
  fin: Photo;
}

const fiche = (salle: [string, string], cote: [string, string], equipe: [string, string], fin: [string, string]): PhotosFiche => ({
  salle: photo(...salle),
  cote: photo(...cote),
  equipe: photo(...equipe),
  fin: photo(...fin),
});

const PAR_FORMATION: Record<string, PhotosFiche> = {
  "power-bi-business-intelligence": fiche(
    ["c0110", "Un apprenant suit le code projeté au mur"],
    ["c9952", "Un tableau et un écran projeté pendant un cours"],
    ["c0186", "Une équipe d'apprenants autour d'un ordinateur"],
    ["m054", "Une promotion et ses certificats dans l'amphithéâtre"],
  ),
  "bootcamp-data-analyst-python-sql": fiche(
    ["c0106", "Des apprenants attentifs, ordinateurs ouverts"],
    ["c9955", "Deux apprenants suivent le cours"],
    ["a0827", "Deux diplômés et un formateur"],
    ["a0674", "Quatre participants réunis lors d'une demo day"],
  ),
  "excel-automatisation-vba": fiche(
    ["c9949", "La salle vue depuis le dernier rang pendant un exercice"],
    ["m068", "Un apprenant explique son travail au pupitre"],
    ["a0826", "Des diplômés et un formateur réunis après la demo day"],
    ["m047", "Photo de groupe dans le cadre Model Technologie"],
  ),
  "data-analyst-python-sql": fiche(
    ["c9951", "Un formateur anime un cours devant le tableau"],
    ["m105", "Deux apprenantes présentent leur projet"],
    ["m081", "Une apprenante lit sa présentation au pupitre"],
    ["m016", "Toute une promotion réunie à la remise des certificats"],
  ),
  "prompt-engineering-professionnels": fiche(
    ["c0103", "Un formateur face à des apprenants"],
    ["m087", "Un participant pose une question"],
    ["m012", "Deux présentateurs préparent leur intervention"],
    ["m021", "Deux diplômées dans le cadre Model Technologie"],
  ),
  "bootcamp-exel-vba": fiche(
    ["c9954", "Des apprenants concentrés sur leurs ordinateurs"],
    ["m063", "Le public d'une demo day, une main levée"],
    ["m109", "Des participants souriants dans l'amphithéâtre"],
    ["m131", "Remise d'un certificat"],
  ),
};

const PAR_DEFAUT = fiche(
  ["c9960", "Un formateur prépare un exercice à son poste"],
  ["m084", "Un participant intervient pendant une demo day"],
  ["m089", "L'amphithéâtre pendant une demo day"],
  ["m057", "Une promotion alignée, certificats en main"],
);

export const photosFiche = (slug: string): PhotosFiche => PAR_FORMATION[slug] ?? PAR_DEFAUT;

/**
 * SeoHead.tsx
 * Composant de méta-tags SEO dynamiques via react-helmet-async.
 *
 * Installation :
 *   npm install react-helmet-async
 *
 * Setup dans main.tsx :
 *   import { HelmetProvider } from "react-helmet-async";
 *   createRoot(document.getElementById("root")!).render(
 *     <HelmetProvider>
 *       <App />
 *     </HelmetProvider>
 *   );
 *
 * Usage sur chaque page :
 *   <SeoHead
 *     title="Formation Power BI Dakar"
 *     description="Apprenez Power BI à Dakar en 8 semaines..."
 *     path="/bootcamps"
 *   />
 */

import { Helmet } from "react-helmet-async";

const SITE_NAME    = "Model Technologie";
const SITE_URL     = "https://model-technologie.com";
const DEFAULT_IMG  = `${SITE_URL}/og-image.png`;

interface SeoHeadProps {
    /** Affiché dans l'onglet et les résultats Google (max 60 caractères) */
    title: string;
    /** Affiché sous le titre dans Google (max 155 caractères) */
    description: string;
    /** Chemin de la page ex: "/bootcamps" */
    path: string;
    /** Image Open Graph (Facebook, LinkedIn, WhatsApp) */
    ogImage?: string;
    /** Type de contenu Schema.org */
    type?: "website" | "article";
    /** Page privée (lien de paiement, espace connecté) : exclue des moteurs de recherche */
    noIndex?: boolean;
}

export function SeoHead({
                            title,
                            description,
                            path,
                            ogImage = DEFAULT_IMG,
                            type    = "website",
                            noIndex = false,
                        }: SeoHeadProps) {
    const fullTitle   = `${title} | ${SITE_NAME}`;
    const canonicalUrl = `${SITE_URL}${path}`;

    return (
        <Helmet>
            {/* ── Basiques ─────────────────────────────────────────────────────── */}
            <title>{fullTitle}</title>
            <meta name="description"    content={description} />
            <meta name="robots"         content={noIndex ? "noindex, nofollow" : "index, follow"} />
            <link rel="canonical"       href={canonicalUrl} />

            {/* ── Open Graph (LinkedIn, Facebook, WhatsApp) ────────────────────── */}
            <meta property="og:title"       content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:url"         content={canonicalUrl} />
            <meta property="og:image"       content={ogImage} />
            <meta property="og:type"        content={type} />
            <meta property="og:locale"      content="fr_SN" />
            <meta property="og:site_name"   content={SITE_NAME} />

            {/* ── Twitter Card ─────────────────────────────────────────────────── */}
            <meta name="twitter:card"        content="summary_large_image" />
            <meta name="twitter:title"       content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image"       content={ogImage} />
        </Helmet>
    );
}

// ── Config SEO par page ───────────────────────────────────────────────────────
// Copier-coller ces blocs dans chaque fichier de page :

export const PAGE_SEO = {
    home: {
        title:       "La data au service de votre métier — Formations à Dakar",
        description: "Power BI, Excel VBA, Python & SQL, coaching individuel et IA générative. En ligne, une séance à Dakar, compatible avec un emploi à temps plein.",
        path:        "/",
    },
    formations: {
        title:       "Catalogue des formations — Power BI, Excel VBA, Python & SQL, IA",
        description: "Bootcamps en cohorte (10 participants maximum), coaching et prompt engineering. Un live le samedi matin, vidéos à votre rythme, projet final.",
        path:        "/formations",
    },
    bootcamps: {
        title:       "Nos Bootcamps — Power BI, Excel VBA, Data Analyst Python & SQL",
        description: "Trois bootcamps de 6 à 8 semaines, un projet final et un certificat vérifiable. 10 participants maximum par cohorte, nouvelles cohortes chaque mois dès janvier 2027.",
        path:        "/bootcamps",
    },
    masterclass: {
        title:       "Masterclass gratuite Power BI — Construire son premier tableau de bord",
        description: "Masterclass live et gratuite : construisez votre premier dashboard Power BI en 2 heures avec un expert de la data bancaire.",
        path:        "/masterclass/power-bi-dashboard",
    },
    orientation: {
        title:       "Quiz d'orientation — Trouvez la formation data faite pour vous",
        description: "5 questions pour trouver le parcours Model Technologie qui correspond à votre profil : Power BI, Data Analyst, Pack Data Complet ou formation entreprise.",
        path:        "/orientation",
    },
    alumni: {
        title:       "Alumni & Projets — Résultats concrets de nos apprenants",
        description: "Découvrez les alumni de Model Technologie : leurs projets data, les entreprises où ils travaillent et leur parcours depuis le bootcamp.",
        path:        "/alumni",
    },
    services: {
        title:       "Services Data pour Entreprises à Dakar",
        description: "Formations data sur mesure pour les entreprises à Dakar : Excel, Power BI, SQL et IA générative. Diagnostic gratuit, convention et facture entreprise.",
        path:        "/services",
    },
    about: {
        title:       "À Propos — Model Technologie, École Data à Dakar",
        description: "Model Technologie forme des professionnels à la data et à l'IA à Dakar depuis 2023 : cas réels, formateurs praticiens, 10 participants maximum par cohorte.",
        path:        "/a-propos",
    },
    contact: {
        title:       "Contact — Rejoindre Model Technologie",
        description: "Contactez Model Technologie pour rejoindre un bootcamp, former vos équipes ou en savoir plus sur nos formations data à Dakar.",
        path:        "/contact",
    },
    coaching: {
        title:       "Coaching individuel Excel & Power BI + PL-300",
        description: "Séances individuelles en ligne sur vos propres fichiers : coaching Excel (6 ou 10 séances) ou Power BI avec préparation à la certification PL-300.",
        path:        "/coaching",
    },
    simulateur: {
        title:       "Simulateur PL-300 — Préparez la certification Power BI Data Analyst",
        description: "Examens blancs corrigés et notés pendant 2 mois, correction expliquée et score par domaine pour préparer la certification Microsoft PL-300.",
        path:        "/simulateur-pl-300",
    },
    entreprises: {
        title:       "Formations Data pour Entreprises à Dakar",
        description: "Formations Excel, Power BI, SQL et IA pour vos équipes. Diagnostic gratuit de 45 minutes, proposition chiffrée sous 72 h, convention et facture entreprise.",
        path:        "/entreprises",
    },
    ressources: {
        title:       "Ressources Data — Blog, modèles et quiz d'orientation",
        description: "Articles, modèles téléchargeables et quiz d'orientation pour progresser en Excel, Power BI, Python et SQL.",
        path:        "/ressources",
    },
    partenaires: {
        title:       "Devenir partenaire formateur — Model Technologie",
        description: "Proposez vos formations sur la plateforme Model Technologie : nous gérons la plateforme, le paiement et l'audience.",
        path:        "/partenaires",
    },
} as const;

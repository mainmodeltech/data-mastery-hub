# Catalogue 2027 — mise en œuvre sur le site

Source de vérité : `model-technologie-catalogue.md` et `.json` (version du 27 novembre 2026). En cas d'écart, le catalogue fait foi.
Ce document dit **ce qui a été aligné**, **comment le mettre en ligne**, et **ce qui reste à valider ou à décider**.

## 1. Choix d'architecture (et pourquoi)

Le catalogue demandait de « centraliser les offres dans un fichier de données (`src/data/catalogue.ts`) lu par toutes les pages ». Je ne l'ai **pas** fait : le site a déjà deux sources de vérité qui ne se doublent pas.

| Quoi | Où c'est géré aujourd'hui | Pourquoi ne pas le déplacer dans le code |
|---|---|---|
| Formations, prix, cohortes, places | Base de données (back-office *Catalogue*) | Le **paiement** et l'inscription lisent ces montants (`price_amount`) : un second fichier de prix dans le code pourrait les contredire |
| Textes des pages, FAQ, offres, tarifs affichés | Contenus du site (back-office *Pages du site*) | Modifiables sans redéploiement, avec « Restaurer » ; c'est la règle déjà posée pour le site |

Donc : le catalogue a été reporté **dans ces deux sources**, et le code ne porte que des libellés d'interface (boutons, titres de blocs).

## 2. Ce qui a été aligné

| Zone | Changement |
|---|---|
| Accueil | Promesse « La data au service de votre métier », sous-titre du catalogue, chiffres clés (50+ alumni, 10 places max.), entreprises des alumni (texte), parcours par métier, bloc IA générative (à la place de PSM I / CAPM), offres entreprises, FAQ du catalogue. Le témoignage d'Emmanuel Bouadi n'est **pas publié** (voir §4) |
| Catalogue des formations | **Prochaine cohorte le 5 janvier 2027, inscriptions jusqu'au 31 décembre 2026** (date limite affichée partout, tarif early-bird jusqu'au 21 décembre) ; slogan de fin d'année ; 4 formations (Power BI, Excel VBA, Data Analyst, Prompt engineering) ; **packs**, **option certification PL-300**, **formats du Prompt engineering** (Express, Standard, Étalé, avec leurs 3 tarifs) et **le reste de l'offre** (coaching, simulateur, entreprises/écoles avec leurs prix) ; **modalités** (paiement en deux fois, early-bird, ouverture à 6 inscrits, live manqué) ; méthode en 5 étapes ; FAQ. Un domaine sans formation n'a plus d'onglet vide |
| Fiche formation | Données du catalogue : accroche, public, prérequis, objectifs, programme semaine par semaine, livrable, chiffres (semaines, 10 places, 30 à 50 h) |
| Coaching | 3 formules : Excel 6 séances (120 000), Excel 10 séances (180 000), Power BI + PL-300 (250 000). Fini « appel de 20 minutes offert » et « 3 places par semaine » (absents du catalogue) |
| Entreprises | Inter-entreprise (dégressif -10 % dès 5, -15 % dès 10), Intra-entreprise (350 000 / 450 000 FCFA la journée), Offre Campus (90 000 FCFA par étudiant, 10 minimum) ; programmes types intra avec prix indicatifs ; parcours de vente (45 min, proposition sous 72 h) ; besoin « Prompt engineering » dans le formulaire |
| Simulateur PL-300 | Un seul forfait : 35 000 FCFA, accès 2 mois, inclus dans le Coaching Power BI + PL-300 ; fonctionnalités limitées à ce que le catalogue promet |
| À propos / Alumni | Chiffres du catalogue ; « 90 % en poste » retiré ; fondateur et formateur d'après le catalogue ; entreprises des alumni |
| Quiz d'orientation | Résultats alignés sur le catalogue ; **faux témoignages et promesses d'emploi retirés** |
| Référencement | `index.html` et titres/descriptions de chaque page : plus de « 90 % », **note 4,9/5 sur 30 avis retirée** (donnée structurée sans source), téléphone corrigé, offres et prix des 4 formations |

Retiré de l'offre : Power BI pour la Finance 450 000, Data Analytics pour Managers, PSM I / CAPM (formation dépubliée, pas supprimée : ses inscriptions restent consultables).

## 3. Mise en ligne (staging, puis production)

À faire dans cet ordre, **une fois par environnement** :

1. **Déployer le backend** (`feat/catalogue-2027`) puis le front (`feat/catalogue-2027`).
2. **Contenus du site** : *Pages du site* → pour chaque clé ci-dessous, **Restaurer** (les contenus enregistrés ne se mettent pas à jour tout seuls ; « Restaurer » écrase les modifications manuelles de la page).
   `page.home`, `page.formations`, `page.coaching`, `page.entreprises`, `page.simulateur`, `page.about`, `page.alumni`, `page.orientation`, `page.partenaires`, `site.company`, `site.nav`.
3. **Catalogue** : exécuter `docs/sql/catalogue-2027.sql` (backend) après lecture de sa requête de contrôle. Idempotent, ne supprime rien.
4. **Cohortes** : créer les sessions dans *Catalogue → Sessions* (voir §5), sinon le site propose « Être prévenu ».
5. Relire le site avec le guide de recette (parcours P152 et suivants).

## 3 bis. Promouvoir `develop` vers `staging` : ce que cela embarque

`staging` est en retard sur `develop` (front : 26 commits, backend : 15). Le catalogue 2027 n'est que la fin de la liste : **la promotion déploie aussi les lots simulateur, paiement, coaching et textes légaux**, jamais mis sur staging. Fusion sans conflit (avance rapide) dans les deux dépôts.

| Sujet | Détail |
|---|---|
| Base de données | **10 migrations Flyway, V40 à V49** (simulateur, paiements, coaching, textes légaux), additives. Faire un `pg_dump` avant ; elles s'appliquent seules au démarrage du backend |
| Variables backend | `PAYDUNYA_MODE` (`sandbox` par défaut) et `PAYDUNYA_MASTER_KEY`, `PAYDUNYA_PRIVATE_KEY`, `PAYDUNYA_TOKEN`, `PAYDUNYA_CALLBACK_URL` (**vides : l'achat en ligne reste désactivé**, le paiement manuel fonctionne), `PAYMENTS_FEES_MODE` / `_PERCENT` / `_FIXED_XOF`, `COACHING_BOOKING_URL`, `COACHING_NOTIFY_TO`, `RECAPTCHA_SECRET_KEY` et `RECAPTCHA_ALLOWED_HOSTNAMES`, `MFA_ENCRYPTION_KEY`. **Garder `MAIL_REDIRECT_TO` renseigné** : aucun e-mail ne doit partir vers de vrais clients |
| Variables front | `VITE_API_BASE_URL`, `VITE_RECAPTCHA_SITE_KEY`, `MEDIA_ORIGIN`, `CSP_HEADER_NAME` |
| Ordre | 1) backend (les migrations), 2) front, 3) « Restaurer » les contenus, 4) script SQL du catalogue, 5) tests de fumée |
| Tests de fumée | `GET /actuator/health` = UP ; connexion d'un administrateur ; `/formations` affiche la cohorte du 5 janvier ; essai gratuit du simulateur ; demande de coaching ; achat manuel d'un forfait ; **aucun** paiement réel (mode sandbox) |
| Retour arrière | Les migrations étant additives, repasser l'application à la version précédente est possible ; la sauvegarde reste le plus sûr |

Les détails de chaque lot (variables, vérifications) sont dans `docs/ops/` du backend : `simulateur-s3-paiement.md`, `paiement-reglages-l1.md`, `paiement-inscriptions-l2.md`, `coaching-l3.md`, `conformite-juridique-l4.md`.

## 4. À valider avant publication (reprise du catalogue, §13)

- **Accord écrit d'Emmanuel Bouadi** : sa citation (« Mon reporting mensuel prenait 2 jours. Maintenant 2 heures. ») n'est pas publiée. Attention : un témoignage de lui existe aussi dans *Témoignages* (autre texte) et s'affiche sur la page Alumni : à dépublier si l'accord n'est pas confirmé.
- **Accord des alumni pour citer leur employeur** : les 10 structures du catalogue sont affichées en texte (accueil, À propos). À retirer d'*Pages du site* si l'accord manque.
- **Contenu exact du simulateur** : le forfait garde le réglage actuel de **5 examens blancs** (*Réglages du simulateur*). À confirmer ou corriger.
- **Programmes semaine par semaine** : à relire par les formateurs.
- **Remises entreprise** : -10 % dès 5 et -15 % dès 10 sont affichées ; le catalogue PDF et la présentation indiquent encore dès 3 et dès 5.
- **Note moyenne « 5.0/5 »** de la page Alumni : calculée à partir des témoignages publiés (un seul aujourd'hui). À masquer tant que l'échantillon est trop faible.

## 5. Ce qui reste à faire ou à décider

| Sujet | État | Décision attendue |
|---|---|---|
| **Cohortes suivantes** | Cohorte du 5 janvier 2027 créée pour les 4 formations (10 places, inscriptions jusqu'au 31 décembre, early-bird 130 000 / 85 000 / 150 000 / 85 000 FCFA jusqu'au 21 décembre = 15 jours avant). **Hypothèses** : fin de cohorte = début + durée totale ; Prompt engineering ouvert à la même date, sans date de fin | Dates des cohortes suivantes (« chaque mois à partir de janvier 2027 ») ; confirmer les hypothèses |
| **Prompt engineering : 3 formats** | Une seule fiche et une seule cohorte (format Standard, 100 000 FCFA, utilisé pour le paiement) ; les trois formats et leurs tarifs sont **affichés** sur la fiche et le catalogue | Une session par format, pour pouvoir s'inscrire à Express ou Étalé ? |
| **Paiement en deux fois 60 % / 40 %** | Annoncé sur le site ; l'échéancier du paiement des inscriptions n'a pas été vérifié | Vérifier les échéances configurées (lot L2) |
| **Tarif entreprise par participant** (190 000 / 125 000 / 220 000) | Affiché ; la facturation entreprise reste sur devis | Un tarif entreprise dans le formulaire d'inscription ? |
| **Offre Campus** | Affichée sur la page Entreprises ; pas de parcours de demande dédié | Formulaire ou contact direct ? |
| **Packs** | Affichés ; pas d'achat direct d'un pack | Inscription aux deux bootcamps, ou code promo ? |
| **Option PL-300 (100 000 FCFA + voucher 83 USD)** | Affichée ; pas de produit à acheter | Créer un produit ou rester sur demande |
| **Quiz d'orientation** | Résultats Power BI, Data Analyst, Pack, Entreprise | Ajouter Excel VBA et Prompt engineering (nouvelles questions et règles) |
| **Gestion de projet / PSM I** | Dépubliée ; domaine masqué | Retirer aussi la page Partenaires ? |
| **Données de démonstration** (dev uniquement) | `mockFormationsCatalog.ts`, `demoCourse.ts` portent encore les anciens prix et PSM I | À mettre à jour ou supprimer |

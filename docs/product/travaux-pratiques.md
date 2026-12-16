# Travaux à rendre (TP, exercices, pratiques)

Chantier ouvert le 16 décembre 2026. Ce document garde les décisions du PO et le découpage en lots ; l'état d'avancement est en fin de page.

## Besoin
Chaque module peut proposer des travaux : consigne écrite et/ou documents, délai pour les faire, dépôt du résultat par l'apprenant, puis appréciation du formateur ou de l'administrateur (ou différée à la séance live).

## Décisions du PO
| Sujet | Décision |
|---|---|
| Nombre | 0 à **4** travaux par module (contrôlé par le serveur, brouillons compris) |
| Nom | TP, Exercice ou Pratique : seul le libellé change |
| Délai | en heures ou en jours, compté **à partir de la première ouverture** par l'apprenant (tant qu'il n'a pas ouvert, il ne démarre pas) ; facultatif (sans échéance) |
| Obligation | par travail : **obligatoire** (à rendre pour ouvrir le module suivant) ou **facultatif** (ne bloque jamais) |
| Retard | un rendu en retard est accepté mais marqué « en retard » |
| Correction | un **commentaire** et une **décision** (validé / à reprendre), **sans note** |
| Redépôt | autorisé après une demande de reprise ; l'historique est conservé |

## Conception retenue
- Le travail est une **leçon de type `ASSIGNMENT`** : il se place, se réordonne et se publie comme les autres leçons. Ses réglages vivent sur la leçon (colonnes `assignment_*`, comme les réglages du quiz) ; sa consigne est la description de la leçon, ses documents sont les ressources de la leçon.
- Règles du type regroupées dans `AssignmentRules` (validation, limite par module, recopie) : l'enregistrement du programme n'en connaît pas le détail.
- Les dépôts (lot T2) auront leurs propres tables : un rendu par apprenant et par travail, fichiers en stockage **privé** (dossier `assignments/`, clés aléatoires, extensions autorisées, taille et nombre limités, liens signés de 15 minutes), commentaires de correction en ajout seul. Le projet final existant (`FinalProjectService`) n'est pas touché.
- Sécurité : accès apprenant via `LearnerAccess.requireAccess` (couvre aussi la suspension pour impayé) ; un programme verrouillé ne livre ni consigne ni documents ; correction réservée à `SESSIONS_TRACK`, réglages à `PROGRAM_MANAGE` ; routes déclarées dans `AdminAccessRules` ; action d'audit dédiée.

## Lots
| Lot | Contenu | État |
|---|---|---|
| D1 | Glisser-déposer des modules, leçons et ressources dans l'éditeur | fait (`feat/dnd-programme`) |
| T1 | Type de leçon, réglages, limite de 4, éditeur (sans espace apprenant) | fait (`feat/tp-exercices`) — migration **V57** |
| T2 | Espace apprenant : ouvrir (départ du délai), consigne, dépôt, retard, redépôt ; progression (un travail obligatoire bloque le module suivant) | fait (`feat/tp-exercices`, empilé sur T1) — migration **V58** |
| T3 | Correction par le formateur / l'administrateur : file, décision, commentaire, historique | fait (`feat/tp-exercices`) — migration **V59** |
| T4 | Notifications : e-mail à la correction, rappel J-1, résumé quotidien | fait (`feat/tp-exercices`) — migration **V60** |
| T5 | Options : règle de certificat (travaux validés), propositions de formateur | fait (`feat/tp-exercices`) — migration **V61** |

## Correction (lot T3)
- Onglet **Travaux** du suivi de session ; routes `/admin/sessions/{id}/assignments` (lecture : droit de voir les sessions ; correction : droit d'animer une session), déjà couvertes par les règles d'accès existantes. Un formateur ne corrige que les sessions qui lui sont confiées.
- Décision **Validé** ou **À reprendre** + commentaire (obligatoire pour une reprise, 5 000 caractères) ; pas de note. Le retour est attaché au dépôt corrigé et reste visible (ajout seul). Une demande de reprise ne retire pas la coche de l'apprenant : le module suivant reste ouvert.
- Un rendu ne se corrige qu'une fois (« déjà corrigé » sinon) ; le correcteur ne voit jamais un brouillon de reprise.
- Compteur « Travaux à corriger » au tableau de bord et dans la pastille des sessions ; journal d'audit `ASSIGNMENT_REVIEWED`.

## Notifications (lot T4)
- **À la correction** : e-mail à l'apprenant (validé ou reprise demandée, avec le commentaire et un lien vers le travail). Transactionnel, sans réglage.
- **Rappel d'échéance** : un seul e-mail par travail, quand il reste moins de 24 h et que rien n'est rendu. Envoyé de 8 h à 20 h seulement (heure de la plateforme). Pas de rappel si le délai est de 24 h ou moins. Réglage `app.assignments.reminder.mode` (ON par défaut, DRY_RUN, OFF).
- **Résumé quotidien** (7 h 30) : au formateur de chaque session, les travaux qui attendent (retards, ancienneté). Rien s'il n'y a rien à corriger ; une session sans formateur est confiée aux comptes qui voient toutes les cohortes. Réglage `app.assignments.digest.mode` (ON par défaut, DRY_RUN, OFF).
- Les messages passent par le répartiteur de canaux : d'autres canaux (WhatsApp) pourront s'ajouter sans toucher à ces règles.

## Certificat et propositions (lot T5)
- **Règle de certificat** « Travaux obligatoires validés par le formateur » (éditeur du programme, bloc Certificat, désactivée par défaut). Désactivée : un travail obligatoire **rendu** suffit, comme avant. Activée : une condition « Travaux validés » (n / m) apparaît et exige que chaque travail obligatoire publié soit **validé** ; un travail facultatif ne compte jamais, et la condition n'existe pas tant que la formation n'a aucun travail obligatoire. Une reprise demandée ne valide rien. Dès qu'une correction valide le dernier travail requis, le certificat passe « à valider » comme pour le projet final.
- **Propositions de formateur** : un formateur peut proposer un **nouveau** travail (genre, délai, obligatoire) ; comme toute nouvelle leçon, il arrive en brouillon et la pédagogie le relit puis le publie. Il ne peut ni transformer une leçon en ligne en travail, ni changer le type ou les réglages (genre, délai, obligatoire) d'un travail en ligne — des apprenants en cours en dépendent. Son texte (titre, consigne) reste modifiable. Maximum 4 travaux par module, comme ailleurs.

## Mise en production
Ne pas partir avec la version du 20 décembre : V57 à V61 et la nouvelle valeur d'énumération rendent un retour arrière risqué. À livrer **après** que la production a atteint V56 : serveur d'abord, site ensuite.

## Points ouverts
- **Décidé** : « obligatoire » = **rendu déposé** (et non validé) pour ouvrir le module suivant. Une reprise demandée plus tard n'ôte pas la coche : le module reste ouvert.
- Un travail **facultatif** ne compte ni dans le déblocage, ni dans le pourcentage, ni dans le certificat (`CourseLesson.countsForProgress`, requête `findAllTrackedByBootcampIds`). Un module qui ne contient que des travaux facultatifs garde sa place dans l'ordre du programme.
- Un travail ne se déclare pas terminé par l'écran de progression générique (refus 403) : il se termine en étant rendu.
- Convertir en travail une leçon déjà suivie par des apprenants conserve leur ancienne coche : à éviter sur un cours en ligne.
- Dans une proposition, les réglages d'un travail déjà en ligne sont en lecture seule (le serveur le refuse aussi) ; seul un nouveau travail peut être proposé.

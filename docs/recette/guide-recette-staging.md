# Guide de recette — staging (12 octobre 2026)

Pour les collaborateurs qui testent la plateforme Model Technologie : ce que chaque profil peut faire, et les parcours à dérouler.
Remplacez `<STAGING>` par l'adresse du site de staging que vous communique l'équipe produit.

## 0. À lire avant de commencer

**Environnement de test.** Les données sont fictives. Ne saisissez jamais de vraies données de clients ni de vrais moyens de paiement.

**Ce qui n'est PAS encore dans cette version** (ne le signalez pas comme anomalie) :
- les profils **Financier** et **Manager** : ils sont spécifiés mais pas encore développés ; pour l'instant le rôle **Admin** cumule leurs droits ;
- l'installation du site en application (PWA) ne se teste que sur le site en HTTPS ;
- la lecture **hors ligne** ne fonctionne que pour les vidéos hébergées sur la plateforme (pas YouTube ni Vimeo) ;
- la CGU / contrat de formation, les pages légales, la recherche globale, les notifications WhatsApp.

**Double authentification (personnel).** Tout compte du back-office (Super Admin, Admin, Éditeur, Formateur, Partenaire) doit configurer une application d'authentification (Google Authenticator, Microsoft Authenticator, Authy, 1Password…) à sa **première connexion**, puis saisir un code à 6 chiffres à chaque connexion. Prévoyez votre téléphone et **notez les 10 codes de secours** affichés à la fin de la configuration (ils ne s'affichent qu'une fois). Les apprenants ne sont pas concernés.

**Session.** Elle se renouvelle toute seule pendant que vous travaillez ; fermer l'onglet puis revenir dans la journée ne demande pas de se reconnecter. Changer son mot de passe ferme toutes les sessions : reconnectez-vous ensuite.

**E-mails.** Les e-mails partent réellement (invitations, liens de paiement, certificats). Utilisez **votre propre adresse** pour les comptes de test. Les messages envoyés aux candidats fictifs d'autres personnes n'arriveront nulle part : utilisez des adresses que vous contrôlez (`prenom+test1@gmail.com` fonctionne avec Gmail).

**Captcha.** Les formulaires publics (candidature, contact, diagnostic, inscription masterclass) sont protégés par reCAPTCHA : il est invisible, mais un navigateur avec bloqueur de scripts peut le faire échouer.

**Comment signaler un problème** : une ligne par anomalie — *profil utilisé, page (adresse), ce que vous avez fait, ce que vous attendiez, ce qui s'est passé, capture d'écran, heure*. Ne copiez jamais un mot de passe ou un lien de connexion dans un message.

## 1. Préparation (équipe produit, une fois)

1. Se connecter avec le **Super Admin** (`<STAGING>/connexion`).
2. **Comptes** (menu *Équipe & comptes → Comptes back-office*) : créer un compte par rôle de test, chacun avec l'e-mail d'un collaborateur :
   | Rôle à créer | Pour tester |
   |---|---|
   | Admin | gestion complète sauf comptes |
   | Éditeur | catalogue et contenus |
   | Formateur | suivi de ses sessions |
   | Partenaire (rattaché à un partenaire du catalogue) | programme de ses formations |
   Chaque personne reçoit un e-mail d'invitation et définit son mot de passe.
3. **Données minimales** (rôle Admin) : une formation **publiée** avec un prix numérique, une **session ouverte** à venir avec places disponibles, un **programme** (au moins 1 module, 2 leçons dont 1 vidéo YouTube/Vimeo et 1 ressource, 1 quiz avec 3 questions, un projet final), un **code de parrainage**, un **formateur** affecté à la session.
4. Un **partenaire** dans *Catalogue → Partenaires* et une formation qui lui est rattachée.

## 2. Ce que chaque profil peut faire

| Profil | Connexion | Page d'arrivée | Ce que le profil voit et peut faire |
|---|---|---|---|
| **Visiteur** (sans compte) | — | `/` | Parcourir le site, candidater, payer par lien, écrire, s'abonner, vérifier un certificat |
| **Apprenant** | `/connexion` | `/espace` | Suivre ses formations, passer les évaluations, obtenir ses certificats, voir ses paiements, échanger |
| **Formateur** | `/connexion` | `/admin/espace` | Voir **ses** sessions et les suivre : appel, questions des apprenants, correction des projets, messages à la session, certificats |
| **Partenaire** | `/connexion` | `/admin/espace` | Voir **ses** formations et en éditer le programme, la banque de questions, le projet final |
| **Éditeur** | `/connexion` | `/admin/bootcamps` | Catalogue (formations, domaines, partenaires, sessions), masterclass, messages, newsletter, pages du site, témoignages, alumni, projets |
| **Admin** | `/connexion` | `/admin` | Tout ce que fait l'Éditeur **plus** : tableau de bord, candidatures, paiements, inscriptions, factures, certificats, codes de parrainage, communauté, journal d'e-mails, apprenants |
| **Super Admin** | `/connexion` | `/admin` | Tout ce que fait l'Admin **plus** : comptes du back-office (création, rôles, partenaire rattaché, activation) |

Détail du menu d'administration par rôle (✔ visible, – masqué) :

| Entrée du menu | Super Admin | Admin | Éditeur | Formateur | Partenaire |
|---|:-:|:-:|:-:|:-:|:-:|
| Mon espace (mes sessions / mes formations) | – | – | – | ✔ | ✔ |
| Tableau de bord | ✔ | ✔ | – | – | – |
| Formations, Domaines, Partenaires, Sessions | ✔ | ✔ | ✔ | – | – |
| Éditeur de programme et banque de questions | ✔ | ✔ | ✔ | – | ✔ (ses formations) |
| Candidatures, Paiements, Inscriptions | ✔ | ✔ | – | – | – |
| Masterclass | ✔ | ✔ | ✔ | – | – |
| Factures, Certificats, Codes parrainage | ✔ | ✔ | – | – | – |
| Messages, Newsletter | ✔ | ✔ | ✔ | – | – |
| Communauté (modération), Journal d'e-mails | ✔ | ✔ | – | – | – |
| Pages du site, Témoignages, Alumni, Projets | ✔ | ✔ | ✔ | – | – |
| Apprenants | ✔ | ✔ | – | – | – |
| Suivi de session | ✔ | ✔ | – | ✔ (ses sessions) | – |
| Comptes back-office | ✔ | – | – | – | – |
| Réglages de paiement (en ligne / manuel, coupure d'urgence) | ✔ | – | – | – | – |
| Demandes de coaching (profil Pédagogie ; la Finance voit les paiements à vérifier) | ✔ | ✔ | – | – | – |
| Textes légaux (CGU, CGV, confidentialité, mentions) et preuves d'acceptation | ✔ | – | – | – | – |

## 3. Parcours à tester

Cochez la colonne **OK / KO**. Un parcours se déroule dans l'ordre. Le **parcours 1 → 6** est le fil rouge : un candidat devient apprenant puis diplômé.

### Fil rouge (Visiteur → Admin → Apprenant → Formateur)

| # | Profil | Étapes | Résultat attendu | OK / KO |
|---|---|---|---|:-:|
| 1 | Visiteur | Ouvrir une fiche formation, cliquer **Candidater**, remplir le formulaire avec une adresse que vous contrôlez | Message de confirmation ; la candidature apparaît dans *Admin → Candidatures → Nouvelles candidatures* | ☐ |
| 2 | Admin | *Candidatures* → **Accepter** la candidature : fixer le montant, 2 échéances, valider | Un e-mail avec le **lien de paiement** est envoyé ; la carte passe en « Paiement en attente » | ☐ |
| 3 | Visiteur | Ouvrir le lien de paiement de l'e-mail ; lire les instructions Wave / Orange Money ; **déclarer** un paiement (référence fictive) ; joindre une **capture** (PNG ou JPG) | « Paiement déclaré » ; la capture est acceptée. Un fichier HTML renommé en `.png` doit être **refusé** | ☐ |
| 4 | Admin | *Paiements* → ouvrir la déclaration, **ouvrir la capture** (lien temporaire), **Confirmer** | Statut « Confirmé » ; le candidat reçoit un reçu ; un **compte apprenant** est créé et une invitation envoyée | ☐ |
| 5 | Apprenant | Ouvrir l'invitation, définir le mot de passe, se connecter | Arrivée sur `/espace`, la formation et la prochaine session apparaissent | ☐ |
| 6 | Apprenant | Ouvrir la formation → suivre une leçon vidéo → *Terminer* → ouvrir le quiz → réussir → déposer le projet final | La progression augmente ; le quiz affiche le score et la correction ; le projet est « Soumis » | ☐ |
| 7 | Formateur | *Mon espace* → ouvrir la session → *Questions* : répondre ; *Projets* : corriger et valider | L'apprenant voit la réponse et la validation ; une notification apparaît dans la cloche | ☐ |
| 8 | Admin | *Certificats* : vérifier l'éligibilité, émettre si besoin ; télécharger le PDF | Certificat **valide** avec numéro ; l'apprenant le voit dans *Certificats* | ☐ |
| 9 | Visiteur | Ouvrir l'adresse de vérification du certificat (`/certificats/<identifiant>`) ; **révoquer** le certificat côté Admin puis recharger | « Valide » puis « Révoqué » | ☐ |

### Site public (Visiteur)

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| 10 | Parcourir l'accueil, formations, coaching, entreprises, alumni, ressources, partenaires, à propos | Photos, textes et chiffres s'affichent ; aucun texte entre crochets ni fausse donnée ; une section vide est masquée | ☐ |
| 11 | Page **Contact** | Carte Google Maps affichée avec l'adresse ; formulaire envoyé → visible dans *Admin → Messages* | ☐ |
| 12 | **Coaching** : choisir une formule | Le formulaire de contact est pré-rempli | ☐ |
| 13 | **Entreprises** : demande de diagnostic ; **Partenaires** : candidature partenaire | Message de confirmation ; la demande est dans *Messages* avec son type | ☐ |
| 14 | **Newsletter** : s'abonner, ouvrir l'e-mail de confirmation, confirmer, puis se désinscrire | Deux pages de confirmation distinctes ; l'abonné passe « Confirmé » puis « Désinscrit » dans *Admin → Newsletter* | ☐ |
| 15 | **Masterclass** : s'inscrire | Confirmation ; inscrit visible dans *Admin → Masterclass* | ☐ |
| 16 | **Orientation** : répondre au quiz jusqu'au résultat | Une recommandation s'affiche | ☐ |
| 17 | Téléphone (ou fenêtre étroite) | Aucun défilement horizontal, menu mobile utilisable | ☐ |
| 18 | Une adresse inexistante | Page 404 | ☐ |

### Connexion et sécurité des comptes (tous profils)

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| 19 | Se connecter avec un mauvais mot de passe 5 fois | Message de verrouillage temporaire, avec proposition du lien de connexion | ☐ |
| 20 | **Connexion par lien/code** : demander un lien, utiliser le code à 6 chiffres | Connexion réussie ; un code utilisé ne marche pas deux fois | ☐ |
| 21 | **Mot de passe oublié** puis réinitialisation | Message neutre (même pour une adresse inconnue) ; le lien fonctionne une seule fois | ☐ |
| 22 | Se déconnecter puis revenir en arrière dans le navigateur | Retour à la connexion, pas de données visibles | ☐ |
| 23 | Connecté en **Apprenant**, saisir `/admin` ; connecté en **Formateur**, saisir `/admin/paiements` ; connecté en **Éditeur**, saisir `/admin/candidatures` | Redirection vers son propre espace, aucune donnée de l'autre profil | ☐ |
| 24 | Dans l'adresse d'une session, utiliser l'identifiant d'une **session d'un autre formateur** (deux formateurs requis) | Accès refusé | ☐ |
| 25 | Coller dans la barre d'adresse l'ancienne adresse publique d'une capture de paiement (si connue) | Accès refusé (le dossier est privé) | ☐ |

### Double authentification et sessions (personnel)

| # | Profil | Étapes | Résultat attendu | OK / KO |
|---|---|---|---|:-:|
| S1 | Tout le personnel | Première connexion : mot de passe puis écran « Sécurisez votre compte » ; **scanner le QR code** avec l'application d'authentification (si impossible : « Je ne peux pas scanner le QR code » → clé à recopier ou lien « Ouvrir mon application ») ; saisir le code à 6 chiffres affiché | Les **10 codes de secours** s'affichent ; le bouton « Accéder au back-office » reste grisé tant que la case « J'ai conservé ces codes » n'est pas cochée | ☐ |
| S2 | Tout le personnel | Se déconnecter, se reconnecter | Après le mot de passe, le code à 6 chiffres est demandé ; un code faux est refusé ; 5 codes faux verrouillent quelques minutes | ☐ |
| S3 | Tout le personnel | Se connecter avec **un code de secours** (lien « Je n'ai plus accès à mon application ») | Connexion réussie ; le même code ne marche pas une seconde fois | ☐ |
| S4 | Tout le personnel | Connexion par **lien/code e-mail** (ou Google) | Le code de l'application d'authentification est demandé ensuite : l'e-mail seul ne suffit plus | ☐ |
| S5 | Tout le personnel | Travailler 20 minutes sans se reconnecter ; recharger la page | La session continue (renouvelée en silence) ; après un rechargement on reste connecté | ☐ |
| S6 | Tout le personnel | Ouvrir le même compte sur un second navigateur, puis changer le mot de passe sur le premier | Le second navigateur est déconnecté à sa prochaine action | ☐ |
| S7 | Super Admin | *Comptes* : repérer l'état « Double authentification » / « À configurer » de chaque compte | État exact pour chacun | ☐ |
| S8 | Super Admin | Réinitialiser le MFA d'un collaborateur (« Réinitialiser le MFA ») ; **essayer sur son propre compte** | Le collaborateur est prévenu par e-mail, ses sessions sont fermées, il reconfigure un appareil ; le bouton n'existe pas pour son propre compte | ☐ |
| S9 | Tout le personnel | Choisir un mot de passe faible (« Password123456 », « motdepasse2026 », son adresse e-mail) lors d'une réinitialisation | Refus avec une explication ; le lien reste utilisable ; 12 caractères minimum | ☐ |
| S10 | Apprenant | Se connecter | **Aucun** code supplémentaire demandé (la double authentification ne concerne pas les apprenants) ; 10 caractères minimum pour son mot de passe | ☐ |

### Administration (Admin / Super Admin)

| # | Profil | Étapes | Résultat attendu | OK / KO |
|---|---|---|---|:-:|
| 26 | Admin | **Tableau de bord** : changer la période (30 jours, 12 mois) | Montants en FCFA, entonnoir, courbe ; pastilles du menu cohérentes avec les files d'attente | ☐ |
| 27 | Admin | **Pages du site** : modifier un titre, enregistrer, recharger la page publique, puis **Restaurer** | Le texte change puis revient ; saisie trop longue (> 20 Ko) refusée proprement | ☐ |
| 28 | Admin | **Inscription manuelle** d'un apprenant ; **Annuler** avec un motif | Compte créé / inscription annulée, motif conservé | ☐ |
| 29 | Admin | **Factures** : créer une facture pour une entreprise, télécharger le PDF | PDF avec les mentions légales (NINEA, RCCM, coordonnées de paiement) | ☐ |
| 30 | Admin | **Codes parrainage** : créer un code, l'utiliser à la candidature | La remise s'applique au montant | ☐ |
| 31 | Admin | **Paiement** : refuser avec motif, relancer, rembourser | Statuts mis à jour ; e-mails au candidat | ☐ |
| 32 | Admin | **Journal d'e-mails** : trouver les e-mails des parcours précédents | Statut Envoyé / Échec / Ignoré lisible | ☐ |
| 33 | Admin | **Communauté** : masquer un message d'un apprenant | Le message disparaît côté apprenant | ☐ |
| 34 | Admin | **Apprenants** : désactiver puis réactiver un compte ; renvoyer l'invitation | L'apprenant désactivé ne peut plus se connecter ; la réactivation rétablit l'accès | ☐ |
| 35 | Super Admin | **Comptes back-office** : créer, changer le rôle, désactiver | Le nouveau rôle est pris en compte à la prochaine page ; impossible de se retirer son propre rôle | ☐ |
| 36 | Admin | **Suivi de session** (ouvrir une session) : appel, export CSV, message à la session | Fichier CSV ouvert sans erreur dans un tableur ; message reçu (utiliser une adresse de test) | ☐ |

### Éditeur, Formateur, Partenaire

| # | Profil | Étapes | Résultat attendu | OK / KO |
|---|---|---|---|:-:|
| 37 | Éditeur | Créer une formation brouillon, la publier ; créer un domaine ; modifier un témoignage | Visible sur le site public après publication | ☐ |
| 38 | Éditeur | Éditer le programme : ajouter un module, une leçon vidéo (lien YouTube ou Vimeo), des ressources, un quiz | L'aperçu vidéo s'affiche ; un lien non YouTube/Vimeo est refusé | ☐ |
| 39 | Éditeur | Menu : vérifier l'absence de *Candidatures*, *Paiements*, *Tableau de bord* | Entrées masquées, pages inaccessibles par adresse directe | ☐ |
| 40 | Formateur | *Mon espace* : seules **ses** sessions sont listées | Aucune session d'un autre formateur | ☐ |
| 41 | Partenaire | *Mon espace* : seules **ses** formations ; éditer le programme d'une formation d'un **autre** partenaire par adresse directe | Accès refusé | ☐ |

### Profils par métier et droits (phase 3a)

Les profils « Admin », « Éditeur » et « Super Admin » ci-dessus sont remplacés, au fil de la mise en production, par des **profils par métier** : Direction, Finance, Admissions, Pédagogie, Communication, Formateur, Partenaire, Lecture seule / Audit. Une personne peut en **cumuler plusieurs** (ex. le responsable administratif : Finance + Admissions). La direction règle les droits de chaque profil dans **Profils & droits** (cartes + matrice pour la revue des accès). Les anciens profils restent disponibles pendant la transition ; leur périmètre n'a pas changé.

| Profil | Ce qu'il voit | Ce qu'il ne peut **pas** faire |
|---|---|---|
| **Direction** | Tout, y compris comptes, profils et droits | — |
| **Finance** | Tableau de bord financier, paiements, factures, parrainage, tarifs, parts de revenu des partenaires | Accepter une candidature, gérer les comptes, modifier le contenu pédagogique |
| **Admissions** | Candidatures, inscriptions, apprenants, messages ; **statut** des paiements ; tableau d'**activité sans montants** | Confirmer/rembourser un paiement, voir les factures, changer un prix |
| **Pédagogie** | Formations, programmes, sessions, certificats (dérogation comprise), communauté | Voir les paiements ou les candidatures, changer un prix |
| **Communication** | Site, témoignages, alumni, projets, newsletter, messages, masterclass | Candidatures, paiements, apprenants, catalogue |
| **Formateur** | **Ses** sessions : appel, projets, questions, messages | Certificats, catalogue, candidatures, paiements |
| **Lecture seule / Audit** | Finances et journal, sans rien modifier | Toute modification |

| # | Profil | Étapes | Résultat attendu | OK / KO |
|---|---|---|---|:-:|
| 42 | Direction | **Profils & droits** : ouvrir *Finance*, retirer un droit, enregistrer ; se connecter avec un compte Finance | Le menu et les boutons du compte Finance suivent le nouveau réglage à la reconnexion ; *Rétablir les droits par défaut* le remet | ☐ |
| 43 | Direction | **Profils & droits** : créer un profil « Responsable partenariats » avec 2 droits, l'attribuer à un compte, puis tenter de le supprimer | Création possible ; suppression refusée tant qu'un compte l'a | ☐ |
| 44 | Direction | **Comptes** : donner *Finance* + *Admissions* à un compte | Le compte voit l'union des deux menus ; son profil s'affiche « Admissions · Finance » | ☐ |
| 45 | Admissions | **Candidatures** : accepter au prix normal ; tenter de saisir un autre montant | Le champ *Montant total* est grisé (droit « Déroger au prix » requis) ; l'acceptation au tarif fonctionne | ☐ |
| 46 | Admissions | **Paiements** : ouvrir la liste | Statuts visibles, aucun bouton *Confirmer*, *Relancer* ou *Rembourser* ; *Factures* absentes du menu | ☐ |
| 47 | Admissions | **Tableau de bord** | Candidatures, acceptations, inscriptions — **aucun montant** | ☐ |
| 48 | Finance | **Tableau de bord** et **Paiements** : confirmer, refuser, rembourser | Montants visibles ; actions disponibles | ☐ |
| 49 | Finance | **Formations** → *Tarifs* : changer le prix d'une formation | Seul le prix est enregistré (titre et autres champs ignorés) | ☐ |
| 50 | Pédagogie | **Formations** : modifier le titre, puis tenter de changer le prix | Titre modifié ; le prix est en lecture seule | ☐ |
| 51 | Pédagogie | **Sessions** : affecter un formateur ; délivrer un certificat | Possible ; le formateur ne voit que ses sessions | ☐ |
| 52 | Communication | Menu : *Candidatures*, *Paiements*, *Apprenants* | Absents du menu et inaccessibles par adresse directe (redirection) | ☐ |
| 53 | Audit | Tout parcourir, tenter une action | Lecture seule : aucun bouton d'action, 403 si forcé par l'API | ☐ |

### Ergonomie du back-office (lots U0 à U7)

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| U1 | **Densité** (icône dans l'en-tête) : Compact / Standard / Confortable, à 100 % de zoom navigateur | L'affichage est lisible sans dézoomer ; le choix est mémorisé après rechargement | ☐ |
| U2 | **Candidatures** avec beaucoup de lignes : onglets par étape (Nouvelles, Paiement en attente, À confirmer, Inscrites, Archives) avec compteurs | Chaque onglet filtre ; les compteurs correspondent | ☐ |
| U3 | **Candidatures** : recherche (nom, e-mail, téléphone, société, formation, session, code promo), tri, pagination | Résultat quasi immédiat, la pagination est conservée | ☐ |
| U4 | **Candidatures** : ouvrir une ligne (tiroir) puis enregistrer un paiement / un justificatif | Le pipeline de la candidature est visible ; le paiement apparaît dans Paiements | ☐ |
| U5 | Menu : l'ancienne entrée *Inscriptions* a disparu ; l'adresse `/admin/inscriptions` redirige vers les candidatures | Historique disponible dans l'onglet *Archives* | ☐ |
| U6 | **Codes promo** : créer un code à 31 % | Refusé (maximum 30 %) ; un ancien code > 30 % est signalé « Plafond dépassé » et n'est plus appliqué | ☐ |
| U7 | **Certificats** : fin de formation éligible | Le certificat est créé **« À valider »**, invisible pour l'apprenant, aucun e-mail envoyé | ☐ |
| U8 | **Certificats** : *Aperçu* (PDF avec filigrane), puis *Valider* (ou valider la sélection) | Après validation : visible côté apprenant, e-mail envoyé, PDF sans filigrane, lien de vérification valide ; avant : 404 | ☐ |
| U9 | **Suivi de session** → apprenant → *Quiz* : un quiz à 1 tentative échoué, accorder des tentatives supplémentaires | L'apprenant peut refaire le quiz (recharger sa page) ; le compteur « tentatives accordées » apparaît | ☐ |
| U10 | Augmenter le nombre de tentatives du quiz dans le cours | La nouvelle limite s'applique aux apprenants déjà bloqués | ☐ |
| U11 | **Communauté** (admin) : une question posée dans une leçon apparaît dans la boîte de réception ; y répondre | La réponse part à l'apprenant (notification + e-mail) ; filtres Sans réponse / Répondues | ☐ |
| U12 | Message ou question avec **code** (barre d'outils : bloc de code, gras, liste, lien ; onglet Aperçu) | Le code s'affiche en bloc formaté avec coloration, chez l'apprenant comme chez l'admin ; aucun HTML saisi n'est interprété | ☐ |
| U13 | **Masterclass** (admin) : créer une édition (date, lieu, places), la publier | La page publique affiche la prochaine édition ; plusieurs éditions possibles | ☐ |
| U14 | **Masterclass** : s'inscrire côté public, puis pointer la présence et envoyer un message aux inscrits | Confirmation par e-mail ; présence enregistrée ; message reçu | ☐ |
| U15 | **Sessions, Alumni, Projets, Témoignages, Messages, Contenus** | Même charte graphique que le reste ; recherche, publication d'un clic, suppression avec confirmation | ☐ |
| U16 | **Projets** : créer (membres obligatoires), ouvrir la fiche, ajouter couverture et captures d'écran, retirer un membre | Fichiers téléversés et affichés ; un fichier non image est refusé avec un message lisible | ☐ |
| U17 | **Téléversements** : logo de partenaire (PNG, SVG), document de projet apprenant ~3 Mo (.pbix), fichier > 10 Mo, fichier .exe, justificatif de paiement | Les formats autorisés passent ; trop gros ou interdit = message clair, rien n'est enregistré | ☐ |

### Journal d'audit et séparation des tâches (phases 3b et 3c)

Prévoir **deux comptes** habilités sur l'argent (par exemple Finance et Direction), tous deux **connectés dans les 90 derniers jours**, plus un compte Admissions et un compte Audit.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| S1 | **Finance** : Paiements → ligne *Confirmé* → **Rembourser** avec un motif | Message « Demande envoyée : une autre personne doit la valider » ; la ligne affiche *Remboursement demandé* ; le paiement reste *Confirmé* | ☐ |
| S2 | Même compte : tenter de **valider sa propre demande** (appel direct) | Refus : « Vous avez demandé ce remboursement : une autre personne habilitée doit le valider » ; aucun bouton *Valider* pour le demandeur | ☐ |
| S3 | **Direction** : pastille *Paiements* ; filtre *Remboursements à valider* → **Valider le remboursement** | Échéance *Remboursée* ; si plus rien n'est payé, inscription *Annulée*, place libérée | ☐ |
| S4 | Refaire S1 puis **Refuser la demande** avec motif | Le paiement reste *Confirmé*, la demande disparaît ; une nouvelle demande reste possible | ☐ |
| S5 | **Admissions** : Candidatures → *Paiement reçu hors site* (virement) | Paiement *À confirmer*, « Saisi par vous » ; **aucun** bouton Confirmer pour Admissions | ☐ |
| S6 | **Finance** (autre personne que celle qui a saisi) : confirmer ce paiement | Confirmé ; l'accès s'ouvre ; aucun marquage dans l'audit | ☐ |
| S7 | **Finance** : saisir un paiement hors site puis tenter de le **confirmer soi-même** | Refus « Vous avez saisi ce paiement : une autre personne habilitée doit le confirmer » | ☐ |
| S8 | **Un seul** compte habilité actif (désactiver temporairement les autres) : saisir puis confirmer ; demander puis exécuter un remboursement | Possible ; lignes **Sans second contrôle** dans l'audit ; message explicite au remboursement | ☐ |
| S9 | Un compte jamais connecté (ou inactif > 90 jours) existe | Il **ne compte pas** comme second validateur (ne bloque pas une petite équipe) | ☐ |
| S10 | Accepter une candidature à un **montant différent du tarif** (Direction) | Audit : *Candidature acceptée* marquée **Dérogation**, avec le tarif du catalogue en détail | ☐ |
| S11 | **Audit / Direction** : Journal d'audit → période, catégorie, action, personne, texte ; bouton **À surveiller** ; flèche d'une ligne | Les actions S1 à S10 y figurent avec auteur, profils, résumé lisible, IP ; « À surveiller » isole *Sans second contrôle* et *Dérogation* | ☐ |
| S12 | **Admissions / Finance / Communication** : ouvrir `/admin/audit` | Page absente du menu, accès refusé (403) | ☐ |
| S13 | Tenter de **modifier ou supprimer** une ligne du journal (base de données) | Refus : « Le journal d'audit est en ajout seul » | ☐ |
| S14 | Modifier un **prix**, un **code parrainage**, une **part de revenu**, les **droits d'un profil**, créer un **compte**, **réinitialiser un MFA**, **valider un certificat**, **accorder des tentatives**, **modifier une page du site** | Chaque action produit une ligne d'audit (catégories Tarifs, Comptes et droits, Pédagogie, Site) | ☐ |

### Simulateur PL-300 (lots S0 et S1)

Prévoir **deux comptes** avec les droits du simulateur (profil Pédagogie ou Direction) : un auteur et un relecteur/publieur.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P1 | Ouvrir `/simulateur-pl-300` (visiteur) | Page complète : public visé, couverture des 4 domaines avec pondérations et date du guide, fonctionnalités (labs et plan de révision marqués « Après l'ouverture »), forfaits avec tarifs **prévisionnels**, FAQ, mentions « non affilié à Microsoft » | ☐ |
| P2 | Remplir la liste d'attente **sans cocher** l'accord | Envoi impossible (case obligatoire) | ☐ |
| P3 | Remplir la liste d'attente avec l'accord | Message de confirmation ; la demande apparaît dans *Messages → Simulateur* avec forfait et échéance | ☐ |
| P4 | *Pages du site → Simulateur PL-300* : changer un tarif, enregistrer, recharger la page publique | Le nouveau tarif s'affiche ; *Restaurer* revient à la version d'origine | ☐ |
| P5 | *Catalogue → Simulateur* (auteur) : **Nouvelle question** à choix unique (4 choix, une bonne réponse), enregistrer | Brouillon `PL300-MOD-001` créé ; deux bonnes réponses refusées avec un message clair | ☐ |
| P6 | Créer aussi un choix multiple (2 bonnes réponses) et une série Oui/Non | Chaque type se valide selon ses règles | ☐ |
| P7 | **Soumettre à relecture** sans explication française | Refusé (explication obligatoire, 20 caractères au moins) ; avec explication : « En relecture » | ☐ |
| P8 | L'**auteur** tente de relire sa propre question | Aucun bouton *Relire* ; appel direct refusé (403) | ☐ |
| P9 | Le **relecteur** : *Relire* → **sans** cocher la vérification technique | *Approuver* grisé ; « Demander des corrections » exige un commentaire | ☐ |
| P10 | Le relecteur approuve avec la vérification technique | Statut « Approuvée » ; ligne d'audit « Question du simulateur approuvée » | ☐ |
| P11 | L'**auteur** tente de **publier** | Aucun bouton ; message « une autre personne doit la publier » | ☐ |
| P12 | Le relecteur **publie** | Statut « Publiée » ; la fiche n'est plus modifiable | ☐ |
| P13 | L'auteur ouvre une **nouvelle version** (v2), la soumet, la fait approuver et publier | v2 publiée, **v1 devient « Retirée »** automatiquement ; deux versions visibles dans la fiche | ☐ |
| P14 | **Retirer** une version publiée avec un motif | Statut « Retirée » ; motif conservé ; ligne d'audit | ☐ |
| P15 | Onglet **Couverture** | Une ligne par compétence (11), cible, brouillons / relecture / approuvées / publiées, barre d'avancement | ☐ |
| P16 | **Importer** un JSON de 3 questions dont une invalide | 2 brouillons créés, la 3e signalée avec son rang et son motif | ☐ |
| P17 | Un compte **Admissions**, **Finance** ou **Formateur** ouvre `/admin/simulateur` | Entrée absente du menu, accès refusé | ☐ |
| P18 | *Simulateur → Droits d'usage → Accorder un droit* à un apprenant existant (forfait Pro, 90 jours, 5 examens, avec un motif) | Droit « Actif » dans la liste ; ligne `SIM_ACCESS_GRANTED` dans l'audit ; sans motif ou avec un e-mail inconnu : refus explicite | ☐ |
| P19 | L'apprenant ouvre **Simulateur PL-300** dans son espace | Forfait, date de fin, examens restants, domaines avec leur nombre de questions ; sans droit : message « pas d'accès actif » et lien vers l'offre | ☐ |
| P20 | **Démarrer un examen** (50 questions, 100 min) | Compte à rebours décompté ; questions réparties 14/14/14/8 ; **aucune bonne réponse n'apparaît** nulle part pendant l'examen | ☐ |
| P21 | Répondre, **marquer** une question, recharger la page, fermer et rouvrir l'onglet | Réponses et marques conservées ; le temps restant continue de courir (pas de remise à zéro) | ☐ |
| P22 | **Terminer l'examen** avec des questions sans réponse | Confirmation indiquant le nombre de questions vides ; rapport : score /1000, réussite à 700, résultats par domaine et compétence, revue avec corrigé et explication FR | ☐ |
| P23 | Laisser le temps s'écouler (en recette : demander à l'équipe technique de reculer l'échéance) | Examen remis automatiquement, statut « Temps écoulé », rapport disponible | ☐ |
| P24 | Épuiser le quota d'examens, puis **S'entraîner par domaine** | Démarrage d'examen refusé avec un message clair ; l'entraînement par domaine reste possible | ☐ |
| P25 | **Mode étude** : valider une réponse | Correction immédiate (bonne réponse + explication FR) ; la question se verrouille | ☐ |
| P26 | Ouvrir l'adresse d'une tentative d'**un autre apprenant** | « Introuvable » (jamais de contenu) | ☐ |
| P27 | **Révoquer** le droit (motif obligatoire) | L'apprenant perd l'accès immédiatement ; ses tentatives passées restent consultables ; ligne `SIM_ACCESS_REVOKED` dans l'audit | ☐ |
| P28 | *Pages du site → Menu & pied de page* puis *Simulateur PL-300* : **Restaurer** chacun (à faire une fois par environnement, les contenus déjà enregistrés ne changent pas tout seuls) | Le menu du site affiche « Simulateur PL-300 » à la place de « Ressources » ; « Ressources » reste dans le pied de page ; la page du simulateur propose « Essayer gratuitement » | ☐ |
| P29 | Visiteur : page *Simulateur PL-300* → section **Essai gratuit** : nom, e-mail, accord → envoyer | Message « Vérifiez votre boîte mail » ; un e-mail avec lien et code de connexion arrive ; la demande apparaît dans *Messages* (filtre « Simulateur ») | ☐ |
| P30 | Refaire la demande avec la même adresse, puis avec une adresse jetable (mailinator…) | Même message neutre, aucun doublon dans *Droits d'usage* ni dans *Messages* ; l'adresse jetable est refusée avec un message clair | ☐ |
| P31 | Se connecter avec le lien reçu → **Simulateur PL-300** | Carte « Essai gratuit » (1 essai, 15 min), pas d'entraînement par domaine, bandeau « simulateur complet » | ☐ |
| P32 | Passer le **mini-test**, le terminer | Pourcentage (pas de note sur 1000 ni « réussi »), résultats par domaine et par compétence, **3 corrections** détaillées, les autres questions verrouillées avec le bouton « Débloquer » | ☐ |
| P33 | Retourner sur le simulateur après le test | « Vous avez utilisé votre essai gratuit » ; impossible de recommencer ; le lien vers les forfaits fonctionne | ☐ |
| P34 | *Simulateur → Questions* : ouvrir une question **publiée** → **Ajouter à l'essai gratuit** ; cocher le filtre « Échantillons essai gratuit » | Le compteur augmente ; l'étiquette « Essai » s'affiche ; une question non publiée ne peut pas être ajoutée ; sans le droit de gestion, le bouton est absent | ☐ |
| P35 | Accorder ensuite un forfait payant à ce visiteur (*Droits d'usage*) | Il retrouve le simulateur complet (examens blancs, entraînement par domaine) | ☐ |
| P36 | *Simulateur → Nouvelle question* : choisir le type **Correspondance (glisser-déposer)** ; saisir 3 éléments, 4 options dont 1 leurre, l'option attendue de chaque élément | Brouillon créé ; une option attendue oubliée est refusée avec un message qui nomme l'élément | ☐ |
| P37 | Même écran, type **Réponse libre (mots-clés)** : 2 mots-clés, l'un avec 2 formulations (`measure, mesure`) ; laisser un mot-clé vide | Brouillon créé ; un mot-clé sans formulation est refusé (« indiquez de 1 à 6 formulations ») | ☐ |
| P38 | Publier ces deux questions (relecture par une autre personne), puis les voir dans une **série d'étude** | Correspondance : on **glisse** chaque option sur son élément (ou on la choisit dans la liste sous l'élément, sur téléphone) ; les options sont mélangées d'un affichage à l'autre | ☐ |
| P39 | Valider une correspondance partiellement juste, puis une réponse libre avec un seul des deux mots-clés | Correspondance : correction avec les bonnes associations ; réponse libre : « incorrecte » avec ✓ pour le mot-clé trouvé et ✗ pour le manquant, plus l'explication | ☐ |
| P40 | **Examen blanc** contenant ces questions : taper une réponse libre puis changer de question immédiatement, recharger la page | La réponse est conservée (enregistrée à la pause de frappe ou au changement de question) ; aucun corrigé n'est visible pendant l'examen | ☐ |
| P41 | Fiche d'une question publiée de ces types | On voit les associations attendues (leurres signalés) ou les mots-clés attendus et le mode de notation | ☐ |
| P42 | *Simulateur → Commandes* | Bannière « PayDunya — Mode test (sandbox) : aucun argent réel » et l'adresse de notification (IPN) ; en production : « Mode production » | ☐ |
| P43 | *Simulateur → Forfaits* : changer le prix d'un forfait | La page publique affiche aussitôt le nouveau prix ; une commande déjà ouverte garde l'ancien ; ligne dans l'audit | ☐ |
| P44 | Visiteur : page *Simulateur PL-300* → forfait → **Acheter ce forfait** (nom, e-mail, case des conditions) | Redirection vers la page de paiement PayDunya avec le **bon montant** | ☐ |
| P45 | Payer avec un **compte de test fictif** PayDunya | Retour sur le site : « Paiement confirmé », forfait et montant corrects, adresse e-mail masquée (`a***@…`) | ☐ |
| P46 | Ouvrir la boîte mail de l'acheteur | **Deux e-mails** : confirmation d'achat (forfait, montant, validité, reçu) et lien de connexion ; le lien ouvre l'espace avec le forfait actif et le bon nombre d'examens | ☐ |
| P47 | *Commandes* | La commande est « Payée » (mention « test »), le droit apparaît dans *Droits d'usage* avec la source « paiement-en-ligne » | ☐ |
| P48 | Refaire un achat et **annuler** sur la page PayDunya | Retour « Paiement non finalisé / annulé », **aucun accès** ouvert, commande « Annulée » | ☐ |
| P49 | Payer puis **fermer l'onglet** avant le retour sur le site | L'accès s'ouvre quand même (notification) : commande « Payée » au bout de quelques instants | ☐ |
| P50 | Commande restée « En attente » alors que le paiement est encaissé | Bouton **Revérifier** : la commande passe à « Payée » ; sinon elle l'est d'elle-même sous 5 minutes | ☐ |
| P51 | Retirer un forfait de la vente (*Forfaits*), recharger la page publique | Le forfait n'a plus de bouton « Acheter » ; impossible de retirer le dernier forfait en vente | ☐ |
| P52 | Environnement **sans clés** PayDunya | Aucun bouton « Acheter » sur la page publique ; la liste d'attente reste disponible | ☐ |

### Réglages de paiement et paiement manuel du simulateur (lot L1)

Prévoir un compte **Direction** (Super Admin), un compte **Financier** (ou Admin) et un acheteur de test. Les réglages sont dans *Équipe & comptes → Réglages de paiement*.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P53 | Se connecter avec un compte **Admin** ou **Financier** | L'entrée *Réglages de paiement* est **absente** du menu ; l'ouvrir par son adresse (`/admin/reglages-paiement`) est refusé ; seule la Direction y accède | ☐ |
| P54 | Direction : ouvrir *Réglages de paiement* | État de PayDunya (mode test ou production, « Non configuré » si les clés manquent), adresse de notification, interrupteur général, un choix par service, frais en lecture seule ; **aucune clé** n'est affichée | ☐ |
| P55 | Changer le mode du simulateur sans motif | Impossible : le motif est obligatoire dans la fenêtre de confirmation ; avec motif, « Réglages enregistrés » et une ligne `PAYMENT_SETTINGS_CHANGED` dans le *Journal d'audit* (motif et auteur) | ☐ |
| P56 | Simulateur sur **En ligne ou manuel**, ouvrir *Acheter ce forfait* en visiteur | Le client choisit « Payer en ligne » ou « Payer par Wave, Orange Money ou virement » ; le montant affiché est celui du serveur | ☐ |
| P57 | Choisir le paiement **manuel**, accepter les conditions, continuer | Page de suivi avec le montant, le numéro Wave / Orange Money de l'entreprise (bouton Copier) et le formulaire de déclaration ; **aucun accès ouvert** | ☐ |
| P58 | Déclarer sans référence, puis avec moyen + référence | Sans référence : envoi impossible ; avec : « Paiement en cours de vérification » (la page se met à jour toute seule) ; une capture d'écran peut être jointe (5 Mo max) | ☐ |
| P59 | *Simulateur → Commandes* (Financier ou Direction) | Commande « À vérifier » avec moyen, référence, date de déclaration, bouton *Justificatif* si joint, boutons **Confirmer** / **Refuser** | ☐ |
| P60 | **Refuser** (motif obligatoire), puis revenir sur la page de suivi de l'acheteur | La commande repasse « En attente » ; l'acheteur voit le motif et peut déclarer de nouveau | ☐ |
| P61 | Déclarer de nouveau, puis **Confirmer** | Commande « Payée », « confirmé par » l'auteur de la confirmation ; droit d'usage créé avec la source « paiement-manuel » ; l'acheteur reçoit sa confirmation et son lien de connexion ; confirmer une seconde fois est refusé | ☐ |
| P62 | Un profil qui voit les paiements sans les gérer (Admissions) ouvre les commandes | Pas de boutons Confirmer / Refuser ; l'appel direct à ces actions est refusé par le serveur | ☐ |
| P63 | **Coupure d'urgence** : désactiver « Paiement en ligne activé », enregistrer (motif), recharger la page publique du simulateur en visiteur | Message « Le paiement en ligne est momentanément désactivé » ; seul le choix manuel est proposé ; les commandes en cours déjà payées en ligne ne sont pas touchées ; réactiver rétablit le paiement en ligne | ☐ |
| P64 | Frais : renseigner `PAYMENTS_FEES_MODE=PASS_ON` et `PAYMENTS_FEES_PERCENT` côté serveur, redémarrer, ouvrir l'achat en ligne | Le prix en ligne est majoré des frais (ligne « dont X FCFA de frais ») ; le paiement manuel reste au prix du catalogue ; *Réglages de paiement* affiche « Répercutés » | ☐ |
| P65 | Panne du prestataire (3 échecs de création de paiement de suite) | Le bandeau « Panne détectée » apparaît dans les réglages, les visiteurs se voient proposer le manuel avec un message d'explication ; *Remettre en service* rétablit le paiement en ligne | ☐ |

### Paiement en ligne des inscriptions (lot L2)

Prévoir une candidature acceptée en **3 échéances**, un compte **Direction** et le compte PayDunya **de test** configuré. Dans *Réglages de paiement*, passer **Inscriptions aux formations** sur *En ligne ou manuel*.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P66 | Ouvrir le lien de paiement d'une échéance (visiteur) | Carte **Payer en ligne** avec « Payer l'échéance 1 » et « Payer tout le solde (3 échéances) » (montants corrects, frais éventuels indiqués) ; le paiement manuel reste proposé dessous (« Ou payez par Wave… ») | ☐ |
| P67 | Service réglé sur **Manuel seulement** | Le lien n'affiche que le paiement manuel, comme avant ; aucune carte « Payer en ligne » | ☐ |
| P68 | « Payer l'échéance 1 » → payer chez PayDunya (sandbox) | Retour sur le lien avec « Paiement confirmé : merci ! » (après quelques secondes) ; l'échéance 1 est **Payée**, les suivantes **À payer** | ☐ |
| P69 | Côté équipe, *Paiements* et *Candidatures* | L'échéance est « Confirmé » avec le moyen **Paiement en ligne** et « confirmé par paiement-en-ligne » ; l'inscription est **Confirmée**, l'apprenant reçoit son invitation, l'accès à la session est ouvert (une seule fois) | ☐ |
| P70 | Sur une autre inscription, « Payer tout le solde » → payer | Retour « Paiement confirmé : 3 échéances réglées » ; les trois échéances sont **Payées** en un seul paiement | ☐ |
| P71 | Après le règlement d'une échéance, ouvrir le lien de la suivante | Le solde proposé n'inclut plus que les échéances restantes (2 échéances, montant réduit) ; la même échéance ne peut plus être payée en ligne | ☐ |
| P72 | Annuler sur la page PayDunya, ou fermer l'onglet avant le retour | Aucune échéance confirmée ; au retour « Paiement non finalisé » ; si le paiement a bien été encaissé, l'échéance se confirme d'elle-même sous quelques minutes | ☐ |
| P73 | Payer puis **fermer l'onglet** avant le retour | L'échéance se confirme quand même (notification ou rapprochement sous 5 minutes) | ☐ |
| P74 | Rouvrir le même lien de paiement en ligne dans la demi-heure | Le même lien PayDunya est repris (pas de seconde facture) | ☐ |
| P75 | Inscription d'une **entreprise** (facture / bon de commande) | Jamais de paiement en ligne : seul le manuel est proposé | ☐ |
| P76 | Service réglé sur **En ligne** (manuel en secours) puis *interrupteur général* coupé | Le lien affiche « Paiement en ligne indisponible » avec le message de secours et propose le manuel ; la déclaration manuelle est acceptée | ☐ |
| P77 | Une échéance **déclarée** à la main (en vérification) | Elle ne peut pas être payée en ligne (message clair) ; les autres échéances le peuvent | ☐ |
| P78 | *Journal d'audit* après un paiement en ligne | Ligne « Paiement confirmé » ; en cas d'incohérence de montant (cas simulé en test), ligne « Paiement en ligne encaissé mais incohérent » et **aucune** échéance confirmée | ☐ |

### Coaching : demande, validation et paiement (lot L3)

Prévoir un compte **Pédagogie** (responsable pédagogique), un compte **Finance** et un compte **Formateur**. Dans *Réglages de paiement*, laisser **Coaching** en *Manuel seulement* pour la première partie, puis le passer sur *En ligne ou manuel*.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P79 | Page *Coaching* : cliquer sur « Choisir » d'une formule ou sur un créneau | Ouvre `/coaching/demande` avec la formule (ou le créneau) déjà renseignée ; plus aucun lien vers le formulaire de contact | ☐ |
| P80 | Envoyer la demande **sans cocher** l'accord, puis avec | Sans l'accord : envoi impossible ; avec : « Demande bien reçue » et, si configuré, un bouton **Réserver un échange** (lien Brevo) ; aucun paiement demandé | ☐ |
| P81 | Boîte du demandeur et boîte interne | Le demandeur reçoit l'accusé de réception ; l'équipe reçoit « Nouvelle demande de coaching » | ☐ |
| P82 | Un compte **Formateur** ouvre `/admin/coaching` | Refusé (pas d'entrée de menu, accès direct refusé) ; la **Pédagogie** y accède, la **Finance** aussi en lecture | ☐ |
| P83 | Pédagogie : onglet *Nouvelle* → ouvrir la demande → **Prendre en charge** | La demande passe « En analyse » avec le nom de la personne ; la fiche reste ouverte ; formateur et notes internes enregistrables | ☐ |
| P84 | **Valider** sans cocher « disponibilité confirmée », avec un montant inférieur à 100 FCFA, puis correctement (offre, montant, formateur, case cochée) | Refus clair dans les deux premiers cas ; puis « En attente de paiement », lien de paiement visible dans la fiche, e-mail « Votre coaching est validé » reçu par le client | ☐ |
| P85 | Ouvrir le lien de paiement du client | Offre, formateur et montant affichés ; **aucune** donnée interne (notes, e-mail du formateur, téléphone) ; en manuel : numéro Wave / Orange Money et formulaire de déclaration | ☐ |
| P86 | Déclarer le paiement (moyen + référence), joindre une capture | « Paiement en cours de vérification » ; la Finance reçoit l'alerte ; la demande passe « Paiement à vérifier » | ☐ |
| P87 | **Pédagogie** tente de confirmer le paiement | Pas de bouton (« confirmation faite par la Finance ») ; l'appel direct est refusé | ☐ |
| P88 | **Finance** : *Voir le justificatif*, **Refuser** (motif), puis le client redéclare, puis **Confirmer** | Après refus : le client voit le motif et peut redéclarer ; après confirmation : « Payée », « confirmé par » la Finance ; e-mails au client, au formateur et au responsable ; confirmer une seconde fois est refusé | ☐ |
| P89 | Passer **Coaching** sur *En ligne ou manuel*, valider une autre demande, ouvrir son lien, **Payer en ligne** (sandbox PayDunya) | Retour sur le lien avec « Coaching confirmé : merci ! » ; fiche « Payée » en ligne, confirmée par « paiement-en-ligne » | ☐ |
| P90 | **Refuser** une demande (motif) avant validation | Le client reçoit le motif par e-mail ; la demande est « Refusée » et ne peut plus être validée | ☐ |
| P91 | **Annuler** un coaching validé non payé, puis rouvrir son lien | Le lien affiche « Ce coaching n'est plus à régler » ; un paiement en ligne qui arriverait quand même n'est pas compté et laisse une ligne « Paiement en ligne encaissé mais incohérent » dans l'audit | ☐ |
| P92 | *Journal d'audit* (catégorie Coaching) | Lignes : validation, refus, annulation, paiement déclaré, paiement refusé, paiement ; avec l'auteur de chaque action | ☐ |

### Textes légaux, acceptation et cookies (lot L4)

Prévoir un compte **Direction**, un compte **Admin** (ou Finance), un visiteur sans compte et un **apprenant** de test. Les textes livrés sont des **modèles à faire valider par votre conseil juridique** : pour la recette, complétez-les avec des valeurs d'essai (le système refuse de publier un texte qui contient encore « [À COMPLÉTER »).

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P93 | Visiteur : ouvrir `/cgu` (ou `/cgv`) **avant** toute publication ; regarder le pied de page | « Ce document est en cours de préparation… » ; le pied de page contient Mentions légales, CGU, CGV, Confidentialité et **Gérer mes cookies** | ☐ |
| P94 | Un compte **Admin** ou **Finance** | L'entrée *Textes légaux* est **absente** du menu ; l'adresse directe est refusée ; seule la **Direction** y accède | ☐ |
| P95 | Direction : *Textes légaux* | Quatre onglets « non publié », chacun avec un brouillon et l'alerte « N champs [À COMPLÉTER] restent à renseigner » ; le bouton **Publier** est grisé avec l'explication | ☐ |
| P96 | Compléter un texte, l'enregistrer, **Publier** sans nom de validateur, puis avec nom, date et résumé | Refusé sans validateur ; avec : « En vigueur : version 1 », qui a validé, quand, par qui ; une ligne « Texte légal publié » dans le *Journal d'audit* | ☐ |
| P97 | Visiteur : rouvrir la page publique du texte publié | Texte complet, « Version 1 · en vigueur depuis le … », aucune mention du conseil ni de l'auteur ; un titre/une liste correctement mis en forme | ☐ |
| P98 | Visiteur : achat d'un forfait du simulateur après publication des CGU, CGV, confidentialité | La case affiche « J'ai lu et j'accepte les conditions générales d'utilisation, les conditions générales de vente et la politique de confidentialité » (trois liens, nouvel onglet) ; l'envoi est impossible sans la cocher | ☐ |
| P99 | *Textes légaux → Preuves d'acceptation* après cet achat | Trois lignes (CGU, CGV, confidentialité) avec version, empreinte, acte « Achat simulateur », e-mail, date et IP ; recherche par e-mail et filtre par texte fonctionnels | ☐ |
| P100 | Candidature à une formation, puis demande de coaching | La case des textes apparaît ; sans l'accepter, l'envoi est refusé ; les acceptations apparaissent dans les preuves (actes « Candidature » et « Demande de coaching ») | ☐ |
| P101 | Coaching validé : ouvrir le lien de paiement (CGV publiées après la demande) | Une carte « Avant de payer » demande d'accepter les CGV ; **aucun** bouton de paiement tant que ce n'est pas fait ; ensuite le paiement (en ligne ou manuel) est proposé | ☐ |
| P102 | Apprenant : première connexion après publication des CGU et de la confidentialité | Fenêtre bloquante « Avant de continuer » (liens vers les textes) ; impossible d'utiliser l'espace sans accepter ; après acceptation, elle ne revient plus | ☐ |
| P103 | Direction : modifier les CGU (« Modifier », nouvelle version), publier la version 2 | L'historique garde la version 1 ; l'apprenant doit accepter **les CGU v2** à sa prochaine page (pas la confidentialité inchangée) ; un nouvel achat enregistre la v2 | ☐ |
| P104 | Ouvrir le formulaire d'achat dans un onglet, publier une nouvelle version dans un autre, puis envoyer l'achat | Refus clair demandant de recharger : une version périmée n'est jamais acceptée | ☐ |
| P105 | Premier accès au site (navigation privée) | Le bandeau cookies s'affiche ; **Refuser** : aucun suivi (pas d'appels à Google Analytics dans l'onglet réseau du navigateur) ; **Accepter** : le suivi démarre | ☐ |
| P106 | Pied de page → **Gérer mes cookies** (et le bouton de la page de confidentialité) | Le bandeau se rouvre ; refuser après avoir accepté arrête le suivi et efface les cookies `_ga` | ☐ |
| P107 | Avant toute publication, refaire un achat, une candidature, une demande de coaching et une connexion apprenant | Tout fonctionne comme avant : rien n'est exigé tant que rien n'est publié | ☐ |

### Page Formations : du catalogue à la candidature

Prévoir un visiteur sans compte, au moins une formation avec une **cohorte ouverte** (statut Ouverte ou À venir, places libres, date limite d'inscription non dépassée) et une formation **sans** cohorte ouverte. Tester sur ordinateur **et** sur téléphone.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P108 | Ouvrir `/formations` (ou l'ancienne adresse `/bootcamps`) | Le titre, le bouton **Candidater à la prochaine cohorte** et le panneau **Prochaines cohortes** sont visibles sans défiler (ordinateur) ; une cohorte déjà démarrée, complète ou dont la date limite est passée n'est **jamais** proposée | ☐ |
| P109 | Cliquer **Candidater** dans le panneau, puis sur une carte de formation, puis sur une ligne de la liste des dates | Le formulaire s'ouvre à chaque fois, **déjà sur la bonne cohorte**, sans quitter la page ; l'envoi aboutit comme depuis la fiche (case des textes légaux comprise) | ☐ |
| P110 | Ouvrir `/formations?candidater=<adresse-de-la-formation>` | Le formulaire de candidature s'ouvre directement sur la prochaine cohorte ouverte ; sans cohorte ouverte, la page s'affiche normalement | ☐ |
| P111 | Filtrer par domaine (onglets) puis par métier (pastilles) ; ouvrir « Plus de critères » | Les cartes changent, le décompte est annoncé, **Réinitialiser** rétablit tout ; sur téléphone, aucune rangée ne défile sur le côté | ☐ |
| P112 | Formation **sans** cohorte ouverte | Pas de bouton Candidater : « Aucune cohorte n'est ouverte… » et un bouton **Être prévenu** vers le formulaire de contact | ☐ |
| P113 | Cohorte avec moins de 6 places, puis cohorte avec tarif **early-bird** en cours | « Plus que N places » (seulement quand c'est vrai) ; prix préférentiel affiché avec l'ancien prix barré et sa date limite ; le tarif disparaît le lendemain de la date limite | ☐ |
| P114 | Sur téléphone, défiler après le haut de page | Une barre « Démarre le … · N places · Candidater » reste en bas de l'écran ; elle disparaît au bandeau de fin de page | ☐ |
| P115 | Bas de page : quiz, conseiller (WhatsApp), offre entreprises, FAQ | Chaque lien mène à la bonne page ; le WhatsApp s'ouvre dans un nouvel onglet avec le numéro de l'entreprise | ☐ |
| P116 | Bouton **Pause** de la vidéo du haut de page ; mode « réduire les animations » du système | La vidéo se met en pause et reprend ; avec « réduire les animations », elle ne se lance pas et tout le contenu reste lisible | ☐ |

### Fiche formation : choisir une cohorte et candidater

Utiliser une formation **interne** complète (programme, témoignage, certification), une formation **partenaire** et, si possible, une formation avec **plusieurs** cohortes ouvertes.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P117 | Ouvrir une fiche depuis le catalogue | En haut : titre, durée, niveau, format, et à droite le **choix de la cohorte** avec le bouton **Candidater** ; l'onglet du navigateur porte le titre de la formation | ☐ |
| P118 | Formation avec une cohorte **déjà démarrée** et une cohorte à venir (ex. Power BI) | Seule la cohorte à venir est proposée ; **Candidater** ouvre le formulaire sur cette cohorte, jamais sur celle qui a démarré | ☐ |
| P119 | Formation avec plusieurs cohortes ouvertes : choisir la deuxième puis **Candidater** | La date, le rythme, les places et le prix changent avec le choix ; le formulaire s'ouvre sur la cohorte choisie ; la sélection se fait aussi au clavier (flèches) | ☐ |
| P120 | Formation sans cohorte ouverte (ex. date limite passée) | « Pas de cohorte ouverte pour le moment » avec le prix de la formation et **Être prévenu** vers le contact ; aucun bouton Candidater, ni dans la page ni dans la barre du bas | ☐ |
| P121 | Défiler : programme (un module ouvert, un seul à la fois), outils, attestation, « Dispensé par », témoignage, questions | Les sections vides sont absentes ; formation partenaire : « Dispensé par » (partenaire) et « Qui fait quoi » ; attestation co-signée mentionnée | ☐ |
| P122 | Défiler après le haut de page (ordinateur **et** téléphone) | Une barre « Titre · Démarre le … · N places · Candidater » reste en bas ; elle disparaît au bandeau de fin ; le bandeau de fin propose la même cohorte | ☐ |
| P123 | « À découvrir aussi » en bas de fiche | Cartes des formations liées, avec leur cohorte ouverte et un bouton **Candidater** qui ouvre le formulaire sur la bonne cohorte | ☐ |

### Page Entreprises : du besoin à la demande de diagnostic

Prévoir un visiteur sans compte. Tester sur ordinateur **et** sur téléphone.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P124 | Ouvrir `/entreprises` | Le titre, les trois engagements et le **formulaire de diagnostic** sont visibles dès l'arrivée (ordinateur) ; sur téléphone, un bouton mène au formulaire placé juste dessous | ☐ |
| P125 | Cliquer **Demander un programme** sur l'offre « Power BI sur mesure » | La page remonte au formulaire et le champ *Besoin principal* est déjà sur « Power BI sur mesure » ; idem pour les deux autres offres | ☐ |
| P126 | Envoyer le formulaire avec tous les champs obligatoires (*) | Message « Demande envoyée ! » ; la demande apparaît côté équipe (admin, messages/diagnostics) avec le besoin, l'effectif et le contexte | ☐ |
| P127 | Envoyer avec un champ obligatoire vide, puis avec un e-mail invalide | Le navigateur signale le champ concerné ; rien n'est envoyé ; chaque champ a un libellé visible (pas seulement un exemple grisé) | ☐ |
| P128 | Défiler : secteurs et entreprises des alumni, avant → après par service, photos, étapes de la méthode, témoignages | Les blocs vides sont absents (plaquette, étude de cas, témoignages tant qu'il n'y en a pas) ; le bouton de la plaquette n'apparaît que si son lien est renseigné dans *Pages du site* | ☐ |
| P129 | Défiler après le haut de page, sur téléphone | Une barre « Sans engagement · … » avec **Demander un diagnostic** reste en bas ; elle disparaît au bandeau de fin, qui propose le formulaire, le téléphone, WhatsApp et l'e-mail de l'entreprise | ☐ |

### Page Coaching : de la formule à la demande

Prévoir un visiteur sans compte. Tester sur ordinateur **et** sur téléphone. (Le traitement de la demande et le paiement relèvent du lot L3, parcours P85 à P92.)

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P130 | Ouvrir `/coaching` | Le titre, **Réserver un appel diagnostic** et une photo de coaching sont visibles dès l'arrivée ; sous le bouton, les mentions du contenu (appel offert, lieu, durée) | ☐ |
| P131 | Observer les formules | Les trois formules montent avec le nombre de séances ; la formule recommandée est en couleur ; un tarif vide affiche « Sur devis » | ☐ |
| P132 | Cliquer **Choisir cette formule** sur « Pack Progression » | La demande s'ouvre avec le champ *Formule souhaitée* déjà rempli ; idem pour chaque formule | ☐ |
| P133 | *Pages du site* : renseigner un créneau disponible et un créneau complet, puis rouvrir `/coaching` | Une rangée « Créneaux » apparaît ; un créneau disponible mène à la demande avec *Créneau souhaité* rempli ; un créneau complet est barré et annoncé « complet » ; sans créneau, la rangée est absente | ☐ |
| P134 | Remplir et envoyer la demande (avec acceptation des textes légaux) | « Demande bien reçue », aucun paiement demandé ; chaque champ a un libellé visible (pas seulement un exemple grisé) ; la demande arrive chez le responsable pédagogique | ☐ |
| P135 | Défiler : déroulé, coach, FAQ, bandeau de fin | Le témoignage du coach n'apparaît que s'il est renseigné ; le bandeau de fin propose la demande, WhatsApp et le téléphone de l'entreprise | ☐ |
| P136 | Sur téléphone, défiler après le haut de page | Une barre « Appel de 20 minutes offert · Réserver » reste en bas ; elle disparaît au bandeau de fin | ☐ |

### Page Simulateur PL-300 : essai, achat et liste d'attente

Prévoir un visiteur sans compte. Tester sur ordinateur **et** sur téléphone. (Les parcours d'achat et de paiement restent ceux des lots S et L : P60 à P92.)

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P137 | Ouvrir `/simulateur-pl-300` | Le titre (« Réussissez le PL-300 », avec le nom de la certification en dessous), les atouts et le **formulaire d'essai gratuit** sont visibles dès l'arrivée ; chaque champ a un libellé visible ; sur téléphone, un bouton mène au formulaire | ☐ |
| P138 | Envoyer l'essai gratuit (e-mail valide, case cochée) | « Vérifiez votre boîte mail » ; l'e-mail de connexion arrive ; un second essai avec la même adresse est refusé avec un message clair | ☐ |
| P139 | Observer « Chaque question est rattachée à une compétence » | Quatre barres : trois de même hauteur (25–30 %) et une plus basse (15–20 %), chacune avec ses sujets | ☐ |
| P140 | Forfaits, achat ouvert | Prix et durée viennent du serveur ; **Acheter ce forfait** ouvre la fenêtre d'achat du bon forfait ; « Entreprise ou école » propose **Demander un devis** vers la page Entreprises | ☐ |
| P141 | Forfaits, achat fermé (paiement en ligne **et** manuel désactivés dans *Réglages de paiement*) | Plus de bouton d'achat : chaque forfait propose **Rejoindre la liste d'attente**, qui mène au formulaire ; aucune impasse | ☐ |
| P142 | Envoyer la liste d'attente | « Vous êtes inscrit » ; la demande apparaît côté équipe (messages) avec forfait et date d'examen visés | ☐ |
| P143 | Fonctionnalités avec statut (« Après l'ouverture »), étapes, FAQ, mentions | Le statut s'affiche sous le titre de la fonctionnalité ; les mentions de non-affiliation à Microsoft restent visibles en bas | ☐ |
| P144 | Sur téléphone, défiler après le haut de page | Une barre « Testez-vous en 15 minutes · Essayer gratuitement » reste en bas ; elle disparaît au bandeau de fin | ☐ |

### Écrans de connexion : connexion, lien par e-mail, mot de passe oublié

Tester sur ordinateur **et** sur téléphone, avec un compte apprenant et un compte du personnel (les parcours de sécurité restent ceux de P1 à P40).

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P145 | Ouvrir `/connexion` | Le curseur est déjà dans le champ e-mail ; à droite (ordinateur) un **vrai témoignage** d'ancien et, s'il y en a une, la **prochaine cohorte ouverte** avec un lien vers sa fiche ; aucun faux exemple de progression | ☐ |
| P146 | Se connecter avec un compte apprenant, puis avec un compte du personnel | Apprenant → `/espace` ; personnel → vérification en deux étapes puis `/admin` ; chaque champ a un libellé visible | ☐ |
| P147 | Saisir un mauvais mot de passe pour un compte **existant**, 5 fois de suite | Message d'identifiants incorrects, puis blocage temporaire avec mise en avant de l'envoi du lien par e-mail | ☐ |
| P148 | **Recevoir un lien de connexion par e-mail** (bouton sous « Se connecter ») | Écran « Vérifiez votre boîte mail » avec compte à rebours avant de pouvoir renvoyer ; le code à 6 chiffres reçu ouvre la session ; le lien reçu ouvre `/connexion/lien` puis la session | ☐ |
| P149 | Ouvrir `/connexion/lien` sans jeton, puis avec un jeton déjà utilisé | « Connexion impossible » avec un message clair et un bouton **Retour à la connexion** ; le jeton n'apparaît plus dans la barre d'adresse | ☐ |
| P150 | **Mot de passe oublié ?** puis `/reinitialiser-mot-de-passe` depuis l'e-mail | Même mise en page que la connexion ; confirmation identique que l'adresse existe ou non ; après le changement, retour automatique à la connexion | ☐ |
| P151 | Sur téléphone, avec le bouton Google activé | Aucun défilement horizontal ; le bouton Google s'adapte à la largeur de l'écran ; « Pas encore inscrit ? » mène au catalogue | ☐ |

### Catalogue 2027 : contenus, tarifs et formations

Faire d'abord la mise en ligne décrite dans `docs/product/catalogue-2027-mise-en-oeuvre.md` (contenus restaurés, script SQL exécuté). Comparer chaque page au catalogue du 27 novembre 2026.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P152 | Ouvrir l'accueil | « La data au service de votre métier », chiffres 50+ alumni et 10 places maximum, entreprises des alumni en texte, bloc IA générative ; **aucune** mention « 90 % », PSM I, CAPM, ni citation d'Emmanuel Bouadi | ☐ |
| P153 | Ouvrir `/formations` | Quatre formations : Power BI 150 000, Excel VBA 100 000, Data Analyst 175 000, Prompt engineering 100 000 FCFA ; onglets Data & BI et IA générative (pas d'onglet vide) ; packs 220 000 et 280 000 FCFA ; modalités (60/40, early-bird, 6 inscrits) | ☐ |
| P154 | Ouvrir chaque fiche | Accroche, public, prérequis, objectifs, programme semaine par semaine (ou module par module), livrable, chiffres du catalogue ; Prompt engineering décrit ses trois formats | ☐ |
| P155 | `/coaching` | Trois formules : 120 000, 180 000 et 250 000 FCFA ; plus d'« appel de 20 minutes offert » ni de « 3 places par semaine » ; chaque formule préremplit la demande | ☐ |
| P156 | `/entreprises` | Inter-entreprise, Intra-entreprise, Offre Campus avec leurs prix ; programmes types avec prix indicatifs ; un clic sur « Demander ce programme » présélectionne le besoin (dont « Prompt engineering (IA générative) ») ; l'envoi du formulaire fonctionne pour chaque besoin | ☐ |
| P157 | `/simulateur-pl-300` | Un seul forfait à 35 000 FCFA, 60 jours ; « Acheter ce forfait » ouvre l'achat au bon prix ; plus de forfaits Essentiel / Pro + coaching ; le nombre d'examens blancs affiché est celui réglé par la Direction | ☐ |
| P158 | `/a-propos`, `/alumni`, `/orientation` | Chiffres du catalogue ; fondateur Patrick Lionnel Dooko ; aucun faux témoignage ni promesse d'emploi dans les résultats du quiz | ☐ |
| P159 | Sources de la page d'accueil (« Afficher le code source » ou résultat Google après indexation) | Titre et description du catalogue, téléphone +221 78 862 52 38, **aucune note ni avis** dans les données structurées | ☐ |
| P160 | Une formation sans cohorte ouverte | « Être prévenu » partout ; dès qu'une cohorte est créée, « Candidater » apparaît avec son tarif early-bird tant que sa date limite n'est pas passée | ☐ |
| P161 | Cohorte du 5 janvier 2027 (après le script SQL) | Accueil, catalogue, fiches : « Prochaine cohorte le 5 janvier 2027 · inscriptions jusqu'au 31 décembre 2026 », 10 places, early-bird visible jusqu'au 21 décembre puis tarif normal ; Power BI en premier ; le 1er janvier, plus de « Candidater » | ☐ |
| P162 | Slogan de fin d'année (accueil et catalogue) | « Cette fin d'année, décide d'investir sur toi : booste ta carrière et prends une formation avec nous. » sous le sous-titre ; modifiable dans *Pages du site* | ☐ |
| P163 | Catalogue : packs, formats du Prompt engineering, « Et aussi » | Deux packs, trois formats (particulier, early-bird, entreprise), coaching (3 formules), simulateur (35 000 FCFA), entreprises (tarifs) ; les prix sont ceux saisis dans chaque page | ☐ |
| P164 | Catalogue filtré sur un seul domaine (ex. IA générative) | La carte unique occupe toute la largeur en deux colonnes (description, atouts, faits à gauche ; cohorte, prix, boutons à droite) : pas d'espace vide | ☐ |

### Certificat saisi à la main (personne absente de la base)

À utiliser pour une cohorte terminée dont les apprenants ne sont pas en base avec la formation « terminée ». Profil **Pédagogie** ou **Direction** (droit de dérogation) ; l'Admission, la Finance et le Formateur ne voient pas le bouton.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P165 | *Certificats* → **Délivrer un certificat**, puis **Délivrer le certificat** sans rien saisir | Le nom et la formation sont signalés « obligatoires » ; rien n'est créé | ☐ |
| P166 | Saisir un nom, choisir une formation du catalogue (la durée se remplit), une période, des compétences (une par ligne), le formateur, le projet final | Le **texte imprimé** en bas du formulaire se met à jour en direct, comme il sera sur le PDF | ☐ |
| P167 | Délivrer le certificat | Écran de confirmation : numéro, **lien de vérification** (bouton Copier), *Ajouter à LinkedIn*, *Ouvrir la page de vérification*, *Télécharger le PDF* ; **aucun e-mail** n'est parti | ☐ |
| P168 | Fermer, ouvrir l'onglet **Délivrés** | La ligne porte la pastille « Saisi à la main » et la période ; pas de bouton *Renvoyer* (aucun compte) ; *Lien*, *Vérifier*, *PDF*, *LinkedIn* et *Révoquer* fonctionnent | ☐ |
| P169 | Ouvrir le lien de vérification **sans être connecté** | « Certificat authentique », nom, formation, **période de formation**, numéro, compétences, signataire ; aucune donnée de contact ; le PDF se télécharge et porte la période dans sa phrase | ☐ |
| P170 | Délivrer **deux fois** le même nom, la même formation et la même période | Refus : « Un certificat identique existe déjà (numéro) » ; une autre période, ou une révocation préalable, est acceptée | ☐ |
| P171 | Saisir une période incomplète (début seul), une fin avant le début, une date de délivrance future, plus de 6 compétences, un nom avec un caractère non latin (ex. 日本語) | Chaque erreur est signalée sous le champ concerné avant l'envoi | ☐ |
| P172 | **Révoquer** le certificat saisi à la main, recharger la page de vérification | « Certificat révoqué » ; le PDF n'est plus disponible ; la ligne figure dans *Refusés / révoqués* | ☐ |
| P173 | Se connecter avec un profil **Admissions**, **Finance** ou **Formateur** | Pas de bouton *Délivrer un certificat* ; l'appel direct à l'API est refusé (403) | ☐ |
| P174 | *Journal d'audit* | Une ligne « Certificat délivré », marquée **dérogation**, avec « saisie manuelle, sans compte apprenant » et la période | ☐ |

### Modifier un certificat déjà délivré

Pour corriger une erreur (nom mal orthographié, mauvaise période, mauvais type…) sans révoquer ni recréer le certificat : le numéro et le lien de vérification restent ceux déjà partagés, le PDF et la page publique affichent la correction. Profil **Pédagogie** ou **Direction** (droit de dérogation).

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| P175 | *Certificats* → onglet **Délivrés**, sur un certificat saisi à la main avec un nom volontairement faux, **Modifier** | Fenêtre « Modifier le certificat de … » : tous les champs sont préremplis ; le bouton *Enregistrer la correction* reste éteint (« Aucune modification pour l'instant ») | ☐ |
| P176 | Corriger le nom, vérifier le **texte imprimé** en bas, enregistrer | Message « Certificat corrigé » ; la ligne affiche le nouveau nom ; le **numéro est inchangé** | ☐ |
| P177 | Ouvrir le **lien de vérification déjà copié**, puis *Télécharger le PDF* | La page et le PDF affichent le nom corrigé, avec le même numéro et le même QR code | ☐ |
| P178 | Corriger aussi le type (ex. De participation), la période, ajouter « avec honneurs » | Le texte imprimé suit en direct ; après enregistrement, la page publique et le PDF reprennent le titre et la phrase du nouveau type | ☐ |
| P179 | Modifier le certificat d'un apprenant **avec compte** (corriger l'orthographe de son nom) | Enregistré ; le certificat reste rattaché à son espace apprenant et le PDF de son espace affiche la correction | ☐ |
| P180 | Modifier un certificat **déjà envoyé par e-mail** | La fenêtre propose « Renvoyer le certificat corrigé à (adresse) », coché ; sans renvoi, la personne garde l'ancien PDF et un message l'explique | ☐ |
| P181 | Depuis l'onglet **À valider**, cliquer **Modifier** sur un certificat prêt | La correction est possible avant la validation ; le PDF d'aperçu la reprend | ☐ |
| P182 | Rendre le nom identique à celui d'un autre certificat valide (même formation, même période), ou saisir un nom avec un caractère non latin | Refus avec un message clair ; le certificat n'est pas modifié | ☐ |
| P183 | Ouvrir l'onglet **Refusés / révoqués** | Pas de bouton *Modifier* sur un certificat révoqué (et l'appel direct à l'API est refusé, 409) | ☐ |
| P184 | Se connecter avec un profil **Admissions**, **Finance** ou **Formateur** | Pas de bouton *Modifier* ; l'appel direct à l'API est refusé (403) | ☐ |
| P185 | *Journal d'audit* | Une ligne « Certificat corrigé » indiquant ce qui a changé (nom, période…) et qui l'a fait | ☐ |

**Réordonner le programme par glisser-déposer** (éditeur de formation, onglet Programme)

| N° | Étape | Résultat attendu | OK |
|---|---|---|---|
| P186 | Saisir la poignée ⋮⋮ d'une **leçon** et la glisser au-dessus ou au-dessous d'une autre | La leçon change de place ; le bouton *Enregistrer* devient actif ; après enregistrement et rechargement, l'ordre est conservé | ☐ |
| P187 | Glisser une leçon sur l'**en-tête d'un autre module** (replié, vide ou non) | La leçon passe à la fin de ce module ; les deux modules affichent le bon nombre d'éléments | ☐ |
| P188 | Glisser la poignée d'un **module** | Pendant le glisser, tous les modules se replient ; au dépôt le module change de place avec toutes ses leçons | ☐ |
| P189 | Ouvrir **Modifier** sur une leçon qui a 2 ressources ou plus, glisser une ressource par sa poignée | L'ordre des ressources change ; les champs (nom, lien) restent saisissables et ne démarrent pas de glisser | ☐ |
| P190 | Au clavier : Tab jusqu'à une poignée, Espace, flèche bas, Espace | L'élément descend d'un cran (Échap annule) ; un lecteur d'écran annonce les déplacements en français | ☐ |
| P191 | Les boutons ▲▼ de chaque ligne | Fonctionnent comme avant | ☐ |
| P192 | Sur téléphone, glisser une leçon par sa poignée | Le glisser démarre sans faire défiler la page ; un simple appui n'a aucun effet | ☐ |
| P193 | Dans une **proposition** de formateur (Mon espace), réordonner modules et leçons | Possible ; déposer une leçon sur un autre module est sans effet (non géré par les propositions) | ☐ |

**Travaux à rendre : réglages dans le programme** (lot T1)

| N° | Étape | Résultat attendu | OK |
|---|---|---|---|
| P194 | Dans l'éditeur, changer le **type** d'une leçon en *Travail à rendre* | Un cadre *Travail à rendre* apparaît : nom (TP / Exercice / Pratique), délai, case *Obligatoire* ; la ligne affiche « TP · Sans échéance · facultatif » | ☐ |
| P195 | Régler 3 jours, cocher *Obligatoire*, enregistrer, recharger | La ligne affiche « TP · 3 jours · obligatoire » ; les réglages sont conservés | ☐ |
| P196 | Saisir une durée sans unité, ou 721 heures, ou 181 jours | Refus clair avant l'envoi (et le serveur refuse aussi) | ☐ |
| P197 | Créer 4 travaux dans un même module, puis ouvrir une 5e leçon | Le type *Travail à rendre* n'est plus proposé ; le serveur refuse aussi un 5e | ☐ |
| P198 | Remettre la leçon en *Vidéo* et enregistrer | Les réglages du travail disparaissent | ☐ |
| P199 | Ouvrir l'**aperçu apprenant** du programme | Le travail figure dans la liste (icône presse-papiers) ; sa page explique que l'apprenant l'ouvre et le rend lui-même, rien n'est actif dans l'aperçu | ☐ |
| P200 | Dans une **proposition** de formateur | Le type *Travail à rendre* n'est pas proposé ; les réglages d'un travail en ligne sont en lecture seule | ☐ |

**Travaux à rendre : espace apprenant** (lot T2 ; avec un apprenant inscrit à une cohorte ouverte, dans un programme qui contient un TP obligatoire de 3 jours)

| N° | Étape | Résultat attendu | OK |
|---|---|---|---|
| P201 | Ouvrir la leçon du travail **sans** cliquer sur « Commencer » | Le type (TP), « Obligatoire », « Vous aurez 3 jours… à partir du moment où vous l'ouvrez » ; les onglets Ressources et Description disent que les consignes viennent après l'ouverture | ☐ |
| P202 | Cliquer sur **Commencer le travail** | Statut « En cours », « Il vous reste 2 j 23 h », date limite affichée ; consignes et ressources visibles. Recharger : le délai n'est pas reparti de zéro | ☐ |
| P203 | Ajouter un fichier `.html` ou `.exe` | Refusé avec un message clair, rien n'est envoyé | ☐ |
| P204 | Ajouter un PDF ou un Excel, puis le **retirer** | Il apparaît avec sa taille et un lien de téléchargement, puis disparaît | ☐ |
| P205 | Essayer d'ajouter plus de 10 fichiers, ou un fichier de plus de 25 Mo | Refus clair | ☐ |
| P206 | Sans fichier, le bouton **Rendre le travail** | Désactivé, avec l'explication | ☐ |
| P207 | Ajouter un fichier, écrire un mot, **Rendre le travail** | Statut « Rendu, en attente de correction » ; le rendu (fichier, note, date) est listé, plus aucun ajout possible ; la leçon est cochée dans le programme | ☐ |
| P208 | Cas d'un TP **obligatoire** : le module suivant | Il reste fermé tant que le TP n'est pas rendu, et s'ouvre dès qu'il l'est (les autres leçons du module étant terminées) | ☐ |
| P209 | Cas d'un TP **facultatif** | Il ne bloque jamais le module suivant et ne compte pas dans le pourcentage | ☐ |
| P210 | Laisser passer le délai (en base : reculer l'échéance) puis rendre | « Délai dépassé… vous pouvez encore rendre » ; le rendu est accepté et marqué **En retard** | ☐ |
| P211 | « Marquer comme terminée » sur la page d'un travail ; sur téléphone, le bouton du bas | Grisé (« terminé quand vous le rendez ») ; sur téléphone, le bouton devient « Leçon suivante » | ☐ |
| P212 | Se connecter avec un autre apprenant | Il voit son propre travail (pas commencé), jamais celui du premier | ☐ |
| P213 | Une cohorte pas encore ouverte, ou un accès expiré | Le travail n'est pas accessible (message du serveur) | ☐ |

**Travaux à rendre : correction par l'équipe** (lot T3 ; avec un compte administrateur ou le formateur de la cohorte, après qu'un apprenant a rendu un travail)

| N° | Étape | Résultat attendu | OK |
|---|---|---|---|
| P214 | Suivi d'une session, onglet **Travaux** | La file « À corriger (n) » liste les rendus, le plus ancien en tête : apprenant, type, leçon, module, date, badge « En retard » si besoin | ☐ |
| P215 | Cliquer sur un rendu | Les fichiers (lien de téléchargement valable 15 minutes), le mot de l'apprenant et l'historique des reprises s'affichent ; jamais un brouillon de reprise en cours | ☐ |
| P216 | Choisir **Demander une reprise** sans rien écrire, enregistrer | Refus : « Indiquez à l'apprenant ce qu'il doit corriger » | ☐ |
| P217 | Demander une reprise avec un commentaire | Le travail passe dans « À reprendre » ; chez l'apprenant : statut « À reprendre », le commentaire est visible, un nouveau dépôt est possible, la leçon reste cochée et le module suivant reste ouvert | ☐ |
| P218 | L'apprenant dépose une reprise et la rend | Le travail revient dans « À corriger », avec « Reprise n° 1 » ; l'ancien rendu et son commentaire restent consultables | ☐ |
| P219 | **Valider** (commentaire facultatif) | Statut « Validé » des deux côtés ; l'apprenant ne peut plus rien modifier | ☐ |
| P220 | Corriger deux fois le même rendu (deux onglets) | La seconde décision est refusée (« déjà corrigé ») | ☐ |
| P221 | Se connecter avec un formateur à qui la cohorte n'est **pas** confiée | Il ne voit ni la file ni les rendus (accès refusé) | ☐ |
| P222 | Le **tableau de bord** et la pastille *Sessions* | Un compteur « Travaux à corriger » apparaît et tombe à zéro une fois tout corrigé | ☐ |
| P223 | Journal d'audit | Une ligne « Travail à rendre corrigé » par décision, avec l'apprenant et le travail | ☐ |

**Travaux à rendre : e-mails** (lot T4 ; boîte de recette ou adresse de redirection configurée sur staging)

| N° | Étape | Résultat attendu | OK |
|---|---|---|---|
| P224 | Corriger un travail : **Valider** | L'apprenant reçoit « Travail validé — … » avec le commentaire (s'il y en a) et un bouton vers le travail | ☐ |
| P225 | Corriger un travail : **Demander une reprise** avec un commentaire | L'apprenant reçoit « Reprise demandée — … » avec le commentaire cité et le bouton « Déposer ma reprise » | ☐ |
| P226 | Tenter une décision refusée (reprise sans commentaire) | Aucun e-mail n'est envoyé | ☐ |
| P227 | Ouvrir un travail avec un délai de 3 jours, puis avancer l'échéance à moins de 24 h (base de recette) | À l'heure suivante (entre 8 h et 20 h) l'apprenant reçoit « Il vous reste moins de 24 h » ; aucun second rappel les heures suivantes | ☐ |
| P228 | Même chose avec un délai de 24 h ou moins | Aucun rappel (le travail vient d'être ouvert) | ☐ |
| P229 | Travail déjà rendu, ou compte désactivé, échéance proche | Aucun rappel | ☐ |
| P230 | Avec des travaux en attente, au matin (7 h 30) | Le formateur de la session reçoit « n travaux à corriger » avec le détail par session et le lien vers l'onglet Travaux ; un seul message par jour | ☐ |
| P231 | Plus rien à corriger | Aucun résumé n'est envoyé | ☐ |
| P232 | Session sans formateur confié | Le résumé va aux comptes qui voient toutes les cohortes | ☐ |

#### Travaux : règle de certificat et propositions de formateur

| # | Étapes | Résultat attendu | OK / KO |
|---|--------|------------------|---------|
| P233 | Éditeur du programme, bloc Certificat : repérer la case « Travaux obligatoires validés par le formateur » | Décochée par défaut sur une formation existante ; enregistrer puis recharger conserve le choix | ☐ |
| P234 | Case décochée : un apprenant rend son travail obligatoire (le reste des conditions est rempli) | Le certificat passe « à valider » sans attendre la correction | ☐ |
| P235 | Case cochée : même situation, travail rendu mais pas corrigé | Condition « Travaux validés » à 0 / 1 sur l'espace Évaluations de l'apprenant ; pas de certificat | ☐ |
| P236 | Case cochée : le formateur demande une reprise | La condition reste non remplie ; le suivi ne propose pas de certificat | ☐ |
| P237 | Case cochée : l'apprenant redépose, le formateur valide | Condition à 1 / 1, certificat « à valider » aussitôt | ☐ |
| P238 | Case cochée : un travail facultatif est rendu ou non | Il n'entre jamais dans le compte « Travaux validés » | ☐ |
| P239 | Connecté en formateur, proposer une modification d'un programme : ajouter un travail à rendre (genre, délai, obligatoire) | Accepté ; la proposition montre « Travail à rendre », le genre, le délai et le caractère obligatoire | ☐ |
| P240 | Soumettre, puis approuver côté pédagogie | Le travail apparaît dans le programme en brouillon, réglages conservés ; la pédagogie le publie | ☐ |
| P241 | Dans une proposition, ouvrir un travail déjà en ligne | Type et réglages grisés avec la mention « déjà en ligne » ; le titre et la consigne restent modifiables | ☐ |
| P242 | Dans une proposition, convertir une leçon en ligne en « Travail à rendre » | Option indisponible ; réponse du serveur « seule une nouvelle leçon peut être un travail à rendre » si forcé | ☐ |
| P243 | Dans une proposition, ajouter un 5e travail dans un même module | Refusé : 4 travaux au maximum par module | ☐ |

### Session : déconnexion après 15 minutes d'inactivité

Pour le personnel **et** les apprenants. Jeton d'accès de 5 minutes, session renouvelée tant que la personne est active, fermée après 15 minutes sans action.

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| SES1 | Se connecter, laisser la page ouverte **sans toucher** à la souris ni au clavier pendant 13 minutes | Une fenêtre **« Toujours là ? »** apparaît avec un compte à rebours de 2 minutes | ☐ |
| SES2 | Cliquer sur **Rester connecté** (ou bouger la souris) | La fenêtre se ferme, la session continue, rien n'est perdu | ☐ |
| SES3 | Laisser la fenêtre ouverte jusqu'à la fin du compte à rebours | Déconnexion ; la page de connexion affiche « Vous avez été déconnecté après 15 minutes d'inactivité… » | ☐ |
| SES4 | Travailler normalement pendant plus de 30 minutes (naviguer, cliquer) | **Aucune** déconnexion ni fenêtre d'avertissement : la session se renouvelle toute seule | ☐ |
| SES5 | Apprenant : regarder une vidéo de cours plus de 15 minutes sans toucher à rien | Pas de déconnexion : une vidéo ou un audio en lecture compte comme une activité | ☐ |
| SES6 | Fermer l'onglet, revenir **après plus de 15 minutes**, rouvrir le site | La session n'est plus ouverte : écran de connexion (pas de reconnexion silencieuse) | ☐ |
| SES7 | Fermer l'onglet, revenir **après moins de 10 minutes** | Reconnecté sans ressaisir le mot de passe | ☐ |
| SES8 | Deux onglets ouverts : travailler dans l'un pendant 20 minutes, ne rien faire dans l'autre | Aucun des deux n'est déconnecté (l'activité est partagée entre onglets) | ☐ |
| SES9 | Ordinateur mis en veille plus de 15 minutes puis réveillé | Déconnecté dès le réveil (la veille compte comme inactivité) | ☐ |
| SES10 | Équipe technique : session de la base (`auth_sessions.expires_at`) | Toujours au plus 15 minutes après `last_used_at`, quelle que soit la variable `JWT_EXPIRATION` ou `AUTH_REFRESH_*` | ☐ |

### Espace apprenant

| # | Étapes | Résultat attendu | OK / KO |
|---|---|---|:-:|
| 42 | **Mon espace** : reprise de leçon, « À faire » (cliquable), prochains lives | Les éléments pointent vers la bonne page ; une formation certifiée ne génère plus de tâche | ☐ |
| 43 | **Leçon** : onglets Ressources, Description, **Mes notes** (écrire, recharger la page, se reconnecter sur un autre navigateur) | Les notes sont conservées | ☐ |
| 44 | **Leçon** : poser une question à l'équipe | Visible côté Formateur, la réponse arrive en notification | ☐ |
| 45 | **Économie de données** et **Audio seul** | La vidéo se remplace par l'audio / une image fixe, le choix est mémorisé | ☐ |
| 46 | **Évaluations** : quiz avec chronomètre, quitter et reprendre ; tentative ratée puis réussie | Reprise sans perte ; correction affichée | ☐ |
| 47 | **Calendrier & lives** : ajouter un live à son agenda (.ics) | Fichier téléchargé, importable | ☐ |
| 48 | **Ressources** | Les fichiers des leçons s'ouvrent | ☐ |
| 49 | **Communauté** : publier, répondre (un niveau), supprimer son message | Les autres apprenants de la même formation le voient ; le nom public est lisible | ☐ |
| 50 | **Hors ligne** : télécharger une vidéo **hébergée**, couper le réseau, la lire | La vidéo se lit sans connexion ; les vidéos YouTube/Vimeo expliquent pourquoi elles ne sont pas disponibles | ☐ |
| 51 | **Mes paiements** : échéances, télécharger un reçu PDF, payer une échéance en attente | PDF correct ; le lien de paiement s'ouvre | ☐ |
| 52 | **Certificats** : télécharger le PDF, copier le lien de vérification, bouton LinkedIn | PDF avec QR ; lien valide | ☐ |
| 53 | **Mon profil** : modifier les informations et le mot de passe | Enregistré ; l'ancien mot de passe ne marche plus | ☐ |
| 54 | **Cloche** de notifications | Les nouveaux événements apparaissent, marqués lus après ouverture | ☐ |
| 55 | Téléphone : barre d'onglets du bas, lecteur de leçon, panneau Programme | Utilisable au pouce, sans débordement | ☐ |

## 4. Avant d'ouvrir à d'autres testeurs

Rappel (équipe technique) : le staging est joignable depuis Internet. La double authentification protège le back-office, mais l'accès au site peut encore être limité (liste d'adresses autorisées ou authentification de base) tant que la recette dure ; ne pas y charger de données réelles.

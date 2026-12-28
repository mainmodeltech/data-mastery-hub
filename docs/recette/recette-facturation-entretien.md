# Recette — pièces comptables et entretien de 15 minutes

À dérouler sur le staging avant la mise en production. Remplacez `<STAGING>` par l'adresse du site de staging.

## 0. Préparation (une fois)

- **E-mails** : dans Dokploy (staging, backend), renseigner `MAIL_REDIRECT_TO` avec une adresse de test. Tous les e-mails y arrivent, l'adresse d'origine est rappelée dans l'objet. Aucun vrai candidat n'est contacté.
- **Documents de test** : les PDF portent le vrai NINEA et le vrai RCCM. Ne les transmettez à personne.
- **Données** : une formation publiée avec un prix, une session ouverte à venir. Uniquement des noms et des adresses fictifs.
- **Comptes** : deux comptes back-office (Direction ou Finance). Un paiement saisi, ou un remboursement demandé, doit être validé par une autre personne.
- **Agenda** : vérifier que la page de réservation Brevo crée bien un lien Google Meet (l'e-mail l'annonce).

## 1. Candidature et entretien

| N° | Étapes | Résultat attendu |
|---|---|---|
| E1 | Candidater depuis le site à une session ouverte | Écran « Inscription envoyée » avec le bouton **Réserver mon entretien** ; e-mail « Candidature reçue : réservez votre entretien de 15 minutes » ; aucun paiement demandé |
| E2 | Cliquer sur le bouton de l'e-mail | La page de réservation Brevo s'ouvre et un créneau peut être pris |
| E3 | Back-office → **Candidatures** → ouvrir la fiche | Section « Entretien (15 min) » : « Invitation envoyée le … » |
| E4 | **Créneau réservé** | Statut « Créneau réservé » ; plus de relance |
| E5 | **Entretien fait**, saisir un compte rendu, **Enregistrer** | Statut « Fait le … par … » avec le compte rendu |
| E6 | Sur une autre candidature, **Renvoyer l'invitation** | Nouvel e-mail |
| E7 | Sur une candidature sans entretien, **Accepter** | L'acceptation fonctionne : l'entretien ne bloque rien |
| E8 | Inviter une candidature et ne rien noter ; attendre 2 à 3 jours | Une seule relance, à 10 h (heure de Dakar), visible dans le **Journal d'e-mails** |
| E9 | Saisir une inscription à la main | Pas d'e-mail automatique ; le bouton **Envoyer l'invitation** est disponible |

## 2. Proforma à l'acceptation

| N° | Étapes | Résultat attendu |
|---|---|---|
| P1 | **Accepter** une candidature (particulier, 2 échéances) | E-mail avec le lien de paiement et la proforma `PRO-2026-…` en pièce jointe |
| P2 | Vérifier le PDF | Nom, formation, session, montant, échéances, validité de 30 jours |
| P3 | Ouvrir le lien de paiement → **Télécharger la proforma** | Même document |
| P4 | Fiche candidat → **Voir la proforma**, puis **Envoyer la proforma** | Téléchargement, puis nouvel e-mail avec le même numéro |
| P5 | Accepter une candidature avec payeur « Entreprise » | La proforma est au nom de l'entreprise |

## 3. Facture et reçu à chaque paiement

| N° | Étapes | Résultat attendu |
|---|---|---|
| F1 | Sur le lien de paiement, **J'ai payé — déclarer mon paiement** ; puis back-office → **Paiements** → **Confirmer** (acompte) | E-mail avec la facture `FAC-2026-…` et le reçu `REC-2026-…` |
| F2 | Vérifier les deux PDF | Montant de l'acompte seulement, moyen et référence du paiement, mentions légales |
| F3 | Payer et confirmer le solde | Une seconde facture et un second reçu, numéros suivants |
| F4 | Lien de paiement → **Télécharger la facture** | La facture s'ouvre |
| F5 | Back-office → **Factures** | Les deux factures apparaissent ; **Envoyer** les renvoie |

## 4. Avoir

| N° | Étapes | Résultat attendu |
|---|---|---|
| A1 | **Factures** → **Avoir**, montant partiel, motif | Avoir `AV-2026-…` listé sous la facture ; téléchargement et envoi possibles |
| A2 | **Avoir** pour le reste | La facture passe « annulée » mais reste consultable |
| A3 | **Paiements** → **Rembourser** un paiement facturé ; second compte : **Valider le remboursement** | L'avoir est créé automatiquement |
| A4 | Annuler une inscription | Aucun avoir automatique : il se crée depuis **Factures** |

## 5. Coaching

| N° | Étapes | Résultat attendu |
|---|---|---|
| C1 | Faire une demande sur `<STAGING>/coaching/demande` ; back-office → **Coaching** → **Valider et envoyer le lien** | E-mail avec le lien de paiement et la proforma |
| C2 | Payer via le lien, puis **Confirmer le paiement** | E-mail avec la facture et le reçu |
| C3 | Sur la demande payée, **Envoyer facture et reçu** | Mêmes numéros renvoyés, pas de doublon |
| C4 | **Factures** | La ligne indique « Coaching » |

## 6. Simulateur

| N° | Étapes | Résultat attendu |
|---|---|---|
| S1 | Avec un compte apprenant, acheter un forfait (paiement manuel) ; back-office → **Simulateur** → **Commandes** → **Confirmer** | E-mail avec la facture et le reçu (pas de proforma) |
| S2 | Sur la commande payée, **Envoyer facture et reçu** | Mêmes numéros, pas de doublon |
| S3 | **Factures** | La ligne indique « Simulateur » |

## 7. Non-régression

| N° | Étapes | Résultat attendu |
|---|---|---|
| N1 | Se connecter (back-office et apprenant) | Connexion normale |
| N2 | Parcourir Candidatures, Paiements, Factures, Coaching, Simulateur | Aucune page « Oups » |
| N3 | **Journal d'e-mails** | Aucun envoi en échec |

## Réglages (Dokploy, backend)

| Variable | Défaut | Effet |
|---|---|---|
| `APP_INVOICE_AUTO` | `true` | `false` coupe l'envoi automatique des pièces |
| `INTERVIEW_BOOKING_URL` | page Brevo | Vide : aucune invitation |
| `MAIL_REDIRECT_TO` | vide | **Staging uniquement**, jamais en production |

## Compte rendu

Une ligne par anomalie : numéro du test, page, ce que vous avez fait, attendu, obtenu, capture, heure.

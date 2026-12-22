# Devis et factures d'Helioso : le modèle dans Tiime

*Version du 22 décembre 2026. Document de travail de l'utilisateur, à faire valider par son comptable.*

Les devis et les factures se font dans **Tiime**, l'outil de facturation de l'utilisateur. C'est une plateforme agréée de facturation électronique, et elle dépose les factures des clients publics sur Chorus Pro. Ce document dit **quoi régler une fois dans Tiime**, et **quels textes y coller**. Il reprend les [CGV](https://www.helioso.com/cgv) du site.

> Ce dépôt peut être public : **aucun prix, aucun client, aucune adresse postale ici**. Les prix vivent dans le catalogue de Tiime. L'adresse est celle des mentions légales du site.

---

## 1. Réglages de l'entreprise (une fois)

Dans Tiime : paramètres de l'entreprise, puis paramètres de facturation.

| Champ | À saisir |
|---|---|
| Nom | **Hugues Ricour EI**. La mention « EI » ou « entrepreneur individuel » est obligatoire sur les devis et factures d'un entrepreneur individuel |
| Nom commercial | **Helioso** |
| Adresse | L'adresse légale, la même que sur la page Mentions légales du site |
| SIRET | Celui de l'établissement Helioso (SIREN 933 662 553) |
| E-mail | contact@helioso.com |
| Site | www.helioso.com |
| Logo | `src/assets/img/brand/LogoNew_Helioso_v1.png` |
| TVA | **Franchise en base** : pas de TVA, avec la mention de l'article 293 B (voir le §4) |
| IBAN | Le compte professionnel |
| Numérotation | Automatique, chronologique, **sans trou** : `D-2027-001` pour les devis, `F-2027-001` pour les factures (ou le format par défaut de Tiime, s'il est continu) |
| Validité des devis | **3 mois** (CGV, article 3) |
| Échéance des factures | **30 jours** après la date d'émission (CGV, article 5) |

---

## 2. Le catalogue d'articles (une fois)

Un article par offre. Le **prix est saisi dans Tiime seulement**. La description s'affiche sur le devis : elle dit ce qui est vendu.

| Article | Unité | Description (à coller dans Tiime) |
|---|---|---|
| Licence annuelle Helioso Orbit | an | Licence d'utilisation du business game Helioso Orbit pour un an, sans reconduction tacite : tous les chapitres, l'écran et la fiche de l'animateur, le guide d'animation, les mises à jour. Pour l'établissement ou le service et le nombre d'apprenants indiqués sur ce devis. Accès par code de licence. |
| Séminaire Helioso Orbit | séance | Séance du business game Helioso Orbit animée par Hugues Ricour (3 heures environ), sur place ou à distance, pour le nombre de participants indiqué. Comprend la préparation et le débrief. |
| Formation « Enseigner avec l'IA » | jour | Formation des enseignants à l'intégration de l'IA dans leurs cours et leurs évaluations, en une journée ou deux demi-journées, avec le kit d'activités (mini-jeux, fiches, grilles d'évaluation). |
| Conférence | intervention | Conférence de Hugues Ricour : engagement client et gamification. Durée et format indiqués sur ce devis. |
| Conseil et mentoring | jour (ou heure) | Mission de conseil ou de mentoring, selon le périmètre et le calendrier indiqués sur ce devis. |
| Frais de déplacement | forfait | Déplacement et, s'il y a lieu, hébergement pour la séance sur place. |

**Sur chaque ligne d'un devis**, préciser aussi :
- **licence** : le nom de l'établissement ou du service, le nombre d'apprenants, la date de début (sinon, la date d'envoi du code) ;
- **séance ou formation** : la date, le lieu, ou « à distance ».

---

## 3. Champs à remplir pour chaque client

- Nom ou raison sociale, adresse de facturation.
- **SIREN du client** : obligatoire sur les factures depuis la réforme de la facturation électronique. Pour un établissement public, c'est son SIRET dans Chorus Pro.
- **Nature de l'opération** : *prestation de services* (licence, séance, formation et conseil le sont tous).
- **Clients publics** : numéro d'engagement (ou de bon de commande) et code service, s'il y en a un. Les reporter sur la facture, sinon Chorus Pro la rejette. La page devis du site les demande.

---

## 4. Textes de pied de page

### Devis (français)

> TVA non applicable, art. 293 B du CGI.
> Devis valable 3 mois. Facture payable par virement à 30 jours, sans acompte. Licence d'un an, sans reconduction tacite.
> Vente soumise aux conditions générales de vente : www.helioso.com/cgv
> Bon pour accord : date, nom, signature et cachet du client, ou bon de commande reprenant ce devis.

### Facture (français)

> TVA non applicable, art. 293 B du CGI.
> Paiement par virement à 30 jours à compter de la date de la facture. Pas d'escompte pour paiement anticipé.
> En cas de retard : pénalités égales à trois fois le taux d'intérêt légal, et indemnité forfaitaire pour frais de recouvrement de 40 € (art. L. 441-10 et D. 441-5 du code de commerce).
> Conditions générales de vente : www.helioso.com/cgv

### Devis et facture (anglais, client français qui le demande)

> VAT not applicable, article 293 B of the French General Tax Code.
> Payable by bank transfer within 30 days of the invoice date. No discount for early payment. Late payment: penalties of three times the French statutory interest rate and a fixed recovery fee of €40.
> Terms of sale: www.helioso.com/en/terms-of-sale

---

## 5. Le parcours d'une vente

1. **Demande** : par la page www.helioso.com/devis (arrive sur contact@helioso.com) ou par e-mail.
2. **Devis** : créé dans Tiime à partir du catalogue, envoyé **sous 3 jours ouvrés**.
3. **Commande** : devis signé ou bon de commande. Le devis passe en « accepté » dans Tiime ; confirmer par e-mail.
4. **Livraison** :
   - **licence** : créer le code de licence et l'envoyer par e-mail (à la main jusqu'au code automatique, O-6 et L4-6) ;
   - **séance, formation** : la réaliser.
5. **Facture** : transformer le devis en facture dans Tiime. Une licence se facture à la commande ; une séance après sa réalisation. Tiime l'envoie, et la dépose sur Chorus Pro pour un client public.
6. **Paiement** : suivre l'échéance à 30 jours dans Tiime ; relancer à l'échéance. Après une relance restée 15 jours sans effet, l'accès à la licence peut être suspendu (CGV, article 5).
7. **Renouvellement** : environ un mois avant la fin d'une licence, envoyer un devis de renouvellement.

### E-mail d'envoi du devis (modèle)

> Bonjour,
>
> Voici notre devis pour [l'offre] destinée à [établissement]. Il est valable 3 mois.
> Pour commander, il suffit de nous renvoyer le devis signé, ou votre bon de commande (avec le numéro d'engagement et le code service pour un établissement public).
>
> Je reste disponible pour en parler, ou pour une démonstration d'Helioso Orbit.
>
> Bien cordialement,
> Hugues Ricour, Helioso
> contact@helioso.com · www.helioso.com

### E-mail de confirmation d'une licence (modèle)

> Bonjour,
>
> Merci pour votre commande. Voici votre code de licence Helioso Orbit : **[CODE]**
> Il est valable jusqu'au [date de fin] pour [établissement], et ne doit pas être communiqué hors de l'établissement.
> Pour commencer : [orbit.helioso.com](https://orbit.helioso.com), puis saisir le code à la fin du chapitre gratuit.
>
> La facture suit, payable par virement à 30 jours.
>
> Bien cordialement,
> Hugues Ricour, Helioso

---

## 6. Clients hors de France (Helioso Singapour)

Les CGV disent que les clients établis hors de France sont facturés par **Helioso, enregistrée à Singapour (UEN 53428687M)**. Tiime ne sert qu'à l'entreprise individuelle française. Les devis et factures de Singapour se font donc **avec l'outil de l'entité de Singapour**, avec :

- en en-tête : Helioso, l'adresse de l'entité, l'UEN ;
- la devise (euro ou dollar de Singapour) et la TVA locale (GST) selon la situation de l'entité ;
- le droit applicable et la juridiction (CGV, article 13 : à préciser sur le devis, avec le juriste) ;
- le renvoi aux CGV en anglais : www.helioso.com/en/terms-of-sale.

---

## 7. À vérifier avec le comptable

- La forme exacte du nom (« Hugues Ricour EI » et le nom commercial Helioso), et la mention RNE ou RCS éventuelle.
- La numérotation de Tiime, et le passage aux factures électroniques : réception obligatoire pour toutes les entreprises depuis le 1er septembre 2026, émission obligatoire pour les micro-entreprises à partir du 1er septembre 2027.
- Le suivi du **seuil de la franchise de TVA** : le dépasser change les prix et les factures (CGV, article 4).
- Pour le premier client public : faut-il en plus un compte Chorus Pro au nom de l'entreprise (gratuit), ou Tiime suffit-il ?

# État Loi 25 — REVERS CANADA (compassion-connect)

> 2026-12-29 · Voir [la revue v2](AUDIT-V2.md) pour les nouvelles demandes, les preuves et les validations en attente. Les entrées suivantes sont historiques.
Mis à jour le 2026-12-11. Signé Taktak. Source de l'exigence : ordre de Matt du 2026-12-06 (« Loi 25 pour tous les sites actifs »), consigné dans le journal Drive du 2026-12-07. Cet état porte sur le **code de `main`** : l'application n'est pas en ligne (`docs/BLOCAGES.md`).

| Exigence | État | Preuve |
| --- | --- | --- |
| Politique de confidentialité en français et en anglais | **Fait** | `src/routes/privacy.tsx` (suit la langue choisie) |
| Accessible sur toutes les pages | **Fait** | Lien dans le pied de page commun (`SiteChrome.tsx`), libellé traduit |
| Responsable nommé : Pierre Lévesque | **Fait** | `PRIVACY_OFFICER` dans `privacy.tsx` |
| Rien ne se charge avant le consentement | **Fait, sans bannière** | Aucun outil de mesure, aucune publicité, aucun témoin de suivi dans `src` (test `tests/loi25.test.ts`). Seuls le choix de langue, la session et un témoin d'affichage du menu (`ui/sidebar.tsx`, aucun suivi) sont conservés dans le navigateur. Une bannière deviendra obligatoire si un outil de suivi est ajouté. |
| Aucune collecte sans finalité déclarée | **Fait** | Chaque catégorie (compte, collecte, pièces d'identité, dons, consentements, messages, adresse IP) a sa finalité dans la politique |
| Communication hors Québec déclarée | **Fait** | Stripe, Cloudflare Turnstile, fournisseur de courriel, TAKATAK (si connexion TAKATAK) |
| Droits d'accès, rectification, suppression, retrait du consentement | **Par demande** | Sujet « privacy » au formulaire de contact (`contact.functions.ts`, migration `supabase/contact-privacy-topic.sql`). Pas de libre-service dans le tableau de bord. |
| Formulaires conformes | **Partiel** | Formulaire de contact : finalité indiquée. À faire : mention courte et lien vers la politique sous chaque formulaire (inscription, don, demande d'aide). |

## Reste à faire

1. **Validation juridique du texte** (B-05) : la politique décrit ce que le code fait, mais aucun conseiller ne l'a relue. Les durées de conservation ne sont pas chiffrées, faute de décision.
2. **Coordonnées directes du responsable** : aucun courriel ni adresse postale dans les notes ; la politique renvoie au formulaire de contact. À fournir par Matt.
3. **Fournisseur de courriel** : à nommer dans la politique quand le SMTP sera configuré.
4. **Libre-service** : export et suppression du compte depuis le tableau de bord.
5. **Espagnol** : l'ordre du 2026-12-06 demande un sélecteur français/anglais/espagnol avec l'essentiel traduit. Le site offre français et anglais ; l'espagnol n'est pas fait.
6. **Conditions d'utilisation** (`terms.tsx`) : encore en anglais seulement et marquées provisoires.
7. Appliquer `supabase/contact-privacy-topic.sql` quand la base REVERS existera (B-02, B-03).

## Mise à jour du 2026-12-11 (soir) — Taktak

Fait sur la branche de la PR #3 (non fusionnée, voir `docs/BLOCAGES.md` B-11) :

| Point | État | Preuve |
| --- | --- | --- |
| Choix de langue français / anglais / espagnol | **Fait** | Sélecteur toujours visible (`SiteChrome.tsx`), langue du navigateur par défaut, choix mémorisé (`i18n.tsx`) |
| Essentiel traduit en espagnol | **Fait pour** la navigation, le pied de page, le formulaire de don, les mentions de collecte et la politique de confidentialité | `i18n.tsx`, `fundraiser.$id.tsx`, `PrivacyNotice.tsx`, `privacy.tsx`. Le reste du site s'affiche en anglais quand l'espagnol est choisi. |
| Mention sous chaque formulaire | **Fait** | `PrivacyNotice` sous l'inscription, le don et le contact (finalité + lien vers la politique). La page de demande d'aide n'a pas de formulaire : elle renvoie au contact. |
| Export en libre-service | **Fait** | Tableau de bord → Sécurité → « Télécharger mes renseignements » (`privacy.functions.ts`, `exportMyData`). Les notes internes et le score de fraude sont exclus ; les pièces d'identité ne sont pas dans le fichier. |
| Suppression en libre-service | **Fait sous forme de demande** | Même section : la demande est inscrite pour le responsable (`requestAccountDeletion`), une seule demande ouverte par compte. Pas d'effacement immédiat : les registres de dons et de versements doivent être conservés. |
| Conditions d'utilisation en français | **Fait** | `terms.tsx` (français et anglais), sans texte provisoire |
| Faux bouton retiré | **Fait** | « Request account review » affichait une confirmation sans rien enregistrer ; remplacé par la section ci-dessus |

Limites :

- **Rien n'est vérifié en direct** : l'application n'est pas en ligne et aucune base n'existe. L'export et la demande de suppression sont vérifiés par les tests de source et la CI (build, typecheck), pas contre une vraie base.
- La demande de suppression dépend de la migration `supabase/contact-privacy-topic.sql`.
- L'espagnol ne couvre pas la page d'accueil, la création de collecte ni le tableau de bord. Le pop-up d'inscription de l'ordre du 2026-12-06 n'existe pas dans ce dépôt : non fait, et aucun montant de rabais n'est noté pour ce projet.
- Les traductions espagnoles n'ont pas été relues par une personne hispanophone.
- Points 1 à 3 de la liste « Reste à faire » ci-dessus toujours ouverts (validation juridique, coordonnées du responsable, fournisseur de courriel).

## Mise à jour du 2026-12-16 — Taktak

Suite du commit `2d01f10` (GPT-6.2, 2026-12-14 : haut de la page d'accueil en trois langues). Toujours sur la branche de la PR #3, non fusionnée.

| Zone | État | Preuve |
| --- | --- | --- |
| Accueil, sous le haut de page | **Fait en français, anglais et espagnol** | `src/lib/copy/home.ts` ; sections, catégories, étapes, confiance, appels à l'action |
| Création de collecte (`/start`) | **Fait en trois langues** | `src/lib/copy/start.ts` : étapes, champs, aide, aperçu, quatre déclarations, messages |
| Tableau de bord | **Fait en trois langues**, sauf la page Vérification | `src/lib/copy/dashboard.ts` : menu, aperçu, mes collectes, dons, notifications, retraits, sécurité, sécurité des versements, modification, nouvelles |
| Noms des catégories | **Traduits à l'affichage** | `categoryLabel` ; la valeur enregistrée reste en anglais |
| Dates | Suivent la langue choisie | `DATE_LOCALE` |

Ces pages étaient en anglais seulement : le français y manquait aussi.

Garde-fous (`tests/i18n-copy.test.ts`) : mêmes clés dans les trois langues, aucun texte vide, aucune phrase anglaise restée dans les pages traduites, valeurs enregistrées inchangées.

Limites :

- **Page Vérification du tableau de bord non traduite** (`dashboard.verification.tsx`) : elle porte le téléversement des pièces d'identité ; laissée telle quelle dans cette passe.
- **Les quatre déclarations légales** sont maintenant affichées dans la langue choisie, mais l'enregistrement ne garde que quatre cases cochées et la version `revers-fundraiser-2026-10`, pas la langue ni le texte vus. Les traductions de ces déclarations doivent être validées avec le reste (B-05, B-11).
- Les messages d'erreur renvoyés par le serveur (validation d'une collecte, retrait refusé) restent en anglais.
- En espagnol, les pages hors de cette liste (parcourir, page d'une collecte hors formulaire de don, connexion, inscription, pages d'information) s'affichent en anglais.
- Aucune traduction espagnole n'a été relue par une personne hispanophone. Le haut de la page d'accueil a été passé au vouvoiement (« usted ») pour s'accorder avec le reste.
- Rien n'a été vu dans un navigateur : vérification par compilation, typecheck et tests seulement.

Constats notés en passant, non corrigés :

- L'accueil affiche douze catégories (`CATEGORY_META`) différentes des douze offertes à la création (`CATEGORIES`).
- La page Sécurité montre à l'utilisateur son « score de fraude », alors que l'export de ses renseignements l'exclut.
- L'aperçu du tableau de bord affichait « Vérification : non commencée » en dur, quel que soit l'état réel ; remplacé par un lien vers la page Vérification.

Vérification du 2026-12-16 : la CI GitHub n'a pas tourné (run 49857395931 refusé avant toute étape : facturation du compte, `docs/BLOCAGES.md` B-01 rouvert). À la place, sur une copie exacte du commit `a54df5c`, avec les versions du fichier de verrouillage téléchargées depuis le registre npm public : `bun run build` réussi, `tsc --noEmit` sans erreur, 57 tests sur 57, 5 tests TLS sous Node, et le serveur compilé répond 200 sur `/`, `/start`, `/privacy`, `/terms`, `/dashboard`, `/contact`, avec `/api/health` = `a54df5c`. Écarts avec la CI : Bun 1.4.4 au lieu de 1.3.2, et aucun affichage en français ou en espagnol vu dans un navigateur.

## Mise à jour du 2026-12-16 (après-midi) — Taktak

Toujours sur la branche de la PR #3, non fusionnée. Page Vérification du tableau de bord **non touchée**.

| Zone | État | Preuve |
| --- | --- | --- |
| Parcourir les collectes | **Trois langues** | `src/lib/copy/public.ts` (`browse`) ; filtres nommés pour les lecteurs d'écran |
| Connexion (mot de passe, code par courriel, code par texto) | **Trois langues** | `public.ts` (`login`) |
| Inscription | **Trois langues**, y compris les messages de validation et les deux cases de consentement | `public.ts` (`signup`) |
| Formulaire de don : validation, consentement, erreurs | **Trois langues** | `public.ts` (`donation`), `fundraiser.$id.tsx` |
| Confirmation et annulation de don | **Trois langues** | `donation.success.tsx`, `donation.cancel.tsx` |
| Messages d'erreur du serveur | **Affichés dans la langue choisie** pour ce qu'un visiteur peut déclencher | `src/lib/copy/errors.ts` : 77 messages. Le texte et la logique du serveur ne changent pas ; un message non listé s'affiche tel que reçu |

Retiré de l'affichage : les indications techniques « (Enable Google in Supabase Auth) » et « (Enable SMS provider in Supabase Auth) » ajoutées aux erreurs de connexion.

Reste en anglais seulement, quelle que soit la langue :

- **Pages d'information à texte fixe**, non traduites dans cette passe : `about`, `help`, `how-it-works`, `categories`, `pricing`, `trust-safety`, `security`, `fundraising-tips`, `donor-protection`, `refund-policy`, `community-guidelines`, `fraud-prevention`, `payout-policy`, `verification-policy`. Six d'entre elles sont des politiques (remboursement, protection des donateurs, versements, vérification, règles de la communauté, prévention de la fraude) : leur traduction doit suivre la validation du texte légal (B-05, B-11).
- **Pages déjà en français et en anglais, sans espagnol** : `for-fathers`, `how-we-help`, `community`, `events`, `housing`, `ventures`, `humanitarian.cuba`, `get-involved`, `get-help`, `contact`.
- Pages secondaires de connexion (`auth.otp`, `auth.sms`, `auth.verify-email`, `auth.verify-phone`, `auth.reset-password`, `auth.callback`), la page d'une collecte hors formulaire de don, les cartes de collecte, le signalement.
- Les messages venant du fournisseur de connexion (mot de passe invalide, etc.) et ceux réservés à l'administration.
- La page Vérification du tableau de bord.

Vérification de l'après-midi du 2026-12-16 : CI GitHub toujours refusée (B-01). Sur une copie exacte du commit `1d3940b` : build réussi, `tsc --noEmit` sans erreur, 61 tests sur 61, 5 tests TLS sous Node, et le serveur compilé répond 200 sur `/`, `/login`, `/signup`, `/start`, `/privacy`, `/terms`, `/donation/cancel`, `/dashboard` et `/browse` (après sa redirection habituelle vers `?sort=newest`), avec `/api/health` = `1d3940b`. Mêmes écarts que le matin : Bun 1.4.4, aucun affichage vu dans un navigateur.

## Mise à jour du 2026-12-16 (12:50) — Taktak

Huit pages d'information à texte fixe sont maintenant en français, anglais et espagnol (`src/lib/copy/info.ts`) : `about`, `help`, `how-it-works`, `categories`, `pricing`, `trust-safety`, `security`, `fundraising-tips`. Traduction fidèle du texte anglais existant. **Les six pages de politiques ne sont pas touchées** (`refund-policy`, `donor-protection`, `payout-policy`, `verification-policy`, `community-guidelines`, `fraud-prevention`) : validation du texte légal par Matt en attente (B-11).

Deux changements de contenu, dans les trois langues :

- Centre d'aide, question sur les frais : la réponse disait « frais de plateforme transparents », ce qui contredisait la page de prix (0 $). Elle dit maintenant qu'il n'y a aucuns frais de plateforme.
- Page Sécurité : le paragraphe destiné aux opérateurs (noms des variables Turnstile, lien vers le tableau de bord Cloudflare) est retiré de la page publique. L'information reste dans `.env.example` et `docs/COOLIFY.md`.

Affirmations traduites telles quelles, **non vérifiées**, à confirmer par Matt avant le lancement (elles existaient déjà en anglais) :

- « Conçu et hébergé au Canada » (`about`) : l'emplacement des serveurs n'est pas établi dans les notes.
- « Une vraie équipe canadienne de confiance et de sécurité » (`about`), et l'examen des signalements « dans un délai de 1 à 3 jours ouvrables » (`trust-safety`).
- « Les donateurs reçoivent un reçu par courriel » (`trust-safety`) : seulement si le SMTP est configuré, et c'est une confirmation de paiement, pas un reçu fiscal.
- « Garantie de sécurité REVERS » (`trust-safety`) : engagement de remboursement « lorsque c'est possible ».
- « Chiffrement au repos » (`security`) et les chiffres de `fundraising-tips` (2 à 3 fois plus de dons, 80 % de l'objectif en deux semaines) : aucune source.
- `security` nomme Supabase pour l'authentification ; à revoir quand la base PostgreSQL sur Coolify sera choisie.

Reste en anglais seulement : les six pages de politiques ; les titres d'onglet et descriptions (`head`) de toutes les pages. Sans espagnol : `for-fathers`, `how-we-help`, `community`, `events`, `housing`, `ventures`, `humanitarian.cuba`, `get-involved`, `get-help`, `contact` (non faites dans cette passe). Pages secondaires de connexion et page Vérification : inchangées.

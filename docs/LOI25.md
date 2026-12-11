# État Loi 25 — REVERS CANADA (compassion-connect)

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

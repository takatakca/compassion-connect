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

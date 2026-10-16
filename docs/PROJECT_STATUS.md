# REVERS CANADA / compassion-connect — État vérifié
Dernière inspection : 2026-10-14.

## Source de vérité
- GitHub privé : `takatakca/compassion-connect`, branche principale `main`.
- Aucun PR ou issue ouverte au moment de l'inspection.
- Dernier CI **confirmé réussi avant les modifications de cette session** : commit `636faf6d9db0477bed22ca668913578cb9464515`, GitHub Actions run `38610876801` (typecheck, build Nitro Node, artefact).
- La compilation des modifications de protection des campagnes doit être revalidée sur le SHA courant.
- Aucun déploiement de cette session vérifié en production; job SSH désactivé en l'absence de configuration `REVERS_ENABLE_AUTO_DEPLOY=true`.

## Produit existant (ne pas repartir de zéro)
- TanStack Start / React 19 / Vite / Nitro (Node SSR); écrans publics, catégories, collectes, pages d'informations, administration, dons et retraits.
- Supabase Auth/RLS et fonctions serveur; Stripe Checkout avec webhook signé; email Resend optionnel.
- Application REVERS indépendante; les services partagés TAKATAK sont une intégration séparée, les dossiers sensibles des pères restent internes à REVERS.
- Le nom public actuellement codé est **REVERS CANADA**; « REVEPERE » cité par le propriétaire n'est pas une autorisation implicite de modifier les domaines de paiement.

## Protections ajoutées au code
- RPC de dons authentifiés et anonymat serveur; événements Stripe obligatoirement signés.
- Client/public homepage : projection des colonnes de campagnes sans adresse électronique ni téléphone de l'organisateur.
- Modification de campagnes via `updateCampaignDetails` avec vérification propriétaire et liste blanche stricte des champs.
- SQL de remédiation versionné et prêt pour **la bonne** base, mais pas exécuté : `supabase/donations-privacy-hotfix.sql`, `supabase/campaign-privacy-hotfix.sql`, `supabase/stripe-event-idempotency-hotfix.sql`.

## Risques restants
- Tant que les scripts SQL ne sont pas exécutés sur l'instance correcte, l'ancienne API Data PostgREST peut exposer les données personnelles.
- Vérifier la règle de décompte des remboursements / retraits, la concordance des événements Stripe, l'idempotence, les emails et les flux de confirmation.
- Domaines, DNS, certificats, secrets, connexion SSH, identité Supabase REVERS, paiements test puis live à établir et contrôler.
- Des parcours affichent des échantillons en mode sans connexion; ils sont étiquetés comme données de démonstration.
- Vérifier accessibilité, localisation français/anglais, ergonomie et tests intégrés, avant « 100 % ».

## Lien vers la suite
Lire `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md` et `PRODUCTION_READINESS.md`.

## Deuxième cycle : modération et états financiers
- Administration : `src/lib/moderation.functions.ts` remplace la modification directe des campagnes par un RPC avec rôle admin vérifié et journal d'audit.
- Dons connectés : `donor_user_id` propagé dans Stripe et stocké sur le don, sans imposer d'identité aux dons invités.
- Demandes de remboursement : propriétaire du don vérifié côté serveur. Le statut `processed` exige le contrôle d'un remboursement **intégral** réalisé dans Stripe.
- Remboursement partiel : ne plus transformer automatiquement l'intégralité du don en statut remboursé; interdire les demandes de retrait pendant une réconciliation partielle.
- Solde : ne plus déduire deux fois les remboursements complets.
- Versements : il n'existe pas encore de prestataire de payouts confirmé; la fonction admin ne peut pas marquer `paid` sans preuve.
- Fichier `supabase/financial-rls-hotfix.sql` à appliquer **uniquement** après identification de la base, pour révoquer les écritures directes sur les tables financières.
- Nouveau contrôle GitHub : démarrer le serveur Node SSR et effectuer des requêtes HTTP sur `/` et `/browse` avant archivage. Son succès doit encore être vérifié sur le SHA courant.

## Résultat du contrôle automatisé
- Date : 2026-10-14 ; dernier commit du code et documents testé : `9688547a21705b504e67332cc904609be73c3f6d`.
- [CI GitHub Actions #38615303445](https://github.com/takatakca/compassion-connect/actions/runs/38615303445) : succès compilation TypeScript/Node, démarrage HTTP SSR, `/`, `/browse`, artefact.
- Job SSH production ignoré : **aucune application externe mise en ligne ni base de données migrée dans cette session**.


## Cycle GitHub confirmé — 2026-10-14, session suivante
- Build SHA `e9170bd9b47f12ff25e2ee70d10c0859c1a4dc63`, GitHub Actions `38622312723`, conclusion **success** : compilation Nitro SSR, TypeScript, tests de paiement, HTTP `/`, `/browse` et `/api/health` avec SHA exact, archivage du bundle.
- `reserve_withdrawal` : réservation SQL transactionnelle et verrouillage de campagne pour ne pas surengager les fonds si deux demandes simultanées arrivent; demandes `pending` désormais comptées dans le solde libre. `supabase/withdrawal-reservation.sql` **non appliqué** à une base.
- Paiement Stripe : défenses contre événements arrivés dans le désordre, annulation d'un retour involontaire au statut payé après remboursement, séparation des remboursements partiels et complets. Tests automatisés ajoutés.
- Point de contrôle `GET /api/health` sans secrets, donnant `status` et `revision` construite avec le SHA Git; nouvelle stratégie de déploiement par staging, sauvegarde du bundle précédent, contrôle de SHA live et rollback.
- L'hébergement et les données réelles ne sont toujours pas vérifiés : **déploiement SSH ignoré**, zéro migration réelle, aucun paiement ou retrait live validé.


## Complément validé : e-mail asynchrone / remboursement
- Nouveau SHA de code `fa77c8ea8ad5d2c09b380879308cbfe37767037f`, [Actions 38622862591](https://github.com/takatakca/compassion-connect/actions/runs/38622862591) : **success**, incluant tests de transition paiement et test HTTP du SHA compilé.
- Complétion de la confirmation e-mail des paiements asynchrones et refus des demandes de remboursement avant capture du don. Les événements rejetés ne consignent plus les métadonnées donateur.
- L'espace Render et les projets Supabase actuellement visibles sont sans service ou projet explicitement lié à compassion-connect. Aucune cible REVERS vérifiée, donc aucun déploiement réel ou modification d'une base de production.


## Dernier commit financier validé — 2026-10-14
- SHA du code `b4dcc3ace3859155bb0bac6124b3584bcb6cd249`, workflow GitHub Actions [38623298207](https://github.com/takatakca/compassion-connect/actions/runs/38623298207) : `success` compilation + TypeScript + tests + HTTP liveness/identité + artefact; `deploy=skipped`.
- Montants dons/pourboires/retraits validés à deux décimales CAD maximum, afin que données et encaissements en cents correspondent. Même protection dans la fonction SQL atomique et un test automatisé.
- Aucune migration sur une base réelle ni publication sur un domaine REVERS n'a été réalisée.


## Cycle 2026-10-14 — vérifications d'identité et documents privés
- Campagne jointe à une vérification : contrôle propriétaire serveur avant insertion.
- Preuve téléversée : chemin entièrement rattaché à l'utilisateur et à la demande; contrôle d'existence, taille et type dans le bucket privé `verification-documents`.
- Admin : lecture de la liste sans chemins Storage, accès temporaire signé (60 s), examen accepté/refusé avec journal d'audit, garde interdisant d'approuver une vérification sans document explicitement approuvé.
- Sécurité : rejets des preuves fictives/absentes ou des dossiers déjà clôturés ; pas de statut KYC privé retourné pour campagne non publiée.
- Régression : tests purs sur chemin de document, MIME et taille; le cycle applicatif [38625233998](https://github.com/takatakca/compassion-connect/actions/runs/38625233998) a réussi.
- Audit SQL lecture seule ajouté : `supabase/read-only-predeploy-audit.sql`; **non exécuté sur une base**, et toutes les migrations réelles restent bloquées sans instance REVERS vérifiée.


## CI finale en anomalie de provisionnement — 2026-10-14
- Dernier commit incluant le code et l'audit SQL `2fe5f680` : workflow `38625412468` **success**.
- Commit uniquement documentaire `5610a94dcd813d83bd31a0f18ac07656cc4583b0` : run `38625674805` **failure avant toute étape** sur deux tentatives ; pas de runner identifié et pas de logs de build. Il ne s'agit pas d'une preuve d'échec TypeScript ou Node, ni d'une preuve de build réussi du dernier SHA.
- Inspecter annotations/quotas/attribution des runners GitHub Actions avant une nouvelle relance. Publication et base réelles inchangées.


## Cycle de sécurité — 15 octobre 2026
- Les politiques KYC historiques autorisaient des UPDATE côté navigateur pouvant falsifier des approbations d'identité ou de documents. Correction versionnée dans `supabase/kyc-profile-privilege-hotfix.sql` et `supabase/schema.sql`, **non appliquée** à une base réelle.
- Révocation des modifications directes sur `profiles`, `verification_requests`, `verification_documents`; lecture propriétaire/admin conservée. Le bucket privé n'accepte les nouveaux objets que pour une demande encore ouverte appartenant à l'utilisateur.
- Les quatre RPC de score antifraude sont maintenant réservées aux administrateurs. Les décisions KYC distinguent statut d'identité et contrôle de l'adresse e-mail; annulation d'approbation et répétition d'actions prises en compte.
- `tests/privilege-policy.test.ts` ajouté ; 23 vérifications statiques exécutées hors CI ont réussi. **Pas de validation TypeScript/build du SHA actuel** du fait de l'incident de runners GitHub Actions.
- `main` au début de la relève : `9b2226051850b3e0e22ae1613b48b44cf93b3cc3`. Dernière CI réellement réussie reste le run `38625412468` sur `2fe5f680`; les runs ultérieurs échouent sans début de job.


## 2026-10-15 — soumission et consentements
- Vérification serveur des champs de collecte avant passage `draft` → `pending`; mises à jour conditionnelles sur l'utilisateur propriétaire et le statut.
- Conservation des quatre consentements avec horodatage et version `revers-fundraiser-2026-10`, dans la même mise à jour atomique que le statut.
- Refus d'approbation administrative lorsqu'aucune preuve complète attribuée à l'organisateur n'est présente.
- Anciennes collectes en attente : parcours de reconsentement depuis le tableau de bord ; aucune approbation automatique.
- Migration `supabase/fundraiser-consent-migration.sql` créée et **non appliquée** à une base réelle.
- Dix vérifications structurelles du code : réussies. Les builds CI récents échouent **avant démarrage du runner** ; aucune compilation du dernier code confirmée.


## 2026-10-16 : corrections webhook et statut de modération
- **Code SHA** `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb`, poussé à `main` sans force-push.
- Sécurisation de l'imputation Stripe CAD : montant principal + pourboire doivent égaler les cents de la session et du PaymentIntent. Webhook signé obligatoire ; discordance renvoie une erreur à retraiter, sans accepter de données non réconciliées.
- Succès arrivé après remboursement partiel/total : vérification du dernier `Charge` de Stripe, protection des états `refunded` et comptabilisation de la charge partiellement remboursée comme réussie avec retrait gelé.
- Administration : drapeau de consentement calculé côté serveur, les déclarations privées sont exclues de la réponse ; approbation proposée uniquement si l'organisateur les a enregistrées.
- **Vérifications réelles** : 12 contrôles structurels GitHub OK ; [Actions 38949654973](https://github.com/takatakca/compassion-connect/actions/runs/38949654973) `failure` avant provisionnement du runner (`steps=[]`), compilation récente **non prouvée**. Production et base SQL non modifiées.


## Correction complémentaire de concurrence Stripe — 2026-10-16
- SHA applicatif `13aaadd4d4cc5ef558c6450c0fa8d778fa433f1c`.
- Lors de `checkout.session.completed`, la mutation de dons ne repose plus sur un `upsert` qui pourrait écraser un remboursement traité par un autre webhook. Les mises à jour sont filtrées par statut encore payable et `refund_status IS NULL`; les nouvelles lignes sont insérées sous contrainte UNIQUE de session.
- Si le même événement est livré en concurrence et que l'insertion perd la course, Stripe doit réessayer; l'état financier gagnant demeure intact.
- `tests/stripe-webhook-concurrency.test.ts` ajouté ; **11 contrôles source/invariants statiques vérifiés**, mais GitHub Actions [38950126897](https://github.com/takatakca/compassion-connect/actions/runs/38950126897) `failure` sans compilation prouvée. Aucun changement de base ou production.

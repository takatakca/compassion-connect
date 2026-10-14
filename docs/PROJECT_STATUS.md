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

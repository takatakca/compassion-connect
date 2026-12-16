# File de tâches — REVERS CANADA

## 2026-12-16 — Taktak : trois langues pour l'accueil, la création de collecte et le tableau de bord
- [x] Revérification en direct ; `2d01f10` (GPT-6.2) conservé.
- [x] Accueil, `/start` et tableau de bord en FR/EN/ES sur la PR #3 (`a54df5c`), 57 tests.
- [x] Vérification hors CI : build, typecheck, tests, démarrage SSR.
- [ ] Matt : facturation GitHub Actions (achat) — B-01 rouvert.
- [ ] Page Vérification du tableau de bord en trois langues.
- [x] Parcourir, connexion, inscription, don et messages d'erreur du serveur en trois langues (`1d3940b`, 61 tests, vérifié hors CI).
- [x] Huit pages d'information non-politiques en trois langues (PR #3, `1ca1eb7`, vérifié hors CI le 2026-12-16).
- [ ] Espagnol des dix pages déjà FR/EN ; titres d'onglet ; pages secondaires de connexion (liste dans `docs/LOI25.md`).
- [ ] Après B-11 seulement : traduire les six pages de politiques.
- [ ] Six pages de politiques : à traduire après validation du texte légal (B-11).
- [ ] Voir FR et ES dans un navigateur.

## 2026-12-11 — Taktak : Loi 25 et constat sur le site en ligne
- [x] Revérification en direct ; blocages B-07, B-08, B-09 inchangés.
- [x] Constat B-10 : `reverscanada.ca` = dépôt `revers-canada-hope` (`/healthz` release `8277e52`).
- [x] PR #3 Loi 25, CI verte, 41 tests.
- [ ] Matt : approuver le texte légal puis fusionner la PR #3 (B-11).
- [ ] Matt : décider B-07 en tenant compte de B-10 (deux applications REVERS).
- [x] Reste Loi 25 fait sur la PR #3 (`587c5f9`, CI verte 48894527840) : espagnol (essentiel), export et demande de suppression, mentions sous les formulaires, conditions en français.
- [ ] Espagnol : accueil, création de collecte, tableau de bord. Pop-up d'inscription : absent du dépôt, aucun rabais noté.

## 2026-12-10 — Taktak : reconfirmation, notes seulement
- [x] Revérifier en direct : `main` `ea98704` CI verte ; `reverscanada.ca` = RêvPÈRE ; `/api/health` 404.
- [x] Analyse d'un concurrent direct : `docs/CONCURRENCE.md` (GoFundMe Canada).
- [ ] Décision de domaine — Matt (B-07).
- [ ] Accès Coolify (B-08), puis application + PostgreSQL REVERS + migrations (B-02, B-03).
- [ ] Courriel « TERMINÉ — compassion-connect » : exige un SMTP (B-09) et `/api/health` en ligne.

## 2026-12-05 — Taktak : cible Coolify, SMTP, LIVE seulement
- [x] Identifier la cause du refus des runners GitHub : facturation/limite de dépenses du compte (achat → Matt).
- [x] Exécuter réellement la suite de tests : 33/33 (`bun test tests`).
- [x] Remplacer Resend par le SMTP existant, avec tests.
- [x] Refuser clé Stripe test et événements test en production.
- [x] Dockerfile + guide `docs/COOLIFY.md`.
- [x] Revue indépendante (APPROVE après correctifs) et fusion de la PR #2 sur CI verte — `690aecf`.
- [ ] Application Coolify + PostgreSQL auto-hébergé REVERS (`docs/BLOCAGES.md` B-02), migrations (B-03).
- [ ] Preuve LIVE (B-04) : don réel faible montant approuvé par Matt, remboursement, courriel SMTP reçu.
- [ ] Retirer le job `deploy` SSH du workflow une fois Coolify en service.

Principe : protéger la production et la confidentialité avant toute activation de paiements réels. Statut basé sur des preuves, jamais sur des suppositions.

## P0 — à faire avant encaissement réel
- [x] Vérifier `main`, PR/issues et workflow GitHub; reprendre la base sans la recréer.
- [x] Empêcher un visiteur de demander les dons privés d'un autre organisateur.
- [x] Obliger la signature des webhooks Stripe.
- [x] Supprimer les données de contact privées des réponses publiques de campagne (code).
- [x] Contrôler les mises à jour de campagne côté serveur (code).
- [x] Produire scripts de permissions campagnes, dons et événements Stripe.
- [ ] Identifier avec preuve le projet Supabase et l'environnement de production REVERS.
- [ ] Auditer la base existante, faire sauvegarde et examiner les doublons `transaction_logs.reference_id`.
- [ ] Exécuter les cinq correctifs SQL sur la base REVERS **seulement**, vérifier privilèges/RLS et exécution de réserve atomique : dons, campagne, événements Stripe, finances et retrait.
- [ ] Vérifier flux Stripe test : paiements, événements répétés, échecs, remboursements, retraits et emails; aucun transfert réel tant que les contrôles échouent.
- [ ] Configurer les variables/secrets GitHub + cPanel Node, vérifier SSH/fingerprint, démarrage, TLS et domaine, puis activer le job de déploiement.
- [ ] Vérifier l'empreinte du commit livré et toutes les routes critiques en production.

## P1 — finalisation produit
- [ ] Remplacer les données fictives en production par des données approuvées, et conserver bannière « démonstration » hors prod.
- [ ] Vérifier la séparation stricte REVERS / TAKATAK Auth, entitlements et transfert d'événements métadonnées seulement.
- [ ] Réviser sécurité et confidentialité du support des pères, vérification, stockage et administration.
- [ ] Examiner les calculs monétaires et concurrents, mécanisme d'envoi de confirmations, et les scénarios de retrait partiel/remboursement partiel.
- [ ] Harmoniser l'interface publique selon la direction cinématique et les tokens `BRAND.md` sans briser la navigation.
- [ ] Vérifier responsive, clavier, accessibilité, traductions FR/EN, SEO et performances.

## P2 — maintenance
- [ ] Ajouter tests automatiques de contrôle d'accès (campagnes/dons) et de webhook signé/idempotent.
- [ ] Déployer alertes d'erreurs, surveillance de jobs et procédure de rollback.
- [ ] Configurer orchestrateur externe d'exécution/réactivation uniquement si un service et les autorisations sont effectivement disponibles.

## Nouvelle remédiation appliquée au code, non appliquée à une base réelle
- [x] Déplacer l'approbation des campagnes vers un serveur qui contrôle le rôle administrateur.
- [x] Exiger qu'une demande de remboursement ait le bon `donor_user_id`.
- [x] Vérifier un remboursement intégral avec l'API Stripe avant statut `processed`.
- [x] Interdire le statut de paiement d'un retrait sans intégration effective.
- [x] Corriger la double soustraction des remboursements au calcul de solde.
- [x] Différencier remboursements partiels et totaux et bloquer le retrait lors d'une réconciliation partielle.
- [x] Préparer `supabase/financial-rls-hotfix.sql` pour retirer les écritures directes client.
- [x] Vérifier le smoke test Node SSR : workflow GitHub Actions n° 38615303445, commit 9688547a, résultat success.
- [ ] Tester les paiements simultanés, réservations de retraits et remboursements partiels en environnement de test; établir un ledger monétaire atomique et un prestataire réel de payouts avant encaissement et versements.
- [ ] Autoriser les demandes de remboursement invité via support vérifié; ne pas inventer d'identité pour une transaction anonyme.


## Cycle suivant terminé au niveau du code
- [x] Exiger la réservation transactionnelle des retraits via `reserve_withdrawal`, avec verrouillage de campagne.
- [x] Inclure les montants des retraits `pending` dans les soldes encore disponibles.
- [x] Protéger les dons contre les événements Stripe `succeeded`/`failed` rejoués après remboursement.
- [x] Rechercher la situation réelle du PaymentIntent lorsque l'événement Checkout arrive dans le désordre.
- [x] Exécuter les tests de transitions Stripe à chaque build CI.
- [x] Publier un endpoint de santé public minimal avec révision SHA et l'utiliser dans les vérifications CI.
- [x] Modifier le job de déploiement pour charger les fichiers dans un dossier provisoire, préserver l'ancienne version et revenir en arrière si le SHA live ne correspond pas.
- [x] Confirmer le succès du workflow `38622312723` sur SHA `e9170bd9b47f12ff25e2ee70d10c0859c1a4dc63`.
- [ ] Identifier la bonne base Supabase REVERS. Une liste de projets connectés ne suffit pas à valider TAKATAK STAGING comme base de l'application.
- [ ] Après sauvegarde, appliquer et vérifier `supabase/withdrawal-reservation.sql`; la demande de retrait doit **échouer fermement** jusqu'à ce moment.
- [ ] Exécuter des tests réels de concurrence, versements/remboursements partiels et failback sur environnement de staging autorisé; un pipeline vert sans données n'est pas un test financier.


## Vérifications complémentaires du cycle 2026-10-14
- [x] Envoyer une confirmation de don lors du passage asynchrone `pending` → `succeeded`, avec clé d'idempotence partagée avec Checkout.
- [x] Rejeter les demandes de remboursement d'un don qui n'a pas été encaissé.
- [x] Refuser la réouverture d'une demande de remboursement déjà traitée.
- [x] Supprimer l'affichage de métadonnées donateur dans un avertissement webhook.
- [x] Valider la CI du commit `fa77c8ea8ad5d2c09b380879308cbfe37767037f` : workflow 38622862591, tests Stripe et lancement HTTP réussis.
- [x] Contrôler les services Render et projets Supabase connectés pour chercher la bonne cible; aucune n'est confirmée comme REVERS.
- [ ] Déterminer et autoriser les vraies ressources d'hébergement REVERS, afin de pouvoir valider et exécuter les migrations et un déploiement effectif.
- [ ] Vérifier le parcours de paiement asynchrone avec de vrais événements Stripe test et des réponses du fournisseur courriel, pas seulement les fonctions pures.


## Validation CAD et couverture des tests
- [x] Rejeter les montants à des fractions de cents pour les dons, les pourboires et les retraits dans le code serveur et la fonction PostgreSQL de réservation.
- [x] Ajouter et exécuter un test de précision CAD avec succès, GitHub Actions [38623298207](https://github.com/takatakca/compassion-connect/actions/runs/38623298207), SHA `b4dcc3ace3859155bb0bac6124b3584bcb6cd249`.
- [ ] Tester les contraintes monétaires contre la vraie base REVERS une fois identifiée et sauvegardée.
- [ ] Exécuter des essais de bout en bout pour paiement réel test, remboursement et réservations simultanées, y compris des erreurs de réseau et doublons.


## Protection des documents KYC (cycle suivant)
- [x] Vérifier qu'une campagne ajoutée à un dossier de vérification appartient au demandeur authentifié.
- [x] Refuser les documents dont le chemin n'est pas exactement dans le dossier de la requête de vérification.
- [x] Vérifier l'objet réel dans Supabase Storage, sa taille et son type MIME, sans publier d'URL permanente.
- [x] Ajouter l'examen administratif des pièces privées avec lien signé de 60 secondes et audit.
- [x] Exiger au moins une pièce explicitement validée avant approbation d'une vérification.
- [x] Contrôler encore le fichier au moment de la validation de la pièce, y compris contre les anciens enregistrements.
- [x] Ajouter tests des chemins, tailles, MIME et alias JPEG.
- [x] Créer `supabase/read-only-predeploy-audit.sql` pour tester droits RLS, colonnes privées, RPC et doublons Stripe, sans modification.
- [ ] Exécuter l'audit SQL sur le **seul** projet Supabase REVERS après confirmation de sa référence.
- [ ] Tester avec vrais comptes test : documents absents, propriétaires différents, doublons, expirations d'URL, approbations, règles RLS et téléchargement des pièces.
- [ ] Définir et appliquer une politique de rétention/suppression des pièces KYC selon le cadre légal et les obligations du fournisseur.


## Incident CI externe détecté en clôture
- [x] Vérifier code KYC / document admin / test MIME sur SHA `2fe5f680`, GitHub Actions `38625412468` : success.
- [x] Constater et relancer **une fois** les jobs échoués du run `38625674805` pour le SHA `5610a94dcd813d83bd31a0f18ac07656cc4583b0`; échec identique sans aucune étape exécutée ni logs récupérables.
- [ ] Examiner les annotations de la page du run, les quotas/minutes ou facturation d'Actions, et la disponibilité des runners de l'organisation, puis relancer après correction de la cause.
- [ ] Confirmer par un workflow réussi le nouveau SHA documentaire final, sans le déclarer validé prématurément.


## Sécurité critique découverte le 15 octobre 2026
- [x] Produire la migration `supabase/kyc-profile-privilege-hotfix.sql` supprimant les écritures PostgREST directes sur les statuts d'identité, pièces et profils antifraude.
- [x] Restreindre les uploads Storage aux dossiers KYC ouverts appartenant au demandeur.
- [x] Protéger les quatre fonctions de score de fraude par `requireAdmin()`.
- [x] Corriger le marquage automatique `email_verified` et recalculer `verified` lorsqu'une approbation d'identité est révoquée; éviter les bonus de risque répétés.
- [x] Ajouter tests statiques anti-régression sur les règles de privilèges et le traitement de la vérification.
- [ ] Restaurer le fonctionnement de GitHub-hosted Actions pour la branche principale; consulter annotations/limites du compte propriétaire. Impossible de conclure que les nouveaux commits compilent tant que les runners ne démarrent pas.
- [ ] Après identification de la seule base REVERS, sauvegarder et appliquer la **sixième** migration KYC, puis tester avec comptes utilisateur/admin et accès REST qu'une auto-approbation est impossible.
- [ ] Ne pas fusionner les développements du parcours de soumission des campagnes réalisés en parallèle; récupérer leur dernière version avant chaque modification.


## 2026-10-15 — soumission des campagnes et consentement
- [x] Contrôler le contenu du brouillon côté serveur et ses montants en CAD cent-exacts avant publication.
- [x] Exiger quatre déclarations légales à la soumission et garder leurs valeurs, date, version et identifiant organisateur dans la même mise à jour SQL.
- [x] Refuser une approbation administrative en l'absence de preuve complète et vérifiée d'un organisateur.
- [x] Permettre à un organisateur de renouveler ses consentements pour une ancienne collecte encore en attente, sans publication automatique.
- [x] Fournir `supabase/fundraiser-consent-migration.sql` et des tests purs de validation et preuve de consentement.
- [x] Dix contrôles structurels de raccordement au code réussis.
- [ ] Vérifier la compilation et tous les tests automatisés **sur le dernier SHA** dès que GitHub Actions fonctionne.
- [ ] Appliquer la migration de consentement uniquement sur le projet REVERS confirmé et sauvegardé ; tester la soumission, la modération et les campagnes historiques en cours.
- [ ] Faire vérifier les textes/version des déclarations par la direction juridique/compliance avant le lancement réel.


## Cycle 2026-10-16 — intégrité Stripe et modération
- [x] Comparer la somme don + pourboire aux cents `amount_total` réellement signés par Stripe, devise CAD uniquement.
- [x] Comparer le PaymentIntent actuellement réglé avec la somme comptabilisée lors de la réconciliation tardive.
- [x] Empêcher un succès tardif d'effacer le statut d'un remboursement déjà passé ; réconcilier un remboursement partiel sur une donation encore en attente.
- [x] Ajouter des cas de test purs de correspondance CAD, décimales et devise.
- [x] Renvoyer uniquement un booléen d'existence de consentement côté modération, masquer l'approbation lorsqu'elle est impossible et retirer les autres actions invalides.
- [x] Vérifier 12 invariants par inspection du code source GitHub.
- [ ] Faire passer un runner CI disponible sur le SHA courant ; ne pas considérer les tests ajoutés comme exécutés.
- [ ] Tester réellement `checkout.session.completed` / `payment_intent.succeeded` / `charge.refunded` arrivés dans des ordres différents sur la base et Stripe de test (incluant des remboursements partiels).
- [ ] Appliquer les migrations contrôlées uniquement après identification et sauvegarde de la vraie base REVERS ; déployer seulement après tests.


## 2026-10-16 — course webhook versus remboursement
- [x] Éliminer l'UPSERT de don existant lors de Checkout, imposer une écriture conditionnelle sur statuts `pending/failed` et `refund_status IS NULL`.
- [x] Conserver la contrainte d'unicité de session à l'insertion et faire réessayer l'événement en cas de conflit.
- [x] Ajouter `tests/stripe-webhook-concurrency.test.ts` couvrant structurellement ces invariants ainsi que la validation CAD et les états partiel/complet.
- [x] Vérifier 11 invariants directement sur les fichiers GitHub.
- [ ] Faire réellement exécuter `bun run test`, TypeScript, Nitro SSR et les vérifications HTTP dès que la CI dispose de runners.
- [ ] Ajouter/exécuter des tests d'intégration de deux webhooks simultanés sur la **vraie base REVERS de test** et une simulation Stripe sécurisée; observer doublons, numéros de reçus, refus de surcharge et livraison des confirmations.

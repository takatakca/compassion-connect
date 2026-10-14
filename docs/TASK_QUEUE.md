# File de tâches — REVERS CANADA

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
- [ ] Exécuter les trois correctifs SQL sur la base REVERS **seulement**, vérifier privilèges et RLS par tests de rôles anonymes/authentifiés.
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

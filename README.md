# REVERS CANADA · compassion-connect

Cette application aide les pères et leurs familles à trouver une ressource, demander une orientation ou créer une collecte. Elle utilise TanStack Start, React, Node SSR et une base PostgreSQL avec les interfaces Supabase. Les parcours se trouvent dans [src/routes](src/routes). Le domaine de production de **cette application** reste à confirmer.

## Demander de l’aide

Ouvrez `/get-help`. Le bottin renvoie au 211, à Info-Social et à Québec emploi. Les cinq thèmes proposés couvrent l’emploi, les outils numériques, le Web, le télétravail et l’intelligence artificielle. En cas de danger immédiat, composez le 911.

1. Choisissez « Demander de l’aide ». Aucun compte ni collecte ne sont nécessaires.
2. Entrez le courriel de réponse et un message court, sans pièces ni renseignements sensibles. Lisez la mention et cochez votre accord pour cette demande.
3. Conservez la référence et la date affichées **après** l’enregistrement. Si aucune référence ne s’affiche, la réception reste à confirmer. L’objectif proposé est une première réponse en deux jours ouvrables. L’accusé automatique ne prouve aucune réponse humaine.

Le choix FR, EN ou ES est mémorisé sur l’appareil. Le français est proposé au premier accès. [Le formulaire](src/routes/contact.tsx) et [la politique](src/routes/privacy.tsx) sont disponibles dans les trois langues. La traduction du reste de l’application est partielle.

## Statut, dons et gouvernance

Le dossier administratif de Revers Canada consulté le 29 décembre 2026 (préparation TPS/TVQ, version du 28 décembre) décrit une personne morale sans but lucratif constituée au Québec le 25 mars 2026 et administrée par un conseil de deux membres. Ce document interne ne confirme ni le mandat d’exploitation de cette application ni la qualité de donataire reconnu. La vérification indépendante du registre reste à consigner. [Référence de l’ARC](https://www.canada.ca/fr/agence-revenu/services/organismes-bienfaisance-dons/autres-organismes-peuvent-remettre-recus-dons-donataires-reconnus.html).

Le parcours prévu passe par `/browse`, la fiche d’une collecte et la confirmation du paiement. Ne faites aucun versement de test. La plateforme ne fournit **aucun reçu officiel de don**. La référence sert à identifier un paiement selon les [conditions](src/routes/terms.tsx) et le [modèle de confirmation](src/lib/emails.server.ts). Aucun nouveau canal de don ni aucune sollicitation ne sont autorisés par cet audit.

Le 29 décembre à 23 h 11 HNE, Matt a délégué les validations opérationnelles à TAKATAK sous réserve de pouvoir vérifier la cible en ligne. Le code désigne Pierre Lévesque pour la protection des renseignements. La nomination et les coordonnées professionnelles publiables restent à valider. Le sujet « Confidentialité » de `/contact` permet de demander l’accès, la rectification, le retrait ou la suppression. Le tableau de bord Sécurité propose l’export JSON et la demande de suppression soumise à examen. [Décisions ouvertes et suivi Loi 25](docs/AUDIT-V2.md).

## Vérification locale

Dans une copie sans secrets ni services de production, utilisez Bun 1.3.2 et Node 24. Le scénario SMTP tourne avec un serveur TLS local de test. Aucun fournisseur externe n’est requis.

```sh
bun install --frozen-lockfile
bun run test
bun run test:node-smtp
export VITE_RELEASE_SHA="$(git rev-parse HEAD)"
bun run verify
git diff --exit-code -- src/routeTree.gen.ts
HOST=127.0.0.1 PORT=4173 node .output/server/index.mjs
```

Depuis un second terminal dans la même copie, lancez `node scripts/monitor.mjs http://127.0.0.1:4173 "$(git rev-parse HEAD)"`. Pour développer, utilisez `bun run dev`. Les variables sont décrites dans [.env.example](.env.example). Toute valeur VITE est publique.

### Recette SQL et navigateur

Réservez un **cluster PostgreSQL 17 neuf et jetable** sur la boucle locale, port 54396. La recette crée des rôles et des données synthétiques. N’utilisez jamais une base existante. Libérez les ports locaux de la recette (4173 et 54397) avant de lancer le script qui démarre son propre serveur. Utilisez une copie sans paramètres de production.

```sh
psql -X -h 127.0.0.1 -p 54396 -U postgres -d postgres -v ON_ERROR_STOP=1 -f tests/ci-donations-postgres.sql
npm install --prefix scripts/qa --no-save --package-lock=false pg@8.23.1 playwright-core@1.66.1 axe-core@4.14.1
CHROME_BIN="$(command -v chromium)" EXPECTED_SHA="$(git rev-parse HEAD)" node scripts/qa/browser.mjs
```

Le script intercale un adaptateur REST local entre le client Supabase et la base réelle de test. Il vérifie la navigation clavier, le changement de langue, les références en base, un refus et la largeur mobile. Axe et le LCP local donnent des indications de laboratoire. Les mesures terrain et la revue humaine restent distinctes.

## Livraison sous contrôle

La [procédure Coolify](docs/COOLIFY.md) décrit le build et les migrations. Attendre la décision de domaine et les validations par élément. Ne pas remplacer le site existant. Identifier l’image actuelle par son empreinte et conserver cette version avant tout déploiement. Pour revenir en arrière, sélectionner cette image dans l’historique Coolify et lancer le retour à cette version. Vérifier son SHA et les trois routes. Ne pas supprimer les données ni annuler automatiquement les migrations.

Le contrôle [monitor.mjs](scripts/monitor.mjs) teste trois routes, exige le SHA complet et produit un événement JSON daté. Le code de sortie 1 signale une alerte. Un [suivi de sept jours](docs/AUDIT-V2.md) est nécessaire pour prouver la disponibilité.

# Audit du 29 décembre 2026 · décisions et preuves

[Demande initiale et critères #12](https://github.com/takatakca/compassion-connect/issues/12) · [Décision B-11 #5](https://github.com/takatakca/compassion-connect/issues/5)

## Décision du 29 décembre

À 23 h 11 HNE, Matt a délégué à TAKATAK l’approbation, la fusion et la livraison de la PR #13 dès que la cible réelle sera vérifiable. La réserve initiale sur les visuels est levée. Selon la précision de Matt, l’issue #5 (B-11) reste ouverte dans l’attente d’une décision juridique vérifiée. La délégation opérationnelle ne constitue pas un avis juridique. L’issue #6 est une consigne partagée de production audiovisuelle, sans décision juridique.

| Élément | Validation nécessaire avant diffusion |
| --- | --- |
| Identité et dons | Statut de REVERS et admissibilité aux reçus officiels non confirmés. Seul élément disponible, le dossier Drive du 28 décembre. Aucun reçu fiscal promis. |
| Loi 25 | Pierre Lévesque est le responsable. Vérifier avec lui et le conseiller les coordonnées publiables, la politique, les conditions, la preuve de consentement, les délais et les traitements hors Québec. |
| Site | Identifier le domaine affecté à ce dépôt, sans écraser le site existant. L’opérateur identifie le service, la base, les accès et l’image de retour. |
| Éléments visuels | Délégation reçue pour la navigation et la langue, l’accueil, l’aide, le bottin, le formulaire, la page emploi, la politique, les mentions de don et les résultats. |
| Langues | Faire relire le français, l’anglais et l’espagnol par des personnes compétentes. Valider aussi les messages d’erreur et la navigation mobile. |
| Résultats | Valider méthode, registre source, période, valeur, date et responsable de vérification pour chaque indicateur. Écarter les petits groupes identifiables. |

## Domaine et disponibilité

Le 29 décembre à 23 h 00 HNE, `reverscanada.ca` a renvoyé 200 pour la page d’accueil RêvPÈRE, 404 sur `/api/health`, 200 sur `/healthz` et 503 sur `/readyz`. Les deux dernières routes identifient `revers-canada-web`, révision `7d7d5510798e8eaa76ad6c448eac969042d3d1a5`. La base de cette PR est `091aef3ead00f0333981b1199f650fe13879bb2f`. À 23 h 09, les quatre mêmes routes et `/get-help` ont renvoyé 503 depuis le point de mesure, avec expiration de la connexion en amont. Ces observations rejoignent [B-07 et B-10](BLOCAGES.md). Elles ne localisent pas la panne.

Une fois la cible approuvée, faire tourner le contrôle depuis un moniteur indépendant toutes les cinq minutes avec le SHA complet de main. Conserver les événements horodatés, sans corps de page ni données de contact. Tester le passage en alerte en fournissant volontairement une mauvaise révision au moniteur local. Vérifier aussi la réception par le canal interne autorisé. Exiger sept jours continus, soit 2 016 exécutions espacées de cinq minutes sans lacune, et documenter tout changement de version. Une réponse HTTP 200 seule ne certifie aucune version.

## Demandes et confidentialité

- Le sujet, l’adresse de réponse, le message limité à 500 caractères, la langue, la version du consentement et l’horodatage de création constituent la trace de la demande. Seul un compte connecté dont l’adresse confirmée correspond peut être associé. La référence ne donne aucun accès public au dossier. Aucun envoi automatique par le formulaire.
- Ouvrir la file privée uniquement aux administrateurs habilités. Vérifier chaque jour ouvrable les demandes sans réponse, affecter le suivi et consigner la première **réponse humaine effective** dans `first_response_at`. Comparer à `created_at` selon le calendrier de Montréal avec jours fériés validés. Compter les demandes échues sans réponse comme des échecs. L’objectif interne de l’audit est au moins 90 % en deux jours ouvrables. Les demandes d’exercice des droits suivent leur propre calendrier.
- À clôture, le responsable contrôle la fin de la finalité, les obligations de conservation et les copies sauvegardées. Détruire les renseignements devenus inutiles selon la procédure approuvée. Garder une preuve non nominative de l’opération. Aucune purge automatique ni durée arbitraire dans cette PR. Le calendrier par catégorie, les mécanismes d’effacement et leur vérification restent à valider.
- Pour une demande d’accès ou une plainte, vérifier l’identité proportionnellement au risque, examiner les renseignements de tiers, répondre par un canal autorisé et consigner le traitement. Les nouveaux messages invités passent par cette revue. Les anciens dossiers rapprochés par courriel exigent une revue avant activation. Les pièces d’identité restent hors de l’export libre-service.
- Avant tout traitement réel, valider l’évaluation des facteurs relatifs à la vie privée pour la refonte et les transferts éventuels, l’hébergement, les sous-traitants, les contrats, le traitement des mineurs, les habilitations et le registre d’incidents. Documenter chaque incident, réduire le risque et évaluer avec le responsable les avis requis. Référence primaire à faire appliquer au contexte réel par le conseiller, [loi québécoise P-39.1, art. 3.1 à 3.8, 8, 14, 17, 23 et 32](https://www.legisquebec.gouv.qc.ca/fr/document/lc/P-39.1).

## Fiche 211 à vérifier, sans envoi

La page RêvPÈRE consultée le 29 décembre affichait REVERS CANADA, 5505 rue Irwin, LaSalle (Québec) H8N 1A1, 514-825-2825. Ce relevé concerne le site existant. Horaires, admissibilité, territoire exact, accessibilité, personne autorisée et rattachement à cette application restent à confirmer. Ne pas reprendre ces coordonnées comme celles du responsable de la confidentialité.

Aucune décision d’inscription au 211 n’a été prise. Si elle est autorisée, vérifier la fiche existante avant de demander son inscription ou sa correction auprès du [211](https://www.211qc.ca/contact). Comparer chaque champ avec le site approuvé et les autres répertoires retenus. Conserver les URL, la date et le résultat de la comparaison. Aucune fiche publiée n’est attestée ici.

## Résultats

La page `/results` présente les règles proposées pour compter les personnes, les séances tenues et les orientations confirmées. Aucun résultat n’est déduit des collectes de démonstration ni des tests. Une première publication exige des chiffres réels datés et la validation de leur provenance.


## Recette du 29 décembre, 23 h 13 HNE

Révision applicative `b0d54269acf05e290101f4846493d7cd2973f741` sur [PR #13](https://github.com/takatakca/compassion-connect/pull/13). [CI Node](https://github.com/takatakca/compassion-connect/actions/runs/52677071574) et [CI PostgreSQL](https://github.com/takatakca/compassion-connect/actions/runs/52677071497) réussies. Les trois contrôles locaux renvoient 200 avec le SHA attendu sur la santé. Tests Bun 85/85 et TLS local 5/5. La recette PostgreSQL 17.12 a vérifié les droits, le refus sans consentement, la limite de débit et le suivi synthétique. Un adaptateur HTTP local reproduit les appels REST.

LCP en millisecondes sur Chromium 158, fenêtre mobile 390 × 844, sans ralentissement réseau. Une observation par combinaison, au terme d’une attente de 850 ms après chargement. Aucun débordement à 320 px avec texte à 125 %. Axe 4.14.1 ne signale aucune violation dans les règles automatisées WCAG A/AA sélectionnées. Aucune certification terrain ou manuelle déduite.

| Route | FR | EN | ES |
| --- | ---: | ---: | ---: |
| /get-help | 124 | 144 | 160 |
| /contact?topic=help | 120 | 80 | 128 |
| /results | 196 | 84 | 68 |
| /privacy | 76 | 144 | 72 |
| /ventures | 132 | 176 | 172 |
| / | 244 | 164 | 132 |

Les trois références synthétiques ont été rapprochées de la base. Après un refus, aucune référence n’est apparue. Le lint global échouait déjà sur la base. Les tests, la compilation et les deux workflows sont distincts de ce contrôle. À 23 h 12, Coolify renvoyait 502 et le service tiers exposait encore la révision 7d7d551, avec une disponibilité partielle.

Signé Codex · TAKATAK

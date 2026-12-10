# Analyse de concurrent direct — REVERS CANADA (compassion-connect)

Rédigé le 2026-12-10. Signé Taktak. Un seul concurrent direct analysé : **GoFundMe (Canada)**. Faits relevés en direct le 2026-12-10 sur la page de prix canadienne de GoFundMe (`gofundme.com/en-ca/c/pricing`) ; le reste est tiré du code de `main` (`ea98704`). Ce qui est une lecture de ma part est marqué « Lecture ».

## Pourquoi GoFundMe

Même produit : une collecte créée par un organisateur pour une personne, des dons par carte, un versement au bénéficiaire, un pourboire facultatif à la plateforme. C'est aussi la référence que le public canadien connaît.

## Comparaison

| Point | GoFundMe Canada (relevé 2026-12-10) | compassion-connect (`main`) |
| --- | --- | --- |
| Frais de plateforme | 0 $ pour créer et gérer une collecte | 0 $ (`src/routes/pricing.tsx`) |
| Frais de transaction | 2,9 % + 0,30 $ CA par don (particulier/entreprise) ; 2,2 % + 0,30 $ CA pour un organisme de bienfaisance certifié | « ~2,9 % + 30 ¢ », tarif Stripe affiché |
| Pourboire à la plateforme | Facultatif, jamais exigé | Facultatif, jamais exigé |
| Devise | CAD pour les collectes canadiennes | CAD seulement (montants vérifiés au cent) |
| Vérification de l'organisateur | Non relevé sur la page de prix | KYC obligatoire avant le premier versement, 4 consentements légaux, approbation par un modérateur |
| Reçu fiscal | Non relevé | Aucun : confirmation de paiement seulement (pas d'enregistrement de bienfaisance à ce jour) |
| Public | Généraliste, mondial | Pères et familles du Grand Montréal, lié au programme RêvPÈRE |
| État | En service | **Non publié** (`docs/BLOCAGES.md` B-07, B-08) |

## Lecture

- **Le prix n'est pas un avantage.** Les deux affichent 0 $ de plateforme, environ 2,9 % + 0,30 $ et un pourboire facultatif. Annoncer « frais transparents » ne distingue pas REVERS.
- **Ce qui peut distinguer REVERS** : la vérification de chaque organisateur avant versement, l'accompagnement local (RêvPÈRE, ressources, intervenants) et le français d'abord. GoFundMe ne propose pas d'accompagnement de la personne aidée.
- **Faiblesses face à GoFundMe** : aucune notoriété, aucun volume, pas de reçu fiscal tant que l'enregistrement de bienfaisance n'est pas obtenu, et le tarif réduit de 2,2 % de GoFundMe pour les organismes certifiés est plus bas que le tarif affiché ici.
- **À vérifier avant le lancement** : la page de prix dit que les pourboires « n'affectent pas le montant remis à la collecte » ; confirmer sur un vrai don LIVE (B-04) que les frais Stripe et le pourboire sont bien présentés au donateur comme sur cette page.

## Limites

Une seule source consultée pour GoFundMe (sa page de prix canadienne). Délais de versement, politique de remboursement et garantie des dons de GoFundMe non relevés. Les solutions pour organismes (Zeffy, CanaDon) ne sont pas des concurrents directs de ce modèle « collecte pour une personne » et ne sont pas analysées ici.

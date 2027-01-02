# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-spc-gbt-adapter` est un plugin DeepSeek Harness hors ligne et en lecture seule dédié à la vérification des registres de maîtrise statistique des procédés (SPC). Via l'outil `spc_gbt_adapter`, il contrôle les limites de contrôle, l'ordre par rapport à la ligne centrale, la taille des sous-groupes et la cohérence arithmétique des formules $C_p$/$C_{pk}$ selon la table conventionnelle de constantes GB/T 17989.2—2020.

![Carte d'outil dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Avis sur les normes et les limites statistiques** : Ce plugin se réfère à GB/T 17989.2—2020 (qui remplace GB/T 4091—2001). Les normes nationales reprenant l'ISO étant protégées par le droit d'auteur, aucun texte intégral de clause n'est embarqué : le champ `excerpt` de chaque règle signale explicitement cette absence et plafonne la gravité à `warn` ou `info`. `SP-002` suppose par défaut des cartes X̄-R ($n=2..10$) ; pour les cartes X̄-s, I-MR, p ou c, désactivez `SP-002` ou fournissez des `coefficients` personnalisés. $C_p$/$C_{pk}$ utilise l'écart-type intra-sous-groupe $\sigma$ tandis que $P_p$/$P_{pk}$ utilise le $\sigma$ global ; leur mélange déclenche `SP-004`. Ce plugin n'évalue pas les règles de séquences Western Electric/Nelson et ne certifie pas la maîtrise ou la capabilité d'un procédé.

## Démarrage rapide

1. Installez le plugin :

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/SP-001-unsafe.json`)*

2. Exécutez le script minimal d'exemple depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs --check
```

3. Avec `samples/quickstart/input/SP-001-unsafe.json`, la sortie attendue signale 1 `warn` (`SP-001`) et 1 `skipped` (`SP-005`, car `threshold` vaut `0` par défaut).

![Sortie de démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Vérification des constantes de limites (`SP-002`, `SP-007`)** : Intègre les constantes X̄-R ($A_2$, $D_3$, $D_4$ pour $n=2..10$) avec une tolérance par défaut de `0.005` pour recouper les limites à partir de la ligne centrale et de l'étendue moyenne, tout en vérifiant que la taille de sous-groupe est dans `2..10`.
- **Ordre des limites et complétude d'en-tête (`SP-001`, `SP-003`, `SP-006`)** : Contrôle les en-têtes produit/procédé, noms de caractéristiques, types de cartes et la relation monotone `lcl <= centerLine <= ucl`.
- **Contrôle arithmétique de capabilité (`SP-004`, `SP-005`)** : Recalcule $C_p = (USL - LSL)/(6\sigma)$ et $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ dans une tolérance de `0.02` et prend en charge un seuil interne optionnel de $C_{pk}$ via `SP-005`.

## Fonctionnement

![Flux de travail dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Accepte un registre JSON via un chemin `file` ou un contenu `material`, ainsi que le fichier YAML de règles par défaut ou personnalisé.
2. Évalue les 7 règles ligne par ligne en consignant positions, champs, écarts numériques, références et mentions `excerpt`.
3. Retourne des compteurs structurés (`issueCount`, `summary`, `skippedCount`) et les constats détaillés.

## Commandes, outils et interface

Ce plugin enregistre un seul outil en lecture seule dans DeepSeek Harness, sans sous-commande CLI ni interface web :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audite les limites de cartes de contrôle et l'arithmétique $C_p$/$C_{pk}$ selon les constantes GB/T 17989.2—2020 | `file` ou `material` (un requis) ; `rulesFile`, `only` en option |

## Configuration

Personnalisez le fichier de règles, les filtres, les notes d'exclusion et le délai d'expiration dans `plugin.config` via `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (par défaut `120000`).

Consultez [Référence de configuration et règles](docs/configuration.md) pour la matrice complète et les 7 définitions de règles.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`. Tous les calculs s'exécutent en mémoire locale sans accès réseau ni modification de fichier.
- **Arithmétique et complétude uniquement** : Ne détecte pas les schémas hors contrôle et ne certifie pas la capabilité ; toutes les règles intégrées sont plafonnées à `warn` ou `info`.
- **Limites de type de carte et d'écart-type** : `SP-002` cible par défaut les cartes X̄-R ($n=2..10$) ; mélanger le $\sigma$ intra-sous-groupe et le $\sigma$ global ($P_p$/$P_{pk}$) déclenche `SP-004`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Activer un seuil cible de $C_{pk}$** : Copiez `rules/spc-gbt-adapter.yaml`, définissez `threshold` sur `SP-005` selon votre critère (par ex. `1.33` ou `1.67`), puis passez le fichier via `rulesFile`.
- **Prendre en charge d'autres types de cartes** : Pour des registres X̄-s ou I-MR, ajoutez `"SP-002"` à `disabledRules` ou fournissez votre propre table `coefficients` dans le YAML.

## FAQ

**Pourquoi `SP-005` est-elle ignorée par défaut ?**
Les seuils d'acceptation de $C_{pk}$ (1,00, 1,33, 1,67, etc.) varient fortement selon les secteurs et clients. Le réglage `threshold: 0` évite d'imposer un critère arbitraire avant votre propre configuration.

**Pourquoi `SP-004` signale-t-elle un registre dont le $C_{pk}$ était déjà calculé ?**
Les causes les plus fréquentes sont l'utilisation de l'écart-type global (formule $P_{pk}$) dans la colonne $C_{pk}$, ou des écarts d'arrondi dépassant la tolérance par défaut de `0.02`.

## Écosystème et interopérabilité

`dsh-spc-gbt-adapter` appartient à la famille de plugins PerryLink pour DeepSeek Harness et s'associe aux plugins qualité industrielle tels que `dsh-ppap-check`, `dsh-fmea-table-check` et `dsh-sop-sync-check`. Consultez les 99 plugins dans [Catalogue de la famille de plugins](docs/family.md).

## Développement et licence

Exécutez la suite complète de vérification locale (typecheck, tests, citations, synchronisation README, vérification autonome et lockfile) :

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->

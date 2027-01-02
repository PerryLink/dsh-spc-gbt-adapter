# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-spc-gbt-adapter` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness zur Prüfung von SPC-Kontrollregistern (Statistische Prozessregelung). Über das Werkzeug `spc_gbt_adapter` überprüft es Eingriffsgrenzen, Mittellinien-Reihenfolge, Untergruppengrößen und die rechnerische Konsistenz der $C_p$/$C_{pk}$-Formeln anhand der konventionellen Konstantentabelle aus GB/T 17989.2—2020.

![dsh-spc-gbt-adapter Werkzeugkarte](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Hinweis zu Normen und statistischen Grenzen**: Dieses Plugin referenziert GB/T 17989.2—2020 (Nachfolger der zurückgezogenen GB/T 4091—2001). Da ISO-basierte nationale Normen urheberrechtlich geschützt sind und keine wörtlichen Klauseln mitgeliefert werden, weist das Feld `excerpt` jeder Regel ausdrücklich auf diese Lücke hin und begrenzt den Schweregrad auf `warn` oder `info`. `SP-002` geht standardmäßig von X̄-R-Karten ($n=2..10$) aus; deaktivieren Sie `SP-002` für X̄-s-, I-MR-, p- oder c-Karten oder hinterlegen Sie eigene `coefficients`. $C_p$/$C_{pk}$ verwendet die Untergruppen-$\sigma$, während $P_p$/$P_{pk}$ die Gesamt-$\sigma$ verwendet; eine Vermischung löst `SP-004` aus. Dieses Plugin prüft keine Western-Electric-/Nelson-Laufregeln und zertifiziert weder statistische Beherrschung noch Prozessfähigkeit.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### Nach der Installation zuerst testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/SP-001-unsafe.json`)*

2. Das minimale Beispielskript im Repository-Stammverzeichnis ausführen:

```bash
node samples/quickstart/run.mjs --check
```

3. Für `samples/quickstart/input/SP-001-unsafe.json` liefert der Lauf erwartungsgemäß 1 `warn` (`SP-001`) und 1 `skipped` (`SP-005`, da `threshold` standardmäßig `0` ist).

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Prüfung der Eingriffsgrenzen-Konstanten (`SP-002`, `SP-007`)**: Nutzt integrierte X̄-R-Konstanten ($A_2$, $D_3$, $D_4$ für $n=2..10$) mit Standardtoleranz `0.005`, um Grenzen gegen Mittellinie und mittlere Spannweite zu verifizieren, und prüft Untergruppengrößen im Bereich `2..10`.
- **Grenzreihenfolge & Kopfdaten-Vollständigkeit (`SP-001`, `SP-003`, `SP-006`)**: Prüft Produkt-/Prozessköpfe, Merkmalsnamen, Kartentypen sowie die monotone Ordnung `lcl <= centerLine <= ucl`.
- **Rechenprüfung der Fähigkeitsindizes (`SP-004`, `SP-005`)**: Berechnet $C_p = (USL - LSL)/(6\sigma)$ und $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ mit Toleranz `0.02` neu und unterstützt über `SP-005` einen optionalen betrieblichen $C_{pk}$-Grenzwert.

## Funktionsweise

![dsh-spc-gbt-adapter Ablauf](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Nimmt ein JSON-Register per `file`-Pfad oder inline als `material` entgegen und lädt die Standard- oder eigene YAML-Regeldatei.
2. Wertet alle 7 Regeln zeilenweise aus und erfasst Zeilenpositionen, Felder, numerische Abweichungen, Regelverweise und `excerpt`-Hinweise.
3. Gibt strukturierte Zähler (`issueCount`, `summary`, `skippedCount`) sowie einzelne Befunde zurück.

## Befehle, Werkzeuge & Oberfläche

Dieses Plugin registriert ein schreibgeschütztes Werkzeug in DeepSeek Harness und bietet keine CLI-Unterbefehle oder Weboberfläche:

| Werkzeug | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Prüft Regelkartengrenzen und $C_p$/$C_{pk}$-Arithmetik gegen Konstanten aus GB/T 17989.2—2020 | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Passen Sie Regelpfade, Regelfilter, Übersprung-Hinweise und Zeitlimits über `plugin.config` mit `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`) an.

Die vollständige Optionsmatrix und alle 7 Regeldefinitionen finden Sie in der [Konfigurations- und Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []`. Alle Berechnungen laufen lokal im Speicher ohne Netzwerkzugriff oder Dateiänderungen.
- **Nur Arithmetik & Vollständigkeit**: Erkennt keine Ausreißer-Laufmuster und zertifiziert keine Prozessfähigkeit; alle integrierten Regeln sind auf `warn` oder `info` begrenzt.
- **Kartentyp- & Sigma-Grenzen**: `SP-002` ist ab Werk auf X̄-R-Karten ($n=2..10$) ausgelegt; die Vermischung von Untergruppen-$\sigma$ und Gesamt-$\sigma$ ($P_p$/$P_{pk}$) löst `SP-004` aus.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Ziel-$C_{pk}$-Grenzwert aktivieren**: Kopieren Sie `rules/spc-gbt-adapter.yaml`, setzen Sie `threshold` in `SP-005` auf Ihr Abnahmekriterium (z. B. `1.33` oder `1.67`) und übergeben Sie die Datei per `rulesFile`.
- **Weitere Kartentypen unterstützen**: Fügen Sie für X̄-s- oder I-MR-Register `"SP-002"` zu `disabledRules` hinzu oder hinterlegen Sie eine eigene `coefficients`-Tabelle im Regel-YAML.

## FAQ

**Warum wird `SP-005` standardmäßig übersprungen?**
Abnahmeschwellen für $C_{pk}$ (etwa 1,00, 1,33 oder 1,67) unterscheiden sich je nach Branche und Kunde stark. Mit `threshold: 0` wird kein willkürlicher Grenzwert vorgegeben, bis Sie Ihr eigenes Ziel konfigurieren.

**Warum hat `SP-004` ein Register beanstandet, dessen $C_{pk}$ bereits berechnet war?**
Häufigste Ursachen sind die Verwendung der Gesamt-Stichprobenstandardabweichung ($P_{pk}$-Formel) in der $C_{pk}$-Spalte oder Rundungsabweichungen oberhalb der Standardtoleranz `0.02`.

## Ökosystem & Interoperabilität

`dsh-spc-gbt-adapter` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und lässt sich mit Fertigungsqualitäts-Plugins wie `dsh-ppap-check`, `dsh-fmea-table-check` und `dsh-sop-sync-check` kombinieren. Alle 99 Plugins finden Sie im [Plugin-Familienkatalog](docs/family.md).

## Entwicklung & Lizenz

Vollständige lokale Prüfreihe ausführen (Typecheck, Tests, Zitatprüfung, README-Synchronisation, Self-Contained-Prüfung und Lockfile-Prüfung):

```bash
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->

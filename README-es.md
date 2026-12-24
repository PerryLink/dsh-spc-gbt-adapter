# dsh-spc-gbt-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,438** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-spc-gbt-adapter); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-spc-gbt-adapter` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a comprobar registros de control estadístico de procesos (SPC). Mediante la herramienta `spc_gbt_adapter`, verifica límites de control, orden de la línea central, cobertura de tamaño de subgrupo y consistencia aritmética de $C_p$/$C_{pk}$ frente a la tabla convencional de constantes de gráficos de control en GB/T 17989.2—2020.

![dsh-spc-gbt-adapter tool card](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Aviso sobre normas y límites estadísticos**: Este plugin toma como referencia GB/T 17989.2—2020 (que sustituye a la norma retirada GB/T 4091—2001). Al no incluirse cláusulas literales protegidas por derechos de autor, el campo `excerpt` declara la brecha y limita la severidad a `warn` o `info`. `SP-002` asume gráficos X̄-R ($n=2..10$) por defecto. $C_p$/$C_{pk}$ utiliza la desviación $\sigma$ dentro del subgrupo mientras que $P_p$/$P_{pk}$ usa la global; mezclarlas activa `SP-004`.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Con `samples/quickstart/input/SP-001-unsafe.json`, la salida esperada reporta 1 `warn` (`SP-001`) y 1 `skipped` (`SP-005`, porque `threshold` es `0` por defecto).

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación de constantes de límites de control (`SP-002`, `SP-007`)**: Usa constantes X̄-R integradas ($A_2$, $D_3$, $D_4$ para $n=2..10$) con tolerancia predeterminada `0.005` y comprueba que los tamaños de subgrupo estén en `2..10`.
- **Orden de límites e integridad de cabecera (`SP-001`, `SP-003`, `SP-006`)**: Valida cabeceras de producto/proceso, nombres de características, tipos de gráfico y la relación `lcl <= centerLine <= ucl`.
- **Comprobación aritmética de capacidad (`SP-004`, `SP-005`)**: Recalcula $C_p = (USL - LSL)/(6\sigma)$ y $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ con tolerancia `0.02`, y permite definir un umbral propio de $C_{pk}$ mediante `SP-005`.

## Cómo funciona

![dsh-spc-gbt-adapter workflow](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Acepta un registro JSON mediante `file` o `material` en línea junto con el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila, registrando ubicaciones, campos, deltas numéricos, referencias y avisos en `excerpt`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no proporciona subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audita límites de control y aritmética $C_p$/$C_{pk}$ según constantes de GB/T 17989.2—2020 | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo el cálculo se ejecuta localmente en memoria sin red ni modificación de archivos.
- **Solo aritmética e integridad**: No evalúa reglas de rachas Western Electric/Nelson ni certifica capacidad del proceso; las reglas se limitan a `warn` o `info`.
- **Límites de tipo de gráfico y sigma**: `SP-002` está orientado a gráficos X̄-R ($n=2..10$); mezclar $\sigma$ intra-subgrupo con $\sigma$ global ($P_p$/$P_{pk}$) activa `SP-004`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Habilitar un umbral objetivo de $C_{pk}$**: Copia `rules/spc-gbt-adapter.yaml`, define `threshold` en `SP-005` (ej. `1.33` o `1.67`) y pasa el archivo en `rulesFile`.
- **Soportar otros tipos de gráficos**: Para registros X̄-s o I-MR, añade `"SP-002"` a `disabledRules` o aporta una tabla `coefficients` personalizada.

## Preguntas frecuentes

**¿Por qué `SP-005` se omite por defecto?**  
Los umbrales de aceptación de $C_{pk}$ (1.00, 1.33, 1.67) varían según la industria y el cliente. Dejar `threshold: 0` evita imponer un criterio arbitrario.

**¿Por qué `SP-004` marcó un registro cuyo $C_{pk}$ ya estaba calculado?**  
Las causas más comunes son usar desviación estándar global ($P_{pk}$) en la columna $C_{pk}$ o diferencias de redondeo superiores a la tolerancia `0.02`.

## Ecosistema e interoperabilidad

`dsh-spc-gbt-adapter` pertenece a la familia PerryLink y se combina con `dsh-ppap-check`, `dsh-fmea-table-check` y `dsh-sop-sync-check`. Consulta el catálogo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local de verificación completa:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->

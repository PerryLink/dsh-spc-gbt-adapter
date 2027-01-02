# dsh-spc-gbt-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-spc-gbt-adapter` es un complemento local de solo lectura y sin conexión para DeepSeek Harness orientado a auditar registros de control estadístico de procesos (SPC). Mediante la herramienta `spc_gbt_adapter`, verifica los límites de control, el orden respecto a la línea central, la cobertura del tamaño de subgrupo y la coherencia aritmética de las fórmulas $C_p$/$C_{pk}$ frente a la tabla convencional de constantes de GB/T 17989.2—2020.

![Tarjeta de herramienta dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-tool-card-2026-12-13.png)

> **Aviso de normas y límites estadísticos**: Este complemento toma como referencia GB/T 17989.2—2020 (que sustituye a la norma retirada GB/T 4091—2001). Dado que las normas nacionales basadas en ISO están protegidas por derechos de autor y no se incluyen cláusulas literales, el campo `excerpt` de cada regla declara explícitamente esa ausencia y limita la severidad a `warn` o `info`. `SP-002` asume gráficos X̄-R ($n=2..10$) por defecto; para gráficos X̄-s, I-MR, p o c, desactiva `SP-002` o proporciona `coefficients` personalizados. $C_p$/$C_{pk}$ usa la $\sigma$ intra-subgrupo mientras que $P_p$/$P_{pk}$ usa la $\sigma$ global; mezclar ambas activa `SP-004`. Este complemento no evalúa reglas de rachas Western Electric/Nelson ni certifica si un proceso está bajo control estadístico o es capaz.

## Inicio rápido

1. Instala el complemento:

```bash
dsh plugin --profile <name> add dsh-spc-gbt-adapter
```

### Prueba esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/SP-001-unsafe.json`)*

2. Ejecuta el script mínimo de muestra desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Con `samples/quickstart/input/SP-001-unsafe.json`, la salida esperada informa 1 `warn` (`SP-001`) y 1 `skipped` (`SP-005`, ya que `threshold` vale `0` por defecto).

![Salida de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación de constantes de límites de control (`SP-002`, `SP-007`)**: Usa constantes X̄-R integradas ($A_2$, $D_3$, $D_4$ para $n=2..10$) con tolerancia predeterminada `0.005` para comprobar los límites frente a la línea central y el rango medio, y valida que el tamaño de subgrupo esté en `2..10`.
- **Orden de límites e integridad de encabezados (`SP-001`, `SP-003`, `SP-006`)**: Comprueba encabezados de producto/proceso, nombres de características, tipos de gráfico y la relación monótona `lcl <= centerLine <= ucl`.
- **Verificación aritmética de índices de capacidad (`SP-004`, `SP-005`)**: Recalcula $C_p = (USL - LSL)/(6\sigma)$ y $C_{pk} = \min(USL - \bar{X}, \bar{X} - LSL)/(3\sigma)$ con tolerancia `0.02`, y permite definir un umbral organizativo opcional de $C_{pk}$ mediante `SP-005`.

## Cómo funciona

![Flujo de trabajo de dsh-spc-gbt-adapter](docs/assets/dsh-spc-gbt-adapter-flow-v5-light.svg)

1. Recibe un registro JSON por ruta `file` o contenido `material`, junto con el archivo YAML de reglas predeterminado o personalizado.
2. Evalúa las 7 reglas fila por fila registrando ubicación, campos, diferencias numéricas, referencias y avisos de `excerpt`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este complemento registra una herramienta de solo lectura en DeepSeek Harness y no añade subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `spc_gbt_adapter` | Audita límites de gráficos de control y aritmética $C_p$/$C_{pk}$ frente a las constantes de GB/T 17989.2—2020 | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos de espera en `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Referencia de configuración y reglas](docs/configuration.md) para ver todas las opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se calcula en memoria local sin acceso a red ni escritura en disco.
- **Solo aritmética e integridad**: No detecta patrones de falta de control ni certifica capacidad del proceso; todas las reglas integradas tienen tope `warn` o `info`.
- **Límites de tipo de gráfico y sigma**: `SP-002` apunta por defecto a gráficos X̄-R ($n=2..10$); mezclar $\sigma$ intra-subgrupo con $\sigma$ global ($P_p$/$P_{pk}$) dispara `SP-004`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Activar un umbral de $C_{pk}$ objetivo**: Copia `rules/spc-gbt-adapter.yaml`, fija `threshold` en `SP-005` según tu criterio (p. ej., `1.33` o `1.67`) y pásalo con `rulesFile`.
- **Compatibilizar otros tipos de gráfico**: Para registros X̄-s o I-MR, añade `"SP-002"` a `disabledRules` o aporta una tabla `coefficients` propia en tu YAML.

## Preguntas frecuentes

**¿Por qué `SP-005` se omite por defecto?**
Los umbrales de aceptación de $C_{pk}$ (1.00, 1.33, 1.67, etc.) varían según industria y cliente. Mantener `threshold: 0` evita imponer un criterio arbitrario hasta que configures el tuyo.

**¿Por qué `SP-004` marcó un registro cuyo $C_{pk}$ ya estaba calculado?**
Las causas más habituales son usar la desviación estándar muestral global (fórmula de $P_{pk}$) en la columna de $C_{pk}$ o diferencias de redondeo superiores a la tolerancia predeterminada de `0.02`.

## Ecosistema e interoperabilidad

`dsh-spc-gbt-adapter` forma parte de la familia de complementos PerryLink para DeepSeek Harness y se integra con complementos de calidad industrial como `dsh-ppap-check`, `dsh-fmea-table-check` y `dsh-sop-sync-check`. Consulta los 99 complementos en [Catálogo de la familia de complementos](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite completa de verificación local (typecheck, pruebas, citas, sincronización de README, comprobación autocontenida y lockfile):

```bash
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->

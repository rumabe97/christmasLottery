# Apple Web Design: guía de instalación y uso

Esta guía cubre cómo tener la skill disponible en todos tus proyectos y cómo sacar partido a cada pieza del paquete. Está escrita para Manjaro Linux con Claude Code y WebStorm, que es tu entorno; en macOS cambian solo las rutas de inicio.

## Índice

1. Qué hay dentro y para qué sirve cada cosa
2. Instalación global en Claude Code
3. Instalación por proyecto (cuando quieres una versión distinta)
4. Instalación en claude.ai y Claude Desktop
5. Usar el CSS en un proyecto
6. Los cinco modos de trabajo y cómo pedirlos
7. Las comprobaciones automáticas (`npm run check`) y CI
8. Tokens para Figma y otras herramientas
9. Calibrar y evaluar la skill
10. Mantenimiento: actualizar, versionar, adaptar a tu marca
11. Prompts que funcionan bien

---

## 1. Qué hay dentro

| Carpeta / archivo | Qué es | Cuándo lo tocas |
|---|---|---|
| `SKILL.md` | Punto de entrada que lee el agente. Modos, principios, tabla de rutas a las referencias. | Casi nunca. Solo si cambias la filosofía. |
| `references/` | Las cinco referencias que el agente consulta según la tarea, más `hig-mapping.md`, que dice de dónde sale cada regla. | Cuando quieras cambiar una regla de diseño. |
| `assets/css/` | La hoja de estilos. `index.css` importa el resto en capas. | Cuando la uses en un proyecto o cambies un token. |
| `assets/icons/` | 36 símbolos SVG con nombres de SF Symbols, sprite y sueltos. | Cuando necesites un icono. |
| `tokens/` | Los tokens exportados en formato W3C (JSON). Generado, no se edita a mano. | Para Figma o Style Dictionary. |
| `scripts/` | `export-tokens.mjs` genera el JSON; `check-contrast.mjs` verifica WCAG. | Los lanza `npm run check`. |
| `examples/` | Página completa de referencia y adaptadores React y Vue. | Para copiar estructura o ver la skill aplicada. |
| `playground/` | Una página buena y una mala con la review que cada una debe producir. | Para comprobar que el agente está calibrado. |
| `evals/evals.json` | Tres prompts de prueba con el resultado esperado. | Para probar cambios en la skill. |
| `.stylelintrc.json`, `.htmlvalidate.json` | Configuración de los linters. | Si quieres relajar o endurecer una regla. |

## 2. Instalación global en Claude Code

Claude Code busca skills en `~/.claude/skills/`. Cada skill es una carpeta con un `SKILL.md` en su raíz.

La forma que recomiendo es mantener el paquete en un repositorio propio y enlazarlo, así cada `git pull` actualiza la skill en todos los proyectos:

```bash
# 1. Descomprime donde guardes tu código
mkdir -p ~/dev && cd ~/dev
unzip ~/Descargas/apple-web-design.zip
cd apple-web-design
git init && git add -A && git commit -m "apple-web-design 2.2.0"

# 2. Enlaza como skill global
mkdir -p ~/.claude/skills
ln -s ~/dev/apple-web-design ~/.claude/skills/apple-web-design

# 3. Comprueba
ls -la ~/.claude/skills/
head -5 ~/.claude/skills/apple-web-design/SKILL.md
```

Abre Claude Code en cualquier proyecto y pregúntale "¿qué skills tienes disponibles?" o pídele directamente "revisa este componente con apple-web-design". Si no la ve, revisa que el enlace apunte a la carpeta que contiene `SKILL.md`, no a una carpeta padre.

Para que la use sin que la nombres cada vez, añade una línea a tu `~/.claude/CLAUDE.md` (instrucciones globales):

```markdown
Para cualquier trabajo de interfaz web (HTML, CSS, React, Vue, Svelte, Angular),
usa la skill apple-web-design: su CSS, sus tokens y su protocolo de review.
```

La descripción del `SKILL.md` ya está escrita para activarse con "Apple", "HIG", "limpio", "premium", "review de UI", etc., pero esa línea evita los casos en los que el agente decide que no hace falta.

## 3. Instalación por proyecto

Si un proyecto necesita una versión modificada (por ejemplo, con la marca del cliente), copia en vez de enlazar:

```bash
cd ~/dev/proyecto-cliente
mkdir -p .claude/skills
cp -r ~/dev/apple-web-design .claude/skills/apple-web-design
```

La skill del proyecto tiene prioridad sobre la global con el mismo nombre. Commitea `.claude/skills/` para que quien clone el proyecto la tenga.

## 4. Instalación en claude.ai y Claude Desktop

En la app web y de escritorio las skills se suben como ZIP desde los ajustes de tu cuenta (sección de skills o capacidades; el nombre exacto del menú cambia con las versiones, así que si no lo encuentras búscalo en la documentación de Anthropic). Sube el mismo `apple-web-design.zip`. Una vez subida, la skill se activa por su descripción igual que en Claude Code.

Ten en cuenta que ahí el agente no tiene tu sistema de archivos: puede aplicar principios y escribir código con las clases, pero no ejecutar `npm run check`.

## 5. Usar el CSS en un proyecto

### Opción A: dependencia npm desde tu repositorio

```bash
cd ~/dev/proyecto
npm install ~/dev/apple-web-design
```

Luego en tu CSS o en el punto de entrada de la app:

```css
@import "apple-web-design/assets/css/index.css";
```
```js
import "apple-web-design/assets/css/index.css";
```

Cuando actualices la skill, `npm update apple-web-design` en cada proyecto.

### Opción B: copiar la carpeta

Copia `assets/css` (y `assets/icons` si los usas) al proyecto y enlaza `index.css`. Más simple, pero las actualizaciones son manuales.

### Solo los tokens

Si el proyecto ya tiene componentes propios y solo quieres el sistema de valores:

```css
@import "apple-web-design/assets/css/tokens.css";
@import "apple-web-design/assets/css/schemes.css";
```

### Apariencia

Por defecto sigue el sistema operativo (claro u oscuro). Para forzar una:

```html
<html data-theme="dark">
```

Aumentar contraste y Reducir transparencia del sistema operativo se respetan solos.

### Marca del cliente

Sobrescribe el tinte en tu propio CSS, después del import:

```css
:root {
  --color-accent: light-dark(#5e2ca5, #a78bfa);
  --color-accent-hover: light-dark(#4f2590, #b8a1fb);
  --color-accent-active: light-dark(#421e7a, #c9b7fc);
  --color-accent-fill: light-dark(#5e2ca5, #6d3fb6);
  --color-accent-fill-hover: light-dark(#4f2590, #5e35a4);
  --color-accent-fill-active: light-dark(#421e7a, #502d8f);
}
```

Después pasa `npm run contrast` en la skill con esos valores (edita `tokens.css` temporalmente o copia el script al proyecto) para asegurarte de que el nuevo tinte cumple 4.5:1. Un morado claro sobre blanco suele fallar.

### Sobrescribir componentes

La hoja usa capas de cascada, así que cualquier CSS tuyo sin capa gana siempre. Nada de `!important`:

```css
.button--primary { border-radius: var(--radius-pill); }
```

### Clases principales

Consulta `references/css-classes.md` para el catálogo completo. Las que usarás a diario:

- Composición: `container`, `reading`, `stack--4/6/8`, `cluster`, `grid grid--2/3`, `section`.
- Texto: `text-large-title`, `text-title-1/2/3`, `text-headline`, `text-body`, `text-subhead`, `text-footnote`, `text-secondary`; `text-display` para un hero (uno por página).
- Controles: `button button--primary/secondary/tertiary/destructive`, `field` + `input`, `choice`, `switch`.
- Superficies: `card card--bordered`, `list` (lista agrupada tipo Ajustes de iOS) sobre `surface-grouped`, `surface-material` solo para cabeceras y capas flotantes.
- Feedback: `alert`, `toast`, `dialog`, `empty-state`, `spinner`, `skeleton`.

### Iconos

```html
<svg class="icon" aria-hidden="true"><use href="/assets/icons/sprite.svg#icon-chevron-right"/></svg>
```

Copia `sprite.svg` al proyecto y ajusta la ruta. En React, importa los archivos sueltos como componentes o usa el sprite igual. Los nombres están en `references/components.md`, sección 11.

## 6. Los cinco modos

El agente elige el modo por cómo le hablas. Ser explícito ayuda.

**CREATE.** "Crea una página de precios con tres planes para un SaaS de facturación, en HTML con el CSS de apple-web-design." Recibirás archivos completos, un solo botón primario, estados vacío/carga/error si aplican, y sin valores sueltos. Si el proyecto ya tiene tokens, dilo: "usa nuestros tokens de `tokens.css`, solo aplica los principios".

**REVIEW.** "Revisa `src/components/Checkout.tsx` con apple-web-design." Recibirás el informe con la plantilla fija: veredicto PASS/WARN/FAIL, hallazgos P0 a P3 con evidencia, impacto y recomendación, lo que funciona, y tres acciones prioritarias. No cambia código.

**FIX.** "El modal de confirmación es un div con onClick y en móvil no se puede cerrar; arréglalo." El agente busca la causa raíz (aquí: no es un `dialog` nativo), toca la capa mínima y valida estados y teclado.

**REFACTOR.** "Hay valores de spacing repetidos por toda la app; refactoriza a tokens sin cambiar el aspecto." Solo refactoriza cuando hay repetición o acoplamiento real, y conserva comportamiento.

**AUDIT.** "Audita la sección de onboarding antes de la release." Veredicto PASS/WARN/FAIL por áreas (propósito, jerarquía, usabilidad, accesibilidad, responsive, consistencia, tipografía, color, movimiento, rendimiento, acabado) con evidencia.

En cualquier modo puedes pedir "explica de dónde sale esa regla" y el agente citará `hig-mapping.md`.

## 7. Comprobaciones automáticas y CI

Dentro de la carpeta de la skill:

```bash
npm install
npm run check
```

Ejecuta cuatro cosas: `lint` (Stylelint: nada de colores ni píxeles sueltos, nada de `!important`, nombres BEM), `tokens` (regenera el JSON), `contrast` (mide 28 pares de colores en claro y oscuro contra WCAG 2.2 AA) y `validate` (html-validate con preset de accesibilidad sobre los ejemplos).

### Aplicar los mismos linters a tus proyectos

Copia `.stylelintrc.json` al proyecto, instala `stylelint stylelint-config-standard`, y ajusta el `overrides` para que tus archivos de tokens estén exentos de `color-no-hex`. En WebStorm, activa Stylelint en Settings → Languages & Frameworks → Style Sheets → Stylelint y marca "Run for files"; verás los avisos en el editor.

Para verificar contraste con tus propios colores, copia `scripts/check-contrast.mjs` y `scripts/export-tokens.mjs`; el segundo lee un `tokens.css` con la misma estructura de `light-dark()`.

### GitHub Actions

```yaml
name: design-system
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm run check
```

## 8. Tokens para Figma

`tokens/apple-web-design.tokens.json` está en formato W3C Design Tokens con dos sets, `light` y `dark`. En Figma, con el plugin Tokens Studio: Settings → Sync → importa el archivo (o apunta al repositorio de GitHub para que se sincronice). Cada token conserva su tipo (`color`, `dimension`, `fontWeight`, `duration`, `cubicBezier`, `shadow`), así que se aplican como estilos y variables.

El CSS sigue siendo la fuente de verdad. Si cambias un valor en Figma, cámbialo también en `tokens.css` y vuelve a exportar; si no, se desincronizan.

Con Style Dictionary puedes generar desde ese JSON variables para Swift, Kotlin o Tailwind si alguna vez lo necesitas.

## 9. Calibrar y evaluar la skill

Antes de fiarte de una review, comprueba que el agente está calibrado:

```
Revisa playground/intentionally-bad/index.html con apple-web-design
```

El resultado debe coincidir con `playground/expected-review.md`: FAIL, con los tres P0 (div clicable, input sin label, contraste sobre material) y los tres P1. Después pásale `playground/good/index.html`: debe ser PASS. Si marca P1 o peor en la buena, está sobreactuando; si le falta un P0 en la mala, está siendo blando. En ambos casos el problema suele estar en que no ha leído `review-protocol.md`; pídeselo explícitamente.

Los tres prompts de `evals/evals.json` sirven para probar cambios: lánzalos antes y después de tocar la skill y compara con `expected_output`.

## 10. Mantenimiento

**Actualizar la skill en todos los proyectos.** Con el enlace simbólico de la sección 2, basta con editar en `~/dev/apple-web-design` y hacer commit. Los proyectos que la instalaron por npm necesitan `npm update`.

**Versionar.** Sube la versión en `package.json` y añade una entrada en `CHANGELOG.md`. Las reglas de diseño cambian menos que el CSS; cuando cambies una, actualiza también `hig-mapping.md`.

**Seguir a Apple.** Las HIG cambian con cada WWDC (junio). Revisa `hig-mapping.md` contra la sección de Typography, Color y Materials de las HIG una vez al año y anota lo que cambie.

**Adaptar a tu marca de forma permanente.** Si Nextel Advisors va a tener su propio tinte, tipografía o radio en todos los proyectos, crea un archivo `brand.css` con las sobrescrituras y añádelo a `index.css` como última capa. No edites los tokens base: así puedes seguir actualizando la skill sin perder tu marca.

**Añadir un componente.** Especifícalo primero en `references/components.md` con la plantilla que siguen los demás (elemento, propósito, anatomía, variantes, estados, teclado, responsive, contenido, cuándo no usarlo), después el CSS con tokens, después el ejemplo. Pasa `npm run check`.

## 11. Prompts que funcionan bien

- "Crea la pantalla de ajustes de notificaciones como lista agrupada estilo iOS, con apple-web-design."
- "Revisa este componente. Formato de review de apple-web-design, sin reescribir nada."
- "Audita `/checkout` y dame solo los P0 y P1."
- "Esta tabla no funciona en móvil. Recomponla según apple-web-design, no la escondas."
- "Convierte este diseño de Figma a HTML con las clases de apple-web-design; los textos y datos son los reales del cliente, no inventes copy."
- "¿Por qué el secundario es 75% y no 60% como en las HIG?" (te lo explicará con el número de contraste).
- "Añade un componente `stepper` siguiendo el estándar de componentes de la skill."

Un último consejo: cuando el resultado no te convenza, no le pidas "hazlo más bonito". Pídele que pase su propia auditoría de pre-entrega ("aplica el pre-delivery audit del SKILL.md a lo que acabas de generar"). Casi siempre encuentra él mismo lo que falla.

<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <strong lang="es">Español</strong> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.es.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · Gráficos, controles e interfaz · Ver Reedlight, un cortometraje de 24 segundos en el que un martín pescador se lanza al agua">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Instalar</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.es.html"><b>Jugar&nbsp;a&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.es.html"><b>Explorar&nbsp;en&nbsp;3D</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/es.html">90&nbsp;ejemplos&nbsp;de&nbsp;peticiones</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/es.html">1.000&nbsp;notas&nbsp;de&nbsp;investigación</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.es.html) ayuda a tu agente de programación a pulir **los gráficos, los controles y la experiencia de juego** en proyectos 2D y 3D. Tú decides las reglas y el estilo visual. Si al girar pierdes de vista el lugar de aterrizaje o un botón tarda en responder, reproduce ese instante y prueba un cambio cada vez.

**¿Qué imagen debería guardar la cámara?** [Haz una foto justo antes de que el martín pescador parpadee](https://dlcksghl159.github.io/realism-lab/reed/index.es.html). Comparamos el último fotograma que el juego había terminado de dibujar con el siguiente. La valoración de la foto cambió en [42 de 54 pares elegidos por su dificultad](../../studies/reed/shutter.md). Esa proporción no mide la frecuencia del problema en una partida normal.

Pulsa `P` para detener el vuelo y `L` para cambiar de idioma sin perder el encuadre ni las fotos. [Compara dos versiones de una indicación que tapaba el ojo del ave.](../../studies/reed/field/)

<a id="install"></a>

## Instalación

Pega esta línea en Codex. La rama `install` solo contiene la skill y su documentación.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

También puedes ejecutar la [CLI de Skills](https://github.com/vercel-labs/skills#quick-start) en la carpeta del proyecto con Node.js 22.20 o posterior. Basta con uno de los dos métodos.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[Descargar el ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [Instrucciones de la skill](../../skills/realism-lab/SKILL.md) · [Guía de diagnóstico](GUIDE.md) · [62 guías](../../skills/realism-lab/references/)

<details>
<summary>Instalación manual, otros agentes y motores compatibles</summary>

- Extrae la carpeta `realism-lab` del ZIP en `.agents/skills/` del proyecto o en `~/.agents/skills/` para tu cuenta. Comprueba que existe `realism-lab/SKILL.md`. Si la skill no aparece, reinicia Codex.
- Para Claude Code o Cursor, sustituye `--agent codex` por `--agent claude-code` o `--agent cursor`. [Agentes compatibles](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- Los ejemplos usan el navegador, Three.js, Blender y Godot. En Unity o Unreal, adapta las pruebas a las API de entrada, física y renderizado del proyecto. Comparar funciones entre lenguajes no valida otros editores ni dispositivos físicos.

</details>

## Pruébalo en tu proyecto

[Compara las cámaras a 45° y 62°](https://dlcksghl159.github.io/realism-lab/guide/#es/clarity). ¿Ves al escarabajo detrás del búho? Adapta la petición a tu juego y cópiala. Para usar la guía sin conexión, abre `scripts/guide.html` en la carpeta de la skill instalada.

[![A 45° el búho tapa parte del escarabajo. Al mirar hacia abajo a 62° se separan las dos siluetas.](../../web/guide/previews/es.webp)](https://dlcksghl159.github.io/realism-lab/guide/#es/clarity)

```text
$realism-lab Al girar rápido pierdo de vista el siguiente tejado. Conserva el salto y el estilo visual.
Cambia un solo ajuste de la cámara. Repite el recorrido con el HUD visible a dos tasas de fotogramas.
Muéstrame cuándo se ve el aterrizaje antes y después. Prueba también un cambio brusco de dirección.
```

[Controlar al mensajero](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [Comparar cuatro cámaras](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Más peticiones](PROMPTS.md) · [Revisar una escena](../../skills/realism-lab/references/polish.md)

## ¿Dónde está la línea de flotación?

[![Una boya roja con un banderín de rayas se eleva sobre una ola frente al faro.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#es)

[**Gira la cámara en 3D**](https://dlcksghl159.github.io/realism-lab/wake/#es&take=a&s=90&cross=60&t=3.335125&ink=1) · [Ver el vídeo de 32 s](https://dlcksghl159.github.io/realism-lab/wake/watch.html#es) · [Ver las mediciones](../../studies/wake/)

En este fotograma, la boya baja 17,5 cm al tener en cuenta el desplazamiento lateral de la ola. El mar sigue en pausa. Prueba los dos métodos en el corte en 2D.

## Una misma ave en tres etapas

| [![Silueta del pico y las plumas con material neutro](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![Plumas a color y juncos enfocados](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![Ojo cercano nítido sobre un fondo desenfocado](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [Forma y silueta](../../studies/reed/shape.md) | [Color e iluminación](../../studies/reed/light.md) | [Lente y enfoque](../../studies/reed/pupil.md) |

La pose, la iluminación y la cámara permanecen fijas. Primero se aprecia la forma con un material neutro. Después se recuperan los sombreadores de las plumas y los ojos. Por último se combina la luz que pasa por distintos puntos de la lente para enfocar el ojo más cercano. [Mueve la luz](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**Gira el ave en 3D**](https://dlcksghl159.github.io/realism-lab/reed/model.es.html) · Observa cómo cambia la luz en la punta del ala inferior. [Descargar el GLB · 16,3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Toma de 9 s](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Descargar la escena de Blender · 23,9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Estudio en Blender](../../studies/reed/transfer/take.md)

[**Comparar dos importaciones en Godot**](https://dlcksghl159.github.io/realism-lab/reed/transfer.es.html) · En el fotograma 81, la misma ala roza el lomo en una vista y se alza por encima de la cabeza en la otra. [Consultar las mediciones](../../studies/reed/transfer/godot.md) · [Descargar el proyecto de Godot · 12,3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [Demostración · 14 s en inglés](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[Ver el corto de 24 s](https://dlcksghl159.github.io/realism-lab/reed/film.es.html) · [Comparar tres montajes](https://dlcksghl159.github.io/realism-lab/reed/film.es.html#cuts) · [Ampliar la salpicadura](https://dlcksghl159.github.io/realism-lab/reed/film.es.html#spray) · [Cómo se hizo](../../studies/reed/)

## Compara los cambios mientras juegas

| [![Locomotora de vapor en un puente](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![Primer cliente, libreta de pedidos y tres ingredientes](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **Reflejos** · [Arrastra el separador](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) y mira el agua bajo el puente. El dorado marca los píxeles que cambiaron. [Reproducir la prueba](../../studies/line/reflection.md). | **Legibilidad** · [Alterna entre las dos pantallas](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). De 1.680 etiquetas comparadas en las mismas condiciones, 44 quedaron por debajo del contraste previsto antes del ajuste y ninguna después. [Ver las muestras](../../studies/tea/lettering.md). |

**¿Dónde quedaron las diagonales?** Abre [Stick Check](https://dlcksghl159.github.io/realism-lab/look/#es) y elige **Comparar ajustes de mira**. Al trazar un círculo pequeño con el stick, una zona muerta por eje anuló 12 de 360 direcciones. Una zona circular conservó las 360. Al aplicarla dos veces se perdieron todas. [Repetir la prueba](../../studies/look/).

[**Mueve la barra de tiempo**](https://dlcksghl159.github.io/realism-lab/hud/#es) hasta que veas dónde se posan las patas. Pasa a la punta del ala. ¿Sirve la misma posición? Puedes [comparar dos diseños sobre tus propias capturas](../../studies/hud/) y guardar la imagen. [Ver la comparación · 20 s](https://dlcksghl159.github.io/realism-lab/hud/hud.es.mp4)

[Amplía el texto al 200 %](https://dlcksghl159.github.io/realism-lab/cover/#es/200/eye). ¿Dónde pondrías los tres botones para que se siga viendo el ojo del ave?

¿Qué pluma toca primero la marca dorada? [Invierte la inclinación](https://dlcksghl159.github.io/realism-lab/pen/#es/60/250/1/1/0/1/0) · ¿Distingues los avisos para dos muelles distintos? [Cambia de remitente](https://dlcksghl159.github.io/realism-lab/quay/compare.html#es/24)

Abre los archivos HTML de [Stick Check](../../skills/realism-lab/scripts/stick.html), [HUD Check](../../skills/realism-lab/scripts/hud.html) y [Frame Check](../../skills/realism-lab/scripts/frame.html) incluidos en la skill. Funcionan sin conexión y procesan los registros de entrada y las capturas en la pestaña. Los juegos, los vídeos y los modelos se ofrecen por separado.

## Nueve juegos en el navegador

| Juego | Qué probar | Guía para tu juego |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.es.html) | [Congelar un aleteo](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [Captura y fotograma](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [Servir té con un pulsador](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [Controles accesibles](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Seguir al tren en una curva](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Bielas y ruedas](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Tomar el control del mensajero](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Cámara y pixel art](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Detener el duelo entre dos fotogramas clave](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Deformación y exportación](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Retrasar la campana un paso de simulación](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [Sonido direccional y subtítulos](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Saltar del barco antes del giro](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Plataformas móviles](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Evitar que una flecha tape el paquete](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD y texto](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Contar las gotas que siguen en el aire](https://dlcksghl159.github.io/realism-lab/flow.html) | [Respuesta a las acciones](../../skills/realism-lab/references/feedback.md) |

## Investigación y ejecución local

Las [1.000 notas](https://dlcksghl159.github.io/realism-lab/library/es.html) enlazan a fuentes en nueve idiomas, ejercicios y guías. Indican qué parte se consultó, por ejemplo un fragmento de subtítulos. Puedes buscar en español, consultar el texto en inglés y copiar una petición para probar el cambio en tu juego. Las [pruebas que realizamos](../../studies/) se documentan por separado. Las instrucciones internas, los estudios completos y las interfaces de los otros ocho juegos están en inglés. Puedes pedirle al agente que trabaje en español.

**¿Qué conviene probar ahora?** En dos juegos, el mejor criterio de selección cambió según el número de pruebas. [Varía la cantidad](../../studies/forecast/budget.md) · [Compara tus propias opciones](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

Para buscar sin conexión, ejecuta `python scripts/notes.py --edition es "deslizamiento del pie"` desde la carpeta de la skill. Para probar todos los ejemplos, descarga el repositorio completo y ejecuta este comando desde la raíz con Python 3.10 o posterior.

```sh
python tools/serve.py
```

[Abrir en tu equipo](http://127.0.0.1:4178/) · [Herramientas opcionales y requisitos](../../skills/realism-lab/references/tools.md)

[Cómo contribuir](../../CONTRIBUTING.md) · [Informar de un problema](https://github.com/dlcksghl159/realism-lab/issues) · [Versiones](https://github.com/dlcksghl159/realism-lab/releases) · [Edición completa en inglés](../../README.md)

El código y las instrucciones del agente se publican bajo la licencia [MIT](../../LICENSE). Los textos, las imágenes y las comparaciones originales se comparten bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Créditos y licencias de terceros](../../ATTRIBUTION.md).

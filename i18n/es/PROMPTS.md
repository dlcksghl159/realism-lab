[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · **Español** · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · [Français](../fr/PROMPTS.md)

# Peticiones para juegos

[**Explorar en la web**](https://dlcksghl159.github.io/realism-lab/prompts/es.html) · [Instalar](README.md#install) · [Guía de diagnóstico](GUIDE.md) · [Realism Lab](README.md)

Instala Realism Lab en tu proyecto y prueba una de estas peticiones. Adapta la escena, el dispositivo de entrada y la tasa de fotogramas a tu juego.

<a id="contents"></a>

## Índice

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [Primeros pasos](#topic-design) | [Escena 3D](#topic-world) | [Personajes](#topic-npc) |
| [2D y sprites](#topic-paper) | [Puntería](#topic-turn) | [Decisiones](#topic-choices) |
| [Puzles](#topic-yard) | [Sonido](#topic-sound) | [Accesibilidad](#topic-access) |
| [Controles y respuesta](#topic-play) | [Foto y vídeo](#topic-capture) | [Animación 3D](#topic-motion) |
| [Cámara e interfaz](#topic-ui) | [Renderizado](#topic-graphics) | [Combate](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   Primeros pasos

<a id="q-prototype"></a>

### 01   Pulir un instante del juego

```text
$realism-lab Elige una acción de mi juego.
Conserva sus reglas y su estilo.
A velocidad normal, localiza el primer
fallo de imagen, control o respuesta.
Cambia una sola cosa, compara con el original desde
la misma cámara y prueba un cambio brusco de sentido.
```

[Leer la guía](../../skills/realism-lab/references/polish.md) · [Guía de diagnóstico](GUIDE.md#check-polish) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#prototype)

<a id="q-look"></a>

### 02   Elegir la dirección artística

```text
$realism-lab Propón dos tratamientos visuales para el primer encuentro.
Muéstralos a distancia de juego con el HUD activo.
Sigue con uno durante el movimiento, un fallo y el reintento.
Conserva un ejemplo en el que funcione mejor la otra opción.
```

[Leer la guía](../../skills/realism-lab/references/direction.md) · [Guía de diagnóstico](GUIDE.md#check-direction) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#look)

<a id="q-screen"></a>

### 03   Diseñar la primera pantalla

```text
$realism-lab Crea la primera pantalla que se pueda manejar en el juego.
Enséñame qué decido y cuánto cuesta.
Comprueba el foco, los textos largos, el uso con
una mano y cómo volver desde una acción no disponible.
Captúrala al tamaño mínimo admitido.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guía de diagnóstico](GUIDE.md#check-menus) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#screen)

<a id="q-tutorial"></a>

### 04   Enseñar un movimiento

```text
$realism-lab Enseña una acción mediante la disposición del nivel.
Prepara otra situación poco familiar sin la
pista e intenta superarla sin usar esa acción.
Dame un plan breve para probarlo con alguien que nunca haya jugado.
```

[Leer la guía](../../skills/realism-lab/references/teaching.md) · [Guía de diagnóstico](GUIDE.md#check-teaching) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#tutorial)

<a id="q-pair"></a>

### 05   Pierdo de vista a mi compañero

```text
$realism-lab Repite una entrega de objetos en mi juego
cooperativo desde las dos perspectivas y sin chat de voz.
Interrúmpela y muestra quién tiene el objeto antes, durante y después.
Mantén las reglas e indica qué pruebas exigen dos personas.
```

[Leer la guía](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [Guía de diagnóstico](GUIDE.md#check-clarity) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#pair)

<a id="q-speed"></a>

### 06   Veo la curva demasiado tarde

```text
$realism-lab Mantén el trazado y el manejo del coche.
Marca cuándo se ve la salida por
primera vez y el último punto útil de frenado.
Compara un ajuste de cámara a dos velocidades,
con un rival delante y con menos inclinación.
```

[Leer la guía](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [Guía de diagnóstico](GUIDE.md#check-levels) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#speed)

↑ [Índice](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D y sprites

<a id="q-snap"></a>

### 07   El sprite tiembla al mover la cámara

```text
$realism-lab Reproduce el temblor con un
pie que debería quedarse quieto en pantalla.
Compara redondear las posiciones por
separado con redondear tras restar la cámara.
Prueba una coordenada negativa, un
desplazamiento lento y un cambio de tamaño.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Guía de diagnóstico](GUIDE.md#check-pixels) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#snap)

<a id="q-edge"></a>

### 08   No salto a tiempo desde el tejado

```text
$realism-lab En el hueco más ajustado,
compara una pulsación breve y otra mantenida.
Marca el intervalo para saltar y prueba
ambos extremos desde parado y a toda velocidad.
Indica qué condiciones de entrada da por supuestas cada ayuda.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [Guía de diagnóstico](GUIDE.md#guide-interface) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#edge)

<a id="q-stamp"></a>

### 09   El objeto se pierde contra el cielo

```text
$realism-lab Compara el objeto que se puede
recoger sin borde y con dos grosores de contorno.
Usa el fotograma más luminoso a tamaño original y a la mitad.
Distingue lo que demuestra el contraste
medido y lo que falta probar con una persona.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guía de diagnóstico](GUIDE.md#check-clarity) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#stamp)

<a id="q-tiles"></a>

### 10   Hay líneas entre las baldosas

```text
$realism-lab Sigue una junta desde el dibujo de las baldosas
hasta la escala de pantalla, pasando por el borde del atlas.
Comprueba una posición negativa y el zoom mínimo.
Conserva la cuadrícula de colisiones e indica dónde se abre el hueco.
```

[Leer la guía](../../skills/realism-lab/references/pixels.md) · [Guía de diagnóstico](GUIDE.md#check-pixels) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#tiles)

<a id="q-attachment"></a>

### 11   El accesorio se separa del personaje

```text
$realism-lab Sujeta el accesorio a un
anclaje con nombre en cada pose del sprite.
Compara caminar, girar, aterrizar y un
fotograma invertido en dos niveles de zoom.
Marca la mayor separación involuntaria.
```

[Leer la guía](../../skills/realism-lab/references/pixels.md) · [Guía de diagnóstico](GUIDE.md#check-animation) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#attachment)

<a id="q-hint"></a>

### 12   Los botones tapan el aterrizaje

```text
$realism-lab Deja visible el próximo
aterrizaje al distribuir los controles táctiles.
Prueba dos dedos en ambos órdenes, un gesto cancelado, un
cambio de tamaño durante el salto y un botón pulsado al reanudar.
```

[Leer la guía](../../skills/realism-lab/references/controls.md) · [Guía de diagnóstico](GUIDE.md#check-clarity) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#hint)

↑ [Índice](#contents)

<a id="topic-yard"></a>

## 13 – 18   Puzles

<a id="q-first"></a>

### 13   La pista oculta el próximo movimiento

```text
$realism-lab Repite los dos primeros movimientos de mi puzle.
Conserva la solución y la dificultad.
Busca dónde una pista tapa una casilla que ha cambiado o llega tarde.
Compara un ajuste y repite sin la pista.
```

[Leer la guía](../../studies/line/puzzles.md) · [Guía de diagnóstico](GUIDE.md#check-teaching) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#first)

<a id="q-target"></a>

### 14   Al tocar se elige otro objeto

```text
$realism-lab En la pantalla más concurrida, repite toques
directos, roces del borde y toques en huecos deliberados.
Cuenta por separado la acción equivocada y la falta de respuesta.
Invierte el orden de candidatos y varía el coste de equivocarse.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/pick/) · [Guía de diagnóstico](GUIDE.md#check-selection) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#target)

<a id="q-costs"></a>

### 15   Cuesta acertar en el objetivo

```text
$realism-lab Compara el área real del objeto seleccionable
con otra más amplia aplicando los mismos desplazamientos.
Cuenta aciertos, errores y toques perdidos.
Muestra a qué coste de error se invierte la preferencia.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [Guía de diagnóstico](GUIDE.md#check-selection) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#costs)

<a id="q-markers"></a>

### 16   Un movimiento rápido pierde el sonido

```text
$realism-lab Haz que cada señal del movimiento se active una
sola vez aunque se retrase un fotograma o cambie la velocidad.
Compara los eventos antes y después al saltar en
el tiempo, reanudar e interrumpir una animación.
```

[Leer la guía](../../studies/line/events.md) · [Guía de diagnóstico](GUIDE.md#check-markers) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#markers)

<a id="q-undo"></a>

### 17   Deshacer duplica una recompensa

```text
$realism-lab Permite deshacer y rehacer un movimiento real.
Interrumpe la animación, toma otro camino después
de deshacer y reinicia desde un punto de control.
Comprueba tablero, saldo, turnos y efectos de un solo uso.
```

[Leer la guía](../../skills/realism-lab/references/history.md) · [Guía de diagnóstico](GUIDE.md#check-history) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#undo)

<a id="q-rails"></a>

### 18   Las ruedas patinan en las curvas

```text
$realism-lab Sigue los dos ejes y la biela en la curva más cerrada.
Mide el deslizamiento y el contacto a velocidad de marcha.
Vuelve a cruzar la junta en sentido contrario.
Distingue la malla visible de la geometría de colisión.
```

[Leer la guía](../../skills/realism-lab/references/miniatures.md) · [Guía de diagnóstico](GUIDE.md#check-miniatures) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#rails)

↑ [Índice](#contents)

<a id="topic-play"></a>

## 19 – 24   Controles y respuesta

<a id="q-controls"></a>

### 19   Pulso el botón pero no salto

```text
$realism-lab Reproduce un salto perdido.
Prueba pulsaciones cortas a 30, 60 y 120 Hz.
Después retrasa la llegada de la entrada.
Compara saltos perdidos, tardíos e
involuntarios antes y después de una corrección.
```

[Leer la guía](../../studies/route/handling.md) · [Guía de diagnóstico](GUIDE.md#guide-interface) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#controls)

<a id="q-interrupt"></a>

### 20   Dos avisos se tapan

```text
$realism-lab Activa dos avisos a la vez con
subtítulos y letra grande en la pantalla más pequeña.
Mantén legible la acción urgente.
Prueba un nombre de tecla largo, un pulgar en pantalla y una interrupción.
Registra texto oculto, solapes y tiempo de respuesta.
```

[Leer la guía](../../studies/moon/navigation.md) · [Guía de diagnóstico](GUIDE.md#guide-feedback) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#interrupt)

<a id="q-interaction"></a>

### 21   La acción funciona aunque indique un fallo

```text
$realism-lab Sigue una pulsación de Usar desde
justo antes del aterrizaje hasta el último paso válido.
Cuenta mensajes contradictorios y acciones accidentales tras una pausa.
Mide el tiempo perdido cuando de verdad falla.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [Guía de diagnóstico](GUIDE.md#check-feedback) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#interaction)

<a id="q-bindings"></a>

### 22   Un cambio de tecla rompe los controles

```text
$realism-lab Prueba conflictos de asignación,
cancelación, restablecimiento y reconexión.
Actualiza las indicaciones de los controles reales.
Comprueba que una pulsación del menú nunca active una acción del juego.
```

[Leer la guía](../../skills/realism-lab/references/controls.md) · [Guía de diagnóstico](GUIDE.md#check-controls) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#bindings)

<a id="q-deck"></a>

### 23   Me resbalo en una plataforma móvil

```text
$realism-lab Sal caminando en línea recta de
una plataforma móvil y salta desde el borde.
Compara apoyo, deriva relativa, velocidad de salida y
aterrizaje con distintas frecuencias de simulación y al girar.
```

[Leer la guía](../../studies/landing/transfer.md) · [Guía de diagnóstico](GUIDE.md#check-platforms) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#deck)

<a id="q-loop"></a>

### 24   Pierdo el objetivo al reintentar

```text
$realism-lab Repite un acierto, un fallo y
un reintento durante la respuesta visual.
Comprueba cuándo se leen el objetivo, el resultado y la siguiente acción.
Corrige una señal desfasada
conservando las reglas de guardado y recompensa.
```

[Leer la guía](../../skills/realism-lab/references/feedback.md) · [Guía de diagnóstico](GUIDE.md#check-play) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#loop)

↑ [Índice](#contents)

<a id="topic-ui"></a>

## 25 – 30   Cámara e interfaz

<a id="q-framing"></a>

### 25   Un objeto tapa al personaje

```text
$realism-lab Haz pasar la silueta detrás del
obstáculo más cercano en vertical y horizontal.
Compara el rayo central con la visibilidad de los bordes.
Ajusta el encuadre, mide con cuánta antelación se
ve el camino y revisa el primer fotograma obstruido.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [Guía de diagnóstico](GUIDE.md#check-clarity) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#framing)

<a id="q-camera"></a>

### 26   La cámara atraviesa las paredes

```text
$realism-lab Graba una esquina interior,
una puerta baja y un giro junto a una pared.
Compara un rayo central con un barrido del volumen de la cámara.
Cuenta los recortes en las esquinas de la imagen
y mide el tiempo de vuelta a la distancia normal.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Guía de diagnóstico](GUIDE.md#check-camera) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#camera)

<a id="q-readability"></a>

### 27   El HUD desaparece al sol

```text
$realism-lab Comprueba el HUD en zonas claras y oscuras.
Mantén legibles una acción y un objetivo en
pantalla de móvil, con texto al 200% y sin color.
Conserva los controles táctiles y de teclado.
```

[Leer la guía](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [Guía de diagnóstico](GUIDE.md#check-hud) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#readability)

<a id="q-marker"></a>

### 28   El marcador cubre a mi personaje

```text
$realism-lab Repite un salto y un giro brusco.
Evita que el marcador de destino tape al personaje y los controles.
Cuenta solapes, fotogramas ocultos y desplazamientos bruscos.
Muéstrame la peor transición.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Guía de diagnóstico](GUIDE.md#check-clarity) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#marker)

<a id="q-glyph"></a>

### 29   La letra pequeña se ve borrosa

```text
$realism-lab Captura la indicación de tecla más pequeña
en vertical y horizontal con dos densidades de píxeles.
Compara la rasterización de la fuente a tamaño visible fijo.
Muestra dónde mejora y dónde empeora, y si cabe al reasignar la tecla.
```

[Leer la guía](../../studies/docks/type.md) · [Guía de diagnóstico](GUIDE.md#check-hud) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#glyph)

<a id="q-focus"></a>

### 30   No consigo salir de un menú

```text
$realism-lab Completa los ajustes solo con mando.
Recupera el foco al volver, permite usar otro dispositivo tras una
desconexión y confirma que cerrar el menú no active una acción de juego.
```

[Leer la guía](../../skills/realism-lab/references/menus.md) · [Guía de diagnóstico](GUIDE.md#check-menus) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#focus)

↑ [Índice](#contents)

<a id="topic-world"></a>

## 31 – 36   Escena 3D

<a id="q-hinge"></a>

### 31   La armadura se atraviesa al moverse

```text
$realism-lab Revisa una pieza articulada en un ciclo
completo, incluidas las poses intermedias importadas y el regreso.
Mide la holgura con unidades.
Conserva la silueta y vuelve a comprobar
la articulación más próxima tras un cambio.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [Guía de diagnóstico](GUIDE.md#check-clearance) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#hinge)

<a id="q-gait"></a>

### 32   Los pies patinan al girar

```text
$realism-lab Compara las zancadas adaptadas a la
velocidad con fijar el pie a una plataforma móvil.
Mide el deslizamiento local en recta y al girar.
Examina el despegue de la punta, el paso
fuera del borde y la rodilla extendida.
```

[Leer la guía](../../studies/docks/gait.md) · [Guía de diagnóstico](GUIDE.md#check-stride) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#gait)

<a id="q-contact"></a>

### 33   Los objetos flotan sobre el suelo

```text
$realism-lab Busca un objeto que flote o se hunda.
Mide la distancia con signo a su apoyo durante un giro.
Prueba una forma ajustada antes de cambiar la
sombra y muestra la postura con mayor error.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/ground.html) · [Guía de diagnóstico](GUIDE.md#check-space) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#contact)

<a id="q-surface"></a>

### 34   El metal parece plástico

```text
$realism-lab Examina el material de un objeto destacado.
Fija la cámara, la exposición y la iluminación.
Cambia un solo canal, captura la
diferencia y repite desde un ángulo rasante.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [Guía de diagnóstico](GUIDE.md#check-surface) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#surface)

<a id="q-budget"></a>

### 35   La silueta cambia de golpe a distancia

```text
$realism-lab Compara dos niveles de detalle
de la malla en una ruta de cámara repetible.
Examina la diferencia más visible y un contacto.
Mantén el límite de triángulos y prueba un ángulo nuevo tras el cambio.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Guía de diagnóstico](GUIDE.md#check-geometry) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#budget)

<a id="q-skyline"></a>

### 36   El horizonte pierde su perfil

```text
$realism-lab Mantén fijo el número de triángulos del terreno.
Compara la silueta desde el aterrizaje y desde dos vistas nuevas.
Mide aparte los errores de las
superficies transitables antes de elegir la malla.
```

[Leer la guía](../../studies/docks/ridge.md) · [Guía de diagnóstico](GUIDE.md#check-geometry) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#skyline)

↑ [Índice](#contents)

<a id="topic-turn"></a>

## 37 – 42   Puntería

<a id="q-deadzone"></a>

### 37   Las diagonales pequeñas se pierden

```text
$realism-lab Mide la deriva del stick en reposo.
Repite la misma entrada con una zona muerta circular y otra por eje.
Cuenta los giros perdidos y muestra dónde
cambia por primera vez una diagonal intencionada.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [Guía de diagnóstico](GUIDE.md#check-look) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#deadzone)

<a id="q-aimzoom"></a>

### 38   Al acercar la vista pierdo puntería

```text
$realism-lab Compara dos reglas de sensibilidad
con el campo de visión más amplio y el más estrecho.
Prueba un ajuste corto cerca de la mira
y un giro rápido hacia el mismo blanco.
Muestra las ventajas y pérdidas antes de cambiar el valor inicial.
```

[Leer la guía](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [Guía de diagnóstico](GUIDE.md#check-look) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#aimzoom)

<a id="q-delta"></a>

### 39   El giro del ratón depende de los FPS

```text
$realism-lab Registra por separado los
desplazamientos del ratón y las muestras del stick.
Repite un giro a dos ritmos de dibujo con un fotograma largo.
Comprueba ángulo total, paso máximo, entrada
en pausa y primer giro al recuperar el foco.
```

[Leer la guía](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [Guía de diagnóstico](GUIDE.md#guide-camera) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#delta)

<a id="q-pinch"></a>

### 40   El zoom con dos dedos se desvía

```text
$realism-lab Mantén el objeto entre los
dedos mientras desplazo y amplío la vista.
Prueba un segundo toque cerca de un botón, la
cancelación de un toque, un cambio de tamaño y el límite de zoom.
Evita un deslizamiento involuntario al levantar un dedo.
```

[Leer la guía](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [Guía de diagnóstico](GUIDE.md#guide-camera) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#pinch)

<a id="q-catchup"></a>

### 41   Un tirón hace girar la cámara

```text
$realism-lab Fuerza tres pasos de simulación antes de
dibujar un fotograma y apunta durante ese intervalo.
Cuenta cuántas veces se aplica la entrada, registra la
dirección usada para la acción y compárala con la mira.
```

[Leer la guía](../../studies/look/) · [Guía de diagnóstico](GUIDE.md#guide-camera) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#catchup)

<a id="q-railaim"></a>

### 42   El stick me desvía en una pasarela

```text
$realism-lab Usa la misma entrada sin procesar para comparar dos
curvas en una pasarela estrecha y en un giro preciso de cámara.
Mide la deriva junto al borde y el menor giro deliberado.
Separa los ajustes si lo justifican los resultados.
```

[Leer la guía](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [Guía de diagnóstico](GUIDE.md#guide-interface) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#railaim)

↑ [Índice](#contents)

<a id="topic-sound"></a>

## 43 – 48   Sonido

<a id="q-doorway"></a>

### 43   El sonido parece atravesar la pared

```text
$realism-lab Traza dos caminos desde
el sonido hasta el oyente en mi nivel.
Mueve una puerta y compara la
dirección aparente, la ganancia y el subtítulo.
Dibuja el recorrido y explica qué aproximación se ha usado.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guía de diagnóstico](GUIDE.md#check-hearing) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#doorway)

<a id="q-sync"></a>

### 44   La salpicadura suena antes de tiempo

```text
$realism-lab Mide el contacto visible y el
inicio de su efecto sonoro a dos velocidades.
Registra la hora del evento, la muestra de
audio programada y el primer fotograma visible.
Trata por separado la latencia del equipo de audio.
```

[Leer la guía](../../studies/reed/film/sound.md) · [Guía de diagnóstico](GUIDE.md#check-contact) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#sync)

<a id="q-cue"></a>

### 45   Falta el sonido de una pisada

```text
$realism-lab Conserva cada pisada prevista durante un tirón.
Cubre el paso por el límite de un bucle, la pausa, el
cambio de posición, el punto final exacto y el recorrido inverso.
Muestra que cada señal audible se reproduce una vez.
```

[Leer la guía](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [Guía de diagnóstico](GUIDE.md#check-markers) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#cue)

<a id="q-caption"></a>

### 46   La señal necesita un subtítulo

```text
$realism-lab Convierte un sonido esencial en una señal
visual que indique qué hacer, su dirección y duración.
Pruébala en silencio, al girar y con dos eventos simultáneos.
Comprueba que el subtítulo respete las mismas reglas de visibilidad.
```

[Leer la guía](../../skills/realism-lab/references/hearing.md#render-and-caption) · [Guía de diagnóstico](GUIDE.md#check-access) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#caption)

<a id="q-doorloop"></a>

### 47   El zumbido cambia de lado

```text
$realism-lab Estabiliza la dirección
aparente del sonido junto a dos aberturas parecidas.
Cuenta cambios de ruta al cruzar despacio.
Cierra el paso activo y mide cuánto
tarda el nuevo camino en tomar el relevo.
```

[Leer la guía](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [Guía de diagnóstico](GUIDE.md#check-hearing) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#doorloop)

<a id="q-cutcue"></a>

### 48   El sonido se repite en un corte

```text
$realism-lab Ajusta un efecto sonoro a
este montaje con cambios de velocidad.
Marca el instante de origen, el fotograma de salida y la muestra de audio.
Prueba un evento justo en el corte y
otro repetido desde un ángulo distinto.
```

[Leer la guía](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [Guía de diagnóstico](GUIDE.md#check-markers) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#cutcue)

↑ [Índice](#contents)

<a id="topic-capture"></a>

## 49 – 54   Foto y vídeo

<a id="q-expose"></a>

### 49   Guardar la foto que vi

```text
$realism-lab Crea un modo foto que guarde la
última imagen dibujada por completo, sin el HUD.
Prueba un giro, un parpadeo y un cambio de tamaño al disparar.
Enséñame la foto y la vista exacta utilizada para puntuar.
```

[Leer la guía](../../studies/reed/shutter.md) · [Guía de diagnóstico](GUIDE.md#check-shutter) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#expose)

<a id="q-pupil"></a>

### 50   Mantener el enfoque

```text
$realism-lab Prueba el enfoque con un sujeto oscuro ante
un fondo claro y un obstáculo estrecho cerca de la lente.
Compara dos aperturas con la exposición fija y repite en vertical.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Guía de diagnóstico](GUIDE.md#check-optics) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#pupil)

<a id="q-stroke"></a>

### 51   El ala parece detenerse

```text
$realism-lab Prueba un movimiento rápido y repetitivo a
tres frecuencias de imagen y con un fotograma retrasado.
Sigue la fase de un punto visible.
Cambia el tiempo y el sombreado por
separado y compara el resultado en movimiento.
```

[Leer la guía](../../studies/reed/cadence.md) · [Guía de diagnóstico](GUIDE.md#guide-transfer) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#stroke)

<a id="q-spray"></a>

### 52   Una gota queda suspendida

```text
$realism-lab Haz que el efecto se desprenda bien del objeto en movimiento.
Incluye el giro en el punto de salida.
Inmoviliza el objeto, mueve solo la cámara y comprueba la
partícula respecto a la superficie antes y después del contacto.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/reed/film.es.html#spray) · [Guía de diagnóstico](GUIDE.md#check-release) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#spray)

<a id="q-join"></a>

### 53   El montaje da un salto

```text
$realism-lab Elige la transición de cámara más difícil del juego.
Compara un corte con un movimiento
continuo en los mismos pasos de simulación.
Sigue un ojo o un asa en ambos casos y revisa
el primer instante en que puedo volver a actuar.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/reed/film.es.html#cuts) · [Guía de diagnóstico](GUIDE.md#guide-camera) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#join)

<a id="q-carriers"></a>

### 54   El modelo se pliega al exportarlo

```text
$realism-lab Compara una malla animada con un rig por grupos.
Usa las mismas poses, un límite fijo de
objetivos de deformación y nuevos tiempos de muestra.
Muestra el mayor error en las puntas y las normales invertidas.
Mide el archivo y pruébalo en el programa de destino.
```

[Leer la guía](../../skills/realism-lab/references/carrier.md) · [Guía de diagnóstico](GUIDE.md#check-carrier) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#carriers)

↑ [Índice](#contents)

<a id="topic-graphics"></a>

## 55 – 60   Renderizado

<a id="q-mirror"></a>

### 55   Los reflejos parecen pintados

```text
$realism-lab Mantén fijas la rugosidad, la luz y la cámara.
Compara una sonda distante con un reflejo
local en un punto de contacto y un borde elevado.
Revisa los ángulos que empeoraron, los
objetos fuera de pantalla y el coste por fotograma.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [Guía de diagnóstico](GUIDE.md#check-mirror) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#mirror)

<a id="q-bounce"></a>

### 56   La habitación se ve plana

```text
$realism-lab Compara un mapa de entorno con una
versión que añade reflejos locales y luz indirecta.
Desactiva cada aporte por separado.
Enseña un borde en movimiento y el peor ángulo de cámara.
Mide el coste en GPU.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/lens.html) · [Guía de diagnóstico](GUIDE.md#guide-space) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#bounce)

<a id="q-water"></a>

### 57   El agua refleja lo que no debe

```text
$realism-lab Revisa una reflexión plana
desde posiciones bajas, altas y oblicuas.
Aísla la geometría sumergida y comprueba que el
recorte conserve cada parte visible sobre el agua.
Revisa también la vista normal y el pase de sombras.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [Guía de diagnóstico](GUIDE.md#check-environment) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#water)

<a id="q-trees"></a>

### 58   Los árboles parpadean al moverme

```text
$realism-lab Compara follaje plano y en capas a su altura real en píxeles.
Iguala los umbrales de alfa, recorre una
panorámica corta fotograma a fotograma y mide por
separado la cobertura estática y los cambios entre imágenes.
```

[Leer la guía](../../studies/docks/canopy.md) · [Guía de diagnóstico](GUIDE.md#check-temporal) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#trees)

<a id="q-history"></a>

### 59   Los objetos dejan estelas

```text
$realism-lab Repite el movimiento con y sin historial temporal.
Compara el personaje, su fondo y el primer fotograma después de detenerse.
Describe por separado las estelas y el parpadeo.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [Guía de diagnóstico](GUIDE.md#check-temporal) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#history)

<a id="q-cost"></a>

### 60   El efecto simplificado sigue siendo lento

```text
$realism-lab Alterna dos versiones en una ruta repetible.
Compara tiempo de GPU, intervalos completos entre
fotogramas y veces que se excede el presupuesto.
Incluye la escena más lenta, la pérdida de
calidad y el equipo que queda por probar.
```

[Leer la guía](../../studies/docks/budget.md) · [Guía de diagnóstico](GUIDE.md#check-evidence) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#cost)

↑ [Índice](#contents)

<a id="topic-npc"></a>

## 61 – 66   Personajes

<a id="q-bell"></a>

### 61   El guardia ignora el señuelo

```text
$realism-lab Reproduce una distracción fallida.
Cambia por separado el origen y el paso de simulación.
Registra la ruta y el límite auditivo.
Distingue llegada del sonido, giro y captura.
Compara con el silencio en varias fases de la patrulla.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [Guía de diagnóstico](GUIDE.md#check-hearing) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#bell)

<a id="q-eyes"></a>

### 62   El guardia ve a través de la pared

```text
$realism-lab Repite dos salidas ocultas tras
la misma pared con idénticas pistas y semilla.
Localiza la primera diferencia en puntería,
marcador, solicitud de ruta o paso del guardia.
Confirma que reacciona al volver a verme.
```

[Leer la guía](../../studies/watch/README.md#two-hidden-turns) · [Guía de diagnóstico](GUIDE.md#check-detection) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#eyes)

<a id="q-sight"></a>

### 63   Se pierde un objetivo visible

```text
$realism-lab En la misma cobertura compara un rayo al
pecho, una cuadrícula y muestras de la superficie visible.
Registra fallos totales con media silueta expuesta.
Gira la vista y cuenta también los cambios de alerta.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [Guía de diagnóstico](GUIDE.md#check-detection) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#sight)

<a id="q-suspicion"></a>

### 64   Me descubren a cubierto

```text
$realism-lab Anota la última observación directa y la primera alerta.
Desplaza el instante de muestreo y compara confirmar
al dar la alerta con actualizar al moverse una puerta.
Registra detecciones perdidas y el coste máximo de los rayos.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Guía de diagnóstico](GUIDE.md#check-actors) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#suspicion)

<a id="q-reset"></a>

### 65   Un personaje se mueve tras reiniciar

```text
$realism-lab Retrasa una respuesta de
ruta para que llegue después de reiniciar.
Registra solicitud, respuesta, activación y movimiento posterior.
Descarta rutas caducadas y demuestra
que un destino nuevo sigue funcionando.
```

[Leer la guía](../../studies/watch/moving.md) · [Guía de diagnóstico](GUIDE.md#check-replay) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#reset)

<a id="q-chase"></a>

### 66   Mi compañero se vuelve atrás

```text
$realism-lab Repite la persecución de
un objetivo móvil con rutas retrasadas.
Compara cancelar, aplicar un umbral de distancia,
recalcular e incorporarse con un barrido de colisión.
Mide giros en sentido contrario, tiempo de alcance y cruces de obstáculos.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [Guía de diagnóstico](GUIDE.md#check-path) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#chase)

↑ [Índice](#contents)

<a id="topic-choices"></a>

## 67 – 72   Decisiones

<a id="q-wager"></a>

### 67   Parece que hay que adivinar

```text
$realism-lab Busca una decisión que parezca tomada a ciegas.
Compara los movimientos válidos con
la información disponible al confirmar.
Prueba una señal adicional y repite ambos desenlaces sin ayuda.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [Guía de diagnóstico](GUIDE.md#check-economy) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#wager)

<a id="q-shortage"></a>

### 68   Fabricar algo bloquea la tarea siguiente

```text
$realism-lab Reproduce una compra o
fabricación que impida la tarea siguiente.
Encuentra el grupo mínimo de tareas
que compiten por los artículos restantes.
Avisa de la escasez antes de pagar y
prueba una alternativa y un reembolso.
```

[Leer la guía](../../skills/realism-lab/references/inventory.md) · [Guía de diagnóstico](GUIDE.md#check-inventory) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#shortage)

<a id="q-practice"></a>

### 69   Dos pedidos parecen iguales

```text
$realism-lab Elige dos pedidos u objetivos parecidos del juego.
Haz que se distinga de un vistazo la
diferencia esencial sin depender del color.
Prueba texto largo, pantalla estrecha y cambios rápidos.
```

[Leer la guía](../../skills/realism-lab/references/clarity.md) · [Guía de diagnóstico](GUIDE.md#check-genres) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#practice)

<a id="q-tactic"></a>

### 70   Una opción inactiva parece disponible

```text
$realism-lab Busca una acción inactiva que parezca utilizable.
Conserva la regla y muestra por qué no está
disponible con pantalla táctil, teclado y mando.
Comprueba que la señal y el foco se actualicen al habilitarse.
```

[Leer la guía](../../skills/realism-lab/references/menus.md) · [Guía de diagnóstico](GUIDE.md#check-menus) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#tactic)

<a id="q-promise"></a>

### 71   Una decisión no deja rastro

```text
$realism-lab Usa dos ramas existentes de una escena posterior.
Refleja la elección previa en una frase, un objeto
o una entrada del diario sin cambiar la historia.
Prueba deshacer, repetir y cargar una partida antigua sin esa elección.
```

[Leer la guía](../../skills/realism-lab/references/stories.md) · [Guía de diagnóstico](GUIDE.md#check-stories) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#promise)

<a id="q-invite"></a>

### 72   Un enlace sobrescribe mi partida

```text
$realism-lab Abre una invitación o repetición con un nivel a medias.
Compara cancelar y aceptar al recargar, abrir el
enlace dos veces y usar un identificador inválido.
Conserva el punto de control hasta confirmar la nueva partida.
```

[Leer la guía](../../skills/realism-lab/references/history.md) · [Guía de diagnóstico](GUIDE.md#check-history) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#invite)

↑ [Índice](#contents)

<a id="topic-access"></a>

## 73 – 78   Accesibilidad

<a id="q-switch"></a>

### 73   Jugar con un solo pulsador

```text
$realism-lab Haz que se pueda
completar la ruta principal con un solo botón.
Incluye fallo, deshacer, cambio de ajustes y pantalla final.
Prueba una pulsación mantenida y una pérdida de foco.
Separa lo simulado de lo que necesita probar una persona.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Guía de diagnóstico](GUIDE.md#check-access) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#switch)

<a id="q-large"></a>

### 74   Se cortan los textos

```text
$realism-lab Prueba la pantalla mínima
admitida con letras grandes y traducciones largas.
Redistribuye una pantalla cargada sin separar el
valor activo, su consecuencia y la forma de volver.
Comprueba teclado y pantalla táctil.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [Guía de diagnóstico](GUIDE.md#check-locale) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#large)

<a id="q-paperink"></a>

### 75   Al moverme no leo las instrucciones

```text
$realism-lab Busca dónde el fondo en movimiento tapa una instrucción.
Si puedes, mide el fondo tras los trazos de las letras.
Compara dos ajustes locales en el mismo instante de cámara.
Revisa otra escena sin cambios y los controles desactivados.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [Guía de diagnóstico](GUIDE.md#check-hud) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#paperink)

<a id="q-reader"></a>

### 76   El menú avanza demasiado pronto

```text
$realism-lab Sigue el mensaje más largo, el
desplazamiento del texto, el salto y la reanudación.
Deja que controle el ritmo de lectura con mis controles habituales.
Comprueba el foco al abrir ajustes, al volver y al acabar la última línea.
```

[Leer la guía](../../studies/tea/switch.md) · [Guía de diagnóstico](GUIDE.md#check-access) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#reader)

<a id="q-quiet"></a>

### 77   La imagen se mueve demasiado

```text
$realism-lab Añade una opción de
movimiento reducido a una secuencia existente.
Conserva las decisiones y señales al
detener la cámara o saltar una transición.
Prueba cambiar a mitad de una acción, pausar y reintentar sin sonido.
```

[Leer la guía](../../skills/realism-lab/references/access.md) · [Guía de diagnóstico](GUIDE.md#guide-interface) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#quiet)

<a id="q-words"></a>

### 78   Una alerta solo se oye

```text
$realism-lab Reproduce en silencio una advertencia con tiempo limitado.
Conserva su identidad, urgencia y dirección cuando sea relevante.
Compara el tiempo para actuar, los solapes
de subtítulos y el comportamiento a cubierto.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guía de diagnóstico](GUIDE.md#check-feedback) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#words)

↑ [Índice](#contents)

<a id="topic-motion"></a>

## 79 – 84   Animación 3D

<a id="q-seating"></a>

### 79   Un objeto flota sobre el plato

```text
$realism-lab Apoya un objeto sobre una superficie curva.
Compara colocarlo por el pivote con
ajustarlo por contacto entre triángulos.
Muestra el contacto desde abajo.
Comprueba la malla exportada, un nivel de detalle menor y si puede volcar.
```

[Leer la guía](../../studies/tea/placement.md) · [Guía de diagnóstico](GUIDE.md#check-space) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#seating)

<a id="q-jet"></a>

### 80   El líquido parece no pesar

```text
$realism-lab Sigue un efecto desde que se desprende hasta que impacta.
Sincroniza la trayectoria visible, el sonido y la cantidad recibida.
Prueba pausa, cámara lenta, fallo del objetivo
y salto de la secuencia sin cobrar dos veces.
```

[Leer la guía](../../studies/tea/pouring.md) · [Guía de diagnóstico](GUIDE.md#check-pouring) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#jet)

<a id="q-fold"></a>

### 81   La superficie se vuelve negra al moverse

```text
$realism-lab Inspecciona un objeto deformable tras exportarlo.
Compara posiciones y normales en el origen y
el motor de destino en los mismos instantes.
Prueba otra pose base si conviene.
Revisa la vista más cercana, dos instantes entre claves y el coste.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/reed/model.es.html#poses) · [Guía de diagnóstico](GUIDE.md#check-morphs) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#fold)

<a id="q-joints"></a>

### 82   Las piezas conectadas se separan

```text
$realism-lab Reduce las claves de una
animación rígida sin perder el contacto.
Compara en el destino real todas las claves, la
reducción automática y la protección de unos pocos eventos.
Indica la mayor separación y su fotograma.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [Guía de diagnóstico](GUIDE.md#check-keys) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#joints)

<a id="q-flare"></a>

### 83   El brillo oculta la acción

```text
$realism-lab Aísla color, rugosidad, detalle de
normales y reflexión en el material que más llama la atención.
Fija la exposición y muestra la diferencia a
distancia de juego, en movimiento y bajo otra luz.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Guía de diagnóstico](GUIDE.md#guide-space) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#flare)

<a id="q-warmup"></a>

### 84   Una animación se atasca solo la primera vez

```text
$realism-lab Captura el primer uso y el siguiente.
Sigue el intervalo más largo entre fotogramas hasta las
tareas de juego, interfaz y renderizado que lo rodean.
Aísla dos causas posibles.
Incluye tiempo de inicio y memoria
además de la duración de los fotogramas.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [Guía de diagnóstico](GUIDE.md#check-evidence) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#warmup)

↑ [Índice](#contents)

<a id="topic-combat"></a>

## 85 – 90   Combate

<a id="q-swing"></a>

### 85   Un golpe rápido atraviesa el objetivo

```text
$realism-lab Repite un ataque a dos
frecuencias de muestreo y con distintas fases de inicio.
Superpón el volumen comprobado y el arma.
Cuenta contactos perdidos y falsos impactos en el interior del giro.
Propón el ajuste más barato que conserve la esquiva segura.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/arc/) · [Guía de diagnóstico](GUIDE.md#check-impact) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#swing)

<a id="q-dodge"></a>

### 86   Recibo daño pese a esquivar

```text
$realism-lab Guarda una esquiva justo por fuera del arma.
Compara candidatos de la fase amplia y contactos
confirmados teniendo en cuenta la separación vertical.
Prueba un acierto por poco, un fallo por poco y
el primer paso tras perder la invulnerabilidad.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [Guía de diagnóstico](GUIDE.md#check-impact) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#dodge)

<a id="q-double"></a>

### 87   Un golpe me alcanza dos veces

```text
$realism-lab Registra ataque, objetivo,
parte y tiempo en un único intervalo de daño.
Invierte el orden de candidatos, añade un
segundo colisionador y repite después de cancelar.
Conserva los ataques de varios impactos intencionados.
```

[Leer la guía](../../skills/realism-lab/references/strike.md) · [Guía de diagnóstico](GUIDE.md#check-strike) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#double)

<a id="q-graze"></a>

### 88   Un roce cambia tras importar

```text
$realism-lab Reproduce un golpe de refilón en el motor de destino.
Compara la pose original con las cifras
que recibe la detección de colisiones.
Aísla el redondeo de entrada del cálculo de la
consulta e indica cualquier intervalo de tiempo aún incierto.
```

[Leer la guía](../../studies/impact/space.md) · [Guía de diagnóstico](GUIDE.md#check-transfer) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#graze)

<a id="q-many"></a>

### 89   La lucha se atasca con mucha gente

```text
$realism-lab Mide un golpe contra grupos
pequeños y grandes en espacios abiertos y estrechos.
Compara la prueba directa con un filtro
que cubra el movimiento de ambos lados.
Registra impactos perdidos, candidatos
restantes, preparación y tiempo total.
```

[Leer la guía](../../studies/impact/crowd.md) · [Guía de diagnóstico](GUIDE.md#check-evidence) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#many)

<a id="q-parry"></a>

### 90   Me salva una defensa tardía

```text
$realism-lab Repite un ataque iniciando la
defensa justo antes, durante y después del contacto.
Registra impacto, desvío o duda.
Comprueba que una defensa tardía no anule el
daño anterior y prueba la cancelación en el límite.
```

[Abrir demo](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Guía de diagnóstico](GUIDE.md#check-strike) · [Explorar en la web](https://dlcksghl159.github.io/realism-lab/prompts/es.html#parry)

↑ [Índice](#contents)

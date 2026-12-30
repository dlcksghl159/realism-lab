[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · **Español** · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# Qué revisar primero en un juego

[Instalar](README.md#install) · [Peticiones para juegos](PROMPTS.md) · [Buscar entre 90 ejemplos](https://dlcksghl159.github.io/realism-lab/prompts/es.html) · [Realism Lab](README.md)

Elige un instante que puedas reproducir con las mismas acciones. Anota qué tiene que ver o hacer quien juega y qué debe quedar intacto. Respeta las reglas y la dirección artística de la obra. Repite la acción a velocidad normal con el HUD visible y cambia una sola cosa cada vez.

[![En el mismo instante, el martín pescador de la izquierda lleva el ala pegada al lomo y el de la derecha la levanta por encima de la cabeza.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.es.html#clock/81)

En el fotograma 81, ambos lados comparten malla, objetivo e iluminación. A la izquierda se reproduce la animación muestreada a 30 Hz al importarla. A la derecha se leen los tiempos originales del archivo. Retrocede un fotograma y fíjate en la punta del ala respecto a la cabeza. [**Comparar el fotograma 81**](https://dlcksghl159.github.io/realism-lab/reed/transfer.es.html#clock/81)

<a id="contents"></a>

## Índice

[Elegir un momento](#guide-start) · [Luz, materiales y profundidad](#guide-space) · [Cámara y encuadre](#guide-camera) · [HUD, menús y controles](#guide-interface) · [Contacto y movimiento](#guide-motion) · [Animación tras la importación](#guide-transfer) · [Acción y respuesta](#guide-feedback) · [Qué se puede saber al jugar](#guide-signals) · [Decidir si se conserva el cambio](#guide-verify)

Cada enlace en negrita abre una guía técnica en inglés. Al final de cada sección hay ejemplos en español que puedes copiar y enviar al agente. La instalación es la misma en todos los idiomas. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## Elegir un momento

- <a id="check-polish"></a>**[La escena parece a medio hacer](../../skills/realism-lab/references/polish.md)**<br>
  Sigue una acción desde la primera señal hasta el resultado. Marca el primer instante en que alguien podría perder el hilo.

- <a id="check-direction"></a>**[Dos estilos funcionan bien](../../skills/realism-lab/references/direction.md)**<br>
  Mantén el encuadre y el HUD. Muévete a la velocidad del juego y compara qué detalle atrae primero la mirada.

- <a id="check-genres"></a>**[Convenciones del género](../../skills/realism-lab/references/genres.md)**<br>
  Enumera los datos necesarios para la siguiente decisión. Oculta un indicador conocido y comprueba qué pista se pierde.

- <a id="check-build"></a>**[Escala y distribución](../../skills/realism-lab/references/build.md)**<br>
  Coloca una puerta, un peldaño y un personaje a la escala del juego. Recorre el espacio antes de pulir los materiales.

- <a id="check-play"></a>**[Primera acción jugable](../../skills/realism-lab/references/play.md)**<br>
  Deja que la persona pruebe, falle y vuelva a intentarlo con sus controles habituales. Observa lo que ve en el segundo intento.

- <a id="check-diagnosis"></a>**[Localizar el origen del fallo](../../skills/realism-lab/references/diagnosis.md)**<br>
  Sigue una pulsación desde el dispositivo hasta la pantalla o un recurso desde el archivo hasta un píxel. Busca la primera discrepancia.

**Prueba con estos ejemplos** · [01 Pulir un instante del juego](PROMPTS.md#q-prototype) · [02 Elegir la dirección artística](PROMPTS.md#q-look) · [↑ Índice](#contents)

<a id="guide-space"></a>

## Luz, materiales y profundidad

- <a id="check-space"></a>**[Los objetos flotan](../../skills/realism-lab/references/space.md)**<br>
  Mira a ras de suelo. Mide el hueco bajo el punto de apoyo antes de ajustar la sombra.

- <a id="check-surface"></a>**[El metal parece plástico](../../skills/realism-lab/references/surface.md)**<br>
  Fija la exposición y desplaza una franja de luz sobre el objeto. Examina por separado el color, la rugosidad y las normales.

- <a id="check-mirror"></a>**[El reflejo se desliza](../../skills/realism-lab/references/mirror.md)**<br>
  Desplaza la cámara de lado y sigue un poste y su reflejo. Comprueba dónde se encuentran en el plano reflectante.

- <a id="check-environment"></a>**[Agua y clima](../../skills/realism-lab/references/environment.md)**<br>
  Repite una toma a baja altura y activa por separado las olas, la niebla y los reflejos. Observa la orilla de enfrente.

- <a id="check-pouring"></a>**[El líquido cae fuera de la taza](../../skills/realism-lab/references/pouring.md)**<br>
  Sigue el pico de la jarra y la primera gota. Mueve la taza y compara el punto de salida con el de impacto.

- <a id="check-layers"></a>**[Desaparecen plumas o mechones](../../skills/realism-lab/references/layers.md)**<br>
  Oculta la superficie de fondo en una toma. Comprueba si tapaba las puntas o cubría un hueco real.

- <a id="check-geometry"></a>**[La silueta cambia de golpe](../../skills/realism-lab/references/geometry.md)**<br>
  Alterna dos niveles de detalle a la distancia de transición. Mide en píxeles las diferencias en el contorno y en un punto de contacto.

- <a id="check-temporal"></a>**[Las hojas parpadean](../../skills/realism-lab/references/temporal.md)**<br>
  Gira la cámara despacio y frena. Repite sin reutilizar fotogramas anteriores para distinguir el parpadeo en movimiento del rastro que queda al parar.

**Prueba con estos ejemplos** · [34 El metal parece plástico](PROMPTS.md#q-surface) · [57 El agua refleja lo que no debe](PROMPTS.md#q-water) · [↑ Índice](#contents)

<a id="guide-camera"></a>

## Cámara y encuadre

- <a id="check-clarity"></a>**[Se pierde de vista el objetivo](../../skills/realism-lab/references/clarity.md)**<br>
  Acércate con el HUD visible. Marca el primer fotograma en que un elemento del primer plano tapa el objetivo. En la pantalla más estrecha, ¿qué se debe ver antes de actuar? ¿Qué detalle pequeño debe seguir siendo legible al ampliar el campo de visión?

- <a id="check-camera"></a>**[La cámara atraviesa una pared](../../skills/realism-lab/references/camera.md)**<br>
  Gira en una esquina estrecha en ambos sentidos. Examina el plano de recorte cercano y el regreso de la cámara al desaparecer el obstáculo.

- <a id="check-optics"></a>**[El foco queda detrás del sujeto](../../skills/realism-lab/references/optics.md)**<br>
  Detén al sujeto y compara la nitidez del ojo más cercano con la del fondo antes de modificar el desenfoque.

- <a id="check-look"></a>**[Al ampliar se desvía la puntería](../../skills/realism-lab/references/look.md)**<br>
  Repite el mismo movimiento de la palanca con dos campos de visión. Compara el ángulo girado y la distancia recorrida en pantalla.

- <a id="check-pixels"></a>**[Los sprites tiemblan](../../skills/realism-lab/references/pixels.md)**<br>
  Sigue un pie y el borde de una plataforma durante un desplazamiento lento. Comprueba su posición relativa tras el escalado final.

- <a id="check-shutter"></a>**[La foto no recoge el instante elegido](../../skills/realism-lab/references/shutter.md)**<br>
  Compara la foto guardada con el último fotograma terminado. Retrasa el siguiente y comprueba qué postura evalúa el juego.

**Prueba con estos ejemplos** · [25 Un objeto tapa al personaje](PROMPTS.md#q-framing) · [38 Al acercar la vista pierdo puntería](PROMPTS.md#q-aimzoom) · [↑ Índice](#contents)

<a id="guide-interface"></a>

## HUD, menús y controles

- <a id="check-hud"></a>**[Un rótulo desaparece al sol](../../skills/realism-lab/references/hud.md)**<br>
  Prueba el tramo más luminoso al tamaño real de juego. Añade un fondo al texto y revisa qué detalle cercano oculta.

- <a id="check-menus"></a>**[El foco queda atrapado](../../skills/realism-lab/references/menus.md)**<br>
  Abre un submenú, cancela y reanuda con un solo dispositivo. Comprueba adónde vuelve el foco si la opción anterior está desactivada.

- <a id="check-locale"></a>**[La traducción se corta](../../skills/realism-lab/references/locale.md)**<br>
  Combina el texto más largo, una tecla con nombre extenso y letra grande. Abre y cierra el menú al ancho mínimo compatible.

- <a id="check-access"></a>**[No se llega a una acción](../../skills/realism-lab/references/access.md)**<br>
  Completa el recorrido con un solo método de entrada. Incluye un error, un cambio de ajustes y la vuelta al juego.

- <a id="check-controls"></a>**[Una pulsación actúa dos veces](../../skills/realism-lab/references/controls.md)**<br>
  Pulsa antes de una pausa o reasignación y suelta después. Cuenta por separado las órdenes aceptadas y las respuestas visibles.

- <a id="check-selection"></a>**[El toque selecciona el objeto de al lado](../../skills/realism-lab/references/selection.md)**<br>
  Toca una zona superpuesta, un hueco y un borde en movimiento. Anota el orden de los candidatos y la acción que se ejecuta.

- <a id="check-visible"></a>**[Se selecciona algo oculto](../../skills/realism-lab/references/visible.md)**<br>
  Compara la superficie visible en el punto de contacto con el identificador del objeto seleccionado. Revisa los bordes translúcidos y la posición de la cámara al tocar.

**Prueba con estos ejemplos** · [30 No consigo salir de un menú](PROMPTS.md#q-focus) · [74 Se cortan los textos](PROMPTS.md#q-large) · [↑ Índice](#contents)

<a id="guide-motion"></a>

## Contacto y movimiento

- <a id="check-contact"></a>**[El aterrizaje parece ligero](../../skills/realism-lab/references/contact.md)**<br>
  Alinea el primer contacto visible, la detección de la colisión y el inicio de la reacción. Comprueba qué se adelanta o se retrasa.

- <a id="check-stride"></a>**[Los pies resbalan al girar](../../skills/realism-lab/references/stride.md)**<br>
  Elige un punto del pie apoyado. Mide cuánto se desplaza respecto al suelo al invertir la marcha de golpe.

- <a id="check-platforms"></a>**[La plataforma se escapa](../../skills/realism-lab/references/platforms.md)**<br>
  Compara el último fotograma con apoyo y el primero en el aire. Comprueba cuánta velocidad de la plataforma conserva el personaje.

- <a id="check-animation"></a>**[La mano suelta el objeto](../../skills/realism-lab/references/animation.md)**<br>
  Sigue la muñeca, el punto de agarre y el codo en un cambio brusco de sentido. Mide la separación antes de corregir la postura.

- <a id="check-miniatures"></a>**[Las ruedas patinan en una curva](../../skills/realism-lab/references/miniatures.md)**<br>
  Observa ambos ejes en la curva más cerrada. Vuelve a pasar por la junta en marcha atrás y compara el giro de las ruedas con la distancia sobre la vía.

- <a id="check-clearance"></a>**[Las piezas se atraviesan](../../skills/realism-lab/references/clearance.md)**<br>
  Marca qué debe seguir unido y dónde hace falta holgura. Examina el recorrido entre las dos posturas extremas.

- <a id="check-markers"></a>**[Falta el sonido de una pisada](../../skills/realism-lab/references/markers.md)**<br>
  Haz que una actualización salte de antes a después de la señal. Repite al cruzar el final del bucle y cuenta cuántas veces suena.

- <a id="check-release"></a>**[La salpicadura sigue al pájaro](../../skills/realism-lab/references/release.md)**<br>
  Sigue una gota antes y después de separarse del ala. Comprueba el punto de salida y la velocidad que hereda.

**Prueba con estos ejemplos** · [32 Los pies patinan al girar](PROMPTS.md#q-gait) · [18 Las ruedas patinan en las curvas](PROMPTS.md#q-rails) · [↑ Índice](#contents)

<a id="guide-transfer"></a>

## Animación tras la importación

- <a id="check-transfer"></a>**[El editor y el juego difieren](../../skills/realism-lab/references/transfer.md)**<br>
  Conserva el archivo de origen y los ajustes de importación. Compara un punto conocido en el mismo instante y sistema de coordenadas.

- <a id="check-keys"></a>**[Al reducir claves se desajusta una articulación](../../skills/realism-lab/references/keys.md)**<br>
  Compara el original con la versión reducida entre las claves conservadas. Protege la clave del contacto y repite la prueba.

- <a id="check-linear"></a>**[Falta una vuelta](../../skills/realism-lab/references/linear.md)**<br>
  Sigue un punto alejado del eje durante toda la rotación. Dos posturas finales idénticas pueden ocultar una vuelta entera.

- <a id="check-skin"></a>**[La malla se desplaza junto a una articulación](../../skills/realism-lab/references/skin.md)**<br>
  Elige un vértice y sigue los pesos y las transformaciones de los huesos hasta su posición final en el mundo.

- <a id="check-morphs"></a>**[Una superficie se oscurece al moverse](../../skills/realism-lab/references/morphs.md)**<br>
  Mueve la luz y compara por separado las posiciones y las normales. Busca el primer instante en que se invierte una dirección.

- <a id="check-carrier"></a>**[El ala se pliega hacia el lado equivocado](../../skills/realism-lab/references/carrier.md)**<br>
  Pasa la rotación del conjunto a un nodo padre. Compara la deformación restante en instantes intermedios entre las poses originales.

**Prueba con estos ejemplos** · [81 La superficie se vuelve negra al moverse](PROMPTS.md#q-fold) · [54 El modelo se pliega al exportarlo](PROMPTS.md#q-carriers) · [↑ Índice](#contents)

<a id="guide-feedback"></a>

## Acción y respuesta

- <a id="check-impact"></a>**[Un golpe rápido falla](../../skills/realism-lab/references/impact.md)**<br>
  Dibuja la trayectoria entre actualizaciones. Prueba un golpe que roza el blanco y otro que pasa justo al lado a distintas alturas.

- <a id="check-strike"></a>**[Un golpe cuenta dos veces](../../skills/realism-lab/references/strike.md)**<br>
  Sigue un ataque y su objetivo desde la entrada en contacto hasta la separación. Anota qué evento registra el impacto.

- <a id="check-feedback"></a>**[La pantalla responde tarde](../../skills/realism-lab/references/feedback.md)**<br>
  Sitúa en una misma línea de tiempo la orden aceptada, el primer cambio visible, el sonido y la vibración. Repite en silencio.

- <a id="check-teaching"></a>**[La pista no se recuerda](../../skills/realism-lab/references/teaching.md)**<br>
  Pide otro intento sin mostrar la ayuda. Comprueba qué indicios de la escena siguen orientando la acción.

- <a id="check-levels"></a>**[La curva se ve demasiado tarde](../../skills/realism-lab/references/levels.md)**<br>
  Acércate a un punto de referencia desde ambos sentidos. Mide el tiempo desde que aparece hasta la última oportunidad de actuar.

- <a id="check-variety"></a>**[Las salas exigen siempre lo mismo](../../skills/realism-lab/references/variety.md)**<br>
  Cambia la semilla y compara qué rutas y decisiones varían de verdad. Guarda un par de ejemplos que solo difieran en apariencia.

**Prueba con estos ejemplos** · [85 Un golpe rápido atraviesa el objetivo](PROMPTS.md#q-swing) · [20 Dos avisos se tapan](PROMPTS.md#q-interrupt) · [↑ Índice](#contents)

<a id="guide-signals"></a>

## Qué se puede saber al jugar

- <a id="check-detection"></a>**[El guardia ve a través de una pared](../../skills/realism-lab/references/detection.md)**<br>
  Repite la escena en la esquina y dibuja las líneas de visión comprobadas. Identifica qué puntos eran visibles.

- <a id="check-hearing"></a>**[El sonido señala hacia otro lado](../../skills/realism-lab/references/hearing.md)**<br>
  Pasa junto a la puerta abierta y luego cerrada. Compara la dirección del sonido, el subtítulo y el camino por el que podía llegar.

- <a id="check-actors"></a>**[La alarma salta después de esconderse](../../skills/realism-lab/references/actors.md)**<br>
  Marca la última observación y la primera alerta. Comprueba qué dato recordado sigue provocando la reacción.

- <a id="check-path"></a>**[Un compañero da media vuelta](../../skills/realism-lab/references/path.md)**<br>
  Mueve el destino mientras se calcula la ruta. Comprueba si un resultado antiguo llega tarde y sustituye al nuevo.

- <a id="check-economy"></a>**[Dos ofertas parecen iguales](../../skills/realism-lab/references/economy.md)**<br>
  Muestra los costes y las acciones disponibles después de cada opción. Pregunta qué diferencias se podían deducir antes de confirmar.

- <a id="check-inventory"></a>**[Fabricar oculta un coste](../../skills/realism-lab/references/inventory.md)**<br>
  Sigue un material desde la vista previa hasta el recibo. Compara la siguiente acción disponible con la cantidad que figura en pantalla.

- <a id="check-history"></a>**[Un resultado vuelve tras deshacer](../../skills/realism-lab/references/history.md)**<br>
  Deshaz la acción durante la animación. Vuelve a cargar antes y después de que termine el guardado. Compara la pantalla con el último estado confirmado.

- <a id="check-stories"></a>**[Se olvida una decisión anterior](../../skills/realism-lab/references/stories.md)**<br>
  Guarda la partida después de elegir y regresa al lugar. Contrasta el detalle que el personaje recuerda con el registro de la elección.

**Prueba con estos ejemplos** · [64 Me descubren a cubierto](PROMPTS.md#q-suspicion) · [17 Deshacer duplica una recompensa](PROMPTS.md#q-undo) · [↑ Índice](#contents)

<a id="guide-verify"></a>

## Decidir si se conserva el cambio

- <a id="check-playtest"></a>**[Una prueba con personas](../../skills/realism-lab/references/playtest.md)**<br>
  Compara un acierto y un fallo en el mismo encuentro. Pregunta qué vio la persona antes de explicarle la señal prevista.

- <a id="check-replay"></a>**[La repetición se desvía](../../skills/realism-lab/references/replay.md)**<br>
  Fija el estado inicial, los tiempos de entrada y la semilla. Busca el primer estado distinto antes de comparar las puntuaciones finales.

- <a id="check-evidence"></a>**[Baja la tasa de fotogramas](../../skills/realism-lab/references/evidence.md)**<br>
  Registra los intervalos entre fotogramas durante la acción en el dispositivo de destino. Separa la primera ejecución de la repetición inmediata.

- <a id="check-findings"></a>**[Un resultado de otro proyecto](../../skills/realism-lab/references/findings.md)**<br>
  Anota las diferencias de cámara, recursos, dispositivo o tiempos. Usa los datos publicados para elegir una prueba en tu escena.

- <a id="check-scouting"></a>**[Qué investigar después](../../skills/realism-lab/references/scouting.md)**<br>
  Anota una decisión que el resultado podría cambiar. Busca la misma acción con otras palabras y lee un caso que no apareció en la primera búsqueda. ¿Harías otra prueba?

- <a id="check-visits"></a>**[¿Qué repetición conviene ver primero?](../../skills/realism-lab/references/visits.md)**<br>
  Compara los errores por lugar, las partidas con algún error y la tasa de error por visita. Si cambia el primer puesto, decide hasta dónde puede llegar un solo ajuste.

- <a id="check-tools"></a>**[Hace falta medir](../../skills/realism-lab/references/tools.md)**<br>
  Empieza por un caso conocido y otro con un fallo intencionado. Comprueba si la herramienta detecta el fallo antes de confiar en la lectura.

**Prueba con estos ejemplos** · [60 El efecto simplificado sigue siendo lento](PROMPTS.md#q-cost) · [59 Los objetos dejan estelas](PROMPTS.md#q-history) · [↑ Índice](#contents)

---

Al presentar el resultado, incluye los pasos para repetirlo, una comparación en las mismas condiciones, un caso en el que la mejora sea menor y el coste medido en el dispositivo de prueba. Deshaz el cambio si cuesta más distinguir la acción importante.

Registra por separado los datos y lo que percibió la persona que jugó. La repetición permite saber cuándo apareció el aviso. Pregúntale en qué se fijó y qué hizo después.

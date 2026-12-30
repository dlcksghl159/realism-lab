[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · [Deutsch](../de/PROMPTS.md) · **Français**

# Requêtes pour le jeu

[**Parcourir en ligne**](https://dlcksghl159.github.io/realism-lab/prompts/fr.html) · [Installer](README.md#install) · [Guide de diagnostic](GUIDE.md) · [Realism Lab](README.md)

Installez Realism Lab dans votre projet et essayez ces requêtes. Adaptez la scène, le périphérique de commande et la fréquence d’images à votre jeu.

<a id="contents"></a>

## Sommaire

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [Pour commencer](#topic-design) | [Scène 3D](#topic-world) | [Personnages](#topic-npc) |
| [2D et sprites](#topic-paper) | [Visée](#topic-turn) | [Choix](#topic-choices) |
| [Énigmes](#topic-yard) | [Son](#topic-sound) | [Accessibilité](#topic-access) |
| [Commandes](#topic-play) | [Photo et vidéo](#topic-capture) | [Animation 3D](#topic-motion) |
| [Caméra et interface](#topic-ui) | [Rendu](#topic-graphics) | [Combat](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   Pour commencer

<a id="q-prototype"></a>

### 01   Peaufiner un moment du jeu

```text
$realism-lab Peaufine un moment de mon jeu en
conservant ses règles et son identité visuelle.
À vitesse de jeu, repère le premier défaut
d’image, de commande ou de retour d’action.
Compare une modification à l’original avec
la même caméra et teste un changement de sens.
```

[Lire le guide](../../skills/realism-lab/references/polish.md) · [Guide de diagnostic](GUIDE.md#check-polish) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#prototype)

<a id="q-look"></a>

### 02   Trouver une direction artistique

```text
$realism-lab Propose deux directions visuelles pour la première rencontre.
Montre les deux à distance de jeu avec l’interface.
Teste l’une en mouvement, lors d’un échec et à la nouvelle tentative.
Garde un contre-exemple où l’autre fonctionne mieux.
```

[Lire le guide](../../skills/realism-lab/references/direction.md) · [Guide de diagnostic](GUIDE.md#check-direction) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#look)

<a id="q-screen"></a>

### 03   Concevoir le premier écran

```text
$realism-lab Crée le premier écran utilisable de mon jeu.
Montre la décision et son coût.
Vérifie le focus, les textes longs, la navigation à
une main et le retour depuis une action indisponible.
Capture le résultat au plus petit format visé.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guide de diagnostic](GUIDE.md#check-menus) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#screen)

<a id="q-tutorial"></a>

### 04   Apprendre un geste

```text
$realism-lab Fais découvrir une action grâce à la disposition du niveau.
Crée une situation inédite qui suit sans indice et
essaie de la terminer sans utiliser cette action.
Propose un court protocole pour la
tester avec quelqu’un qui découvre le jeu.
```

[Lire le guide](../../skills/realism-lab/references/teaching.md) · [Guide de diagnostic](GUIDE.md#check-teaching) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#tutorial)

<a id="q-pair"></a>

### 05   Je perds mon partenaire de vue

```text
$realism-lab Rejoue un passage d’objet en
coopération des deux points de vue, sans discussion vocale.
Montre qui possède l’objet avant, pendant et après une interruption.
Garde les règles.
Précise ce qu’il faudra tester à deux.
```

[Lire le guide](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [Guide de diagnostic](GUIDE.md#check-clarity) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#pair)

<a id="q-speed"></a>

### 06   Le virage arrive trop vite

```text
$realism-lab Conserve le circuit et la conduite.
Repère le premier instant où la sortie est
visible et le dernier point de freinage utile.
Compare une modification de caméra à deux vitesses, avec
un adversaire devant et une inclinaison de caméra réduite.
```

[Lire le guide](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [Guide de diagnostic](GUIDE.md#check-levels) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#speed)

↑ [Sommaire](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D et sprites

<a id="q-snap"></a>

### 07   Le sprite tremble pendant le panoramique

```text
$realism-lab Reproduis le tremblement avec ma caméra.
Garde un pied immobile à l’écran.
Compare l’arrondi des positions dans le monde à celui
effectué après soustraction de la position de la caméra.
Teste une coordonnée négative, un
panoramique lent et un redimensionnement.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Guide de diagnostic](GUIDE.md#check-pixels) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#snap)

<a id="q-edge"></a>

### 08   Je rate le bord du toit

```text
$realism-lab Teste un appui bref et un
appui maintenu pour le saut le plus serré.
Marque la fenêtre de départ et teste ses
deux limites à l’arrêt et à pleine vitesse.
Précise les conditions de saisie que suppose chaque indice.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [Guide de diagnostic](GUIDE.md#guide-interface) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#edge)

<a id="q-stamp"></a>

### 09   Un objet à ramasser se confond avec le ciel

```text
$realism-lab Compare l’objet sans
contour puis avec deux épaisseurs de trait.
Teste sa taille normale et sa taille
réduite de moitié sur l’image la plus claire.
Explique ce que le contraste mesuré permet de
conclure et ce qui reste à tester en jeu avec une personne.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/frame/) · [Guide de diagnostic](GUIDE.md#check-clarity) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#stamp)

<a id="q-tiles"></a>

### 10   Des fentes apparaissent entre les tuiles

```text
$realism-lab Suis un raccord du dessin de la tuile au
facteur d’échelle final en passant par le bord de l’atlas.
Teste une position négative dans le monde et le zoom minimal.
Préserve la grille de collision et montre où la fente apparaît.
```

[Lire le guide](../../skills/realism-lab/references/pixels.md) · [Guide de diagnostic](GUIDE.md#check-pixels) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#tiles)

<a id="q-attachment"></a>

### 11   Un accessoire se détache

```text
$realism-lab Attache l’accessoire à un point
d’ancrage nommé dans chaque pose du sprite.
Compare la marche, le demi-tour, la réception
et une image en miroir à deux niveaux de zoom.
Marque le plus grand écart involontaire.
```

[Lire le guide](../../skills/realism-lab/references/pixels.md) · [Guide de diagnostic](GUIDE.md#check-animation) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#attachment)

<a id="q-hint"></a>

### 12   Les commandes cachent la réception

```text
$realism-lab Dégage la vue sur la prochaine
zone de réception dans la disposition tactile.
Teste deux contacts dans les deux ordres, un geste annulé, un
redimensionnement en plein saut et un bouton maintenu à la reprise.
```

[Lire le guide](../../skills/realism-lab/references/controls.md) · [Guide de diagnostic](GUIDE.md#check-clarity) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#hint)

↑ [Sommaire](#contents)

<a id="topic-yard"></a>

## 13 – 18   Énigmes

<a id="q-first"></a>

### 13   Un indice masque le coup suivant

```text
$realism-lab Rejoue les deux premiers coups de mon énigme.
Garde la solution et la difficulté.
Repère où l’indice cache une case modifiée ou arrive trop tard.
Compare une modification et refais le test sans indice.
```

[Lire le guide](../../studies/line/puzzles.md) · [Guide de diagnostic](GUIDE.md#check-teaching) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#first)

<a id="q-target"></a>

### 14   Un appui sélectionne le mauvais objet

```text
$realism-lab Sur mon écran le plus chargé, rejoue des appuis précis,
des contacts à la limite et des appuis délibérés dans les intervalles.
Distingue les erreurs des absences de réponse.
Inverse l’ordre des candidats et fais varier le coût d’un mauvais choix.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/pick/) · [Guide de diagnostic](GUIDE.md#check-selection) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#target)

<a id="q-costs"></a>

### 15   La cible est trop petite

```text
$realism-lab Compare la surface réelle de
l’objet sélectionnable et une zone élargie.
Pour les mêmes décalages, compte les bons
choix, les erreurs et les appuis manqués.
Montre à quel coût d’une erreur la recommandation s’inverse.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [Guide de diagnostic](GUIDE.md#check-selection) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#costs)

<a id="q-markers"></a>

### 16   Le son se perd pendant un geste rapide

```text
$realism-lab Déclenche chaque signal de mouvement une seule
fois, même quand une image tarde ou que la vitesse change.
Compare les traces des événements avant et après, avec
saut dans le temps, reprise et animation interrompue.
```

[Lire le guide](../../studies/line/events.md) · [Guide de diagnostic](GUIDE.md#check-markers) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#markers)

<a id="q-undo"></a>

### 17   Annuler redonne la récompense

```text
$realism-lab Permets d’annuler et de rétablir un coup réel.
Interromps l’animation, joue un autre coup
après annulation et repars d’un point de contrôle.
Vérifie le plateau, la monnaie, le
compteur de tours et les effets uniques.
```

[Lire le guide](../../skills/realism-lab/references/history.md) · [Guide de diagnostic](GUIDE.md#check-history) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#undo)

<a id="q-rails"></a>

### 18   Les roues glissent en courbe

```text
$realism-lab Suis les deux essieux et
la bielle dans la courbe la plus serrée.
Mesure le glissement et le contact à vitesse de
jeu puis franchis le raccord en marche arrière.
Distingue le maillage visible de la forme de collision.
```

[Lire le guide](../../skills/realism-lab/references/miniatures.md) · [Guide de diagnostic](GUIDE.md#check-miniatures) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#rails)

↑ [Sommaire](#contents)

<a id="topic-play"></a>

## 19 – 24   Commandes

<a id="q-controls"></a>

### 19   Mon saut ne part pas

```text
$realism-lab Reproduis un saut manqué.
Teste des appuis brefs à 30, 60 et 120 Hz puis retarde leur transmission.
Montre les sauts perdus, tardifs ou
involontaires avant et après une correction.
```

[Lire le guide](../../studies/route/handling.md) · [Guide de diagnostic](GUIDE.md#guide-interface) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#controls)

<a id="q-interrupt"></a>

### 20   Deux alertes se masquent

```text
$realism-lab Rejoue deux signaux simultanés sur mon
plus petit écran, avec sous-titres et grands caractères.
Garde l’action urgente lisible.
Teste un raccourci long, un pouce sur l’écran et une interruption.
Relève le texte caché, les chevauchements et le temps de réponse.
```

[Lire le guide](../../studies/moon/navigation.md) · [Guide de diagnostic](GUIDE.md#guide-feedback) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#interrupt)

<a id="q-interaction"></a>

### 21   Une action échoue mais se déclenche

```text
$realism-lab Suis un appui sur « Utiliser » juste avant
la réception jusqu’au dernier pas de simulation admissible.
Compte les messages contradictoires et
les actions accidentelles après la pause.
Mesure le temps perdu lors d’un véritable échec.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [Guide de diagnostic](GUIDE.md#check-feedback) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#interaction)

<a id="q-bindings"></a>

### 22   Changer une touche casse une commande

```text
$realism-lab Teste les conflits d’affectation,
l’annulation, la réinitialisation et la reconnexion.
Actualise les indications de touches dans le jeu.
Vérifie qu’un appui dans le menu ne déclenche aucune action en jeu.
```

[Lire le guide](../../skills/realism-lab/references/controls.md) · [Guide de diagnostic](GUIDE.md#check-controls) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#bindings)

<a id="q-deck"></a>

### 23   Je glisse d’une plateforme mobile

```text
$realism-lab Sors d’une plateforme mobile
en ligne droite puis saute depuis son bord.
Compare appui, dérive relative, vitesse de départ et point de
réception à plusieurs fréquences de simulation et pendant une rotation.
```

[Lire le guide](../../studies/landing/transfer.md) · [Guide de diagnostic](GUIDE.md#check-platforms) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#deck)

<a id="q-loop"></a>

### 24   Je perds mon objectif après un nouvel essai

```text
$realism-lab Rejoue une réussite, un échec et
une nouvelle tentative pendant le retour visuel.
Vérifie quand l’objectif, le résultat
et l’action suivante deviennent lisibles.
Corrige une indication périmée en
conservant les règles de sauvegarde et de récompense.
```

[Lire le guide](../../skills/realism-lab/references/feedback.md) · [Guide de diagnostic](GUIDE.md#check-play) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#loop)

↑ [Sommaire](#contents)

<a id="topic-ui"></a>

## 25 – 30   Caméra et interface

<a id="q-framing"></a>

### 25   Un objet cache mon personnage

```text
$realism-lab Fais passer la silhouette du personnage
derrière l’obstacle le plus proche en portrait et en paysage.
Compare un rayon central à la visibilité des contours.
Ajuste le cadrage, mesure le temps
d’anticipation et examine la première image masquée.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [Guide de diagnostic](GUIDE.md#check-clarity) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#framing)

<a id="q-camera"></a>

### 26   La caméra traverse les murs

```text
$realism-lab Enregistre un angle rentrant,
une porte basse et un virage le long d’un mur.
Compare un rayon central au balayage du volume de la caméra.
Compte les coins traversés et mesure le
délai de retour à la distance normale.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Guide de diagnostic](GUIDE.md#check-camera) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#camera)

<a id="q-readability"></a>

### 27   Le soleil efface l’interface

```text
$realism-lab Teste l’interface sur des scènes claires et sombres.
Garde une action et un objectif lisibles sur
téléphone, avec le texte à 200 % et sans couleur.
Préserve les commandes au clavier et au toucher.
```

[Lire le guide](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [Guide de diagnostic](GUIDE.md#check-hud) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#readability)

<a id="q-marker"></a>

### 28   Le repère masque mon personnage

```text
$realism-lab Rejoue un saut et un virage brusque.
Évite que le repère de destination
recouvre le personnage ou les commandes.
Compte les chevauchements, les images
masquées et les déplacements brusques.
Montre la pire transition.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Guide de diagnostic](GUIDE.md#check-clarity) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#marker)

<a id="q-glyph"></a>

### 29   Les petits caractères sont flous

```text
$realism-lab Capture la plus petite indication de
touche en portrait et paysage à deux densités de pixels.
Compare la rastérisation à taille d’affichage fixe.
Montre les gains et les pertes de netteté.
Vérifie que le texte tient après réaffectation.
```

[Lire le guide](../../studies/docks/type.md) · [Guide de diagnostic](GUIDE.md#check-hud) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#glyph)

<a id="q-focus"></a>

### 30   Je reste bloqué dans le menu

```text
$realism-lab Parcours les options uniquement à la manette.
Rétablis le focus au retour, permets de reprendre avec
un autre périphérique après une déconnexion et vérifie
que fermer le menu ne déclenche aucune action en jeu.
```

[Lire le guide](../../skills/realism-lab/references/menus.md) · [Guide de diagnostic](GUIDE.md#check-menus) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#focus)

↑ [Sommaire](#contents)

<a id="topic-world"></a>

## 31 – 36   Scène 3D

<a id="q-hinge"></a>

### 31   L’armure traverse le corps

```text
$realism-lab Vérifie une pièce articulée sur un cycle
complet, avec les poses intermédiaires importées et le retour.
Mesure le jeu entre les pièces en précisant l’unité.
Préserve la silhouette et revérifie
l’articulation la plus proche après une modification.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [Guide de diagnostic](GUIDE.md#check-clearance) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#hinge)

<a id="q-gait"></a>

### 32   Les pieds glissent dans les virages

```text
$realism-lab Compare des pas ajustés à la
vitesse et un pied ancré sur une plateforme mobile.
Mesure le glissement local en ligne droite et en virage.
Vérifie le décollage des orteils, le pas
dans le vide et le genou en extension complète.
```

[Lire le guide](../../studies/docks/gait.md) · [Guide de diagnostic](GUIDE.md#check-stride) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#gait)

<a id="q-contact"></a>

### 33   Des objets flottent au-dessus du sol

```text
$realism-lab Trouve un objet qui flotte ou s’enfonce.
Mesure l’écart signé à la surface d’appui pendant une rotation.
Teste une forme ajustée avant de modifier l’ombre.
Montre la pose où l’écart est maximal.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/ground.html) · [Guide de diagnostic](GUIDE.md#check-space) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#contact)

<a id="q-surface"></a>

### 34   Le métal ressemble à du plastique

```text
$realism-lab Examine le matériau d’un objet au premier plan.
Fixe la caméra, l’exposition et l’éclairage.
Modifie un seul canal, capture la
différence puis vérifie sous un angle rasant.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [Guide de diagnostic](GUIDE.md#check-surface) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#surface)

<a id="q-budget"></a>

### 35   La silhouette change brusquement au loin

```text
$realism-lab Compare deux niveaux de
maillage sur le même trajet de caméra.
Examine l’écart le plus visible et un point de contact.
Garde la limite de triangles et teste
un nouvel angle après la modification.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Guide de diagnostic](GUIDE.md#check-geometry) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#budget)

<a id="q-skyline"></a>

### 36   La ligne d’horizon perd sa forme

```text
$realism-lab Garde un nombre fixe de triangles pour le terrain.
Compare la ligne d’horizon depuis le point
de réception et deux nouveaux points de vue.
Mesure séparément les erreurs du sol
praticable avant de choisir le maillage.
```

[Lire le guide](../../studies/docks/ridge.md) · [Guide de diagnostic](GUIDE.md#check-geometry) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#skyline)

↑ [Sommaire](#contents)

<a id="topic-turn"></a>

## 37 – 42   Visée

<a id="q-deadzone"></a>

### 37   Les petites diagonales disparaissent

```text
$realism-lab Mesure la dérive du stick au repos.
Compare une zone morte circulaire et une zone par
axe avec la même suite de commandes dans mon jeu.
Compte les virages manqués et montre où une
diagonale volontaire est déformée pour la première fois.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [Guide de diagnostic](GUIDE.md#check-look) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#deadzone)

<a id="q-aimzoom"></a>

### 38   Le zoom dérègle ma visée

```text
$realism-lab Compare deux règles de sensibilité
aux champs de vision le plus large et le plus étroit.
Teste une petite correction près du réticule et
une rotation rapide vers la même cible dans le décor.
Explique le compromis avant de régler la valeur par défaut.
```

[Lire le guide](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [Guide de diagnostic](GUIDE.md#check-look) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#aimzoom)

<a id="q-delta"></a>

### 39   La rotation à la souris dépend de la fréquence d’images

```text
$realism-lab Enregistre séparément les
déplacements de la souris et les valeurs du stick.
Reproduis une rotation à deux
fréquences de rendu avec une image en retard.
Vérifie l’angle total, le plus grand saut, les entrées
pendant la pause et la première rotation au retour du focus.
```

[Lire le guide](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [Guide de diagnostic](GUIDE.md#guide-camera) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#delta)

<a id="q-pinch"></a>

### 40   Le zoom à deux doigts dévie

```text
$realism-lab Garde l’objet sous mes
doigts pendant un pincement en mouvement.
Teste un second contact près d’une commande, une
annulation, un redimensionnement et une limite de zoom.
Vérifie si le doigt restant produit un balayage involontaire.
```

[Lire le guide](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [Guide de diagnostic](GUIDE.md#guide-camera) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#pinch)

<a id="q-catchup"></a>

### 41   Une saccade fait pivoter la caméra

```text
$realism-lab Impose trois pas de simulation
avant un rendu et vise dans cet intervalle.
Compte les applications de la commande, relève la
direction de l’action et vérifie qu’elle correspond au réticule.
```

[Lire le guide](../../studies/look/) · [Guide de diagnostic](GUIDE.md#guide-camera) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#catchup)

<a id="q-railaim"></a>

### 42   Le stick me fait quitter la passerelle

```text
$realism-lab Compare deux courbes de réponse sur une
passerelle étroite et lors d’une rotation précise de la caméra.
Rejoue les mêmes données brutes.
Mesure la dérive par rapport au bord
et la plus petite rotation volontaire.
Sépare les réglages si les résultats le justifient.
```

[Lire le guide](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [Guide de diagnostic](GUIDE.md#guide-interface) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#railaim)

↑ [Sommaire](#contents)

<a id="topic-sound"></a>

## 43 – 48   Son

<a id="q-doorway"></a>

### 43   Le son semble traverser un mur

```text
$realism-lab Trace deux trajets entre
un son et l’auditeur dans mon niveau.
Déplace une porte et compare la
direction apparente, le gain et le sous-titre.
Dessine le parcours et nomme l’approximation retenue.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guide de diagnostic](GUIDE.md#check-hearing) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#doorway)

<a id="q-sync"></a>

### 44   Le bruit de l’eau arrive trop tôt

```text
$realism-lab Mesure le contact visible et le
début de l’effet à deux vitesses de lecture.
Relève l’instant de l’événement, l’échantillon
audio programmé et la première image visible.
Isole la latence du matériel audio.
```

[Lire le guide](../../studies/reed/film/sound.md) · [Guide de diagnostic](GUIDE.md#check-contact) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#sync)

<a id="q-cue"></a>

### 45   Un bruit de pas disparaît

```text
$realism-lab Préserve chaque bruit de pas prévu malgré une saccade.
Teste un bouclage, une pause, un saut dans le
temps, l’instant final exact et la lecture inverse.
Montre que chaque signal sonore se déclenche une fois.
```

[Lire le guide](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [Guide de diagnostic](GUIDE.md#check-markers) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#cue)

<a id="q-caption"></a>

### 46   Un son a besoin de sous-titres

```text
$realism-lab Traduis un son essentiel en un signal
visuel qui permette d’agir, avec direction et durée.
Teste sans son, en tournant et avec deux événements superposés.
Vérifie que le sous-titre suit les mêmes règles de visibilité.
```

[Lire le guide](../../skills/realism-lab/references/hearing.md#render-and-caption) · [Guide de diagnostic](GUIDE.md#check-access) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#caption)

<a id="q-doorloop"></a>

### 47   Un bourdonnement change de côté

```text
$realism-lab Stabilise la direction
apparente du son près de deux ouvertures similaires.
Compte les changements de trajet lors d’une
traversée lente puis ferme le trajet actif.
Mesure le délai avant que l’autre trajet prenne le relais.
```

[Lire le guide](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [Guide de diagnostic](GUIDE.md#check-hearing) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#doorloop)

<a id="q-cutcue"></a>

### 48   Un son se répète au changement de plan

```text
$realism-lab Synchronise un effet avec
ce montage dont le rythme a été modifié.
Marque le temps source, l’image de sortie et l’échantillon audio.
Teste un événement exactement à la coupe
et un autre répété sous un autre angle.
```

[Lire le guide](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [Guide de diagnostic](GUIDE.md#check-markers) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#cutcue)

↑ [Sommaire](#contents)

<a id="topic-capture"></a>

## 49 – 54   Photo et vidéo

<a id="q-expose"></a>

### 49   Enregistrer la photo que j’ai vue

```text
$realism-lab Crée un mode photo pour mon jeu.
Enregistre le dernier rendu terminé sans l’interface.
Teste une rotation, un clignement d’œil
et un redimensionnement au déclenchement.
Montre la photo enregistrée et la vue exacte utilisée pour le score.
```

[Lire le guide](../../studies/reed/shutter.md) · [Guide de diagnostic](GUIDE.md#check-shutter) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#expose)

<a id="q-pupil"></a>

### 50   Garder le sujet net

```text
$realism-lab Crée un test de mise au point pour la caméra.
Place un fond lumineux derrière un sujet
sombre et un obstacle étroit près de l’objectif.
Compare deux ouvertures à exposition constante et recommence en portrait.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Guide de diagnostic](GUIDE.md#check-optics) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#pupil)

<a id="q-stroke"></a>

### 51   Une aile semble immobile

```text
$realism-lab Teste un mouvement rapide et répétitif
à trois fréquences d’images et pendant une saccade.
Suis la phase d’un point visible.
Modifie le rythme et l’ombrage séparément
puis compare les résultats en mouvement.
```

[Lire le guide](../../studies/reed/cadence.md) · [Guide de diagnostic](GUIDE.md#guide-transfer) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#stroke)

<a id="q-spray"></a>

### 52   Une goutte reste en l’air

```text
$realism-lab Détache proprement cet
effet de son objet parent en mouvement.
Prends en compte la rotation au point de séparation.
Fige l’objet, déplace seulement la caméra et vérifie la
particule par rapport à la surface avant et après le contact.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html#spray) · [Guide de diagnostic](GUIDE.md#check-release) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#spray)

<a id="q-join"></a>

### 53   Le raccord de caméra saute

```text
$realism-lab Choisis la transition de caméra la plus difficile du jeu.
Compare une coupe et un mouvement
continu aux mêmes instants de simulation.
Suis un œil ou une poignée dans les deux versions.
Vérifie quand je peux de nouveau agir.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html#cuts) · [Guide de diagnostic](GUIDE.md#guide-camera) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#join)

<a id="q-carriers"></a>

### 54   Le modèle se plie à l’export

```text
$realism-lab Compare un maillage animé unique et un rig par groupes.
Utilise les mêmes poses sources, un budget de
formes fixe et de nouveaux instants de mesure.
Montre l’erreur maximale à l’extrémité et les normales inversées.
Mesure la taille des fichiers et teste le lecteur cible.
```

[Lire le guide](../../skills/realism-lab/references/carrier.md) · [Guide de diagnostic](GUIDE.md#check-carrier) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#carriers)

↑ [Sommaire](#contents)

<a id="topic-graphics"></a>

## 55 – 60   Rendu

<a id="q-mirror"></a>

### 55   Les reflets semblent peints

```text
$realism-lab Fixe la rugosité, l’éclairage et la caméra.
Compare une sonde lointaine et un reflet local
sur un point de contact et une arête surélevée.
Examine les angles dégradés, les objets hors champ et le coût par image.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [Guide de diagnostic](GUIDE.md#check-mirror) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#mirror)

<a id="q-bounce"></a>

### 56   Ma pièce manque de relief

```text
$realism-lab Compare une carte d’environnement
seule à un reflet local associé à un éclairage indirect.
Retire une contribution à la fois.
Montre une arête en mouvement et le pire angle de caméra.
Mesure ensuite le coût sur le GPU.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/lens.html) · [Guide de diagnostic](GUIDE.md#guide-space) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#bounce)

<a id="q-water"></a>

### 57   L’eau reflète le mauvais objet

```text
$realism-lab Vérifie un reflet planaire
depuis des points de vue bas, hauts et obliques.
Isole la géométrie immergée et confirme que le plan de
coupe préserve toutes les parties visibles hors de l’eau.
Teste aussi la vue normale et la passe des ombres.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [Guide de diagnostic](GUIDE.md#check-environment) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#water)

<a id="q-trees"></a>

### 58   Les arbres scintillent en mouvement

```text
$realism-lab Compare un feuillage plat et un
feuillage en couches à leur hauteur réelle en pixels.
Aligne les seuils de découpe alpha.
Examine un court panoramique image par image et
distingue la couverture fixe des écarts entre images.
```

[Lire le guide](../../studies/docks/canopy.md) · [Guide de diagnostic](GUIDE.md#check-temporal) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#trees)

<a id="q-history"></a>

### 59   Les objets laissent des traînées

```text
$realism-lab Rejoue le même mouvement avec et sans historique.
Compare le personnage, son arrière-plan
et la première image après l’arrêt.
Distingue les images fantômes du scintillement.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [Guide de diagnostic](GUIDE.md#check-temporal) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#history)

<a id="q-cost"></a>

### 60   L’effet simplifié reste lent

```text
$realism-lab Alterne les mesures de
performance sur un trajet reproductible.
Compare le travail du GPU, les intervalles
complets entre images et les dépassements de budget.
Précise la scène la plus lente, les
concessions visuelles et le matériel non testé.
```

[Lire le guide](../../studies/docks/budget.md) · [Guide de diagnostic](GUIDE.md#check-evidence) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#cost)

↑ [Sommaire](#contents)

<a id="topic-npc"></a>

## 61 – 66   Personnages

<a id="q-bell"></a>

### 61   Un garde ignore le leurre

```text
$realism-lab Reproduis une diversion manquée.
Fais varier séparément la position de la source et le pas de simulation.
Relève le trajet et le seuil d’audition.
Distingue réception du son, rotation et capture.
Compare au silence à plusieurs étapes de la patrouille.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [Guide de diagnostic](GUIDE.md#check-hearing) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#bell)

<a id="q-eyes"></a>

### 62   Le garde voit à travers les murs

```text
$realism-lab Rejoue deux sorties dissimulées derrière le même mur.
Fixe les indices et la graine aléatoire.
Repère la première différence de visée, de
marqueur, de demande de trajet ou de mouvement du corps.
Vérifie que le garde réagit quand il me revoit.
```

[Lire le guide](../../studies/watch/README.md#two-hidden-turns) · [Guide de diagnostic](GUIDE.md#check-detection) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#eyes)

<a id="q-sight"></a>

### 63   Une cible visible disparaît

```text
$realism-lab Compare un rayon vers le torse, une grille et
des échantillons de la surface visible derrière le même abri.
Relève les échecs complets avec la moitié de la silhouette exposée.
Tourne la caméra et compte les changements d’alerte.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [Guide de diagnostic](GUIDE.md#check-detection) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#sight)

<a id="q-suspicion"></a>

### 64   On me repère derrière un abri

```text
$realism-lab Enregistre la dernière
observation à jour et la première alerte.
Décale les instants d’échantillonnage.
Compare une confirmation lors de
l’alerte à une mise à jour quand la porte bouge.
Relève les détections manquées et le coût maximal des rayons.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Guide de diagnostic](GUIDE.md#check-actors) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#suspicion)

<a id="q-reset"></a>

### 65   Un PNJ bouge après le redémarrage

```text
$realism-lab Retarde une réponse de calcul
de trajet jusqu’après la réinitialisation.
Enregistre demande, retour, activation et mouvement après la reprise.
Écarte les réponses périmées et montre
qu’une nouvelle destination fonctionne toujours.
```

[Lire le guide](../../studies/watch/moving.md) · [Guide de diagnostic](GUIDE.md#check-replay) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#reset)

<a id="q-chase"></a>

### 66   Mon compagnon fait sans cesse demi-tour

```text
$realism-lab Rejoue une cible mobile avec des réponses de trajet tardives.
Compare annulation, seuil de distance,
redémarrage et raccord au trajet par balayage.
Mesure les demi-tours, le délai de
rattrapage et les passages à travers les obstacles.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [Guide de diagnostic](GUIDE.md#check-path) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#chase)

↑ [Sommaire](#contents)

<a id="topic-choices"></a>

## 67 – 72   Choix

<a id="q-wager"></a>

### 67   J’ai l’impression de choisir au hasard

```text
$realism-lab Trouve une décision qui semble se prendre au hasard.
Compare les actions permises et les
informations dont dispose le joueur quand il s’engage.
Essaie un indice de plus et rejoue les deux issues sans aide.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [Guide de diagnostic](GUIDE.md#check-economy) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#wager)

<a id="q-shortage"></a>

### 68   Un achat bloque la tâche suivante

```text
$realism-lab Reproduis un achat ou une
fabrication qui bloque la tâche suivante.
Trouve le plus petit groupe de tâches
en concurrence pour les objets restants.
Montre le manque avant le paiement puis
teste une autre solution et un remboursement.
```

[Lire le guide](../../skills/realism-lab/references/inventory.md) · [Guide de diagnostic](GUIDE.md#check-inventory) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#shortage)

<a id="q-practice"></a>

### 69   Deux commandes se ressemblent

```text
$realism-lab Choisis deux commandes à
remplir ou deux objectifs similaires dans mon jeu.
Rends leur différence essentielle visible au
premier coup d’œil, sans dépendre de la couleur.
Teste un texte long, un écran étroit et un changement rapide.
```

[Lire le guide](../../skills/realism-lab/references/clarity.md) · [Guide de diagnostic](GUIDE.md#check-genres) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#practice)

<a id="q-tactic"></a>

### 70   Une option désactivée semble disponible

```text
$realism-lab Repère une action indisponible qui semble active.
Conserve sa condition d’accès.
Rends la raison claire au toucher, au clavier et à la manette.
Vérifie la mise à jour du repère et du
focus quand l’action devient disponible.
```

[Lire le guide](../../skills/realism-lab/references/menus.md) · [Guide de diagnostic](GUIDE.md#check-menus) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#tactic)

<a id="q-promise"></a>

### 71   Un choix ne laisse aucune trace

```text
$realism-lab Utilise deux branches existantes d’une scène ultérieure.
Rappelle le choix antérieur en une
réplique, un objet ou une note de journal.
Préserve le récit.
Teste l’annulation, une nouvelle partie et
une ancienne sauvegarde sans choix enregistré.
```

[Lire le guide](../../skills/realism-lab/references/stories.md) · [Guide de diagnostic](GUIDE.md#check-stories) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#promise)

<a id="q-invite"></a>

### 72   Un lien remplace ma sauvegarde

```text
$realism-lab Ouvre une invitation ou une
rediffusion pendant un niveau inachevé.
Compare annulation et acceptation après
rechargement, nouvel accès au lien et identifiant invalide.
Garde l’ancien point de contrôle
jusqu’à la confirmation du nouveau départ.
```

[Lire le guide](../../skills/realism-lab/references/history.md) · [Guide de diagnostic](GUIDE.md#check-history) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#invite)

↑ [Sommaire](#contents)

<a id="topic-access"></a>

## 73 – 78   Accessibilité

<a id="q-switch"></a>

### 73   Jouer avec un seul contacteur

```text
$realism-lab Rends le parcours principal jouable avec un bouton.
Inclus l’échec, l’annulation, les réglages modifiés et le dernier écran.
Teste un appui maintenu et une perte de focus.
Précise les vérifications simulées et
celles qui exigent encore une personne.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Guide de diagnostic](GUIDE.md#check-access) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#switch)

<a id="q-large"></a>

### 74   Des libellés sont coupés

```text
$realism-lab Teste le plus petit écran pris en charge
avec de grands caractères et de longues traductions.
Réorganise un écran chargé en gardant ensemble la valeur
active, sa conséquence et le moyen de revenir en arrière.
Vérifie clavier et tactile.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [Guide de diagnostic](GUIDE.md#check-locale) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#large)

<a id="q-paperink"></a>

### 75   Le texte disparaît en mouvement

```text
$realism-lab Repère un instant où le
décor en mouvement masque une instruction.
Mesure si possible le fond sous les caractères.
Compare deux corrections locales au même instant de la caméra.
Teste ensuite une scène intacte et des commandes désactivées.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [Guide de diagnostic](GUIDE.md#check-hud) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#paperink)

<a id="q-reader"></a>

### 76   Le texte défile trop vite

```text
$realism-lab Suis le message le plus long, le
défilement, le saut et la reprise dans ce jeu.
Laisse-moi contrôler le rythme de lecture avec mes commandes habituelles.
Vérifie le focus à l’ouverture des réglages,
au retour et à la fin de la dernière ligne.
```

[Lire le guide](../../studies/tea/switch.md) · [Guide de diagnostic](GUIDE.md#check-access) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#reader)

<a id="q-quiet"></a>

### 77   L’image bouge trop

```text
$realism-lab Ajoute une variante à
mouvements réduits à une séquence existante.
Préserve les décisions et les signaux quand la
caméra s’arrête ou qu’une transition est sautée.
Teste le changement en pleine action,
la pause et un nouvel essai sans son.
```

[Lire le guide](../../skills/realism-lab/references/access.md) · [Guide de diagnostic](GUIDE.md#guide-interface) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#quiet)

<a id="q-words"></a>

### 78   Une alerte dépend du son

```text
$realism-lab Reproduis une alerte à durée limitée sans son.
Préserve son identité, son urgence et sa direction si nécessaire.
Compare le temps restant pour agir, les
chevauchements de sous-titres et le comportement derrière un abri.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/echo.html) · [Guide de diagnostic](GUIDE.md#check-feedback) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#words)

↑ [Sommaire](#contents)

<a id="topic-motion"></a>

## 79 – 84   Animation 3D

<a id="q-seating"></a>

### 79   Un objet flotte au-dessus d’un plat

```text
$realism-lab Pose un objet libre sur une surface courbe de cette scène.
Compare le placement par pivot à un ajustement par contact des triangles.
Montre le contact sous un angle bas.
Vérifie le maillage exporté, un niveau de
détail simplifié et le risque de basculement.
```

[Lire le guide](../../studies/tea/placement.md) · [Guide de diagnostic](GUIDE.md#check-space) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#seating)

<a id="q-jet"></a>

### 80   Le liquide versé semble sans poids

```text
$realism-lab Suis un effet mobile du départ à l’impact.
Synchronise la trajectoire visible, le son et la quantité reçue.
Teste la pause, le ralenti, la cible manquée
et le saut de séquence sans double décompte.
```

[Lire le guide](../../studies/tea/pouring.md) · [Guide de diagnostic](GUIDE.md#check-pouring) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#jet)

<a id="q-fold"></a>

### 81   Une surface devient noire en mouvement

```text
$realism-lab Inspecte un objet déformable après export.
Compare les positions et les normales dans la
source et le moteur cible aux mêmes instants.
Essaie une autre pose de base si nécessaire.
Vérifie la vue la plus proche, deux instants entre images clés et le coût.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/reed/model.fr.html#poses) · [Guide de diagnostic](GUIDE.md#check-morphs) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#fold)

<a id="q-joints"></a>

### 82   Les pièces liées s’écartent

```text
$realism-lab Réduis les clés d’une
animation de pièces rigides sans perdre un contact.
Dans le logiciel cible, compare toutes les clés, la
réduction automatique et la protection de quelques événements.
Indique le plus grand écart et l’image concernée.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [Guide de diagnostic](GUIDE.md#check-keys) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#joints)

<a id="q-flare"></a>

### 83   La brillance masque l’action

```text
$realism-lab Isole la couleur, la rugosité, les détails des
normales et le reflet du matériau qui attire le plus le regard.
Fixe l’exposition.
Montre la comparaison à distance de jeu,
en mouvement et avec un second éclairage.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Guide de diagnostic](GUIDE.md#guide-space) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#flare)

<a id="q-warmup"></a>

### 84   Une animation saccade une seule fois

```text
$realism-lab Enregistre la première et la
deuxième exécution de l’animation qui saccade.
Examine le plus long intervalle côté jeu, interface et rendu.
Teste deux causes probables séparément.
Indique les temps par image, le coût de démarrage et la mémoire.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [Guide de diagnostic](GUIDE.md#check-evidence) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#warmup)

↑ [Sommaire](#contents)

<a id="topic-combat"></a>

## 85 – 90   Combat

<a id="q-swing"></a>

### 85   Un coup rapide manque sa cible

```text
$realism-lab Rejoue une attaque à deux fréquences
d’échantillonnage et avec deux phases de départ.
Superpose la forme testée et l’arme réelle.
Compte les contacts manqués et les faux impacts à l’intérieur de l’arc.
Propose la correction la moins coûteuse qui préserve l’esquive sûre.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/arc/) · [Guide de diagnostic](GUIDE.md#check-impact) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#swing)

<a id="q-dodge"></a>

### 86   Je prends des dégâts malgré une esquive

```text
$realism-lab Enregistre une esquive qui passe juste à côté de l’arme.
Compare les candidats du premier filtrage aux
contacts confirmés en tenant compte de l’écart vertical.
Teste un coup de justesse, un coup évité de peu et
le premier pas après la fin de l’invulnérabilité.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [Guide de diagnostic](GUIDE.md#check-impact) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#dodge)

<a id="q-double"></a>

### 87   Un seul coup me touche deux fois

```text
$realism-lab Enregistre l’attaque, le personnage,
la pièce et l’instant pendant une phase de dégâts.
Inverse l’ordre des candidats, ajoute une seconde
forme de collision et rejoue après une annulation.
Préserve les attaques à impacts multiples voulus.
```

[Lire le guide](../../skills/realism-lab/references/strike.md) · [Guide de diagnostic](GUIDE.md#check-strike) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#double)

<a id="q-graze"></a>

### 88   Un coup rasant change après import

```text
$realism-lab Reproduis un coup rasant dans le moteur cible.
Compare la pose d’origine aux valeurs
reçues par la détection de collision.
Distingue l’arrondi des entrées de la requête elle-même.
Conserve tout intervalle de temps encore incertain.
```

[Lire le guide](../../studies/impact/space.md) · [Guide de diagnostic](GUIDE.md#check-transfer) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#graze)

<a id="q-many"></a>

### 89   Le combat ralentit dans la foule

```text
$realism-lab Mesure un coup contre de petits
et de grands groupes en espace ouvert et étroit.
Compare des tests directs à un filtre
couvrant le mouvement des deux côtés.
Relève les coups perdus, les candidats
restants, la préparation et le temps total.
```

[Lire le guide](../../studies/impact/crowd.md) · [Guide de diagnostic](GUIDE.md#check-evidence) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#many)

<a id="q-parry"></a>

### 90   Une garde tardive me sauve

```text
$realism-lab Rejoue une attaque en levant la
garde juste avant, au moment et après le contact.
Note impact, parade ou incertitude.
Vérifie qu’un blocage tardif ne peut effacer des
dégâts antérieurs puis teste l’annulation à la limite.
```

[Voir la démo](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Guide de diagnostic](GUIDE.md#check-strike) · [Parcourir en ligne](https://dlcksghl159.github.io/realism-lab/prompts/fr.html#parry)

↑ [Sommaire](#contents)

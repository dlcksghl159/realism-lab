[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · **Français**

# Que vérifier en premier dans un jeu ?

[Installer](README.md#install) · [Requêtes pour le jeu](PROMPTS.md) · [Chercher parmi 90 exemples](https://dlcksghl159.github.io/realism-lab/prompts/fr.html) · [Realism Lab](README.md)

Choisissez un instant que vous pouvez reproduire avec les mêmes commandes. Notez ce que la personne qui joue doit voir ou faire et ce qui doit rester intact. Conservez les règles et la direction artistique choisies pour le jeu. Rejouez la scène à vitesse normale, HUD visible, en ne changeant qu’un élément à la fois.

[![Au même instant, le martin-pêcheur de gauche a l’aile contre le dos et celui de droite la lève au-dessus de la tête.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.fr.html#clock/81)

À l’image 81, les deux vues partagent le même maillage, le même objectif et la même lumière. À gauche, le mouvement a été rééchantillonné à 30 Hz à l’importation. À droite, il suit les instants inscrits dans le fichier. Reculez d’une image et observez la pointe de l’aile par rapport à la tête. [**Comparer l’image 81**](https://dlcksghl159.github.io/realism-lab/reed/transfer.fr.html#clock/81)

<a id="contents"></a>

## Sommaire

[Choisir un moment](#guide-start) · [Lumière, matières et profondeur](#guide-space) · [Caméra et cadrage](#guide-camera) · [HUD, menus et commandes](#guide-interface) · [Contact et mouvement](#guide-motion) · [Animation après importation](#guide-transfer) · [Action et retour du jeu](#guide-feedback) · [Ce qu’on peut savoir en jouant](#guide-signals) · [Décider de garder la modification](#guide-verify)

Les liens en gras ouvrent les guides techniques en anglais. Chaque section se termine par des exemples en français à copier dans votre agent. Toutes les langues utilisent le même skill. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## Choisir un moment

- <a id="check-polish"></a>**[La scène paraît inachevée](../../skills/realism-lab/references/polish.md)**<br>
  Suivez une action du premier indice jusqu’au résultat. Repérez le premier instant où l’on risque de perdre le fil.

- <a id="check-direction"></a>**[Deux styles fonctionnent bien](../../skills/realism-lab/references/direction.md)**<br>
  Gardez le même cadrage et le même HUD. Déplacez-vous à la vitesse du jeu et comparez le détail qui attire le regard en premier.

- <a id="check-genres"></a>**[Les codes du genre](../../skills/realism-lab/references/genres.md)**<br>
  Listez les informations nécessaires à la prochaine décision. Masquez un indicateur familier et voyez quel indice disparaît.

- <a id="check-build"></a>**[Échelle et agencement](../../skills/realism-lab/references/build.md)**<br>
  Placez une porte, une marche et un personnage à l’échelle du jeu avec des formes simples. Parcourez le trajet avant de peaufiner les surfaces.

- <a id="check-play"></a>**[Première action jouable](../../skills/realism-lab/references/play.md)**<br>
  Laissez la personne essayer, échouer et recommencer avec ses commandes habituelles. Vérifiez la vue au deuxième essai.

- <a id="check-diagnosis"></a>**[Chercher la cause](../../skills/realism-lab/references/diagnosis.md)**<br>
  Suivez un appui du périphérique jusqu’à l’écran, ou un élément graphique du fichier jusqu’au pixel. Cherchez le premier écart.

**Exemples de demandes** · [01 Peaufiner un moment du jeu](PROMPTS.md#q-prototype) · [02 Trouver une direction artistique](PROMPTS.md#q-look) · [↑ Sommaire](#contents)

<a id="guide-space"></a>

## Lumière, matières et profondeur

- <a id="check-space"></a>**[Les objets flottent](../../skills/realism-lab/references/space.md)**<br>
  Placez-vous au ras du sol. Mesurez l’espace sous le point d’appui avant de modifier l’ombre.

- <a id="check-surface"></a>**[Le métal ressemble à du plastique](../../skills/realism-lab/references/surface.md)**<br>
  Fixez l’exposition et balayez l’objet avec une bande de lumière étroite. Examinez séparément la couleur, la rugosité et les normales.

- <a id="check-mirror"></a>**[Le reflet glisse](../../skills/realism-lab/references/mirror.md)**<br>
  Déplacez la caméra latéralement et suivez un poteau et son reflet. Vérifiez où ils se rejoignent sur le plan réfléchissant.

- <a id="check-environment"></a>**[Eau et météo](../../skills/realism-lab/references/environment.md)**<br>
  Reprenez un plan au ras de l’eau. Activez les vagues, la brume et les reflets à tour de rôle et observez la rive opposée.

- <a id="check-pouring"></a>**[Le liquide tombe à côté de la tasse](../../skills/realism-lab/references/pouring.md)**<br>
  Suivez le bec verseur et la première goutte. Déplacez la tasse et comparez les points de départ et de chute.

- <a id="check-layers"></a>**[Des plumes ou des cheveux disparaissent](../../skills/realism-lab/references/layers.md)**<br>
  Masquez un instant la surface située en dessous. Regardez si elle recouvrait les pointes ou si elle comblait un vrai trou.

- <a id="check-geometry"></a>**[La silhouette change brusquement](../../skills/realism-lab/references/geometry.md)**<br>
  Alternez entre deux niveaux de détail à la distance de transition. Mesurez en pixels l’écart sur le contour et en un point de contact.

- <a id="check-temporal"></a>**[Les feuilles scintillent](../../skills/realism-lab/references/temporal.md)**<br>
  Faites un lent panoramique puis arrêtez-vous. Rejouez la scène sans réutiliser les images précédentes pour distinguer le scintillement en mouvement de la traînée qui persiste à l’arrêt.

**Exemples de demandes** · [34 Le métal ressemble à du plastique](PROMPTS.md#q-surface) · [57 L’eau reflète le mauvais objet](PROMPTS.md#q-water) · [↑ Sommaire](#contents)

<a id="guide-camera"></a>

## Caméra et cadrage

- <a id="check-clarity"></a>**[On perd la cible de vue](../../skills/realism-lab/references/clarity.md)**<br>
  Approchez avec le HUD affiché. Notez la première image où un élément au premier plan masque la cible. Sur l’écran le plus étroit, que doit-on voir avant de s’engager ? Quel petit détail doit rester lisible si on élargit le champ de vision ?

- <a id="check-camera"></a>**[La caméra traverse un mur](../../skills/realism-lab/references/camera.md)**<br>
  Prenez un virage serré dans les deux sens. Inspectez le plan de coupe proche et le retour de la caméra quand la vue se dégage.

- <a id="check-optics"></a>**[La mise au point se fait derrière le sujet](../../skills/realism-lab/references/optics.md)**<br>
  Immobilisez le sujet. Comparez la netteté de l’œil le plus proche à celle du fond avant de régler l’intensité du flou.

- <a id="check-look"></a>**[Le zoom décale la visée](../../skills/realism-lab/references/look.md)**<br>
  Rejouez le même mouvement du stick avec deux champs de vision. Comparez l’angle de rotation et la distance parcourue à l’écran.

- <a id="check-pixels"></a>**[Les sprites tremblent](../../skills/realism-lab/references/pixels.md)**<br>
  Suivez un pied et le bord d’une plateforme pendant un déplacement lent. Vérifiez leur position relative après la mise à l’échelle finale.

- <a id="check-shutter"></a>**[La photo rate l’instant voulu](../../skills/realism-lab/references/shutter.md)**<br>
  Comparez la photo enregistrée avec la dernière image dont le rendu était terminé. Retardez la suivante et vérifiez quelle pose le jeu évalue.

**Exemples de demandes** · [25 Un objet cache mon personnage](PROMPTS.md#q-framing) · [38 Le zoom dérègle ma visée](PROMPTS.md#q-aimzoom) · [↑ Sommaire](#contents)

<a id="guide-interface"></a>

## HUD, menus et commandes

- <a id="check-hud"></a>**[Un texte disparaît au soleil](../../skills/realism-lab/references/hud.md)**<br>
  Parcourez la zone la plus lumineuse à la taille d’affichage du jeu. Ajoutez un fond derrière le texte et vérifiez quel détail il cache.

- <a id="check-menus"></a>**[Le focus reste bloqué](../../skills/realism-lab/references/menus.md)**<br>
  Ouvrez un sous-menu, annulez et reprenez la partie avec un seul périphérique. Où revient le focus si l’option précédente est désactivée ?

- <a id="check-locale"></a>**[La traduction est coupée](../../skills/realism-lab/references/locale.md)**<br>
  Combinez le libellé le plus long, un nom de touche encombrant et des caractères agrandis. Ouvrez et fermez le menu à la largeur minimale prise en charge.

- <a id="check-access"></a>**[Une action est inaccessible](../../skills/realism-lab/references/access.md)**<br>
  Effectuez tout le parcours avec un seul mode de commande. Prévoyez une erreur, un changement de réglage et le retour au jeu.

- <a id="check-controls"></a>**[Un appui agit deux fois](../../skills/realism-lab/references/controls.md)**<br>
  Maintenez la touche pendant une pause ou une réaffectation, puis relâchez-la. Comptez séparément les commandes acceptées et les réactions visibles.

- <a id="check-selection"></a>**[Un geste sélectionne l’objet voisin](../../skills/realism-lab/references/selection.md)**<br>
  En mouvement, touchez une zone de chevauchement, un espace vide et un bord. Notez l’ordre des candidats et l’action retenue.

- <a id="check-visible"></a>**[Un objet caché est sélectionné](../../skills/realism-lab/references/visible.md)**<br>
  Comparez la surface visible au point touché avec l’identifiant de l’objet sélectionné. Inspectez les bords translucides et la pose de la caméra au moment du geste.

**Exemples de demandes** · [30 Je reste bloqué dans le menu](PROMPTS.md#q-focus) · [74 Des libellés sont coupés](PROMPTS.md#q-large) · [↑ Sommaire](#contents)

<a id="guide-motion"></a>

## Contact et mouvement

- <a id="check-contact"></a>**[La réception manque de poids](../../skills/realism-lab/references/contact.md)**<br>
  Alignez le premier contact visible, la détection de la collision et le début de la réaction. Repérez ce qui arrive trop tôt ou trop tard.

- <a id="check-stride"></a>**[Les pieds glissent dans les virages](../../skills/realism-lab/references/stride.md)**<br>
  Suivez un point du pied en appui par rapport à son support pendant un brusque changement de direction.

- <a id="check-platforms"></a>**[La plateforme se dérobe](../../skills/realism-lab/references/platforms.md)**<br>
  Comparez la dernière image en appui à la première en l’air. Vérifiez quelle part de la vitesse de la plateforme le personnage conserve.

- <a id="check-animation"></a>**[La main lâche l’objet](../../skills/realism-lab/references/animation.md)**<br>
  Suivez le poignet, la prise et le coude lors d’un changement de sens rapide. Mesurez l’écart avant de corriger la pose.

- <a id="check-miniatures"></a>**[Les roues glissent dans un virage](../../skills/realism-lab/references/miniatures.md)**<br>
  Observez les deux essieux dans la courbe la plus serrée. Repassez sur le même raccord en marche arrière et comparez la distance de roulement à la distance le long du rail.

- <a id="check-clearance"></a>**[Les pièces se traversent](../../skills/realism-lab/references/clearance.md)**<br>
  Marquez les points qui doivent rester liés et les endroits où il faut du jeu. Examinez la trajectoire entre les deux positions extrêmes.

- <a id="check-markers"></a>**[Un bruit de pas manque](../../skills/realism-lab/references/markers.md)**<br>
  Faites franchir le repère sonore en une seule mise à jour. Répétez à la jonction de la boucle et comptez les déclenchements.

- <a id="check-release"></a>**[Les éclaboussures suivent l’oiseau](../../skills/realism-lab/references/release.md)**<br>
  Suivez une goutte avant et après qu’elle se détache de l’aile. Vérifiez son point de départ et la vitesse dont elle hérite.

**Exemples de demandes** · [32 Les pieds glissent dans les virages](PROMPTS.md#q-gait) · [18 Les roues glissent en courbe](PROMPTS.md#q-rails) · [↑ Sommaire](#contents)

<a id="guide-transfer"></a>

## Animation après importation

- <a id="check-transfer"></a>**[L’éditeur et le jeu diffèrent](../../skills/realism-lab/references/transfer.md)**<br>
  Gardez le fichier source et les réglages d’importation. Comparez un point repéré au même instant et dans le même repère spatial.

- <a id="check-keys"></a>**[Réduire les clés désaligne une articulation](../../skills/realism-lab/references/keys.md)**<br>
  Comparez l’original et la version allégée entre les clés conservées. Protégez la clé du contact et refaites le test.

- <a id="check-linear"></a>**[Il manque un tour](../../skills/realism-lab/references/linear.md)**<br>
  Suivez un point éloigné de l’axe pendant toute la rotation. Des poses identiques au début et à la fin peuvent masquer un tour complet.

- <a id="check-skin"></a>**[Le maillage glisse près d’une articulation](../../skills/realism-lab/references/skin.md)**<br>
  Choisissez un sommet. Suivez les poids et les transformations des os jusqu’à sa position finale dans le monde.

- <a id="check-morphs"></a>**[Une surface s’assombrit en mouvement](../../skills/realism-lab/references/morphs.md)**<br>
  Déplacez la lumière et comparez séparément les positions et les normales. Repérez le premier instant où une direction s’inverse.

- <a id="check-carrier"></a>**[L’aile se plie du mauvais côté](../../skills/realism-lab/references/carrier.md)**<br>
  Confiez la rotation de l’ensemble à un nœud parent. Comparez la déformation restante à des instants intermédiaires entre les poses d’origine.

**Exemples de demandes** · [81 Une surface devient noire en mouvement](PROMPTS.md#q-fold) · [54 Le modèle se plie à l’export](PROMPTS.md#q-carriers) · [↑ Sommaire](#contents)

<a id="guide-feedback"></a>

## Action et retour du jeu

- <a id="check-impact"></a>**[Un coup rapide manque sa cible](../../skills/realism-lab/references/impact.md)**<br>
  Tracez le trajet entre les mises à jour. À plusieurs hauteurs, testez un coup qui touche de justesse et un autre qui passe tout près.

- <a id="check-strike"></a>**[Un coup compte deux fois](../../skills/realism-lab/references/strike.md)**<br>
  Suivez une attaque et sa cible du premier contact à la séparation. Notez quel événement valide le coup.

- <a id="check-feedback"></a>**[L’écran réagit tard](../../skills/realism-lab/references/feedback.md)**<br>
  Alignez sur une même chronologie la commande acceptée, le premier changement visible, le son et la vibration. Recommencez sans le son.

- <a id="check-teaching"></a>**[L’indice ne reste pas en mémoire](../../skills/realism-lab/references/teaching.md)**<br>
  Proposez un nouvel essai sans afficher l’aide. Vérifiez quels éléments du décor indiquent encore quoi faire.

- <a id="check-levels"></a>**[Le virage apparaît trop tard](../../skills/realism-lab/references/levels.md)**<br>
  Approchez d’un point de repère dans les deux sens. Mesurez le temps entre sa première apparition et la dernière occasion d’agir.

- <a id="check-variety"></a>**[Des salles différentes imposent le même choix](../../skills/realism-lab/references/variety.md)**<br>
  Changez la graine de génération et comparez les chemins et les choix qui varient vraiment. Gardez deux exemples dont seule l’apparence change.

**Exemples de demandes** · [85 Un coup rapide manque sa cible](PROMPTS.md#q-swing) · [20 Deux alertes se masquent](PROMPTS.md#q-interrupt) · [↑ Sommaire](#contents)

<a id="guide-signals"></a>

## Ce qu’on peut savoir en jouant

- <a id="check-detection"></a>**[Le garde voit à travers un mur](../../skills/realism-lab/references/detection.md)**<br>
  Rejouez la scène au coin du mur et tracez les lignes de vue testées. Vérifiez quels points étaient réellement visibles.

- <a id="check-hearing"></a>**[Le son indique la mauvaise direction](../../skills/realism-lab/references/hearing.md)**<br>
  Passez devant une porte ouverte puis fermée. Comparez la direction perçue, le sous-titre et le trajet possible du son.

- <a id="check-actors"></a>**[L’alerte se déclenche une fois à couvert](../../skills/realism-lab/references/actors.md)**<br>
  Repérez la dernière observation et la première alerte. Cherchez quelle information mémorisée déclenche encore la réaction.

- <a id="check-path"></a>**[Un compagnon fait demi-tour](../../skills/realism-lab/references/path.md)**<br>
  Déplacez la destination pendant le calcul du chemin. Vérifiez si une ancienne réponse arrive en retard et remplace le nouveau trajet.

- <a id="check-economy"></a>**[Deux offres se ressemblent](../../skills/realism-lab/references/economy.md)**<br>
  Montrez leur coût et les actions qui resteront disponibles après chaque choix. Demandez ce qu’on pouvait en déduire avant de confirmer.

- <a id="check-inventory"></a>**[La fabrication masque une dépense](../../skills/realism-lab/references/inventory.md)**<br>
  Suivez un matériau de l’aperçu au bilan. Comparez la prochaine action disponible avec le solde affiché.

- <a id="check-history"></a>**[Un résultat annulé réapparaît](../../skills/realism-lab/references/history.md)**<br>
  Annulez pendant l’animation. Rouvrez le jeu avant puis après la fin de la sauvegarde et comparez l’écran au dernier état confirmé.

- <a id="check-stories"></a>**[Un choix passé est oublié](../../skills/realism-lab/references/stories.md)**<br>
  Sauvegardez après le choix et revenez sur place. Comparez le souvenir du personnage à la décision réellement enregistrée.

**Exemples de demandes** · [64 On me repère derrière un abri](PROMPTS.md#q-suspicion) · [17 Annuler redonne la récompense](PROMPTS.md#q-undo) · [↑ Sommaire](#contents)

<a id="guide-verify"></a>

## Décider de garder la modification

- <a id="check-playtest"></a>**[Essai avec une personne](../../skills/realism-lab/references/playtest.md)**<br>
  Comparez une réussite et un échec dans la même situation. Demandez ce que la personne a vu avant de lui expliquer l’indice prévu.

- <a id="check-replay"></a>**[La répétition diverge](../../skills/realism-lab/references/replay.md)**<br>
  Fixez l’état initial, les instants des commandes et la graine. Cherchez le premier état différent avant de comparer les scores finaux.

- <a id="check-evidence"></a>**[La fréquence d’images chute](../../skills/realism-lab/references/evidence.md)**<br>
  Enregistrez les intervalles entre les images pendant l’action sur l’appareil cible. Distinguez le premier passage de la répétition immédiate.

- <a id="check-findings"></a>**[Résultats d’un autre projet](../../skills/realism-lab/references/findings.md)**<br>
  Notez les différences de caméra, de ressources, d’appareil ou de synchronisation. Appuyez-vous sur le résultat publié pour choisir un essai dans votre scène.

- <a id="check-scouting"></a>**[Que faut-il étudier ensuite ?](../../skills/realism-lab/references/scouting.md)**<br>
  Notez une décision que le résultat pourrait changer. Cherchez la même action en d’autres termes, puis lisez un cas absent des premiers résultats. Feriez-vous un autre test ?

- <a id="check-visits"></a>**[Quelle séquence revoir en premier ?](../../skills/realism-lab/references/visits.md)**<br>
  Pour chaque lieu, comparez le nombre d’erreurs, le nombre de parties avec au moins une erreur et le taux d’erreur par passage. Si le classement change, précisez ce qu’un seul réglage peut corriger.

- <a id="check-tools"></a>**[Il faut un outil de mesure](../../skills/realism-lab/references/tools.md)**<br>
  Commencez par un cas connu et un autre avec un défaut volontaire. Vérifiez que l’outil le détecte avant de vous fier à ses mesures.

**Exemples de demandes** · [60 L’effet simplifié reste lent](PROMPTS.md#q-cost) · [59 Les objets laissent des traînées](PROMPTS.md#q-history) · [↑ Sommaire](#contents)

---

Pour présenter le résultat, donnez les étapes à reproduire, les vues avant et après dans les mêmes conditions, un cas où le gain est moindre et le coût mesuré sur l’appareil utilisé. Annulez la modification si elle rend l’action essentielle moins lisible.

Distinguez les mesures de ce que la personne a perçu. La capture indique quand le signal est apparu. Demandez à la personne ce qu’elle a remarqué et ce qu’elle a fait ensuite.

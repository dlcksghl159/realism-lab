<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <a lang="de" href="../de/README.md">Deutsch</a> &ensp;
  <strong lang="fr">Français</strong>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.fr.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · Graphismes, commandes et interface · Voir Reedlight, un film de 24 secondes sur le plongeon d’un martin-pêcheur">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Installation</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.fr.html"><b>Jouer&nbsp;à&nbsp;Reedlight</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.fr.html"><b>Vue&nbsp;3D</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/fr.html">90&nbsp;requêtes</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/fr.html">1 000&nbsp;notes&nbsp;de&nbsp;recherche</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.fr.html) est un skill open source qui aide votre agent de programmation à affiner **les graphismes, les commandes et l’expérience de jeu** de vos projets 2D et 3D. Vous gardez la main sur les règles et la direction artistique. Si la zone d’atterrissage disparaît dans un virage ou si un bouton tarde à réagir, rejouez cet instant et modifiez un seul détail à la fois.

**Quelle image enregistrer au déclenchement ?** [Prenez une photo juste avant que le martin-pêcheur ne cligne des yeux](https://dlcksghl159.github.io/realism-lab/reed/index.fr.html). Nous avons comparé la dernière image que le jeu avait fini de dessiner et la suivante. Le verdict sur la photo a changé dans [42 des 54 paires choisies pour leur difficulté](../../studies/reed/shutter.md). Cette proportion ne donne pas la fréquence du problème en partie normale.

Appuyez sur `P` pour suspendre le vol et sur `L` pour changer de langue. Le cadrage et les photos sont conservés. [Découvrez comment nous avons déplacé une consigne qui masquait l’œil de l’oiseau.](../../studies/reed/field/)

<a id="install"></a>

## Installer le skill

Collez cette ligne dans Codex. La branche `install` contient uniquement le skill et sa documentation.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

Vous pouvez aussi lancer la [CLI de Skills](https://github.com/vercel-labs/skills#quick-start) depuis le dossier du projet avec Node.js 22.20 ou une version ultérieure. Une seule méthode suffit.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[Télécharger le ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [Consignes du skill](../../skills/realism-lab/SKILL.md) · [Guide de diagnostic](GUIDE.md) · [62 guides](../../skills/realism-lab/references/)

<details>
<summary>Installation manuelle, autres agents et moteurs de jeu</summary>

- Extrayez le dossier `realism-lab` de l’archive ZIP dans `.agents/skills/` pour ce projet ou dans `~/.agents/skills/` pour votre compte. Vérifiez la présence de `realism-lab/SKILL.md`. Si le skill n’apparaît pas, redémarrez Codex.
- Pour Claude Code ou Cursor, remplacez `--agent codex` par `--agent claude-code` ou `--agent cursor`. [Agents compatibles](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- Les exemples utilisent le navigateur, Three.js, Blender et Godot. Avec Unity ou Unreal, adaptez les essais aux API du projet pour les entrées, la physique et le rendu. Comparer des fonctions entre langages ne permet pas de valider un autre éditeur ou un appareil réel.

</details>

## Essayer dans votre projet

[Comparez les vues à 45° et à 62°](https://dlcksghl159.github.io/realism-lab/guide/#fr/clarity). Distinguez-vous le scarabée derrière le hibou ? Adaptez la demande à votre jeu et copiez-la. Pour consulter le guide hors ligne, ouvrez `scripts/guide.html` dans le dossier du skill installé.

[![À 45°, le hibou masque une partie du scarabée. En orientant la caméra de 62° vers le bas, on distingue les deux silhouettes.](../../web/guide/previews/fr.webp)](https://dlcksghl159.github.io/realism-lab/guide/#fr/clarity)

```text
$realism-lab Quand je tourne vite, je perds de vue le toit suivant. Conserve le saut et le style graphique.
Modifie un seul réglage de la caméra. Rejoue le même trajet avec le HUD à deux fréquences d’affichage.
Montre à quel moment je vois la zone d’atterrissage avant et après. Vérifie aussi un brusque demi-tour.
```

[Prendre le relais du coursier](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [Comparer quatre caméras](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Autres requêtes](PROMPTS.md) · [Examiner une scène](../../skills/realism-lab/references/polish.md)

## Où passe la ligne de flottaison ?

[![Devant le phare, une vague soulève une bouée rouge surmontée d’un fanion rayé.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#fr)

[**Tourner autour de la bouée**](https://dlcksghl159.github.io/realism-lab/wake/#fr&take=a&s=90&cross=60&t=3.335125&ink=1) · [Voir le film de 32 s](https://dlcksghl159.github.io/realism-lab/wake/watch.html#fr) · [Voir les mesures](../../studies/wake/)

Sur cette image, la bouée descend de 17,5 cm quand on tient compte du déplacement latéral de la vague. La mer reste immobile. Comparez les deux méthodes sur la coupe en 2D.

## Un même oiseau en trois étapes

| [![Contours du bec et des plumes avec un matériau neutre](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![Plumes colorées et roseaux nets](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![Œil le plus proche net sur fond flou](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [Forme et silhouette](../../studies/reed/shape.md) | [Couleur et lumière](../../studies/reed/light.md) | [Objectif et mise au point](../../studies/reed/pupil.md) |

La pose, la lumière et la caméra restent fixes. Un matériau neutre permet d’abord d’étudier la forme. On rétablit ensuite les shaders des plumes et des yeux. Enfin, on combine la lumière qui passe par différents points de la lentille, avec une mise au point sur l’œil le plus proche. [Déplacez la lumière](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**Faites pivoter l’oiseau en 3D**](https://dlcksghl159.github.io/realism-lab/reed/model.fr.html) · Observez la lumière au bout de l’aile du bas. [Télécharger le GLB · 16,3 Mo](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Prise de 9 s](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Télécharger la scène Blender · 23,9 Mo](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Étude sous Blender](../../studies/reed/transfer/take.md)

[**Comparer deux imports dans Godot**](https://dlcksghl159.github.io/realism-lab/reed/transfer.fr.html) · À l’image 81, la même aile frôle le dos sur une vue et dépasse la tête sur l’autre. [Consulter les mesures](../../studies/reed/transfer/godot.md) · [Télécharger le projet Godot · 12,3 Mo](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [Démonstration · 14 s en anglais](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[Voir le film de 24 s](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html) · [Comparer trois montages](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html#cuts) · [Agrandir les éclaboussures](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html#spray) · [Coulisses du jeu](../../studies/reed/)

## Comparer les changements en jouant

| [![Locomotive à vapeur sur un pont](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![Premier client, carnet de commandes et trois garnitures](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **Reflets** · [Faites glisser la séparation](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) et regardez l’eau sous le pont. Les pixels modifiés apparaissent en doré. [Reproduire l’essai](../../studies/line/reflection.md). | **Lisibilité** · [Alternez entre les deux écrans](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). Sur 1 680 libellés comparés dans les mêmes conditions, 44 manquaient l’objectif de contraste avant la modification et aucun après. [Voir les mesures](../../studies/tea/lettering.md). |

**Où sont passées les diagonales ?** Dans [Stick Check](https://dlcksghl159.github.io/realism-lab/look/#fr), choisissez **Comparer la visée fine**. Pour un petit cercle décrit au stick, une zone morte par axe a neutralisé 12 directions sur 360. Une zone circulaire a préservé les 360 directions. Appliquée deux fois, elle les a toutes neutralisées. [Refaire le test](../../studies/look/).

[**Déplacez la barre de temps**](https://dlcksghl159.github.io/realism-lab/hud/#fr) pour voir où les pattes touchent la branche. Passez à l’autre image. Le bout de l’aile reste-t-il visible ? Vous pouvez [comparer deux dispositions sur vos propres captures](../../studies/hud/) et enregistrer le résultat. [Voir la comparaison · 20 s](https://dlcksghl159.github.io/realism-lab/hud/hud.fr.mp4)

[Agrandissez le texte à 200 %](https://dlcksghl159.github.io/realism-lab/cover/#fr/200/eye). Où placer les trois boutons pour garder l’œil de l’oiseau bien visible ?

Quel stylet touche la marque dorée en premier ? [Inverser l’inclinaison](https://dlcksghl159.github.io/realism-lab/pen/#fr/60/250/1/1/0/1/0) · Pouvez-vous distinguer les appels destinés à deux quais différents ? [Changer d’expéditeur](https://dlcksghl159.github.io/realism-lab/quay/compare.html#fr/24)

Ouvrez les fichiers HTML [Stick Check](../../skills/realism-lab/scripts/stick.html), [HUD Check](../../skills/realism-lab/scripts/hud.html) et [Frame Check](../../skills/realism-lab/scripts/frame.html) fournis avec le skill. Ils fonctionnent hors ligne. Les relevés de commandes et les captures d’écran restent dans l’onglet. Les jeux, les films et les modèles sont distribués séparément.

## Neuf jeux dans votre navigateur

| Jeu | À essayer | Guide pratique |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.fr.html) | [Figer un battement d’ailes](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [Déclenchement et image](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [Servir le thé avec un contacteur](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [Commandes accessibles](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Suivre le train dans un virage](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Bielles et roues](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Prendre le contrôle du coursier](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Caméra et pixel art](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Arrêter le duel entre deux images clés](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Déformation et export](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Décaler la cloche d’un pas de simulation](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [Direction du son et sous-titres](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Quitter le bateau avant le virage](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Plateformes mobiles](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Éviter de cacher le colis avec la flèche](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD et texte](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Compter les gouttes en l’air](https://dlcksghl159.github.io/realism-lab/flow.html) | [Retour sur les actions](../../skills/realism-lab/references/feedback.md) |

## Recherche et exécution en local

Les [1 000 notes de recherche](https://dlcksghl159.github.io/realism-lab/library/fr.html) renvoient à des sources en neuf langues, à des exercices et à des guides. Elles précisent ce qui a été consulté, par exemple un extrait de sous-titres. Vous pouvez chercher en français, consulter la version anglaise et copier une consigne pour faire le test dans votre jeu. Les [essais menés ici](../../studies/) sont documentés à part. Les instructions internes, les études détaillées et les interfaces des huit autres jeux sont en anglais. Vous pouvez vous adresser à l’agent en français.

**Que tester ensuite ?** Dans deux jeux, la méthode de sélection en tête a changé selon le nombre de tests retenus. [Voir les résultats par nombre de tests](../../studies/forecast/budget.md) · [Comparer ses propres pistes](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

Pour chercher hors ligne, lancez `python scripts/notes.py --edition fr "glissement du pied"` dans le dossier du skill. Pour essayer tous les exemples, téléchargez le dépôt complet et exécutez cette commande à la racine avec Python 3.10 ou une version ultérieure.

```sh
python tools/serve.py
```

[Ouvrir en local](http://127.0.0.1:4178/) · [Outils facultatifs et prérequis](../../skills/realism-lab/references/tools.md)

[Contribuer](../../CONTRIBUTING.md) · [Signaler un problème](https://github.com/dlcksghl159/realism-lab/issues) · [Versions](https://github.com/dlcksghl159/realism-lab/releases) · [Version anglaise complète](../../README.md)

Le code et les instructions de l’agent sont sous licence [MIT](../../LICENSE). Les textes, images et comparaisons d’origine sont sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Crédits et licences tierces](../../ATTRIBUTION.md).

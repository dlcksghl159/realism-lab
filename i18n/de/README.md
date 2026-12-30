<p align="center">
  <a lang="en" href="../../README.md">English</a> &ensp;
  <a lang="ko" href="../ko/README.md">한&#8288;국&#8288;어</a> &ensp;
  <a lang="ja" href="../ja/README.md">日&#8288;本&#8288;語</a> &ensp;
  <a lang="zh-Hans" href="../zh-Hans/README.md">简&#8288;体&#8288;中&#8288;文</a> &ensp;
  <a lang="zh-Hant" href="../zh-Hant/README.md">繁&#8288;體&#8288;中&#8288;文</a> &ensp;
  <a lang="es" href="../es/README.md">Español</a> &ensp;
  <a lang="pt-BR" href="../pt-BR/README.md">Português&nbsp;(Brasil)</a> &ensp;
  <strong lang="de">Deutsch</strong> &ensp;
  <a lang="fr" href="../fr/README.md">Français</a>
</p>

<a href="https://dlcksghl159.github.io/realism-lab/reed/film.de.html">
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="cover.webp">
    <img width="100%" src="realism-lab.jpg" alt="Realism Lab · Spielgrafik, Steuerung und UX · Reedlight ansehen, ein 24 Sekunden langer Kurzfilm über den Sturzflug eines Eisvogels">
  </picture>
</a>

<p align="center">
  <a href="#install"><b>Installation</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/index.de.html"><b>Reedlight&nbsp;spielen</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/reed/model.de.html"><b>3D-Ansicht</b></a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/prompts/de.html">90&nbsp;Prompts</a> &ensp;
  <a href="https://dlcksghl159.github.io/realism-lab/library/de.html">1.000&nbsp;Forschungsnotizen</a>
</p>

[**Realism Lab**](https://dlcksghl159.github.io/realism-lab/index.de.html) ist ein freier Skill, mit dem dein Programmieragent **Grafik, Steuerung und Bedienung** deines 2D- oder 3D-Spiels verbessern kann. Regeln und Bildsprache bestimmst du. Verschwindet bei einer schnellen Drehung der Landeplatz aus dem Blick? Reagiert eine Taste zu spät? Spiele den Moment erneut durch und ändere jeweils nur ein Detail.

**Welches Bild gehört in die Kamera?** [Drück kurz vor dem Blinzeln des Eisvogels ab](https://dlcksghl159.github.io/realism-lab/reed/index.de.html). Wir haben das zuletzt fertig gerenderte Bild mit dem nächsten verglichen. Bei [42 von 54 bewusst schwierigen Bildpaaren](../../studies/reed/shutter.md) fiel die Bewertung des Fotos unterschiedlich aus. Daraus lässt sich keine Fehlerquote für eine normale Partie ableiten.

Mit `P` hältst du den Flug an, mit `L` wechselst du die Sprache. Bildausschnitt und Fotos bleiben erhalten. [Sieh dir an, wie ein Hinweis das Auge des Vogels verdeckte und wohin wir ihn verschoben haben.](../../studies/reed/field/)

<a id="install"></a>

## Installation

Füge die folgende Zeile in Codex ein. Der Branch `install` enthält nur den Skill und seine Dokumentation.

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab
```

Alternativ kannst du im Projektordner die [Skills CLI](https://github.com/vercel-labs/skills#quick-start) mit Node.js ab Version 22.20 ausführen. Eine der beiden Methoden genügt.

```sh
npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex
```

[Skill als ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip.sha256) · [Anleitung für den Agenten](../../skills/realism-lab/SKILL.md) · [Probleme gezielt prüfen](GUIDE.md) · [62 Leitfäden](../../skills/realism-lab/references/)

<details>
<summary>Manuelle Installation, andere Agenten und Engines</summary>

- Entpacke den Ordner `realism-lab` aus dem ZIP-Archiv nach `.agents/skills/` im Projekt oder nach `~/.agents/skills/` für dein Benutzerkonto. Prüfe, ob `realism-lab/SKILL.md` vorhanden ist. Starte Codex neu, falls der Skill fehlt.
- Für Claude Code oder Cursor ersetzt du `--agent codex` durch `--agent claude-code` oder `--agent cursor`. [Unterstützte Agenten](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)
- Die Beispiele nutzen den Browser, Three.js, Blender und Godot. Passe die Tests in Unity oder Unreal an die APIs deines Projekts für Eingabe, Physik und Rendering an. Ein Abgleich von Funktionen in mehreren Sprachen ersetzt keinen Test im Editor oder auf dem Zielgerät.

</details>

## Im eigenen Projekt ausprobieren

[Vergleiche die Blickwinkel 45° und 62°](https://dlcksghl159.github.io/realism-lab/guide/#de/clarity). Siehst du den Käfer hinter der Eule? Passe den Auftrag an dein Spiel an und kopiere ihn. Öffne `scripts/guide.html` im Ordner des installierten Skills, um den Leitfaden offline zu nutzen.

[![Bei 45° verdeckt die Eule einen Teil des Käfers. Bei einem Blickwinkel von 62° nach unten trennen sich die Umrisse.](../../web/guide/previews/de.webp)](https://dlcksghl159.github.io/realism-lab/guide/#de/clarity)

```text
$realism-lab Bei einer schnellen Drehung verliere ich das nächste Dach aus dem Blick. Behalte Sprungverhalten und Grafikstil bei.
Ändere nur eine Kameraeinstellung. Spiele denselben Anlauf mit sichtbarem HUD bei zwei Bildraten ab.
Zeig mir, wann der Landeplatz vorher und nachher sichtbar ist. Prüfe auch einen abrupten Richtungswechsel.
```

[Die Zustellung übernehmen](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [Vier Kameraregeln vergleichen](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Weitere Prompts](PROMPTS.md) · [Eine Szene prüfen](../../skills/realism-lab/references/polish.md)

## Wo liegt die Wasserlinie?

[![Vor dem Leuchtturm hebt eine Welle eine rote Boje mit gestreiftem Wimpel an.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/watch.html#de)

[**Kamera in 3D drehen**](https://dlcksghl159.github.io/realism-lab/wake/#de&take=a&s=90&cross=60&t=3.335125&ink=1) · [32 Sekunden ansehen](https://dlcksghl159.github.io/realism-lab/wake/watch.html#de) · [Messungen ansehen](../../studies/wake/)

Berücksichtigt man die seitliche Bewegung der Welle, sinkt die Boje in diesem Bild um 17,5 cm. Das Meer bleibt dabei stehen. Vergleiche beide Verfahren im 2D-Querschnitt.

## Ein Eisvogel in drei Schritten

| [![Schnabel und Federn in neutralem Material](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![Farbige Federn und scharfes Schilf](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![Scharfes Auge vor unscharfem Hintergrund](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| [Form und Silhouette](../../studies/reed/shape.md) | [Farbe und Licht](../../studies/reed/light.md) | [Objektiv und Schärfe](../../studies/reed/pupil.md) |

Pose, Licht und Kamera bleiben gleich. Zuerst zeigt ein neutrales Material die Form. Danach kommen die Shader für Federn und Augen hinzu. Zum Schluss werden Lichtstrahlen durch verschiedene Punkte der Linse kombiniert. Der Fokus liegt auf dem näheren Auge. [Licht selbst bewegen](https://dlcksghl159.github.io/realism-lab/reed/bench.html#plumage).

[**Den Eisvogel in 3D drehen**](https://dlcksghl159.github.io/realism-lab/reed/model.de.html) · Vergleiche das Licht an der Spitze des unteren Flügels. [GLB herunterladen · 16,3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [9 Sekunden im Flug](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Blender-Szene herunterladen · 23,9 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · [Studie in Blender](../../studies/reed/transfer/take.md)

[**Zwei Importe in Godot vergleichen**](https://dlcksghl159.github.io/realism-lab/reed/transfer.de.html) · In Bild 81 liegt derselbe Flügel in einer Ansicht fast am Rücken an und ragt in der anderen über den Kopf hinaus. [Messwerte ansehen](../../studies/reed/transfer/godot.md) · [Godot-Projekt herunterladen · 12,3 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [Vorführung · 14 s auf Englisch](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[24 Sekunden ansehen](https://dlcksghl159.github.io/realism-lab/reed/film.de.html) · [Drei Schnittfassungen vergleichen](https://dlcksghl159.github.io/realism-lab/reed/film.de.html#cuts) · [Spritzwasser vergrößern](https://dlcksghl159.github.io/realism-lab/reed/film.de.html#spray) · [Zur Entstehung](../../studies/reed/)

## Unterschiede selbst ausprobieren

| [![Dampflok auf einer Brücke](../../docs/orchard/current.webp)](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) | [![Erster Gast, Bestellbuch und drei Zutaten](../../docs/media/tea/ticket.webp)](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) |
| --- | --- |
| **Spiegelungen** · [Verschiebe die Trennlinie](https://dlcksghl159.github.io/realism-lab/orchard/?view=current&mask=1) und schau auf das Wasser unter der Brücke. Gold markiert die veränderten Pixel. [Test nachstellen](../../studies/line/reflection.md). | **Lesbarkeit** · [Wechsle zwischen zwei Ansichten](https://dlcksghl159.github.io/realism-lab/teahouse/#ink). Von 1.680 unter gleichen Bedingungen verglichenen Beschriftungen verfehlten vor der Änderung 44 den angestrebten Kontrast. Danach waren es null. [Messwerte](../../studies/tea/lettering.md). |

**Wo bleiben die Diagonalen?** Öffne [Stick Check](https://dlcksghl159.github.io/realism-lab/look/#de) und wähle **Feinzielen vergleichen**. Bei einer kleinen Kreisbewegung des Sticks fielen mit getrennten Totzonen für beide Achsen 12 von 360 Richtungen weg. Eine kreisförmige Totzone ließ alle Richtungen durch. Zweimal angewandt blockierte sie alle. [Test wiederholen](../../studies/look/).

[**Verschiebe die Zeitleiste**](https://dlcksghl159.github.io/realism-lab/hud/#de), bis du siehst, wo die Füße den Ast berühren. Bleibt im anderen Bild auch die Flügelspitze sichtbar? Du kannst [zwei Layouts auf eigenen Screenshots vergleichen](../../studies/hud/) und das Ergebnis als Bild speichern. [Vergleich ansehen · 20 s](https://dlcksghl159.github.io/realism-lab/hud/hud.de.mp4)

[Vergrößere den Text auf 200 %](https://dlcksghl159.github.io/realism-lab/cover/#de/200/eye). Wo würdest du die drei Tasten platzieren, damit das Auge des Vogels sichtbar bleibt?

Welcher Stift berührt zuerst die goldene Marke? [Neigung umkehren](https://dlcksghl159.github.io/realism-lab/pen/#de/60/250/1/1/0/1/0) · Erkennst du, welcher von zwei Anlegern gemeint ist? [Absender wechseln](https://dlcksghl159.github.io/realism-lab/quay/compare.html#de/24)

Öffne die mitgelieferten HTML-Dateien [Stick Check](../../skills/realism-lab/scripts/stick.html), [HUD Check](../../skills/realism-lab/scripts/hud.html) und [Frame Check](../../skills/realism-lab/scripts/frame.html) direkt im Browser. Alle drei funktionieren offline. Eingabedaten und Screenshots bleiben im Tab. Die Spiele, Filme und Modelle sind separat erhältlich.

## Neun Spiele für den Browser

| Spiel | Zum Ausprobieren | Leitfaden |
| --- | --- | --- |
| [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/index.de.html) | [Einen Flügelschlag anhalten](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) | [Auslöser und Bild](../../skills/realism-lab/references/shutter.md) |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) | [Tee mit nur einem Taster servieren](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) | [Barrierefreie Steuerung](../../skills/realism-lab/references/access.md) |
| [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) | [Dem Zug durch die Kurve folgen](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) | [Gestänge und Räder](../../skills/realism-lab/references/miniatures.md) |
| [Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/) | [Den Kurier steuern](https://dlcksghl159.github.io/realism-lab/pixel/?watch) | [Kamera und Pixelgrafik](../../skills/realism-lab/references/pixels.md) |
| [The Lacquer Court](https://dlcksghl159.github.io/realism-lab/court/) | [Das Duell zwischen zwei Keyframes stoppen](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5) | [Skinning und Export](../../skills/realism-lab/references/skin.md) |
| [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) | [Die Glocke einen Simulationsschritt später läuten](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell) | [Hörrichtung und Untertitel](../../skills/realism-lab/references/hearing.md) |
| [Farwater](https://dlcksghl159.github.io/realism-lab/harbor/) | [Vor der Kurve vom Boot springen](https://dlcksghl159.github.io/realism-lab/farwater.html#timing) | [Bewegte Plattformen](../../skills/realism-lab/references/platforms.md) |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/route/) | [Den Pfeil am Paket vorbeiführen](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) | [HUD und Schrift](../../skills/realism-lab/references/hud.md) |
| [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) | [Tropfen in der Luft zählen](https://dlcksghl159.github.io/realism-lab/flow.html) | [Rückmeldung auf Aktionen](../../skills/realism-lab/references/feedback.md) |

## Quellen und lokaler Start

Die [1.000 Notizen](https://dlcksghl159.github.io/realism-lab/library/de.html) verlinken Quellen in neun Sprachen, Übungen und Leitfäden. Sie geben an, welcher Teil ausgewertet wurde, etwa ein Ausschnitt der Untertitel. Du kannst auf Deutsch suchen, den englischen Text nachlesen und einen Prompt für einen Test in deinem Spiel kopieren. Unsere [eigenen Versuche](../../studies/) sind gesondert dokumentiert. Die Anweisungen im Skill, die ausführlichen Studien und die Bedienoberflächen der anderen acht Spiele sind auf Englisch. Du kannst dem Agenten Aufträge auf Deutsch geben.

**Was testen wir als Nächstes?** In zwei Spielen hing es von der Anzahl der Tests ab, welches Auswahlverfahren vorn lag. [Ergebnisse nach Anzahl ansehen](../../studies/forecast/budget.md) · [Eigene Vorschläge vergleichen](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

Die Offline-Suche startest du im Ordner des Skills mit `python scripts/notes.py --edition de "Fußrutschen"`. Für alle Beispiele lädst du das vollständige Repository herunter und führst im Stammverzeichnis mit Python ab Version 3.10 folgenden Befehl aus.

```sh
python tools/serve.py
```

[Lokal öffnen](http://127.0.0.1:4178/) · [Optionale Werkzeuge und Voraussetzungen](../../skills/realism-lab/references/tools.md)

[Mitmachen](../../CONTRIBUTING.md) · [Problem melden](https://github.com/dlcksghl159/realism-lab/issues) · [Versionen](https://github.com/dlcksghl159/realism-lab/releases) · [Vollständige englische Ausgabe](../../README.md)

Code und Anweisungen für den Agenten stehen unter der [MIT-Lizenz](../../LICENSE), eigene Texte, Bilder und Vergleiche unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Quellen und Lizenzen Dritter](../../ATTRIBUTION.md).

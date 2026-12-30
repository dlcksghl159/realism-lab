[English](../en/PROMPTS.md) · [한국어](../ko/PROMPTS.md) · [日本語](../ja/PROMPTS.md) · [简体中文](../zh-Hans/PROMPTS.md) · [繁體中文](../zh-Hant/PROMPTS.md) · [Español](../es/PROMPTS.md) · [Português (Brasil)](../pt-BR/PROMPTS.md) · **Deutsch** · [Français](../fr/PROMPTS.md)

# Prompts für Spiele

[**Im Web ansehen**](https://dlcksghl159.github.io/realism-lab/prompts/de.html) · [Installieren](README.md#install) · [Probleme gezielt prüfen](GUIDE.md) · [Realism Lab](README.md)

Installiere Realism Lab in deinem Spielprojekt und probiere die Prompts aus. Passe Szene, Eingabegerät und angestrebte Bildrate an dein Spiel an.

<a id="contents"></a>

## Inhalt

| 01 – 30 | 31 – 60 | 61 – 90 |
| --- | --- | --- |
| [Einstieg](#topic-design) | [3D-Welt](#topic-world) | [Figuren](#topic-npc) |
| [2D und Sprites](#topic-paper) | [Zielen](#topic-turn) | [Entscheidungen](#topic-choices) |
| [Rätsel](#topic-yard) | [Ton](#topic-sound) | [Barrierefreiheit](#topic-access) |
| [Steuerung](#topic-play) | [Foto und Film](#topic-capture) | [3D-Animation](#topic-motion) |
| [Kamera und UI](#topic-ui) | [Rendering](#topic-graphics) | [Kampf](#topic-combat) |

<a id="topic-design"></a>

## 01 – 06   Einstieg

<a id="q-prototype"></a>

### 01   Eine Szene verfeinern

```text
$realism-lab Verfeinere einen Moment in meinem Spiel.
Behalte Regeln und Stil bei.
Finde bei normalem Spieltempo das erste
Problem mit Bild, Steuerung oder Rückmeldung.
Vergleiche eine Änderung bei gleicher Kamera
mit dem Original und teste eine Richtungsumkehr.
```

[Anleitung](../../skills/realism-lab/references/polish.md) · [Probleme gezielt prüfen](GUIDE.md#check-polish) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#prototype)

<a id="q-look"></a>

### 02   Einen visuellen Stil finden

```text
$realism-lab Entwirf zwei visuelle Ansätze für die erste Begegnung.
Zeige beide aus der üblichen Spielentfernung mit HUD.
Teste einen davon in Bewegung, beim Scheitern und beim nächsten Versuch.
Zeige auch einen Fall, in dem die andere Version besser funktioniert.
```

[Anleitung](../../skills/realism-lab/references/direction.md) · [Probleme gezielt prüfen](GUIDE.md#check-direction) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#look)

<a id="q-screen"></a>

### 03   Den ersten Bildschirm gestalten

```text
$realism-lab Gestalte den ersten bedienbaren Bildschirm meines Spiels.
Zeige mir die Entscheidung und ihre Kosten.
Prüfe Fokus, lange Texte, einhändige
Bedienung und den Rückweg von einer gesperrten Aktion.
Zeige das Ergebnis auf dem kleinsten unterstützten Display.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/frame/) · [Probleme gezielt prüfen](GUIDE.md#check-menus) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#screen)

<a id="q-tutorial"></a>

### 04   Eine Aktion vermitteln

```text
$realism-lab Vermittle eine Aktion über den Aufbau des Levels.
Erstelle eine neue Folgesituation ohne Hinweis
und versuche, sie ohne diese Aktion zu lösen.
Gib mir einen kurzen Testplan für jemanden, der zum ersten Mal spielt.
```

[Anleitung](../../skills/realism-lab/references/teaching.md) · [Probleme gezielt prüfen](GUIDE.md#check-teaching) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#tutorial)

<a id="q-pair"></a>

### 05   Ich verliere meinen Mitspieler aus dem Blick

```text
$realism-lab Spiele eine Übergabe im Koop
aus beiden Perspektiven ohne Sprachchat durch.
Zeige, wer den Gegenstand vor, während und nach einer Unterbrechung hält.
Behalte die Regeln bei.
Vermerke, was zwei Personen testen müssen.
```

[Anleitung](../../skills/realism-lab/references/genres.md#cooperative-and-online-play) · [Probleme gezielt prüfen](GUIDE.md#check-clarity) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#pair)

<a id="q-speed"></a>

### 06   Die Kurve kommt zu plötzlich

```text
$realism-lab Behalte Strecke und Fahrverhalten bei.
Markiere den ersten Blick auf den
Kurvenausgang und den letzten sinnvollen Bremspunkt.
Vergleiche eine Kameraänderung bei zwei
Geschwindigkeiten, mit einem Gegner voraus und geringerer Kameraneigung.
```

[Anleitung](../../skills/realism-lab/references/genres.md#racing-and-vehicles) · [Probleme gezielt prüfen](GUIDE.md#check-levels) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#speed)

↑ [Inhalt](#contents)

<a id="topic-paper"></a>

## 07 – 12   2D und Sprites

<a id="q-snap"></a>

### 07   Beim Schwenk zittert das Sprite

```text
$realism-lab Stelle das Zittern mit meiner Kamera nach.
Halte einen Fuß auf dem Bildschirm an derselben Stelle.
Vergleiche das Runden der Weltposition mit
dem Runden nach Abzug der Kameraposition.
Teste eine negative Koordinate, einen
langsamen Schwenk und eine Größenänderung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Probleme gezielt prüfen](GUIDE.md#check-pixels) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#snap)

<a id="q-edge"></a>

### 08   Ich verfehle die Dachkante

```text
$realism-lab Teste an der knappsten Lücke
einen kurzen und einen gehaltenen Sprung.
Markiere das Zeitfenster für den Absprung und
teste beide Grenzen aus dem Stand und bei vollem Tempo.
Gib die Eingabebedingungen für jeden Hinweis an.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7) · [Probleme gezielt prüfen](GUIDE.md#guide-interface) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#edge)

<a id="q-stamp"></a>

### 09   Ein Sammelobjekt verschwindet vor dem Himmel

```text
$realism-lab Vergleiche das
Sammelobjekt ohne Rand und mit zwei Konturstärken.
Teste volle und halbe Größe vor dem hellsten Bild.
Erkläre die Aussagekraft des gemessenen
Kontrasts und was ein Mensch noch prüfen muss.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/frame/) · [Probleme gezielt prüfen](GUIDE.md#check-clarity) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#stamp)

<a id="q-tiles"></a>

### 10   Zwischen den Kacheln sind Risse

```text
$realism-lab Verfolge eine Naht vom Zeichnen der Kachel
über den Rand im Texturatlas bis zur endgültigen Skalierung.
Teste eine negative Weltposition und die kleinste Zoomstufe.
Erhalte das Kollisionsraster und zeige, wo die Lücke zuerst auftritt.
```

[Anleitung](../../skills/realism-lab/references/pixels.md) · [Probleme gezielt prüfen](GUIDE.md#check-pixels) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#tiles)

<a id="q-attachment"></a>

### 11   Ein Zubehörteil wackelt

```text
$realism-lab Befestige das Zubehör in
jeder Sprite-Pose an einem benannten Anker.
Vergleiche Gehen, Wenden, Landen und
ein gespiegeltes Bild bei zwei Zoomstufen.
Markiere den größten ungewollten Abstand.
```

[Anleitung](../../skills/realism-lab/references/pixels.md) · [Probleme gezielt prüfen](GUIDE.md#check-animation) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#attachment)

<a id="q-hint"></a>

### 12   Die Steuerung verdeckt die Landestelle

```text
$realism-lab Halte die nächste Landestelle im Touchlayout frei.
Teste zwei Berührungen in beiden Reihenfolgen, eine abgebrochene Geste,
eine Größenänderung im Sprung und eine beim Fortsetzen gehaltene Taste.
```

[Anleitung](../../skills/realism-lab/references/controls.md) · [Probleme gezielt prüfen](GUIDE.md#check-clarity) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#hint)

↑ [Inhalt](#contents)

<a id="topic-yard"></a>

## 13 – 18   Rätsel

<a id="q-first"></a>

### 13   Ein Hinweis verdeckt den nächsten Zug

```text
$realism-lab Spiele die ersten beiden Züge meines Rätsels nach.
Behalte Lösung und Schwierigkeit bei.
Finde heraus, wann ein Hinweis ein
verändertes Feld verdeckt oder zu spät erscheint.
Vergleiche eine Änderung und wiederhole den Test ohne Hinweis.
```

[Anleitung](../../studies/line/puzzles.md) · [Probleme gezielt prüfen](GUIDE.md#check-teaching) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#first)

<a id="q-target"></a>

### 14   Ein Tipp wählt das falsche Objekt

```text
$realism-lab Teste auf dem dichtesten Bildschirm genaue Treffer,
knapp verfehlte Ziele und absichtliche Berührungen der Zwischenräume.
Zähle falsche und ausbleibende Aktionen getrennt.
Kehre die Reihenfolge der Kandidaten um
und variiere die Kosten einer Fehlwahl.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/pick/) · [Probleme gezielt prüfen](GUIDE.md#check-selection) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#target)

<a id="q-costs"></a>

### 15   Die Zielfläche ist zu klein

```text
$realism-lab Vergleiche für diese Aktion die
tatsächliche Objektfläche mit einem größeren Trefferbereich.
Zähle bei identischen Versätzen richtige, falsche und verpasste Auswahlen.
Zeige, ab welchen Kosten eines falschen Tipps sich die Empfehlung ändert.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/orchard/#study) · [Probleme gezielt prüfen](GUIDE.md#check-selection) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#costs)

<a id="q-markers"></a>

### 16   Bei schnellen Bewegungen fehlt der Ton

```text
$realism-lab Löse meine Bewegungssignale auch bei
langsamen Frames und einem Tempowechsel jeweils genau einmal aus.
Vergleiche den alten und neuen Ereignisverlauf,
einschließlich Zeitsprung, Fortsetzen und Abbruch der Animation.
```

[Anleitung](../../studies/line/events.md) · [Probleme gezielt prüfen](GUIDE.md#check-markers) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#markers)

<a id="q-undo"></a>

### 17   Rückgängig löst die Belohnung erneut aus

```text
$realism-lab Ermögliche das
Rückgängigmachen und Wiederholen eines echten Zugs.
Unterbrich die Animation, wähle nach dem
Zurücknehmen einen anderen Zug und starte am Kontrollpunkt neu.
Prüfe Spielfeld, Guthaben, Zugzähler und einmalige Effekte.
```

[Anleitung](../../skills/realism-lab/references/history.md) · [Probleme gezielt prüfen](GUIDE.md#check-history) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#undo)

<a id="q-rails"></a>

### 18   Die Räder rutschen in der Kurve

```text
$realism-lab Verfolge beide Achsen und
die Kuppelstange in der engsten Kurve.
Miss Schlupf und Kontakt bei Fahrt und fahre rückwärts über den Übergang.
Trenne das sichtbare Modell vom Kollisionskörper.
```

[Anleitung](../../skills/realism-lab/references/miniatures.md) · [Probleme gezielt prüfen](GUIDE.md#check-miniatures) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#rails)

↑ [Inhalt](#contents)

<a id="topic-play"></a>

## 19 – 24   Steuerung

<a id="q-controls"></a>

### 19   Mein Sprung bleibt aus

```text
$realism-lab Stelle einen verschluckten Sprung nach.
Teste kurzes Antippen bei 30, 60 und 120 Hz
und verzögere dann die Eingabeübermittlung.
Zeige vor und nach einer Korrektur die
ausgebliebenen, verspäteten und unbeabsichtigten Sprünge.
```

[Anleitung](../../studies/route/handling.md) · [Probleme gezielt prüfen](GUIDE.md#guide-interface) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#controls)

<a id="q-interrupt"></a>

### 20   Zwei Warnungen verdecken sich

```text
$realism-lab Teste zwei gleichzeitige Hinweise mit
Untertiteln und großer Schrift auf meinem kleinsten Display.
Halte die dringende Aktion lesbar.
Teste eine lange Tastenbezeichnung, einen
Daumen auf dem Display und eine Unterbrechung.
Erfasse verdeckten Text, Überlappungen und Reaktionszeit.
```

[Anleitung](../../studies/moon/navigation.md) · [Probleme gezielt prüfen](GUIDE.md#guide-feedback) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#interrupt)

<a id="q-interaction"></a>

### 21   Eine gescheiterte Aktion klappt trotzdem

```text
$realism-lab Verfolge einen Druck auf „Benutzen“ kurz vor
der Landung bis zum letzten zulässigen Simulationsschritt.
Zähle widersprüchliche Meldungen und
unbeabsichtigte Aktionen nach der Pause.
Gib den Zeitverlust eines echten Fehlversuchs an.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) · [Probleme gezielt prüfen](GUIDE.md#check-feedback) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#interaction)

<a id="q-bindings"></a>

### 22   Eine neue Tastenbelegung stört die Steuerung

```text
$realism-lab Teste Konflikte, Abbruch,
Zurücksetzen und erneutes Verbinden.
Aktualisiere die angezeigten Tastenhinweise im Spiel.
Stelle sicher, dass ein Tastendruck im Menü keine Spielaktion auslöst.
```

[Anleitung](../../skills/realism-lab/references/controls.md) · [Probleme gezielt prüfen](GUIDE.md#check-controls) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#bindings)

<a id="q-deck"></a>

### 23   Ich rutsche vom bewegten Deck

```text
$realism-lab Gehe gerade von einer bewegten
Plattform herunter und springe von ihrer Kante.
Vergleiche Bodenkontakt, relative Drift, Geschwindigkeit beim Verlassen
und Landeposition bei verschiedenen Simulationsraten und einer Drehung.
```

[Anleitung](../../studies/landing/transfer.md) · [Probleme gezielt prüfen](GUIDE.md#check-platforms) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#deck)

<a id="q-loop"></a>

### 24   Nach dem Neustart ist das Ziel unklar

```text
$realism-lab Spiele Erfolg, Fehlschlag und
einen neuen Versuch während der Rückmeldung durch.
Prüfe, wann Ziel, Ergebnis und nächste Aktion erkennbar sind.
Korrigiere einen veralteten Hinweis und erhalte
die Regeln für Kontrollpunkte und Belohnungen.
```

[Anleitung](../../skills/realism-lab/references/feedback.md) · [Probleme gezielt prüfen](GUIDE.md#check-play) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#loop)

↑ [Inhalt](#contents)

<a id="topic-ui"></a>

## 25 – 30   Kamera und UI

<a id="q-framing"></a>

### 25   Ein Objekt verdeckt die Spielfigur

```text
$realism-lab Bewege den Umriss der Figur im Hoch-
und Querformat hinter dem nächsten Hindernis entlang.
Vergleiche einen Strahl zur Mitte mit der Sichtbarkeit der Ränder.
Passe den Bildausschnitt an, miss die
Vorlaufzeit und prüfe das erste Bild mit Verdeckung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=camera#compare) · [Probleme gezielt prüfen](GUIDE.md#check-clarity) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#framing)

<a id="q-camera"></a>

### 26   Die Kamera dringt durch Wände

```text
$realism-lab Zeichne eine Innenecke, einen
niedrigen Türrahmen und eine Drehung an einer Wand auf.
Vergleiche einen zentralen Teststrahl mit
einer Volumenprüfung entlang der Kamerabewegung.
Zähle durchstoßene Ecken und miss die Rückkehr zum normalen Abstand.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Probleme gezielt prüfen](GUIDE.md#check-camera) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#camera)

<a id="q-readability"></a>

### 27   In der Sonne verschwindet das HUD

```text
$realism-lab Prüfe das HUD vor hellen und dunklen Spielszenen.
Halte eine Aktion und ein Ziel auf dem
Smartphone, bei 200 % Textgröße und ohne Farbe lesbar.
Erhalte die Bedienung per Tastatur und Touch.
```

[Anleitung](../../studies/route/wayfinding.md#can-the-words-survive-the-light) · [Probleme gezielt prüfen](GUIDE.md#check-hud) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#readability)

<a id="q-marker"></a>

### 28   Die Markierung liegt über meiner Figur

```text
$realism-lab Spiele einen Sprung und eine scharfe Wende nach.
Halte die Wegmarke von Figur und Bedienelementen fern.
Zähle Überlappungen, verdeckte Bilder und
abrupte Sprünge und zeige den ungünstigsten Übergang.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Probleme gezielt prüfen](GUIDE.md#check-clarity) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#marker)

<a id="q-glyph"></a>

### 29   Kleine Schrift wirkt unscharf

```text
$realism-lab Erfasse den kleinsten
Tastenhinweis im Hoch- und Querformat bei zwei Pixeldichten.
Vergleiche die Schriftrasterung bei konstanter Anzeigegröße.
Zeige Verbesserungen und Verschlechterungen
und prüfe den Platz nach einer Neubelegung.
```

[Anleitung](../../studies/docks/type.md) · [Probleme gezielt prüfen](GUIDE.md#check-hud) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#glyph)

<a id="q-focus"></a>

### 30   Ich stecke im Menü fest

```text
$realism-lab Durchlaufe die Einstellungen nur mit dem Controller.
Stelle nach „Zurück“ den Fokus wieder her, ermögliche nach
einem Verbindungsabbruch die Übernahme mit einem zweiten Gerät
und prüfe, dass das Schließen des Menüs keine Spielaktion auslöst.
```

[Anleitung](../../skills/realism-lab/references/menus.md) · [Probleme gezielt prüfen](GUIDE.md#check-menus) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#focus)

↑ [Inhalt](#contents)

<a id="topic-world"></a>

## 31 – 36   3D-Welt

<a id="q-hinge"></a>

### 31   Die Rüstung durchdringt die Figur

```text
$realism-lab Prüfe ein bewegliches Teil über einen ganzen
Zyklus, einschließlich importierter Zwischenposen und Rückkehr.
Miss den Abstand mit Einheit.
Erhalte die Silhouette und kontrolliere
nach einer Änderung das nächste Gelenk erneut.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=hinge#compare) · [Probleme gezielt prüfen](GUIDE.md#check-clearance) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#hinge)

<a id="q-gait"></a>

### 32   Beim Wenden rutschen die Füße

```text
$realism-lab Vergleiche an das Tempo angepasste Schritte
mit einem fest aufgesetzten Fuß auf einer bewegten Plattform.
Miss das lokale Rutschen beim Geradeausgehen und Wenden.
Prüfe das Abrollen über die Zehen, den
Schritt über die Kante und das ganz gestreckte Knie.
```

[Anleitung](../../studies/docks/gait.md) · [Probleme gezielt prüfen](GUIDE.md#check-stride) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#gait)

<a id="q-contact"></a>

### 33   Objekte schweben über dem Boden

```text
$realism-lab Finde ein schwebendes oder eingesunkenes Objekt.
Miss den Abstand zur Auflagefläche mit Vorzeichen über eine Drehung.
Teste eine angepasste Form vor einer Änderung am
Schatten und zeige die Pose mit der größten Abweichung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/ground.html) · [Probleme gezielt prüfen](GUIDE.md#check-space) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#contact)

<a id="q-surface"></a>

### 34   Metall wirkt wie Kunststoff

```text
$realism-lab Prüfe das Material eines wichtigen Objekts.
Halte Kamera, Belichtung und Licht konstant.
Ändere einen Kanal, zeige den Unterschied
und prüfe ihn erneut bei flachem Blickwinkel.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/lab.html?scene=desk#compare) · [Probleme gezielt prüfen](GUIDE.md#check-surface) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#surface)

<a id="q-budget"></a>

### 35   In der Ferne springt die Silhouette

```text
$realism-lab Vergleiche zwei Detailstufen
eines Modells auf derselben Kamerafahrt.
Prüfe die auffälligste Abweichung und einen Kontaktpunkt.
Behalte die Dreiecksgrenze bei und teste
nach der Änderung einen neuen Blickwinkel.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Probleme gezielt prüfen](GUIDE.md#check-geometry) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#budget)

<a id="q-skyline"></a>

### 36   Der Horizont verliert seine Form

```text
$realism-lab Halte die Dreieckszahl des Geländes konstant.
Vergleiche die Horizontlinie vom Landepunkt und zwei neuen Standorten aus.
Miss Fehler der begehbaren Oberfläche
getrennt, bevor du das Modell auswählst.
```

[Anleitung](../../studies/docks/ridge.md) · [Probleme gezielt prüfen](GUIDE.md#check-geometry) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#skyline)

↑ [Inhalt](#contents)

<a id="topic-turn"></a>

## 37 – 42   Zielen

<a id="q-deadzone"></a>

### 37   Kleine Diagonalbewegungen gehen verloren

```text
$realism-lab Miss die Drift des ruhenden Sticks.
Vergleiche eine kreisförmige Totzone mit getrennten
Totzonen pro Achse anhand derselben Eingabespur im Spiel.
Zähle verpasste Richtungswechsel und zeige,
wo eine gewollte Diagonale erstmals abweicht.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/look/#fine/42) · [Probleme gezielt prüfen](GUIDE.md#check-look) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#deadzone)

<a id="q-aimzoom"></a>

### 38   Beim Zoomen verziehe ich die Sicht

```text
$realism-lab Vergleiche zwei Regeln für die
Empfindlichkeit beim weitesten und engsten Sichtfeld.
Teste eine kleine Korrektur am Fadenkreuz und
eine schnelle Drehung zum selben Ziel in der Welt.
Zeige Vor- und Nachteile, bevor du den Standardwert anpasst.
```

[Anleitung](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) · [Probleme gezielt prüfen](GUIDE.md#check-look) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#aimzoom)

<a id="q-delta"></a>

### 39   Die Mausdrehung hängt von der Bildrate ab

```text
$realism-lab Protokolliere Mausbewegungen und Stickwerte getrennt.
Wiederhole eine Drehung bei zwei Bildraten mit einem langen Frame.
Prüfe Gesamtwinkel, größten Einzelschritt, Eingaben in
der Pause und die erste Drehung nach der Rückkehr ins Spiel.
```

[Anleitung](../../skills/realism-lab/references/look.md#name-the-unit-before-tuning-the-value) · [Probleme gezielt prüfen](GUIDE.md#guide-camera) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#delta)

<a id="q-pinch"></a>

### 40   Beim Zoomen mit zwei Fingern verrutscht das Ziel

```text
$realism-lab Halte das Objekt beim Zoomen unter den wandernden Fingern.
Teste einen zweiten Kontakt nahe einer Taste, eine
abgebrochene Berührung, eine Größenänderung und die Zoomgrenze.
Prüfe, ob der verbleibende Finger unbeabsichtigt eine Wischgeste auslöst.
```

[Anleitung](../../skills/realism-lab/references/look.md#keep-the-center-of-a-pinch-still) · [Probleme gezielt prüfen](GUIDE.md#guide-camera) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#pinch)

<a id="q-catchup"></a>

### 41   Ein Ruckler verdreht die Kamera

```text
$realism-lab Erzwinge drei Simulationsschritte vor
der Ausgabe eines Bilds und ziele in diesem Zeitraum.
Zähle, wie oft die Eingabe angewandt wird.
Erfasse die Richtung der Aktion und prüfe, ob das Fadenkreuz dazu passt.
```

[Anleitung](../../studies/look/) · [Probleme gezielt prüfen](GUIDE.md#guide-camera) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#catchup)

<a id="q-railaim"></a>

### 42   Der Stick zieht mich von der Kante

```text
$realism-lab Vergleiche zwei Eingabekurven auf
einem schmalen Steg und bei einer feinen Kameradrehung.
Nutze dieselben Rohdaten.
Erfasse die Abweichung von der Kante und die kleinste gewollte Drehung.
Trenne die Einstellungen, falls die Daten dafür sprechen.
```

[Anleitung](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places) · [Probleme gezielt prüfen](GUIDE.md#guide-interface) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#railaim)

↑ [Inhalt](#contents)

<a id="topic-sound"></a>

## 43 – 48   Ton

<a id="q-doorway"></a>

### 43   Der Ton kommt durch die Wand

```text
$realism-lab Verfolge in meinem Level
zwei Wege von einer Schallquelle zum Hörer.
Bewege eine Tür und vergleiche
wahrgenommene Richtung, Verstärkung und Untertitel.
Zeichne die Wege ein und benenne die Näherung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/echo.html) · [Probleme gezielt prüfen](GUIDE.md#check-hearing) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#doorway)

<a id="q-sync"></a>

### 44   Das Platschen kommt zu früh

```text
$realism-lab Miss den sichtbaren Kontakt und den
Einsatz des Effekts bei zwei Wiedergabegeschwindigkeiten.
Erfasse Ereigniszeit, geplantes Audiosample und erstes sichtbares Bild.
Weise die Latenz des Audiogeräts getrennt aus.
```

[Anleitung](../../studies/reed/film/sound.md) · [Probleme gezielt prüfen](GUIDE.md#check-contact) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#sync)

<a id="q-cue"></a>

### 45   Ein Schritt bleibt stumm

```text
$realism-lab Erhalte auch bei einem
Ruckler alle vorgesehenen Schrittgeräusche.
Teste Schleifenübergang, Pause, Zeitsprung,
den genauen Endpunkt und den Rückwärtslauf.
Zeige, dass jedes hörbare Signal genau einmal ausgelöst wird.
```

[Anleitung](../../skills/realism-lab/references/markers.md#traverse-an-interval) · [Probleme gezielt prüfen](GUIDE.md#check-markers) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#cue)

<a id="q-caption"></a>

### 46   Für ein Geräusch fehlt ein Untertitel

```text
$realism-lab Übertrage ein wichtiges Geräusch in einen
verständlichen visuellen Hinweis mit Richtung und Dauer.
Teste ohne Ton, während einer Drehung
und mit zwei gleichzeitigen Ereignissen.
Prüfe, ob der Untertitel denselben Sichtbarkeitsregeln folgt.
```

[Anleitung](../../skills/realism-lab/references/hearing.md#render-and-caption) · [Probleme gezielt prüfen](GUIDE.md#check-access) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#caption)

<a id="q-doorloop"></a>

### 47   Ein Summen wechselt die Seite

```text
$realism-lab Stabilisiere die wahrgenommene
Schallrichtung nahe zweier ähnlicher Öffnungen.
Zähle die Wechsel des Schallwegs bei einem langsamen Durchgang.
Schließe dann den aktiven Weg und miss die
Verzögerung bis zur Übernahme durch den neuen.
```

[Anleitung](../../skills/realism-lab/references/hearing.md#keep-a-loop-stable) · [Probleme gezielt prüfen](GUIDE.md#check-hearing) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#doorloop)

<a id="q-cutcue"></a>

### 48   Am Schnitt wiederholt sich ein Ton

```text
$realism-lab Passe einen Effekt an den
Kameraschnitt mit verändertem Zeitablauf an.
Markiere Quellzeit, Ausgabebild und Audiosample.
Teste ein Ereignis genau am Schnitt und ein
zweites, das aus einem anderen Winkel wiederholt wird.
```

[Anleitung](../../skills/realism-lab/references/markers.md#match-a-replay-to-a-new-camera-edit) · [Probleme gezielt prüfen](GUIDE.md#check-markers) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#cutcue)

↑ [Inhalt](#contents)

<a id="topic-capture"></a>

## 49 – 54   Foto und Film

<a id="q-expose"></a>

### 49   Genau das gesehene Bild speichern

```text
$realism-lab Erstelle einen Fotomodus für mein Spiel.
Speichere das letzte fertig gerenderte Bild ohne HUD.
Teste eine Drehung, ein Blinzeln und eine Größenänderung beim Auslösen.
Zeige das gespeicherte Bild und die genaue Ansicht für die Wertung.
```

[Anleitung](../../studies/reed/shutter.md) · [Probleme gezielt prüfen](GUIDE.md#check-shutter) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#expose)

<a id="q-pupil"></a>

### 50   Das Motiv soll scharf bleiben

```text
$realism-lab Baue einen Fokustest für meine Kamera.
Platziere einen hellen Hintergrund hinter einem
dunklen Motiv und ein schmales Hindernis nahe der Linse.
Vergleiche zwei Blenden bei konstanter
Belichtung und wiederhole den Test im Hochformat.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Probleme gezielt prüfen](GUIDE.md#check-optics) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#pupil)

<a id="q-stroke"></a>

### 51   Ein Flügel scheint stillzustehen

```text
$realism-lab Teste eine schnelle periodische
Bewegung bei drei Bildraten und mit einem Ruckler.
Verfolge die Phase eines sichtbaren Punkts.
Ändere zeitlichen Ablauf und Schattierung
getrennt und vergleiche das Ergebnis in Bewegung.
```

[Anleitung](../../studies/reed/cadence.md) · [Probleme gezielt prüfen](GUIDE.md#guide-transfer) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#stroke)

<a id="q-spray"></a>

### 52   Ein Tropfen hängt in der Luft

```text
$realism-lab Löse den Effekt sauber vom bewegten Ursprungsobjekt.
Berücksichtige die Rotation am Ablösepunkt.
Halte das Objekt an, bewege nur die Kamera und prüfe die
Lage des Partikels zur Oberfläche vor und nach dem Kontakt.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/reed/film.de.html#spray) · [Probleme gezielt prüfen](GUIDE.md#check-release) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#spray)

<a id="q-join"></a>

### 53   Der Schnitt springt

```text
$realism-lab Wähle den schwierigsten Kameraübergang dieses Spiels.
Vergleiche einen Schnitt mit einer
durchgehenden Kamerafahrt bei denselben Simulationsbildern.
Verfolge in beiden Versionen ein Auge oder einen Griff.
Prüfe den ersten Moment, in dem ich wieder handeln kann.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/reed/film.de.html#cuts) · [Probleme gezielt prüfen](GUIDE.md#guide-camera) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#join)

<a id="q-carriers"></a>

### 54   Das Modell knickt beim Export ein

```text
$realism-lab Vergleiche ein einziges
bewegtes Mesh mit einem gruppierten Rig.
Nutze dieselben Ausgangsposen, eine feste
Anzahl zulässiger Zielformen und neue Messzeitpunkte.
Zeige den größten Fehler an der Spitze und umgekehrte Normalen.
Miss die Dateigröße und teste den vorgesehenen Import.
```

[Anleitung](../../skills/realism-lab/references/carrier.md) · [Probleme gezielt prüfen](GUIDE.md#check-carrier) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#carriers)

↑ [Inhalt](#contents)

<a id="topic-graphics"></a>

## 55 – 60   Rendering

<a id="q-mirror"></a>

### 55   Spiegelungen wirken aufgemalt

```text
$realism-lab Halte Rauheit, Licht und Kamera fest.
Vergleiche eine entfernte Reflexionssonde mit einer lokalen
Spiegelung an einem Kontaktpunkt und einer erhöhten Kante.
Prüfe ungünstigere Blickwinkel, Objekte
außerhalb des Bildes und den Aufwand pro Bild.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=mirror#compare) · [Probleme gezielt prüfen](GUIDE.md#check-mirror) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#mirror)

<a id="q-bounce"></a>

### 56   Mein Raum wirkt flach

```text
$realism-lab Vergleiche eine einzelne
Umgebungskarte mit lokaler Spiegelung und indirektem Licht.
Schalte je einen Beitrag ab.
Zeige eine bewegte Kante und die ungünstigste Kameraposition.
Prüfe anschließend die GPU-Kosten.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/lens.html) · [Probleme gezielt prüfen](GUIDE.md#guide-space) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#bounce)

<a id="q-water"></a>

### 57   Im Wasser spiegelt sich das falsche Objekt

```text
$realism-lab Prüfe eine planare Spiegelung von unten, oben und schräg.
Isoliere die Geometrie unter Wasser.
Prüfe, ob die Schnittebene alle sichtbaren Teile über Wasser erhält.
Teste auch die normale Ansicht und den Schattendurchgang.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/farwater.html?view=reflection&split=45#compare) · [Probleme gezielt prüfen](GUIDE.md#check-environment) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#water)

<a id="q-trees"></a>

### 58   Beim Gehen flimmern die Bäume

```text
$realism-lab Vergleiche flaches und
geschichtetes Laub bei tatsächlicher Pixelhöhe.
Gleiche die Alpha-Schwellwerte an, gehe einen kurzen
Schwenk Bild für Bild durch und bewerte
Flächendeckung im Stand und Änderungen zwischen Bildern getrennt.
```

[Anleitung](../../studies/docks/canopy.md) · [Probleme gezielt prüfen](GUIDE.md#check-temporal) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#trees)

<a id="q-history"></a>

### 59   Bewegte Objekte ziehen Schlieren

```text
$realism-lab Wiederhole dieselbe Bewegung
mit und ohne Einbeziehung früherer Bilder.
Vergleiche die Figur, den Hintergrund
und das erste Bild nach dem Stillstand.
Erfasse Nachzieheffekte und Flimmern getrennt.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/lab.html#motion) · [Probleme gezielt prüfen](GUIDE.md#check-temporal) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#history)

<a id="q-cost"></a>

### 60   Der vereinfachte Effekt ist weiter langsam

```text
$realism-lab Miss die Leistung beider Varianten
abwechselnd auf einer wiederholbaren Spielstrecke.
Vergleiche GPU-Arbeit, vollständige
Bildintervalle und Überschreitungen des Zeitbudgets.
Zeige die schlechteste Szene, die
Bildverluste und noch ungetestete Hardware.
```

[Anleitung](../../studies/docks/budget.md) · [Probleme gezielt prüfen](GUIDE.md#check-evidence) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#cost)

↑ [Inhalt](#contents)

<a id="topic-npc"></a>

## 61 – 66   Figuren

<a id="q-bell"></a>

### 61   Die Wache ignoriert die Ablenkung

```text
$realism-lab Stelle eine überhörte Ablenkung nach.
Variiere Quellposition und Simulationsschritt unabhängig.
Erfasse Schallweg und Hörgrenze.
Trenne Ankunft des Signals, Drehung und Entdeckung.
Vergleiche mehrere Patrouillenphasen ohne Geräusch.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/moonwinder.html#bell) · [Probleme gezielt prüfen](GUIDE.md#check-hearing) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#bell)

<a id="q-eyes"></a>

### 62   Die Wache sieht durch Wände

```text
$realism-lab Spiele zwei verdeckte Ausgänge hinter derselben Wand nach.
Halte Hinweise und Zufallsstartwert konstant.
Finde den ersten Unterschied bei Zielrichtung,
Markierung, Weganfrage oder Körperbewegung.
Prüfe die Reaktion, sobald die Wache mich wieder sieht.
```

[Anleitung](../../studies/watch/README.md#two-hidden-turns) · [Probleme gezielt prüfen](GUIDE.md#check-detection) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#eyes)

<a id="q-sight"></a>

### 63   Ein sichtbares Ziel verschwindet

```text
$realism-lab Vergleiche einen Strahl zur Brust, ein Raster
und Stichproben der sichtbaren Oberfläche an derselben Deckung.
Erfasse vollständige Ausfälle bei halb sichtbarer Silhouette.
Drehe die Ansicht und zähle die Alarmwechsel.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/sight.html#sight) · [Probleme gezielt prüfen](GUIDE.md#check-detection) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#sight)

<a id="q-suspicion"></a>

### 64   Ich werde hinter der Deckung entdeckt

```text
$realism-lab Erfasse die letzte aktuelle Beobachtung und den ersten Alarm.
Verschiebe die Messzeitpunkte.
Vergleiche eine Bestätigung beim Alarm
mit einer Aktualisierung bei Türbewegung.
Zeige übersehene Ziele und den Spitzenaufwand für die Strahlentests.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Probleme gezielt prüfen](GUIDE.md#check-actors) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#suspicion)

<a id="q-reset"></a>

### 65   Nach dem Neustart läuft ein NPC los

```text
$realism-lab Verzögere eine Antwort auf
eine Weganfrage bis nach dem Neustart.
Erfasse Anfrage, Rückgabe, Aktivierung und Bewegung nach dem Neustart.
Verwirf veraltete Antworten und zeige,
dass ein neues Ziel weiterhin funktioniert.
```

[Anleitung](../../studies/watch/moving.md) · [Probleme gezielt prüfen](GUIDE.md#check-replay) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#reset)

<a id="q-chase"></a>

### 66   Mein Begleiter kehrt ständig um

```text
$realism-lab Spiele ein bewegtes Ziel mit verzögerten Wegantworten nach.
Vergleiche Abbruch, Distanzschwelle, Neustart
und den Anschluss an den Weg per Volumentest.
Miss Umkehrungen, Zeit bis zum Aufholen und Abkürzungen durch Deckung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/sight.html#pursuit) · [Probleme gezielt prüfen](GUIDE.md#check-path) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#chase)

↑ [Inhalt](#contents)

<a id="topic-choices"></a>

## 67 – 72   Entscheidungen

<a id="q-wager"></a>

### 67   Eine Entscheidung fühlt sich wie Raten an

```text
$realism-lab Finde eine Wahl, die sich wie Raten anfühlt.
Vergleiche zulässige Aktionen und
verfügbare Informationen im Moment der Festlegung.
Teste einen zusätzlichen Anhaltspunkt
und spiele beide Ausgänge ohne Hilfe nach.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/teahouse/#order) · [Probleme gezielt prüfen](GUIDE.md#check-economy) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#wager)

<a id="q-shortage"></a>

### 68   Ein Kauf blockiert die nächste Aufgabe

```text
$realism-lab Stelle eine Kauf- oder
Herstellungsentscheidung nach, die die nächste Aufgabe blockiert.
Finde die kleinste Gruppe, die um die
verbleibenden Gegenstände konkurriert.
Zeige den Engpass vor der Zahlung.
Teste eine Alternative und eine Erstattung.
```

[Anleitung](../../skills/realism-lab/references/inventory.md) · [Probleme gezielt prüfen](GUIDE.md#check-inventory) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#shortage)

<a id="q-practice"></a>

### 69   Zwei Aufträge sehen gleich aus

```text
$realism-lab Wähle zwei ähnliche Aufträge oder Ziele aus meinem Spiel.
Mache ihren wichtigen Unterschied auf
einen Blick und unabhängig von Farbe erkennbar.
Teste langen Text, ein schmales Display und einen schnellen Wechsel.
```

[Anleitung](../../skills/realism-lab/references/clarity.md) · [Probleme gezielt prüfen](GUIDE.md#check-genres) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#practice)

<a id="q-tactic"></a>

### 70   Eine gesperrte Option wirkt verfügbar

```text
$realism-lab Finde eine gesperrte Aktion, die aktiv aussieht.
Behalte die Bedingung bei.
Vermittle den Grund bei Bedienung per Touch, Tastatur und Controller.
Prüfe, ob sich Hinweis und Fokus bei Freigabe der Aktion aktualisieren.
```

[Anleitung](../../skills/realism-lab/references/menus.md) · [Probleme gezielt prüfen](GUIDE.md#check-menus) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#tactic)

<a id="q-promise"></a>

### 71   Eine Wahl hinterlässt keine Spur

```text
$realism-lab Nutze zwei bestehende Varianten einer späteren Szene.
Zeige die frühere Entscheidung in einer Zeile,
einem Gegenstand oder einem Tagebucheintrag.
Behalte die Handlung bei.
Teste Zurücknehmen, erneutes Spielen und
einen alten Spielstand ohne vermerkte Wahl.
```

[Anleitung](../../skills/realism-lab/references/stories.md) · [Probleme gezielt prüfen](GUIDE.md#check-stories) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#promise)

<a id="q-invite"></a>

### 72   Ein Link überschreibt meinen Spielstand

```text
$realism-lab Öffne eine Einladung oder
Wiederholung bei einem unfertigen Level.
Vergleiche Abbrechen und Annehmen beim Neuladen,
bei erneutem Linkaufruf und mit ungültiger ID.
Bewahre den alten Kontrollpunkt bis zur Bestätigung des neuen Starts.
```

[Anleitung](../../skills/realism-lab/references/history.md) · [Probleme gezielt prüfen](GUIDE.md#check-history) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#invite)

↑ [Inhalt](#contents)

<a id="topic-access"></a>

## 73 – 78   Barrierefreiheit

<a id="q-switch"></a>

### 73   Mit einem Schalter spielen

```text
$realism-lab Mache den Hauptweg mit nur einem Schalter spielbar.
Beziehe Scheitern, Rückgängig, geänderte
Einstellungen und den letzten Bildschirm ein.
Teste Gedrückthalten und Fokusverlust.
Zeige, was die Simulation abdeckt und was ein Mensch prüfen muss.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Probleme gezielt prüfen](GUIDE.md#check-access) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#switch)

<a id="q-large"></a>

### 74   Beschriftungen sind abgeschnitten

```text
$realism-lab Teste das kleinste unterstützte
Display mit größerer Schrift und langen Übersetzungen.
Ordne einen vollen Bildschirm neu an.
Halte aktuellen Wert, Folge und Rückweg zusammen.
Prüfe Tastatur und Touch.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/tea/?read&still) · [Probleme gezielt prüfen](GUIDE.md#check-locale) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#large)

<a id="q-paperink"></a>

### 75   In Bewegung verschwindet der Text

```text
$realism-lab Finde eine Stelle, an der die
bewegte Szene einen Hinweis unleserlich macht.
Miss möglichst den Hintergrund unter den Schriftzeichen.
Vergleiche zwei lokale Korrekturen zum selben Zeitpunkt der Kamerafahrt.
Prüfe auch eine unveränderte Szene und deaktivierte Bedienelemente.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/teahouse/#ink) · [Probleme gezielt prüfen](GUIDE.md#check-hud) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#paperink)

<a id="q-reader"></a>

### 76   Der Text springt zu früh weiter

```text
$realism-lab Verfolge die längste Nachricht, das
Scrollen, Überspringen und Fortsetzen im Spiel.
Lass mich das Lesetempo mit den vorhandenen Eingaben steuern.
Prüfe den Fokus nach dem Öffnen der
Einstellungen, bei der Rückkehr und nach der letzten Zeile.
```

[Anleitung](../../studies/tea/switch.md) · [Probleme gezielt prüfen](GUIDE.md#check-access) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#reader)

<a id="q-quiet"></a>

### 77   Im Spiel bewegt sich zu viel

```text
$realism-lab Ergänze eine Variante mit
weniger Bewegung für eine bestehende Sequenz.
Erhalte Entscheidungen und Hinweise beim
Anhalten der Kamera und Überspringen eines Übergangs.
Teste Umschalten mitten in der Aktion,
Pause und erneuten Versuch ohne Ton.
```

[Anleitung](../../skills/realism-lab/references/access.md) · [Probleme gezielt prüfen](GUIDE.md#guide-interface) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#quiet)

<a id="q-words"></a>

### 78   Eine Warnung setzt Ton voraus

```text
$realism-lab Spiele eine zeitkritische Warnung ohne Ton nach.
Erhalte Erkennbarkeit, Dringlichkeit und bei Bedarf die Richtung.
Vergleiche die verbleibende Reaktionszeit,
Überschneidungen von Untertiteln und das Verhalten hinter Deckung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/echo.html) · [Probleme gezielt prüfen](GUIDE.md#check-feedback) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#words)

↑ [Inhalt](#contents)

<a id="topic-motion"></a>

## 79 – 84   3D-Animation

<a id="q-seating"></a>

### 79   Ein Objekt schwebt über dem Teller

```text
$realism-lab Platziere ein loses Objekt auf einer gekrümmten Oberfläche.
Vergleiche die Platzierung über den Drehpunkt
mit einer Anpassung an die Dreieckskontakte.
Zeige den Kontakt aus niedriger Perspektive.
Prüfe das exportierte Mesh, eine
einfachere Detailstufe und die Kippgefahr.
```

[Anleitung](../../studies/tea/placement.md) · [Probleme gezielt prüfen](GUIDE.md#check-space) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#seating)

<a id="q-jet"></a>

### 80   Das Eingießen wirkt schwerelos

```text
$realism-lab Verfolge einen bewegten Effekt vom Austritt bis zum Aufprall.
Stimme sichtbare Flugbahn, Ton und
ankommende Menge zeitlich aufeinander ab.
Prüfe Pause, Zeitlupe, ein verfehltes Ziel
und Überspringen ohne doppelte Abrechnung.
```

[Anleitung](../../studies/tea/pouring.md) · [Probleme gezielt prüfen](GUIDE.md#check-pouring) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#jet)

<a id="q-fold"></a>

### 81   Eine bewegte Oberfläche wird schwarz

```text
$realism-lab Prüfe ein verformtes Objekt nach dem Export.
Vergleiche Positionen und Normalen in
Quelle und Ziel-Engine zu denselben Zeiten.
Teste gegebenenfalls eine andere Grundpose.
Prüfe die nächste Ansicht, zwei Zeitpunkte
zwischen Schlüsselbildern und den Aufwand.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/reed/model.de.html#poses) · [Probleme gezielt prüfen](GUIDE.md#check-morphs) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#fold)

<a id="q-joints"></a>

### 82   Verbundene Teile driften auseinander

```text
$realism-lab Reduziere die Schlüsselbilder einer
Animation starrer Teile und erhalte den Kontakt.
Vergleiche alle Schlüsselbilder, automatische
Reduktion und wenige geschützte Ereignisse im Zielsystem.
Zeige die größte Lücke und das zugehörige Bild.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) · [Probleme gezielt prüfen](GUIDE.md#check-keys) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#joints)

<a id="q-flare"></a>

### 83   Der Glanz verdeckt das Geschehen

```text
$realism-lab Trenne Farbe, Rauheit,
Normalendetails und Spiegelung beim auffälligsten Material.
Halte die Belichtung konstant.
Zeige den Vergleich aus Spielentfernung, in
Bewegung und unter einer zweiten Beleuchtung.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/tea/?inspect&compare) · [Probleme gezielt prüfen](GUIDE.md#guide-space) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#flare)

<a id="q-warmup"></a>

### 84   Eine Animation ruckelt nur beim ersten Mal

```text
$realism-lab Erfasse den ersten und den
nächsten Aufruf einer ruckelnden Animation.
Verfolge die längste Verzögerung durch
Spiellogik, Oberfläche und Rendering.
Prüfe zwei mögliche Ursachen getrennt.
Gib neben Bildzeiten auch Startaufwand und Speicherbedarf an.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/teahouse/#timing) · [Probleme gezielt prüfen](GUIDE.md#check-evidence) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#warmup)

↑ [Inhalt](#contents)

<a id="topic-combat"></a>

## 85 – 90   Kampf

<a id="q-swing"></a>

### 85   Ein schneller Schlag geht ins Leere

```text
$realism-lab Wiederhole einen Angriff
mit je zwei Abtastraten und Startphasen.
Lege geprüfte Form und tatsächliche Waffe übereinander.
Zähle verpasste Kontakte und falsche
Treffer auf der Innenseite des Bogens.
Schlage die günstigste Korrektur vor, die sicheres Ausweichen erhält.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/arc/) · [Probleme gezielt prüfen](GUIDE.md#check-impact) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#swing)

<a id="q-dodge"></a>

### 86   Trotz Ausweichen erleide ich Schaden

```text
$realism-lab Zeichne ein knappes Ausweichen außerhalb der Waffe auf.
Vergleiche Kandidaten der Grobprüfung mit
bestätigten Kontakten und berücksichtige den Höhenabstand.
Teste einen Streiftreffer, einen knappen Fehlschlag und
den ersten Simulationsschritt nach der Unverwundbarkeit.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/arc/?case=1438) · [Probleme gezielt prüfen](GUIDE.md#check-impact) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#dodge)

<a id="q-double"></a>

### 87   Ein Schlag trifft mich zweimal

```text
$realism-lab Erfasse Angriff, Figur,
Körperteil und Zeitpunkt während eines Schadensimpulses.
Kehre die Kandidatenreihenfolge um, ergänze einen
zweiten Kollisionskörper und wiederhole nach einem Abbruch.
Erhalte beabsichtigte Mehrfachtreffer.
```

[Anleitung](../../skills/realism-lab/references/strike.md) · [Probleme gezielt prüfen](GUIDE.md#check-strike) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#double)

<a id="q-graze"></a>

### 88   Nach dem Import ändert sich ein Streiftreffer

```text
$realism-lab Stelle einen Streiftreffer in der Ziel-Engine nach.
Vergleiche die ursprüngliche Pose mit den
Zahlen, die die Kollisionsabfrage erreichen.
Trenne die Rundung der Eingabe von der Abfrage
selbst und kennzeichne alle noch unklaren Zeitfenster.
```

[Anleitung](../../studies/impact/space.md) · [Probleme gezielt prüfen](GUIDE.md#check-transfer) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#graze)

<a id="q-many"></a>

### 89   Bei vielen Gegnern stockt der Kampf

```text
$realism-lab Miss einen Schlag gegen kleine
und große Gruppen auf freien und engen Flächen.
Vergleiche direkte Prüfungen mit einem
Filter, der die Bewegung beider Seiten abdeckt.
Erfasse verlorene Treffer, übrige Kandidaten, Vorbereitung und Gesamtzeit.
```

[Anleitung](../../studies/impact/crowd.md) · [Probleme gezielt prüfen](GUIDE.md#check-evidence) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#many)

<a id="q-parry"></a>

### 90   Eine späte Abwehr rettet mich

```text
$realism-lab Wiederhole einen Angriff mit
Abwehr kurz vor, genau bei und nach dem Kontakt.
Erfasse Treffer, Parade oder Unsicherheit.
Prüfe, dass ein später Block früheren Schaden
bestehen lässt, und teste einen Abbruch am Grenzzeitpunkt.
```

[Demo öffnen](https://dlcksghl159.github.io/realism-lab/arc/#parry) · [Probleme gezielt prüfen](GUIDE.md#check-strike) · [Im Web ansehen](https://dlcksghl159.github.io/realism-lab/prompts/de.html#parry)

↑ [Inhalt](#contents)

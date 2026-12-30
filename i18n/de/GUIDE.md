[English](../en/GUIDE.md) · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · **Deutsch** · [Français](../fr/GUIDE.md)

# Was du in einer Spielszene zuerst prüfen kannst

[Installieren](README.md#install) · [Prompts für Spiele](PROMPTS.md) · [90 Beispiele durchsuchen](https://dlcksghl159.github.io/realism-lab/prompts/de.html) · [Realism Lab](README.md)

Wähle einen Moment, den du mit denselben Eingaben wiederholen kannst. Halte fest, was die spielende Person sehen oder tun soll und was erhalten bleiben muss. Lass die vorgegebenen Regeln und den Grafikstil unverändert. Spiele die Szene mit sichtbarem HUD in normaler Geschwindigkeit ab und ändere jeweils nur eine Sache.

[![Zum selben Zeitpunkt liegt der Flügel des linken Eisvogels am Rücken an und ragt beim rechten Vogel über den Kopf.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.de.html#clock/81)

In Bild 81 sind Netz, Objektiv und Beleuchtung auf beiden Seiten gleich. Links wurde die Bewegung beim Import mit 30 Hz neu abgetastet. Rechts gelten die Zeitpunkte aus der Datei. Geh ein Bild zurück und achte auf die Flügelspitze im Verhältnis zum Kopf. [**Bild 81 vergleichen**](https://dlcksghl159.github.io/realism-lab/reed/transfer.de.html#clock/81)

<a id="contents"></a>

## Inhalt

[Einen Moment auswählen](#guide-start) · [Licht, Material und Tiefe](#guide-space) · [Kamera und Bildausschnitt](#guide-camera) · [HUD, Menüs und Steuerung](#guide-interface) · [Kontakt und Bewegung](#guide-motion) · [Animation nach dem Import](#guide-transfer) · [Aktion und Rückmeldung](#guide-feedback) · [Was beim Spielen erkennbar ist](#guide-signals) · [Die Änderung beurteilen](#guide-verify)

Die fett gesetzten Links öffnen technische Anleitungen auf Englisch. Am Ende jedes Abschnitts findest du deutsche Beispiele, die du dem Agenten direkt als Auftrag geben kannst. Der installierte Skill ist für alle Sprachen gleich. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## Einen Moment auswählen

- <a id="check-polish"></a>**[Wo der Überblick verloren geht](../../skills/realism-lab/references/polish.md)**<br>
  Verfolge eine Handlung vom ersten Hinweis bis zum Ergebnis. Markiere die erste Stelle, an der man den Überblick verlieren könnte.

- <a id="check-direction"></a>**[Beide Stile überzeugen](../../skills/realism-lab/references/direction.md)**<br>
  Behalte Bildausschnitt und HUD bei. Bewege dich im normalen Spieltempo und vergleiche, welches Detail zuerst ins Auge fällt.

- <a id="check-genres"></a>**[Vertraute Anzeigen im Genre](../../skills/realism-lab/references/genres.md)**<br>
  Schreibe auf, welche Informationen für die nächste Entscheidung nötig sind. Blende eine vertraute Anzeige aus und prüfe, welcher Hinweis verloren geht.

- <a id="check-build"></a>**[Maßstab und Anordnung](../../skills/realism-lab/references/build.md)**<br>
  Setze Tür, Stufe und Figur als einfache Formen im Maßstab des Spiels ein. Geh den Weg ab, bevor du Oberflächen ausarbeitest.

- <a id="check-play"></a>**[Die erste spielbare Aktion](../../skills/realism-lab/references/play.md)**<br>
  Lass die Person mit ihrer gewohnten Steuerung etwas versuchen, scheitern und erneut ansetzen. Prüfe die Ansicht beim zweiten Versuch.

- <a id="check-diagnosis"></a>**[Die Ursache finden](../../skills/realism-lab/references/diagnosis.md)**<br>
  Verfolge einen Tastendruck vom Gerät bis zur sichtbaren Reaktion oder ein Modell von der Datei bis zum Pixel. Suche die erste Abweichung.

**Beispielaufträge** · [01 Eine Szene verfeinern](PROMPTS.md#q-prototype) · [02 Einen visuellen Stil finden](PROMPTS.md#q-look) · [↑ Inhalt](#contents)

<a id="guide-space"></a>

## Licht, Material und Tiefe

- <a id="check-space"></a>**[Gegenstände schweben](../../skills/realism-lab/references/space.md)**<br>
  Schau knapp über den Boden. Miss den Abstand unter der Auflagefläche, bevor du den Schatten änderst.

- <a id="check-surface"></a>**[Metall wirkt wie Kunststoff](../../skills/realism-lab/references/surface.md)**<br>
  Halte die Belichtung fest und bewege einen schmalen Lichtstreifen über das Objekt. Prüfe Farbe, Rauheit und Normalen einzeln.

- <a id="check-mirror"></a>**[Die Spiegelung rutscht](../../skills/realism-lab/references/mirror.md)**<br>
  Fahre mit der Kamera zur Seite und verfolge einen Pfosten und sein Spiegelbild. Prüfe, wo sich beide auf der Spiegelebene treffen.

- <a id="check-environment"></a>**[Wasser und Wetter](../../skills/realism-lab/references/environment.md)**<br>
  Wiederhole eine Aufnahme aus niedriger Höhe. Schalte Wellen, Nebel und Spiegelungen einzeln zu und beobachte das gegenüberliegende Ufer.

- <a id="check-pouring"></a>**[Die Flüssigkeit verfehlt die Tasse](../../skills/realism-lab/references/pouring.md)**<br>
  Verfolge den Ausguss und den ersten Tropfen. Bewege die Tasse und vergleiche Austrittsstelle und Auftreffpunkt.

- <a id="check-layers"></a>**[Federn oder Haare verschwinden](../../skills/realism-lab/references/layers.md)**<br>
  Blende die darunterliegende Fläche kurz aus. Prüfe, ob sie die Spitzen verdeckt oder eine echte Lücke schließt.

- <a id="check-geometry"></a>**[Die Silhouette springt](../../skills/realism-lab/references/geometry.md)**<br>
  Wechsle am Umschaltpunkt zwischen zwei Detailstufen. Miss die Abweichung an der Außenkante und einem Kontaktpunkt in Bildschirmpixeln.

- <a id="check-temporal"></a>**[Blätter flimmern](../../skills/realism-lab/references/temporal.md)**<br>
  Schwenke langsam und halte an. Spiele dieselbe Bewegung ohne Daten aus früheren Bildern ab. Trenne Flimmern beim Schwenken von Nachbildern im Stand.

**Beispielaufträge** · [34 Metall wirkt wie Kunststoff](PROMPTS.md#q-surface) · [57 Im Wasser spiegelt sich das falsche Objekt](PROMPTS.md#q-water) · [↑ Inhalt](#contents)

<a id="guide-camera"></a>

## Kamera und Bildausschnitt

- <a id="check-clarity"></a>**[Das Ziel verschwindet](../../skills/realism-lab/references/clarity.md)**<br>
  Nähere dich mit sichtbarem HUD. Markiere das erste Bild, in dem ein Objekt im Vordergrund das Ziel verdeckt. Was muss vor der Entscheidung auf dem schmalsten Bildschirm zu sehen sein? Welches kleine Detail muss auch bei größerem Sichtfeld erkennbar bleiben?

- <a id="check-camera"></a>**[Die Kamera fährt durch die Wand](../../skills/realism-lab/references/camera.md)**<br>
  Gehe in beide Richtungen um eine enge Ecke. Prüfe die vordere Schnittebene und den Rückweg der Kamera, sobald die Sicht frei ist.

- <a id="check-optics"></a>**[Die Schärfe liegt hinter dem Motiv](../../skills/realism-lab/references/optics.md)**<br>
  Halte das Motiv an. Vergleiche die Schärfe am näheren Auge mit der im Hintergrund, bevor du die Unschärfe veränderst.

- <a id="check-look"></a>**[Zoomen verändert das Zielen](../../skills/realism-lab/references/look.md)**<br>
  Wiederhole dieselbe Stickbewegung mit zwei Sichtwinkeln. Vergleiche den Drehwinkel und die Strecke auf dem Bildschirm.

- <a id="check-pixels"></a>**[Sprites zittern](../../skills/realism-lab/references/pixels.md)**<br>
  Verfolge einen Fuß und eine Plattformkante bei einem langsamen Schwenk. Prüfe ihren Abstand nach der letzten Skalierung.

- <a id="check-shutter"></a>**[Das Foto zeigt einen anderen Moment](../../skills/realism-lab/references/shutter.md)**<br>
  Ordne dem gespeicherten Foto das letzte fertig gezeichnete Bild zu. Verzögere das nächste Bild und prüfe, welche Pose das Spiel bewertet.

**Beispielaufträge** · [25 Ein Objekt verdeckt die Spielfigur](PROMPTS.md#q-framing) · [38 Beim Zoomen verziehe ich die Sicht](PROMPTS.md#q-aimzoom) · [↑ Inhalt](#contents)

<a id="guide-interface"></a>

## HUD, Menüs und Steuerung

- <a id="check-hud"></a>**[Text verschwindet im Sonnenlicht](../../skills/realism-lab/references/hud.md)**<br>
  Prüfe den hellsten Abschnitt in Spielgröße. Lege eine Fläche hinter den Text und schau, welches Detail sie verdeckt.

- <a id="check-menus"></a>**[Der Fokus sitzt fest](../../skills/realism-lab/references/menus.md)**<br>
  Öffne mit einem einzigen Gerät ein Untermenü, brich ab und spiele weiter. Wohin kehrt der Fokus zurück, wenn der alte Eintrag deaktiviert wurde?

- <a id="check-locale"></a>**[Die Übersetzung ist abgeschnitten](../../skills/realism-lab/references/locale.md)**<br>
  Kombiniere den längsten Text, eine breite Tastenbezeichnung und größere Schrift. Öffne und schließe das Menü bei der kleinsten unterstützten Breite.

- <a id="check-access"></a>**[Eine Aktion ist unerreichbar](../../skills/realism-lab/references/access.md)**<br>
  Schließe den ganzen Ablauf mit einer Eingabemethode ab. Baue einen Fehler, eine geänderte Einstellung und die Rückkehr ins Spiel ein.

- <a id="check-controls"></a>**[Ein Tastendruck wirkt doppelt](../../skills/realism-lab/references/controls.md)**<br>
  Halte die Taste über eine Pause oder Neubelegung hinweg gedrückt und lasse sie los. Zähle angenommene Befehle und sichtbare Reaktionen getrennt.

- <a id="check-selection"></a>**[Ein Tipp trifft den Nachbarn](../../skills/realism-lab/references/selection.md)**<br>
  Tippe während der Bewegung auf eine Überlappung, eine Lücke und eine Kante. Notiere Reihenfolge der Kandidaten und ausgelöste Aktion.

- <a id="check-visible"></a>**[Ein verdecktes Objekt wird gewählt](../../skills/realism-lab/references/visible.md)**<br>
  Vergleiche die sichtbare Fläche am Berührungspunkt mit der ID des ausgewählten Objekts. Prüfe transparente Kanten und die Kamerapose beim Antippen.

**Beispielaufträge** · [30 Ich stecke im Menü fest](PROMPTS.md#q-focus) · [74 Beschriftungen sind abgeschnitten](PROMPTS.md#q-large) · [↑ Inhalt](#contents)

<a id="guide-motion"></a>

## Kontakt und Bewegung

- <a id="check-contact"></a>**[Die Landung wirkt schwerelos](../../skills/realism-lab/references/contact.md)**<br>
  Lege den ersten sichtbaren Kontakt, die erkannte Kollision und den Beginn der Reaktion auf eine Zeitachse. Was kommt zu früh oder zu spät?

- <a id="check-stride"></a>**[Die Füße rutschen beim Drehen](../../skills/realism-lab/references/stride.md)**<br>
  Verfolge einen fest aufgesetzten Punkt am Fuß relativ zur Standfläche, während die Figur abrupt die Richtung wechselt.

- <a id="check-platforms"></a>**[Die Plattform fährt davon](../../skills/realism-lab/references/platforms.md)**<br>
  Vergleiche das letzte Bild mit Bodenkontakt und das erste in der Luft. Prüfe, wie viel Geschwindigkeit die Figur von der Plattform mitnimmt.

- <a id="check-animation"></a>**[Die Hand verliert den Griff](../../skills/realism-lab/references/animation.md)**<br>
  Verfolge Handgelenk, Griffpunkt und Ellbogen bei einem schnellen Richtungswechsel. Miss die Lücke, bevor du die Pose änderst.

- <a id="check-miniatures"></a>**[Räder rutschen in der Kurve](../../skills/realism-lab/references/miniatures.md)**<br>
  Beobachte beide Achsen in der engsten Kurve. Fahre rückwärts über denselben Schienenstoß und vergleiche Abrollweg und Strecke auf dem Gleis.

- <a id="check-clearance"></a>**[Bauteile durchdringen einander](../../skills/realism-lab/references/clearance.md)**<br>
  Markiere, welche Stellen verbunden bleiben müssen und wo Spiel nötig ist. Untersuche den Weg zwischen den beiden Endstellungen.

- <a id="check-markers"></a>**[Ein Schritt bleibt stumm](../../skills/realism-lab/references/markers.md)**<br>
  Überspringe in einem einzigen Update den Zeitpunkt des Tons. Wiederhole den Versuch über das Schleifenende hinweg und zähle die Auslösungen.

- <a id="check-release"></a>**[Spritzer folgen dem Vogel](../../skills/realism-lab/references/release.md)**<br>
  Verfolge einen Tropfen vor und nach dem Ablösen vom Flügel. Prüfe seine Startposition und die übernommene Geschwindigkeit.

**Beispielaufträge** · [32 Beim Wenden rutschen die Füße](PROMPTS.md#q-gait) · [18 Die Räder rutschen in der Kurve](PROMPTS.md#q-rails) · [↑ Inhalt](#contents)

<a id="guide-transfer"></a>

## Animation nach dem Import

- <a id="check-transfer"></a>**[Editor und Spiel weichen ab](../../skills/realism-lab/references/transfer.md)**<br>
  Bewahre Quelldatei und Importeinstellungen auf. Vergleiche einen festgelegten Punkt zum selben Zeitpunkt im selben Koordinatensystem.

- <a id="check-keys"></a>**[Weniger Schlüsselbilder verschieben das Gelenk](../../skills/realism-lab/references/keys.md)**<br>
  Vergleiche die Originalbewegung zwischen den verbliebenen Schlüsseln mit der gekürzten Fassung. Erhalte den Kontaktzeitpunkt und prüfe erneut.

- <a id="check-linear"></a>**[Eine Drehung fehlt](../../skills/realism-lab/references/linear.md)**<br>
  Verfolge einen Punkt abseits der Achse über die ganze Drehung. Gleiche Anfangs- und Endposen können eine volle Umdrehung verbergen.

- <a id="check-skin"></a>**[Das Netz verrutscht am Gelenk](../../skills/realism-lab/references/skin.md)**<br>
  Wähle einen Scheitelpunkt. Verfolge die Gewichte und Transformationen der Knochen bis zur endgültigen Position im Weltkoordinatensystem.

- <a id="check-morphs"></a>**[Die bewegte Oberfläche wird dunkel](../../skills/realism-lab/references/morphs.md)**<br>
  Bewege das Licht und vergleiche Positionen und Normalen getrennt. Suche den ersten Zeitpunkt, an dem eine Normale umkippt.

- <a id="check-carrier"></a>**[Der Flügel knickt falsch ab](../../skills/realism-lab/references/carrier.md)**<br>
  Verlagere die Drehung des gesamten Flügels auf einen übergeordneten Knoten. Vergleiche die verbleibende Verformung zwischen den ursprünglichen Posen.

**Beispielaufträge** · [81 Eine bewegte Oberfläche wird schwarz](PROMPTS.md#q-fold) · [54 Das Modell knickt beim Export ein](PROMPTS.md#q-carriers) · [↑ Inhalt](#contents)

<a id="guide-feedback"></a>

## Aktion und Rückmeldung

- <a id="check-impact"></a>**[Schnelle Schläge verfehlen das Ziel](../../skills/realism-lab/references/impact.md)**<br>
  Zeichne die Bahn zwischen zwei Updates. Prüfe auf mehreren Höhen einen knappen Treffer und einen knapp verfehlten Schlag.

- <a id="check-strike"></a>**[Ein Treffer zählt doppelt](../../skills/realism-lab/references/strike.md)**<br>
  Verfolge einen Angriff am selben Ziel vom ersten Kontakt bis zur Trennung. Notiere, welches Ereignis den Treffer verbucht.

- <a id="check-feedback"></a>**[Das Bild reagiert spät](../../skills/realism-lab/references/feedback.md)**<br>
  Vergleiche die Zeitpunkte des angenommenen Befehls, der ersten sichtbaren Änderung, des Tons und der Vibration. Wiederhole den Versuch ohne Ton.

- <a id="check-teaching"></a>**[Ein Hinweis bleibt nicht hängen](../../skills/realism-lab/references/teaching.md)**<br>
  Lass die Person ohne Einblendung erneut spielen. Prüfe, welche Hinweise in der Spielwelt noch zur Handlung führen.

- <a id="check-levels"></a>**[Die nächste Kurve kommt zu früh](../../skills/realism-lab/references/levels.md)**<br>
  Nähere dich einer Landmarke von beiden Seiten. Miss die Zeit vom ersten Blickkontakt bis zur letzten Möglichkeit, die Richtung zu ändern.

- <a id="check-variety"></a>**[Andere Räume, dieselbe Entscheidung](../../skills/realism-lab/references/variety.md)**<br>
  Ändere den Startwert der Generierung. Vergleiche, welche Wege und Entscheidungen sich ändern. Behalte ein Paar, das nur anders aussieht.

**Beispielaufträge** · [85 Ein schneller Schlag geht ins Leere](PROMPTS.md#q-swing) · [20 Zwei Warnungen verdecken sich](PROMPTS.md#q-interrupt) · [↑ Inhalt](#contents)

<a id="guide-signals"></a>

## Was beim Spielen erkennbar ist

- <a id="check-detection"></a>**[Die Wache sieht durch die Wand](../../skills/realism-lab/references/detection.md)**<br>
  Spiele die Szene an der Ecke erneut ab und zeichne die geprüften Sichtlinien ein. Welche Punkte waren wirklich sichtbar?

- <a id="check-hearing"></a>**[Der Ton weist in die falsche Richtung](../../skills/realism-lab/references/hearing.md)**<br>
  Gehe an einer offenen und einer geschlossenen Tür vorbei. Vergleiche die gehörte Richtung, den Untertitel und den möglichen Schallweg.

- <a id="check-actors"></a>**[Der Alarm kommt erst im Versteck](../../skills/realism-lab/references/actors.md)**<br>
  Markiere die letzte Sichtung und den ersten Alarm. Prüfe, welche gespeicherte Information die Reaktion noch auslöst.

- <a id="check-path"></a>**[Die Begleitfigur kehrt um](../../skills/realism-lab/references/path.md)**<br>
  Verschiebe das Ziel, während der Weg berechnet wird. Prüfe, ob ein älteres Ergebnis später eintrifft und die neue Route verdrängt.

- <a id="check-economy"></a>**[Zwei Angebote sehen gleich aus](../../skills/realism-lab/references/economy.md)**<br>
  Zeige für beide Optionen die Kosten und die danach noch möglichen Aktionen. Frage, was vor der Bestätigung erkennbar war.

- <a id="check-inventory"></a>**[Die Herstellung verbirgt Kosten](../../skills/realism-lab/references/inventory.md)**<br>
  Verfolge ein Material von der Vorschau bis zur Abrechnung. Vergleiche die nächste mögliche Aktion mit dem angezeigten Restbestand.

- <a id="check-history"></a>**[Ein rückgängig gemachtes Ergebnis kehrt zurück](../../skills/realism-lab/references/history.md)**<br>
  Nimm die Aktion während der Animation zurück. Öffne das Spiel vor und nach Abschluss des Speicherns erneut und vergleiche die Anzeige mit dem letzten bestätigten Stand.

- <a id="check-stories"></a>**[Eine frühere Wahl ist vergessen](../../skills/realism-lab/references/stories.md)**<br>
  Speichere nach der Entscheidung und kehre an den Ort zurück. Vergleiche die Erinnerung der Figur mit der tatsächlich gespeicherten Wahl.

**Beispielaufträge** · [64 Ich werde hinter der Deckung entdeckt](PROMPTS.md#q-suspicion) · [17 Rückgängig löst die Belohnung erneut aus](PROMPTS.md#q-undo) · [↑ Inhalt](#contents)

<a id="guide-verify"></a>

## Die Änderung beurteilen

- <a id="check-playtest"></a>**[Spieltest mit einer Person](../../skills/realism-lab/references/playtest.md)**<br>
  Vergleiche Erfolg und Fehlschlag in derselben Begegnung. Frage zuerst, was die Person gesehen hat, und erkläre erst dann den beabsichtigten Hinweis.

- <a id="check-replay"></a>**[Die Wiederholung weicht ab](../../skills/realism-lab/references/replay.md)**<br>
  Halte Ausgangslage, Eingabezeitpunkte und Startwert fest. Suche den ersten unterschiedlichen Zustand, bevor du die Endstände vergleichst.

- <a id="check-evidence"></a>**[Die Bildrate sinkt](../../skills/realism-lab/references/evidence.md)**<br>
  Zeichne auf dem Zielgerät die Abstände zwischen Bildern rund um die Aktion auf. Trenne den ersten Durchlauf von der direkten Wiederholung.

- <a id="check-findings"></a>**[Ergebnisse aus einem anderen Projekt](../../skills/realism-lab/references/findings.md)**<br>
  Notiere Unterschiede bei Kamera, Material, Gerät oder zeitlichem Ablauf. Wähle anhand der veröffentlichten Daten einen Versuch für deine Szene.

- <a id="check-scouting"></a>**[Die nächste Untersuchung wählen](../../skills/realism-lab/references/scouting.md)**<br>
  Welche Entscheidung könnte sich durch das Ergebnis ändern? Suche mit anderen Worten nach derselben Aktion. Lies einen Fall, den die erste Suche übersehen hat. Würdest du jetzt etwas anderes testen?

- <a id="check-visits"></a>**[Welche Szene zuerst ansehen?](../../skills/realism-lab/references/visits.md)**<br>
  Vergleiche je Ort die Zahl der Fehler, die Zahl der Sitzungen mit Fehlern und die Fehlerquote pro Besuch. Wechselt die Spitze, kläre zuerst, wo eine einzelne Änderung wirken kann.

- <a id="check-tools"></a>**[Ein Messwerkzeug wird gebraucht](../../skills/realism-lab/references/tools.md)**<br>
  Beginne mit einem bekannten Fall und einem absichtlich eingebauten Fehler. Prüfe, ob das Werkzeug den Fehler erkennt, bevor du dich auf die Messung verlässt.

**Beispielaufträge** · [60 Der vereinfachte Effekt ist weiter langsam](PROMPTS.md#q-cost) · [59 Bewegte Objekte ziehen Schlieren](PROMPTS.md#q-history) · [↑ Inhalt](#contents)

---

Zeige die Schritte zum Nachstellen, einen Vorher-nachher-Vergleich unter gleichen Bedingungen, einen Fall mit geringerer Wirkung und den gemessenen Aufwand auf dem Testgerät. Nimm die Änderung zurück, wenn die entscheidende Handlung dadurch schlechter zu erkennen ist.

Halte Messwerte und Beobachtungen aus dem Spieltest getrennt fest. Die Aufzeichnung zeigt, wann der Hinweis erschien. Frage die Person, was ihr aufgefallen ist und was sie danach getan hat.

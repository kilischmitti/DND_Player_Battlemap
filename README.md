# Kriegsrat

Kampfkarte für den Spielleiter einer D&D-Runde (5e). Karte malen, Figuren setzen, Bewegung, Angriffe, Initiative und Zustände mit Fingern, Apple Pencil oder Maus bedienen. Gedacht für das iPad, läuft aber in jedem aktuellen Browser. Reines HTML/CSS/JS ohne Abhängigkeiten, offlinefähig, Daten bleiben lokal im Gerät.

## Mitwirkende
- **kilischmitti** – Schöpfer und Kriegsherr (Idee, Leitung, Entscheidungen)
- **Claude** (KI von Anthropic) – Arkaner Baumeister (Code und Zeichnungen)
- **Benny** – Meister der Verliese, Beschwörer der Sonderwünsche (Dungeon Master, Betatester, Feedback, Wünsche und Sonderfunktionen)

Die Versionsnummer steht unten rechts, auf dem Startbildschirm und unten in den Einstellungen. Sie wird in `js/version.js` und `sw.js` gemeinsam erhöht.

## Einrichtung (einmalig)

1. Im GitHub-Repository: **Settings → Pages → Branch `main`, Ordner `/ (root)`** speichern. Nach etwa einer Minute steht die Adresse oben auf der Seite (`https://kilischmitti.github.io/DND_Player_Battlemap/`).
2. Adresse in **Safari** auf dem iPad öffnen, **Teilen → Zum Home-Bildschirm**. Danach läuft Kriegsrat wie eine App und auch ohne Netz.
3. Bei einer neuen Version: In `sw.js` die Nummer bei `CACHE` erhöhen, dann lädt das iPad beim nächsten Start mit Netz die neuen Dateien.

## Bedienung in Kürze

- **Bauen:** Pinsel, Füllen, Radierer, Rechteck, Objekte, Figuren, Hand. Zwei Finger verschieben und zoomen die Karte. Hat der Pencil einmal gemalt, verschiebt ein einzelner Finger die Karte, damit die Handfläche nichts verschmiert. Maus: Rad zoomt, rechte oder mittlere Taste oder Leertaste plus Ziehen verschiebt. Tastenkürzel: B F E R O T H, Strg+Z, Strg+Y.
- **Kampf:** Figur antippen, dann Bewegen, Angriff, Zustände, Tot oder Bearbeiten. Beim Bewegen Zielfeld antippen und bestätigen. Beim Angriff Ziel antippen und angeben, ob der Wurf geschafft wurde.
- **Reihenfolge:** Initiative würfeln oder eintragen, Kampf starten, Zugmarke weiterschalten.
- **Präsentation:** Symbol oben rechts blendet alle Menüs aus, zum Spiegeln des Bildschirms.

## Daten

Karten und Figuren liegen in IndexedDB des Browsers. Über **Karte-Name → Karten** lassen sich Karten als JSON-Datei sichern, importieren und duplizieren. Vorbereitete Abenteuer-Karten können so als Dateien auf das iPad geladen werden.

## Dateien

`index.html`, `style.css`, `manifest.json`, `sw.js`, `icons/`, `js/dice.js` (Würfel, aus Wizbolt), `js/model.js` (Regeln und Daten), `js/store.js` (Speicher), `js/render.js` (Zeichnen), `js/ui.js` (Bedienung).

## Neu: Zauberflächen, Spieleransicht, Entdecken, Hintergrundbild

- **Zauberflächen:** Kampf → Figur → Angriff → *Zauber* → Form (Kugel, Kegel, Linie, Würfel), Effekt und Größe in Metern wählen (1 Feld = 1,5 m, einstellbar), Fläche antippen oder ziehen, *Wirken*. Betroffene Figuren werden markiert und danach zur Auswahl „Besiegt“ aufgelistet.
- **Spieleransicht:** Knopf oben rechts. Beenden mit Rückfrage. Nebel ist dort undurchsichtig, Gegner im Nebel sind unsichtbar.
- **Entdecken:** dritter Reiter. Nebel aktivieren, dann mit Pinsel oder Rechteck aufdecken.
- **Bild:** Bauen → *Bild*. Bild laden, *Kalibrieren* (zwei Rasterkreuze antippen, Felderzahl angeben), Deckkraft einstellen.
- **Nebel in der Spieleransicht:** kleiner, blasser Augen-Knopf unten links. Jeder Tipp schaltet weiter: Aufdecken, Schemenhaft, Verdecken, Aus. Schemenhafte Bereiche zeigen Gelände abgedunkelt, Gegner bleiben verborgen. Im Reiter *Entdecken* gibt es dafür das Werkzeug „Schemenhaft“.
- **Einheiten:** alles in Metern, 1 Feld = 1,5 m (einstellbar). Ältere Karten werden automatisch umgerechnet.
- **Spieleransicht erweitert:** unten links eine blasse Leiste mit *Kampf*, *Entdecken* und *Karte laden*. In *Entdecken* gibt es Aufdecken, Schemenhaft, Verdecken, Rechteck und *Gegner* (Gegner oder NPC antippen: verstecken oder aufdecken) sowie die Pinselgröße. Reset und Reihenfolge sind nutzbar; verborgene Figuren stehen nicht in der Liste.
- **Initiative:** beim Kampfstart werden nur sichtbare Spieler und Gegner gewürfelt. Verborgene Gegner bekommen ihren Wert, wenn sie ins Spiel kommen (Reihenfolge-Liste, „ohne Initiative“).
- **Startfelder:** Bauen → *Start*, Felder antippen (Nummer = Spielerreihenfolge). Beim Laden einer Karte in der Spieleransicht kommt die Rückfrage zur Aufstellung; die Gruppe der vorigen Karte wird mitgenommen.
- **NPCs:** dritte Figurenart (kleiner Punkt), ohne automatische Initiative.
- **Figur im Kampf hinzufügen:** Knopf „Figur“ in der Kampfleiste (auch in der Spieleransicht) oder im Reihenfolge-Panel. Gegner oder NPC, optional mit Initiative und versteckt, beliebig oft hintereinander setzen. NPCs sind Rauten.
- **Reihenfolge-Leiste:** oben im Kampf, zeigt wer wann dran ist (nur sichtbare Figuren in der Spieleransicht). Antippen öffnet die Detailansicht mit Würfelwerten.
- **Kartenwissen (Stufe „Bekannt“):** Im Reiter Entdecken oder in der Spieleransicht einpinseln. Zeigt nur eine flache Graustufenkarte aus Gelände und Mauern (Wand, Weg, Wiese, Wasser), mit Bäumen und Felsen, sonst ohne Objekte, Gegner oder NPCs. Die Spieler sehen so, was sie aus Erzählungen kennen.
- **Neue Kacheln:** *Wald*, *Klippe* (blockiert wie eine Wand), *Straße* (befestigt, Schotter/Pflaster) und *Pfad* (Feld- oder Waldweg). Wald, Straße und Pfad sind normal begehbar. Alte Karten bleiben kompatibel.
- **Baum und Fels in 1 bis 4 Feldern:** Objekte → Baum oder Fels → „Größe in Feldern“. Die Bekannt-Stufe zeigt sie als graue Zeichen (Baum mit Krone), die neuen Kacheln als graue Muster.


## Schrägwände und Türen
- **Schrägwand** (Pinsel → Schrägwand, mit „Drehen“ in vier Ecken): Dreieck in einer Feldecke, sperrt wie eine Wand das ganze Feld.
- **Türen** haben den Zustand auf/zu. Geschlossene Türen sperren das Feld, offene nicht. In Kampf und Entdecken (auch in der Spieleransicht) öffnet bzw. schließt ein Antippen die Tür. Neu gesetzte Türen sind zunächst geschlossen; ältere Karten behalten offene Türen.
- Der Boden unter einer Schrägwand passt sich automatisch an: Er übernimmt den Belag der beiden Nachbarfelder auf der offenen Seite (z. B. Gras neben Gras, sonst Stein).

## Radierer, Fenster, Höhle, Treppe
- **Radierer:** wählbar, was entfernt wird: Gelände, Objekte oder beides.
- **Fenster** (Pinsel): Wandkachel mit Glasscheibe, richtet sich nach der Wandrichtung, blockiert wie eine Wand.
- **Höhlenwand** und **Höhlenboden** (Pinsel): unebener dunkler Fels als Wand (blockiert) und rauer Steinboden.
- **Treppe** (Objekte): Länge 1 bis 4 und Breite 1 bis 2 Felder, mit Stufen und Pfeil in Richtung „höher“; Drehen ändert die Richtung.

## Ebenen (Etagen)
- Oben links in Bauen: **+ Ebene** legt eine zweite Ebene an (Erdgeschoss, Keller, Obergeschoss ...). Jede Ebene hat eigenes Gelände, Objekte, Nebel, Startfelder und Hintergrundbild, gleiche Kartengröße. Der Stift öffnet Umbenennen und Löschen.
- Die Reiter wechseln die angezeigte Ebene; in der Spieleransicht sind sie ausgeblendet.
- **Treppe**: im Objekt-Menü „Führt zu“ wählen. Endet eine Figur ihre Bewegung auf so einer Treppe, fragt die App: nur diese Figur, alle Spieler oder bleiben. Die Figuren erscheinen auf der Gegentreppe der Zielebene (oder daneben).
- Gegner und NPCs bleiben auf ihrer Ebene, bis du sie dort bewegst oder neu setzt. Figuren anderer Ebenen werden nicht gezeichnet und blockieren dort nichts.
- **Neue Ebene:** Nach „+ Ebene“ wählst du „Leer“ oder „Gelände übernehmen“. Beim Übernehmen kommen Wände, Böden und Treppen mit; Gegenstände, Figuren, Nebel und Startfelder bleiben leer. Die Treppen beider Ebenen verweisen automatisch aufeinander.
- **Abgedunkelte Nachbarebenen:** Auf leeren Feldern der aktiven Ebene scheint das Gelände der anderen Ebenen abgedunkelt durch (z. B. das Erdgeschoss, wenn man oben ist). Im Ebenen-Dialog (Stift) markierst du eine Ebene als „Liegt über den anderen“ (Felsvorsprung): Solange sie nicht aktiv ist, liegt sie abgedunkelt über der aktiven Ebene; nach dem Wechsel ist stattdessen die untere abgedunkelt. Ist bei der abgedunkelten Ebene der Nebel an, erscheinen nur deren aufgedeckte Felder.

## Geteilte Gruppe
Rechts am Rand steht für jeden Spieler ein Knopf, mit dem Namen der Ebene darunter. Antippen springt zur Figur und wechselt bei Bedarf die Ebene (gestrichelter Rand = andere Ebene). **Ganze Karte** zoomt wieder heraus. In der Spieleransicht gibt es darunter zwei Knöpfe nur für den Spielleiter (mit Warnhinweis): **Ebene** und **NPC / Gegner**. Letzterer öffnet zum Bewegen kurz die Spielleiter-Ansicht und kehrt nach dem Zug zurück. NPCs sind wie Gegner im Nebel unsichtbar. Beim Bewegen decken Spieler entlang des Wegs in Laufrichtung auf. Im Kampf wechselt die Ansicht auch von selbst zur Ebene der Figur, die am Zug ist.

## Waffen und neue Objekte
Alle Nahkampfwaffen aus SRD 5.2.1; weitreichende (Lanze, Hellebarde, Glefe, Pike, Peitsche) mit 3 m. Der Knopf **Waffen** rechts am Rand stellt Waffe und Reichweite je Spieler ein. Neue Objekte: Holzstapel, Hackklotz, Heuballen, Säcke, Bank, Stuhl, Schrank, Waffenständer, Fackel, Laterne, Anker, Fischernetz, Käfig, Sarg, Leiter.

## Fernkampf
Bögen, Armbrüste, Schleuder, Blasrohr, Muskete, Pistole und Wurfwaffen mit Grund- und Maximalreichweite aus dem SRD. Rot: Grundreichweite, gelb: Angriff mit Nachteil, darüber hinaus oder hinter Wänden ist kein Angriff möglich. Waffe und Weiten je Spieler unter **Waffen**, im Kampf im Angriffsfenster.

## Testabenteuer
In der Kartenbibliothek: **Testabenteuer** ("Das erloschene Leuchtfeuer", 64 × 44). Schneeküste mit Meer, Dorf mit Schenke und Keller, Schlucht mit drei Übergängen, Wald, Moor, Friedhof, Höhle und Leuchtturm mit zwei Obergeschossen, offene und versteckte Gegner. Ablauf für den Spielleiter: [ABENTEUER.md](ABENTEUER.md) (enthält Spoiler).

## Initiative automatisch hinten anhängen
- Beim Hinzufügen von Figuren im Kampf ist „Automatisch hinten anhängen“ standardmäßig an: Jede neue Figur bekommt einen Wert unter dem bisher niedrigsten und steht damit am Ende der Reihenfolge. Abschalten, um selbst einen Wert einzugeben.
- In der Reihenfolge-Ansicht hängt **Rest hinten an** alle Figuren ohne Wert (auch NPCs) der Reihe nach hinten an.

## Schneeabenteuer: Gelände, Sicht, Brücken

- **Neues Gelände:** Schnee, Tiefer Schnee, Eis, Sumpf, Wüste, Rutschige Steine, Schwieriges Gelände, Kletterwand, Schotterweg, Abgrund (nicht begehbar, für Brücken).
- **Bewegungskosten:** Tiefer Schnee, Sumpf, Wasser, Eis, Rutschige Steine, Kletterwand und Schwieriges Gelände kosten doppelt. Faktor und Gruppen sind je Karte in den Einstellungen änderbar.
- **Neue Objekte:** Statue, Spiegel, Gemälde, Altar, Thron, Regal, Brunnen, Brücke. Truhen und Statuen gibt es in Größe 1 bis 4.
- **Statuen-Arten:** Rüstung, Drache, Steinstatue, Eisenstatue.
- **Dekoration:** Kutsche, Karren, Schlitten, Boot, Zelt, Marktstand, Wegweiser, Ruine, Zaun, Kisten, Amboss, Kessel, Schneetanne, Busch, Baumstumpf, Kristalle, Pilze, Grabstein, Skelett. Objekte versperren keine Felder. Die Palette ist in Bereiche unterteilt.
- **Dünne Wände (Stein, Höhle):** verbinden sich selbst, der Boden daneben bleibt sichtbar. Das ganze Feld ist gesperrt; eine Tür darauf öffnet es.
- **Brüchige Wände (dick und dünn):** haben Risse. Im Kampf oder mit der Hand antippen, dann liegt dort begehbarer Schutt.
- **Brücken:** Hängebrücke (kappbar), magische Brücke und Baumstamm (entstehen erst). Im Kampf oder mit der Hand antippen. Auch jeder platzierte Baum lässt sich antippen und als Brücke fällen (gerade, bis 8 Felder).
- **Treppen und Brücken ändern:** Im Bauen-Modus mit der Hand antippen (Zielebene, Art, Drehung, Länge, Breite).
- **Sichtweite:** Scharf 6 m, schemenhaft 10 m, Erkunden 15 m im 180°-Bogen, Gezielte Linie 18 m (alle Werte änderbar). Blickrichtung, Erkunden und Linie im Menü der Spielerfigur.
- **180°:** Der große Knopf links in der Mitte der Spieleransicht dreht die Karte für Spieler auf der anderen Tischseite.
- **Standard:** Automatische Sicht ist an, schon Gesehenes bleibt aufgedeckt (auch ältere Karten werden einmalig umgestellt).
- **Automatische Sicht schalten:** in der Spieleransicht unten links, oder unter Entdecken. Auch in den Karteneinstellungen.
- **Nahkampfwaffen:** Waffe und Reichweite beim Einfügen, unter Bearbeiten und beim Angriff wählbar. Die erreichbaren Felder werden rot angezeigt, außerhalb kann man nicht angreifen. Schräge Felder zählen im Nahkampf wie gerade, Wände blockieren.
- **Unsichtbare Gegner:** Werden sie entdeckt, rücken sie ans Ende der Reihenfolge. Greifen sie selbst an, behalten sie ihren Platz.

## Zauberanimationen

Jede Schadensart (Feuer, Kälte, Blitz, Säure, Energie, Gift, Gleißend, Nekrotisch, Psychisch, Schall) hat einen Wirkkreis beim Zaubernden, einen eigenen Flug und einen eigenen Einschlag, auch bei Flächenzaubern. Flächenformen: Kugel, Kegel, Linie, Würfel, Zylinder und Ausströmung (SRD 5.2.1). Die Höhe des Zylinders wird nicht berücksichtigt. Das ist reine Optik und ändert keine Regeln.

## Gefährte

Boot, Schlitten und Kutsche (Objekte unter „Lager und Wege“) lassen sich im Kampf-Modus antippen: bewegen, ein- und aussteigen. Boot nur auf Wasser, Schlitten nur auf Schnee und Pfaden, Kutsche auf festem Untergrund und Wiese (Brücken gehen für Kutsche und Schlitten). Die Weite ist wie bei Figuren im Bewegungsfenster einstellbar. Figur auswählen, dann das Gefährt zweimal antippen: Sie geht hin und steigt ein. Gefährt mit Figuren antippen öffnet das Menü mit *Boot bewegen*, *Alle aussteigen* und den Aktionen jeder Figur. Gefährte drehen sich in Fahrtrichtung; Figuren stehen auf dem Deck und werden kleiner gezeichnet, wenn der Platz knapp ist.

## Teleportfelder, breite Karten
- **Teleportfeld** (Objekte → Gebäude): im Bauen-Modus mit der Hand antippen, Namen vergeben, „sichtbar“ oder „verborgen (Falle)“ wählen, „Ziel antippen“. Betritt ein Spieler das Feld, fragt die App: nur diese Figur, alle Spieler oder bleiben.
- **Breite Türen:** nebeneinander liegende Türfelder öffnen und schließen gemeinsam.
- Karten bis 3000 × 120 Felder; beim Bootfahren fährt die Ansicht mit.
- **Dünnes Eis** ist ein eigenes Gelände. Höhlenwände, Klippen und Wege gehen weich in den Untergrund über.

## Böden, Wände und Objekt-Arten
- Gelände ist in **Böden, Wände, Natur, Wege und Wasser** sortiert. Neue Beläge sind nur Optik: Holzarten zählen als Holz, Steinböden als Stein, alle Mauern als Wand, tiefes Wasser als Wasser, Laubboden als Erde.
- **Rechteck mit Wandrand:** daneben die Art der Wand wählen.
- **Art:** Boote, Wagen, Schlitten, Möbel, Bäume, Felsen und mehr gibt es in mehreren Arten. Vorhandene Objekte im Bauen-Modus mit der Hand antippen, um Art und Richtung zu ändern.
- **Symbole an den Objekten:** links die Funktion (Ebene oder Ort wechseln, antippbar, Fahrzeug, Licht, Falle, verborgen, Deckung), rechts die Zahl der Arten und ein Pfeil für einstellbare Größe. Zum gewählten Objekt steht alles ausgeschrieben darüber.
- Karten mit neuen Belägen brauchen auf allen Geräten Version 61 oder neuer.

## Spuren von Zaubern

Feuer brennt auf Holz, Gras, Wald und an brennbaren Objekten, geht nach 3 Kampfrunden (außerhalb eines Kampfes nach 60 Sekunden) aus und breitet sich nicht aus. Schall zerstört Fenster, brüchige Wände und zerbrechliche Objekte. Die übrigen Arten hinterlassen nur sichtbare Spuren (Psychisch keine). Löschen: Einstellungen der Karte oder Rückgängig im Bauen-Modus.

## Figuren

- **Figuren-Inventar:** Feld „Figur“ antippen (beim Bearbeiten, in Bauen → Figuren und beim Hinzufügen im Kampf). Alle Figuren sind mit Bild nach Bereichen geordnet, Reiter springen zum Bereich, dazu gibt es eine Suche. Bei den Klassen zuerst das Volk, dann die Klasse antippen. „Automatisch nach Name“ wählt die Figur passend zum Namen. Die kleine Zahl zeigt, wie oft eine Figur schon auf der Karte steht.
- **Verschieben (Bauen):** *Einzeln* zieht ein Objekt oder eine Figur auf ein anderes Feld. *Bereich*: Rechteck aufziehen, an den neuen Platz ziehen, „Hier ablegen“. Wahlweise alles, nur Gezeichnetes oder nur Objekte. Die Lücke bekommt den Boden der Umgebung oder bleibt leer. Leere Felder im Bereich überdecken nichts. Durchgänge, deren Ziel im Bereich liegt, führen weiter an dieselbe Stelle. Rückgängig geht wie gewohnt.
- **Übersicht (Bauen):** Zeigt alle gesetzten Figuren aller Ebenen mit Bild, Anzahl je Art und Suche. Zeile antippen bearbeitet, die Positionstaste fliegt zur Figur.
- **Breite Türen:** Mehrere Türfelder nebeneinander werden als Falttür gezeichnet.

Jede Figur ist eine selbst gezeichnete Spielfigur im Stil der Objekte (12 Klassen, Völker und Leute, Monster, Tiere) auf einem Sockel. Sockel und Rand: Spieler grün und rund, NPC blau als Raute, Gegner rot und eckig. Auswahl über „Bearbeiten“ oder beim Hinzufügen; „Automatisch“ richtet sich nach dem Namen.

## Licht, Geheimnisse, Zauber und Kampfhinweise

- Einstellungen → Licht → Dunkelheit (je Ebene). Licht: Fackel 6 m hell + 6 m dämmrig, Laterne 9 + 9 m, Feuer und Brände 6 + 6 m, Figuren mit Lichtquelle 6 + 6 m. Dunkelsicht je Figur unter „Bearbeiten“.
- Falle und Geheimtür (Bauen → Gebäude): Spieler sehen sie erst, wenn der Spielleiter sie aufdeckt (außerhalb der Spieleransicht antippen). Läuft ein Spieler auf eine unentdeckte Falle, endet seine Bewegung dort.
- Flächenzauber → „Bleibt“: liegende Fläche oder Nebelwolke, Marke „K“ am Zaubernden. Ende über sein Menü, bei neuem Konzentrationszauber oder wenn er ausfällt.
- Läuft ein Spieler im Kampf auf seinem Gerät aus der Reichweite eines Gegners, bekommt der Spielleiter eine Meldung mit **Zuschlagen**.
- Beim Bewegen Hinweis auf Gelegenheitsangriffe, beim Zielen Hinweis auf Deckung (Ecken-Verfahren, als Näherung).

**Start und Boden**

- Bei jedem Start erscheint ein Willkommensbildschirm, ein Tipp schließt ihn.
- Natürliche Bodenbeläge (Gras, Wasser, Schnee, Sand usw.) laufen weich ineinander. Nur die Darstellung, Felder und Regeln bleiben gleich.

**Tageszeit und Wetter** (Knopf rechts oben neben dem Raster)

- Sieben Tageszeiten, nachts Neumond oder Vollmond (Dämmerlicht).
- Wetter mit Regelhinweisen nach SRD 5.2.1. Die verkürzte Sichtweite ist eine Hausregel und einstellbar. Blitze sind nur ein Effekt.
- **Stärke des Effekts:** Regler je Wetter von 10 bis 100 %. 20 % ist normal, 100 % das Fünffache. Ändert nur die Darstellung (bei Gewitter auch, wie oft Blitze zu sehen sind), nicht Regeln oder Sichtweite.
- Höhlen und Innenräume raum- oder feldweise markieren; dort wirken Uhrzeit und Wetter nicht. **Innenraum** und **Höhle** sind getrennt, jeweils mit **Normale Sicht** (hell) oder **Nur Dunkelsicht** (dunkel, nur Lichtquellen und Dunkelsicht helfen). Das gilt je markiertem Raum; im Fenster „Tageszeit und Wetter“ lassen sich alle Innenräume oder alle Höhlen der Ebene auf einmal umstellen.
- Gedächtnis: Am Tag Erkundetes bleibt nachts erkennbar, nur im Dunkeln Gesehenes bleibt auch tagsüber dunkler.

- Entdecken: Figur antippen, Zielfeld antippen, bestätigen. Ohne Bewegungsgrenze; Wände und geschlossene Türen halten weiter auf.

## Spielsitzung: Verlauf, Statistik, Zeitraffer

1. Oben das **Film-Symbol → Aufnahme starten**. Ein roter Punkt zeigt die laufende Aufnahme.
2. **Pause** für Vorbereitungen zwischendurch: Was in der Pause geschieht, zählt nicht.
3. **Beenden und auswerten** zeigt vier Bereiche: *Gruppe*, *Spieler*, *Titel* und *Verlauf* (Liste mit Uhrzeit). Spieler lassen sich sortieren (Name, Titel, Schaden …), Titel nach Spieler oder nach Titel zeigen. Schaden zählt nur, wenn der Spielleiter ihn auf der Karte abzieht.
4. **Zeitraffer abspielen** zeigt die Sitzung aus Sicht der Spieler: Anhalten, Stelle wählen, 1× bis 16×.

- Aufgezeichnet werden Wege, Fahrten, Angriffe, Zauber, Türen, Entdeckungen, Aufgedecktes, Zustände, Besiegte, Kämpfe und Runden, Wetter und Tageszeit, Ebenen- und Kartenwechsel, auch vom verbundenen Tischgerät.
- Verborgene Gegner heißen im Verlauf „Verborgener Gegner“. Schaden wird nicht erfasst, nur Treffer und Fehlschläge.
- Besiegte zählen für die Figur, die das Ziel zuletzt getroffen hat.
- Nach einem Neustart der App läuft eine offene Aufnahme weiter.
- **Als Datei sichern** (in der Auswertung) legt Verlauf, Zeitraffer und den Endstand jeder bespielten Karte in eine Datei. Laden auf jedem Gerät: Film-Symbol → *Sitzung aus Datei laden* oder *Karten → Importieren*.
- **Endstand als Karte** legt den Stand vom Ende der Sitzung als neue Karte an, zum Weiterspielen beim nächsten Mal. Er enthält auch alles, was den Spielern verborgen war.
- Sitzungen liegen im Browser des Geräts, auf dem aufgenommen wurde. Der Zeitraffer läuft auf einer Kopie, die Karte bleibt unberührt, und er erscheint nicht auf dem Tischgerät.

## Trefferpunkte der Gegner

- Neu gesetzte Gegner und NPCs bekommen TP und Rüstungsklasse nach Regelwerk, sofern es die Figur dort gibt. Für vorhandene Karten: **Bauen → Übersicht → TP nach Regelwerk eintragen**. Alles lässt sich ändern oder auswürfeln.
- **Figur antippen → Trefferpunkte** zieht Schaden ab oder heilt. Balken und Zahl stehen neben der Figur und in der Reihenfolge. Bei 0 TP ist der Gegner besiegt.
- Nach einem Treffer erscheint oben ein Vorschlag: **⅓, ½** (Resistenz, geschaffter Rettungswurf), **Voll, 1,5×, 2×** (Verwundbarkeit) oder ein eigener Faktor wie 0,75 oder 3/4, immer abgerundet; danach neun Sekunden lang *Zurück*. Mit verbundener Heldenschmiede ist der Schaden schon eingetragen.
- Die Werte verlassen das Gerät des Spielleiters nicht. Auf Wunsch sehen die Spieler, wer angeschlagen ist (höchstens halbe TP).

Regelwerte: Dieses Werk enthält Material aus dem System Reference Document 5.1 („SRD 5.1“) von Wizards of the Coast LLC, verfügbar unter https://dnd.wizards.com/resources/systems-reference-document, lizenziert unter CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode).

## Verstecken und verschlungen werden

- **Verstecken** geht für alle Figuren, auch für Spieler. Versteckte Spieler decken nichts auf.
- **Verschlungen von …** steckt eine Figur in einen Gegner in der Nähe: Sie zieht mit, belegt kein Feld, sieht nichts und erscheint als Blase am Gegner. Angreifen kann sie nur ihn. **Befreien** setzt sie daneben ab.

## Zuletzt gesehen

Verlieren die Spieler einen Gegner im Dunkeln aus den Augen, bleibt er in der Spieleransicht blass mit „?“ dort stehen, wo sie ihn zuletzt gesehen haben. Wohin er danach geht, verrät das nicht. Auch ob er da besiegt war und welche Zustände er hatte, bleibt so stehen. Berichtet ein Mitspieler Neueres, ändert sich das „?“ mit; ältere Berichte überschreiben nichts. Ein Begleiter, der gerade folgt, bleibt immer zu sehen, auch hinter dem Rücken seiner Spielerfigur. Sehen sie die Stelle wieder und sie ist leer, verschwindet der Schatten.

## Zustände und Handys

Setzt oder entfernt der Spielleiter auf der Karte einen Zustand bei einem Spieler, übernimmt ihn dessen verbundene Heldenschmiede. Ändert der Spieler selbst etwas, bekommt der Spielleiter einen Hinweis und entscheidet.

Zustände lassen sich schon **vor dem Setzen** einer Figur wählen (Bauen → Figuren, im Kampf „Figur“) oder im Fenster „Figur bearbeiten“. Die Auswahl gilt für alle danach gesetzten Figuren.

**Erschöpfung** hat Stufen 1 bis 6: im Zustandsfenster mit − und + einstellen. Die Stufe geht aufs Handy (Heldenschmiede ab v67) und steht als „E3“ an der Figur.

## Schaden ans Handy

Trifft ein Gegner einen Spieler, der mit der Heldenschmiede verbunden ist (ab v71), fragt die Karte den Spielleiter nach dem Schaden. Nach dem Tipp auf Voll, ½ oder einen anderen Faktor zieht das Handy ihn selbst ab: zuerst temporäre TP, bei 0 TP beginnen die Todesrettungswürfe, bei Konzentration nennt es den SG. **Zurück** macht es wieder rückgängig. Ohne Angriff, etwa bei Fallen oder Heiltränken: Figur → **Werte vom Handy** → Schaden oder Heilung. Bestätigt das Handy nicht, steht ein Hinweis da.

Im Fenster **Figur bearbeiten** stehen TP, Höchstwert und Rüstungsklasse schon vor dem Kampf bereit, für bekannte Figuren mit den Werten aus dem Regelwerk oder ausgewürfelt.

Hat ein Spieler mehrere Begleiter, stehen sie unter **Begleiter (Anzahl) …** in einem eigenen Fenster: einzeln oder alle zusammen stehen lassen und mitnehmen.

## Alle Möglichkeiten einer Figur

Im Kampf und im Entdecken bekommt der Spielleiter beim Antippen einer Figur dieselbe Liste. Im Entdecken steht sie unter der Bewegung; „Angriff“ wechselt dort in den Kampf. Auch Besiegte lassen sich antippen.

## Objekte verstecken

**Bauen → Objekte → Für Spieler:** „versteckt“ setzt neue Objekte verborgen, „umschalten“ versteckt oder zeigt vorhandene per Antippen. Im Spiel tippt der Spielleiter ein verstecktes Objekt an und zeigt es; mit dem Werkzeug **Entdecken → Gegner** kann er auch sichtbare Objekte verstecken. Solange ein Objekt versteckt ist, sieht es nur der Spielleiter und es zählt nicht als Hindernis, Deckung oder Licht.

## Mehrere Figuren auf einem Feld

Im Kampf gilt das Regelwerk (SRD 5.2.1): Bis zu vier **winzige** Kreaturen passen auf ein Feld, alle ab klein brauchen ihr eigenes. Außerhalb des Kampfs dürfen sich bis zu vier Spieler ein Feld teilen. Die Größe „winzig“ steht im Figurenfenster; Ratte, Rabe, Katze und andere Kleintiere bekommen sie beim Setzen von selbst.

## Getrennte Sicht

Der Spielleiter schaltet unter **Online** (oder in den Einstellungen) „Jeder Spieler sieht nur, was seine Figur gesehen oder erzählt bekommen hat“ ein. Jedes Spielergerät fragt dann einmal, wer dort spielt. Was bis dahin aufgedeckt war, kennen alle; danach zählt jede Figur für sich. Mit **Berichten** gibt ein Spieler sein Wissen weiter, die Umgebung erscheint bei den anderen so, wie er sie kennt, Gegner blass mit „?“ an der zuletzt gesehenen Stelle. Ein Gerät in der Mitte kann „Alle gemeinsam“ wählen. Angriffe aus der Heldenschmiede erscheinen nur auf dem Gerät des jeweiligen Spielers, falls es eines gibt. Laut erzählen erreicht alle in Hörweite (Vorgabe 18 m, einstellbar), heimlich flüstern geht nur direkt nebeneinander (1,5 m). Läuft ein Mitspieler in Gebiet, das die eigene Figur nicht kennt, verschwindet er auf ihrem Gerät.

## Figuren verschieben

**Bauen → Verschieben → Figuren:** Spieler, Gegner und NPC einzeln ziehen oder mit einem Rechteck als Gruppe versetzen. Gelände und Objekte bleiben liegen.

## Reihenfolge und Kampf

- In der Reihenfolge sieht der Spielleiter die **Trefferpunkte** aller Teilnehmer: Spieler vom verbundenen Handy, Gegner und NPC von der Karte. Antippen zeigt Einzelheiten. Spielergeräte zeigen sie nicht.
- **✕** in der Zeile oder „Aus dem Kampf nehmen“ im Figurenmenü entfernt eine Figur sofort aus dem Kampf.
- Beim Kampfstart wählt **Alle im Bild** Spieler, Gegner und NPC, die im gezeigten Ausschnitt stehen und nicht versteckt sind.
- **Zurücksetzen** behält auf Wunsch die Initiative; der Kampf beginnt dann mit denselben Teilnehmern wieder in Runde 1.

## Kampf und Entdecken auf Spielergeräten

Ein Spielergerät folgt seiner Figur: Kommt sie in einen Kampf, wechselt es zu **Kampf** und zeigt genau diesen Kampf, danach zurück zu **Entdecken**. Der Knopf, der gerade nicht passt, ist gesperrt. Ein Gerät ohne gewählte Figur richtet sich nach allen Spielern. Ein Angriff vom Handy geht auch außerhalb eines Kampfes.

## Objekte ändern

Mit dem Werkzeug **Hand** (Bauen oder Entdecken) jedes Objekt antippen: Art, Größe, Richtung, Ziel, Zustand und Sichtbarkeit ändern oder löschen, je nach Objekt. In Entdecken gehen Türen, Brücken, Bäume und Gefährte beim Antippen wie bisher ihrer Funktion nach; Gefährte haben im Menü „ändern“.

## Erinnern

In der Spieleransicht zeigt **Erinnern** schon besuchte Orte und alles Erkundete noch einmal bei Licht: Räume und Möbel, ohne Spieler, Gegner, NPC, Gefährte und Spuren. Bei getrennter Sicht zählt nur, was die eigene Figur kennt. Ein benannter Ort steht in der Liste, sobald ein Spieler (ab v76) dort war. Gezeigt wird die Einrichtung im heutigen Zustand; unentdeckte Fallen, Geheimtüren und versteckte Objekte bleiben verborgen.

## Teleportfelder

Teleportfelder führen auch auf andere Ebenen: beim Wählen des Ziels oben die Ebene umschalten und dort antippen. Der Spielleiter sieht jedes Ziel als violetten Ring, auf derselben Ebene mit gestrichelter Linie zum Feld; **Ziel zeigen** im Fenster des Teleportfelds springt hin. Spieler sehen davon nichts.

## Schwimmen und Klettern

Führt der Weg einer Spielerfigur in Wasser oder über eine Kletterwand, fragt die App vor dem Loslaufen „Willst du schwimmen?“ oder „… klettern?“ und nennt die Zahl der Felder und wie sie zählen. Wer schon im Wasser ist, wird nicht noch einmal gefragt. Der Spielleiter bekommt eine Meldung, wenn ein Spieler auf seinem Gerät losschwimmt oder klettert.

## Hand als Vorgabe

Nach jedem Wechsel zwischen Bauen, Kampf und Entdecken ist die **Hand** gewählt, damit niemand aus Versehen malt oder Nebel aufdeckt.

## Zeigen und Kreide

Knopf **Markieren** (Spielleiter: Nadel-Symbol oben rechts):

- **Zeigen:** Stelle antippen. Auf allen Geräten leuchtet dort 12 Sekunden eine Nadel mit Namen und Farbe des Zeigenden, außerhalb des Bildes weist ein Pfeil die Richtung.
- **Kreide:** frei auf die Karte malen, fünf Farben. Alle sehen die Striche, sie bleiben gespeichert. Mit zwei Fingern lässt sich die Karte weiter schieben.
- **Wischen:** über Striche fahren entfernt sie; der Spielleiter kann alles auf einmal wegwischen. Spieler sehen Kreide nur dort, wo ihr Nebel aufgedeckt ist.

## Treffer entscheidet der Spielleiter

Greift ein Spieler auf seinem Gerät an, meldet er nur Ziel und Wurf. Beim Spielleiter erscheint „Spieler 1 → Goblin, Wurf 17 gegen RK 15“ mit **Treffer** und **Verfehlt**; ist die RK bekannt, ist der passende Knopf hervorgehoben (halbe und Dreivierteldeckung eingerechnet). Bei Rettungswürfen heißt es „geschafft“ oder „misslungen“. Kommt der Angriff vom Handy, ist der Wurf schon dabei. Natürliche 1, natürliche 20 und Zauber ohne Wurf entscheiden sich selbst. Bei Flächen trägt der Spielleiter den Schaden je Figur ein und markiert Besiegte. Die RK sehen Spieler nie.

Umstellen auf „Spieler“ unter **Online** oder in den Einstellungen der Karte; das gilt für alle Karten auf diesem Gerät.

## Spieler mit Papierbogen

Startet ein Kampf mit Spielern ohne verbundenes Handy, öffnet sich **Spieler mit Papierbogen**. Alle ohne Handy sind vorausgewählt; der Spielleiter trägt gewürfelte Initiative (leer = die App würfelt), Bonus, TP und RK ein. Die Werte bleiben für den nächsten Kampf gespeichert. Danach funktionieren Lebensbalken, Kampfliste und Schadensmeldungen wie bei Gegnern. Bei 0 TP wird die Figur bewusstlos statt tot; bleibt mindestens das TP-Maximum als Schaden übrig, ist sie sofort tot. Ändern geht im Figurenmenü über **Papierbogen**. Verbindet sich später doch ein Handy, gelten dessen Werte.

## Begleiter

Begleiter aus der Heldenschmiede (ab v67) erkennt die Karte am Namen der Figur; fehlt sie, bietet ein Hinweis „Daneben stellen“ an. Jede andere Figur wird über ihr Menü mit **Begleiter von …** zugeordnet.

- Außerhalb von Kämpfen laufen Begleiter von selbst hinterher, auch über Treppen, Teleportfelder und in Gefährte. Im Kampf haben sie ihren eigenen Zug.
- **Bleib hier** und **Komm mit**: im Menü der Figur, beim Bewegen ihres Spielers oder auf dem Handy.
- Kommt ein Begleiter nicht hinterher (kein Weg, andere Ebene, tot, festgesetzt …), erhalten Spielleiter, Spieler und Handy eine Meldung. Sobald es wieder geht, folgt er weiter.
- Zeichen an der Figur in der Farbe des Spielers: Pfote = folgt, Pause = bleibt hier, rotes „!“ = kommt nicht hinterher.
- Trefferpunkte gelten in beide Richtungen: Schaden auf der Karte steht im Charakterbogen und umgekehrt.

## Was sehen die Spieler?

Bei eingeschaltetem Nebel umrandet die Spielleiteransicht in Kampf und Entdecken das Gebiet, das die Spieler gerade sehen, mit einer **goldenen Linie**. Was sie nur noch von früher kennen, ist **blau gestrichelt** umrandet. Die Spieler sehen die Linien nicht.

## Reihenfolge ziehen

Der Spielleiter zieht Figuren in der Liste **Reihenfolge** oder in der Leiste oben mit der Maus an einen anderen Platz (am iPad in der Liste am Griff links). Der gewürfelte Wert bleibt dabei stehen. Wird er neu gewürfelt oder eingetragen, zählt wieder der Wert.

## Angriffe von Begleitern

Greift ein Begleiter aus der Heldenschmiede an, zielt seine eigene Figur. Dafür muss auf der Karte ein NPC (oder eine weitere Spielerfigur) mit seinem Namen stehen, zum Beispiel „Fred“ oder „Wolf Fred“. Gezielt wird auf dem Gerät des Spielers.

## Gemälde

**Bauen → Objekte → Einrichtung → Gemälde:** fünf Motive, 1 bis 4 Felder breit. Die Oberkante liegt an der Wand; „Drehen“ hängt es an die anderen Wände.

## Rätsel

**Bauen → Objekte → Gebäude → Rätsel** setzen, danach öffnet sich das Fenster zum Einrichten. Fünf Arten:

- **Schloss** mit 2 bis 8 Rädern: Zahlen, Buchstaben oder Symbole
- **Hebel** in der richtigen Reihenfolge
- **Runenringe**: drehen, bis die richtigen Runen oben stehen
- **Lichtstrahl**: Spiegel drehen, bis das Licht den Kristall trifft; auswürfeln oder selbst bauen, die App prüft, ob es lösbar ist
- **Rätselfrage** mit eigenen Antworten oder aus den Vorlagen

Dazu gehören Beschreibung, Tipps, ein Text nach dem Lösen und auf Wunsch eine Sperre nach Fehlversuchen. **Wenn es gelöst ist**, öffnen sich auf Wunsch Türen und Geheimtüren, Brücken erscheinen, versteckte Objekte und verborgene Teleportfelder werden sichtbar.

Spieler öffnen ein Rätsel, wenn ihre Figur direkt daneben oder darauf steht. Alle Geräte zeigen denselben Stand. Der Spielleiter tippt es jederzeit an, sieht die Lösung und kann Tipps geben, es allen zeigen, zurücksetzen oder als gelöst werten. Lösung, Tipps und Lösungstext bleiben bis dahin auf seinem Gerät.

## Fährten

**Bauen → Fährte:** Spurart wählen und den Weg in Laufrichtung ziehen. Es gibt Füße, Tiere, Kreaturen, Spuren (Wagen, Blut, geknickte Zweige …) sowie Geruch und Magie. Der Zustand reicht von frisch über alt, verwittert und verwischt bis zugeschneit; „Wie viele“ legt die Fährte für 2, 3 oder eine Gruppe nebeneinander. Antippen bearbeitet oder löscht eine Fährte.

Verborgene Fährten sieht nur der Spielleiter (violett gestrichelt), auf Wunsch mit eigenem SG. Im Spiel tippt er sie an und zeigt sie **bis zur angetippten Stelle** oder **ganz**; auf dem Tisch laufen die Abdrücke dann nacheinander ein.

## Orte benennen

**Bauen → Orte:** Bereich aufziehen, Namen eingeben. Betritt ihn die erste Spielerfigur, erscheint der Name groß oben im Bild und bleibt in der Spieleransicht klein stehen. Sind die Spieler auf mehrere Orte verteilt, gilt der mit den meisten, „+1“ zeigt weitere an. Liegen Orte übereinander, stehen beide Namen da, der größere zuerst: „Burg – Eingang“. Orte gelten je Ebene, dürfen ineinander liegen (der kleinere zählt) und werden mit der Karte gesichert. Ein Name erscheint erst, wenn jemand dort ist.

## Ansichten der Spielergeräte koppeln

Spielergeräte (über **Online** verbunden) haben unten den Knopf **Koppeln**. Damit zeigen alle Spielergeräte denselben Ausschnitt, dieselbe Ebene und denselben Kampf; wer schiebt oder zoomt, nimmt die anderen mit. **Gekoppelt** antippen löst nur das eigene Gerät. Die Ansicht des Spielleiters ist nie beteiligt, die 180°-Drehung bleibt je Gerät. Ein später verbundenes Gerät tippt selbst auf *Koppeln* und übernimmt die gemeinsame Ansicht.

## Trefferpunkte der Spieler (Heldenschmiede verbinden)

1. Spielleiter: **Online → Spiel öffnen**. Derselbe Code gilt für das Tischgerät und die Handys.
2. Spieler: in der Heldenschmiede auf das **Ketten-Symbol**, Code eingeben, eigene Figur antippen.
3. Der Spielleiter sieht die TP rechts unter dem Spielerkürzel und links neben der Figur. Antippen zeigt Rüstungsklasse, passive Werte, Rettungswürfe, Zustände, Konzentration, Todesrettungswürfe und freie Zauberplätze.

- Nur in der Spielleiteransicht. Tischgerät, Spieleransicht, Sicherungen und Zeitraffer enthalten die Werte nicht, die Handys bekommen nur die Namen der Spielerfiguren.
- **Initiative geht in beide Richtungen:** Würfelt der Spieler am Handy, steht der Wert auf der Karte und der Kampf übernimmt ihn. Würfelt oder ändert der Spielleiter, bekommt das Handy den Wert. Die Karte würfelt dabei mit dem Initiativebonus vom Handy, aber ohne Vorteil. Endet der Kampf, wird die Initiative aller Teilnehmer auf Karte und Handys gelöscht.
- **Angreifen vom Handy:** Greift ein Spieler in der Heldenschmiede an oder wirkt einen Angriffszauber, ist auf dem Spielergerät seine Figur mit Waffe, Reichweite, Zauberform und Effekt schon eingestellt. Dort Ziel antippen (oder Fläche ausrichten) und Ergebnis wählen. Das Handy zeigt seine Animation erst, wenn die Karte fertig ist. Mehrere Angriffe warten als Liste oben; bei mehreren Spielergeräten zählt das erste. Ohne Spielergerät fragt das Handy selbst.
- Alles andere nur ansehen: Bei 0 TP, Heilung und Zuständen erscheint ein Hinweis, der Spielleiter entscheidet.
- Ist ein Handy gesperrt oder ohne Netz, bleibt der letzte Stand blass mit Zeitangabe stehen (höchstens 12 Stunden).

## Zustände

Jeder der 16 Zustände bewegt sich an der Figur, zum Beispiel Sterne bei Betäubt oder Blasen bei Vergiftet. Bei „Bewegung reduzieren“ im Gerät stehen sie still.

## Online-Modus (zwei Geräte)

Am Tischgerät gibt es nur, was die Figuren tun: bewegen, Blickrichtung, Erkunden, gezielte Linie, kämpfen und die Umgebung nutzen (Türen, Brücken, Bäume, Wände, Gefährte). Aufdecken, Nebel, Wetter, Kartenwahl und automatische Sicht bleiben beim Spielleiter.

1. Spielleiter (z. B. Windows-Browser): **Online → Spiel öffnen**. Es erscheint ein Code mit 5 Zeichen.
2. Gerät in der Tischmitte (iPad): **Online → Code eingeben → Verbinden**. Es zeigt nur die Spieleransicht.

- Änderungen und Animationen laufen in beide Richtungen. Die Karte liegt beim Spielleiter; das iPad überschreibt keine eigenen Karten.
- Jedes Gerät zeigt seine eigene Ebene. Am Tischgerät wechselt man über die Spielerknöpfe rechts oder beim Benutzen einer Treppe.
- Braucht Internet: Den Verbindungsaufbau übernimmt der kostenlose Server von [PeerJS](https://peerjs.com) (ohne Konto, ohne Garantie auf Erreichbarkeit). Bibliothek liegt in `js/vendor/` (MIT-Lizenz).
- Der Tab des Spielleiters muss geöffnet bleiben.

## Mehrere Kämpfe und Nebel-Rechteck

- **Kampf starten / Neuer Kampf** (nur Spielleiter): Figuren antippen, die mitkämpfen, oder „Alle sichtbaren“ wählen. Jeder Kampf hat eigene Reihenfolge und Runden.
- Bei mehreren Kämpfen schalten die Knöpfe **Kampf 1, Kampf 2 …** um, auf jedem Gerät für sich.
- Figuren ohne Kampf bewegen sich währenddessen ohne Bewegungsgrenze.
- Das **Rechteck** beim Entdecken kann Aufdecken, Schemenhaft, Bekannt oder Verdecken.

## Falltür und Geheimtür mit Ziel

- Zielebene beim Bauen wählen („Falltür nach“ bzw. „Führt zu“) oder später: Werkzeug Hand, Objekt antippen.
- **Falltür** (Falle mit Ziel): Spielerfiguren fallen beim Betreten auf dasselbe Feld der Zielebene (ist es belegt, auf das nächste freie). Eine schon entdeckte Falltür löst nur aus, wenn der Zug darauf endet.
- **Geheimtür mit Ziel**: Offen funktioniert sie wie eine Treppe, mit Rückfrage.

## Zugleiste der Heldenschmiede (ab v78, Heldenschmiede ab v70)

- Verbundene Handys zeigen Runde, wer am Zug ist und die Restbewegung. Beginnt der eigene Zug, ist die Zugleiste von selbst wieder frei. Verborgene Gegner erscheinen nur als „Gegner“.
- Der Spielleiter sieht unten neben *Am Zug*, ob Aktion, Bonusaktion und Reaktion schon benutzt sind.
- *Zug beenden* auf dem Handy meldet sich beim Spielleiter; weiter geht es erst, wenn er auf *Nächster Zug* tippt.
- Nachrichten: Karte → Handy `zug` {r, id, d, w, b}, Handy → Karte `zugEnde`, dazu `tu` in `held`.

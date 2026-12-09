# Migrationsbericht radius-ernaehrung.ch (Wix → statische Website)

Stand: 9. Dezember 2026

Die Website ist komplett als statisches HTML/CSS/JS nachgebaut und läuft auf jedem Webhoster mit Apache und PHP (PHP nur für das Kontaktformular). Sie enthält **keine** Verweise mehr auf Wix (wixstatic, parastorage, wix.com, filesusr): Die Suche über alle Website-Dateien ergab keinen Treffer.

## Kurzfassung

- **Umfang:** Alle 11 Seiten sind gebaut, dazu Danke-Seite, 404-Seite und Einwilligungsseite (Datenschutzvereinbarung mit Unterschrift und PDF).
- **Tests:**
  - W3C-valide (HTML und CSS).
  - Lighthouse: Performance 97–100, Barrierefreiheit 90–96, Best Practices und SEO je 100.
  - Keine kaputten Links, keine Wix-Verweise.
  - Kontaktformular mit Mailpit getestet (Kapitel 6).
- **Nicht getestet:** Die `.htaccess`, weil lokal kein Apache läuft. Nach dem Upload prüfen (Kapitel 10, Schritt 4).
- **Wichtigste Abweichungen:**
  - Freie Ersatzschriften.
  - Eigene Fotos statt Wix-Stockfotos.
  - Eigene Icons.
  - Karte (OpenStreetMap) und Video laden erst nach Klick.
  - `/datenschutzvereinbarung` bleibt eine eigene Seite.
- **Offene Punkte:** Kapitel 9 (Fotos und Nutzungsrechte bestätigen, LinkedIn-Link von Melinda Wessner, Datenschutz Abschnitt 8, SMTP-Zugang).
- **Hosting:** Kapitel 10 (eigener Hoster) bzw. Kapitel 11 (GitHub Pages).

---

## 1. Was hochgeladen wird – und was nicht

**Hochladen (Inhalt des Web-Roots):**

```
index.html  ueber-uns.html  zuweisende.html  angebot.html  radius-care.html
standort-wauwil.html  standort-menziken.html  webinare.html  partnerschaften.html
impressum.html  datenschutz.html  datenschutzvereinbarung.html  danke.html  404.html
favicon.ico  site.webmanifest  sitemap.xml  robots.txt  .htaccess
assets/   (css, js, img, fonts, docs, php)
```

**Nicht hochladen** (nur für die Entwicklung):
`_dev/`, `_referenz/`, `originals/`, `.gstack/`, `MIGRATION-BERICHT.md`.
Die `.htaccess` sperrt diese Ordner zusätzlich, falls sie doch einmal auf dem Server landen.

Seiten ändern: Die Quelltexte liegen in `_dev/pages/*.html`. Nach einer Änderung `python _dev/build.py` ausführen. Das Skript erzeugt alle Seiten mit identischem Header, Menü und Footer und schreibt `sitemap.xml` und `robots.txt` neu. Neue Bilder in `_dev/images_manifest.py` eintragen und `python _dev/build_images.py` ausführen.

---

## 2. Seiten und Weiterleitungen

| Neue Datei | Alte Wix-Adresse | Bemerkung |
|---|---|---|
| index.html | / | |
| ueber-uns.html | /team-1 | inkl. beider Lebenslauf-Popups |
| zuweisende.html | /about-6 | Verordnungsformulare lokal in `assets/docs/` |
| angebot.html | /services-4 | Kontaktformular unter `#kontakt` |
| radius-care.html | /team-3 | |
| standort-wauwil.html | /contact-5 | |
| standort-menziken.html | /kopie-von-standort-wauwil | |
| webinare.html | /about-5 | |
| partnerschaften.html | /kopie-von-zuweisende | |
| impressum.html | /general-5 | |
| datenschutz.html | /kopie-von-impressum | Text Version 10/25 |
| datenschutzvereinbarung.html | /datenschutzvereinbarung | Einwilligung mit Unterschrift + PDF (siehe 4.6) |
| danke.html | /angebotkontaktformular | Dankesseite nach dem Formular (ohne JavaScript) |
| 404.html | – | Fehlerseite im Design der Website |

Die `.htaccess` enthält zusätzlich:

- HTTPS **und** www in einem einzigen 301-Sprung, z. B. `http://radius-ernaehrung.ch/x` → `https://www.radius-ernaehrung.ch/x`.
- Nicht übernommene Wix-Reste werden umgeleitet:
  - Blog, `post/*`, `menus`, `home` (Social Media) und `search` → Startseite.
  - `service-page/*`, `book-online`, `booking-calendar`, `booking-form`, `thank-you-page`, `checkout` und `cart` → `angebot.html#kontakt`.
- Sicherheits-Header (CSP, HSTS, nosniff …), Komprimierung und Caching.
- `ErrorDocument 404 /404.html`.

---

## 3. Was 1:1 übernommen wurde

- **Alle Texte wörtlich**, inklusive Schreibweisen des Originals (z. B. «Bio-Impendanz-Analyse», «detailiertes», «ect», «Freund*innen»).
- **Titel und Meta-Beschreibungen** von den Originalseiten. Ausnahme: Webinare hatte keine Beschreibung; dort steht der erste Satz der Seite.
- **Layout, Farben, Abstände und Schriftgrössen** sind aus der Live-Seite vermessen:
  - Desktop: 980-px-Raster.
  - Tablet: proportional skaliert.
  - Handy: eigenes 320-px-Layout wie bei Wix.

  Abweichungen liegen bei wenigen Pixeln.
- **Menü:** Auf dem Desktop eine Schublade von rechts, auf dem Handy ein Vollbild-Menü, beide wie im Original. Bedienbar mit Tastatur und Esc.
- **Header und Footer** sind auf allen Seiten gleich.
- **Buttons:** Alle «Termin buchen»-Buttons führen zu `angebot.html#kontakt`.
- **Kontakt-Links:** Telefonnummern sind als `tel:` verlinkt, E-Mail-Adressen als `mailto:` (mit Betreff, wo das Original einen hatte).
- **Lebensläufe** von Jolanda Arnold und Melinda Wessner als Popup (`<dialog>`).
- **Kontaktformular** mit denselben Feldern wie live: Vorname*, Nachname*, Geburtsdatum* (Tag/Monat/Jahr), Telefon* (+41 vorgewählt), Email*, Standort, 7 Beratungsformen, ärztliche Verordnung (Ja/Nein), Beratungsthema, «Senden».

---

## 4. Abweichungen und Gründe

1. **Schriften** (die Wix-Schriften sind über Wix lizenziert und dürfen nicht mitgenommen werden). Ersatz durch freie Schriften (SIL Open Font License), lokal als WOFF2 in `assets/fonts/`, keine Google Fonts:

   | Original (Wix) | Ersatz | Hinweis |
   |---|---|---|
   | Helvetica W01 Light/Roman | **Geist** | Laufweite gemessen fast identisch (±1 %). Auf Apple-Geräten wird zuerst die vorinstallierte Helvetica Neue verwendet. |
   | Futura LT W01 Book (Formulartitel) | **Jost** | |
   | Proxima Nova (Handy-Menü) | **Figtree** | |

   Wer die Originalschriften will, muss Webfont-Lizenzen kaufen (z. B. bei Monotype/MyFonts) und sie in `assets/css/style.css` (`@font-face`) eintragen.
2. **Wix-Stockfotos ersetzt** (Lizenz gilt nur auf Wix). Die Auswahl aus Ihren eigenen Bildern finden Sie unter Punkt 5. **Bitte prüfen und mir sagen, falls Sie andere Bilder möchten.**
3. **Wix-Symbole auf «RADIUS Care»** (Q&A, Flasche, Schüssel, Schulung, Kochmütze) durch eigene, ähnlich gezeichnete Linien-Icons (SVG) ersetzt. Grund: Die Wix-Vektorgrafiken dürfen ausserhalb von Wix nicht verwendet werden. Auch das Hand-mit-Herz-Symbol auf «Angebot» ist neu gezeichnet.
4. **Google Maps auf den Standortseiten** ersetzt durch eine Karte von **OpenStreetMap**. Sie lädt erst nach einem Klick auf «Karte anzeigen»; vorher werden keine Daten an Dritte übertragen. Die Karte ist auf die gleiche Adresse zentriert. Daneben gibt es einen Link «Karte in neuem Fenster öffnen».
5. **YouTube-Video auf «Webinare»** («Mangelernährung erkennen und therapieren», ID `vdazYyq1Yrc`) lädt ebenfalls erst nach Klick, über `youtube-nocookie.com`.
6. **Datenschutzvereinbarung (Einwilligung mit Unterschrift).** Auf Wix war das ein iframe auf `rogerulrich.github.io/radius/datenschutzvereinbarung.html`. Es ist jetzt eine eigene Seite im Website-Design. Die PDF-Bibliotheken (html2canvas, jsPDF, MIT-Lizenz) liegen lokal in `assets/js/vendor/` statt auf einem CDN.
   - Funktion getestet: Name, Geburtsdatum und Unterschrift eingeben, dann wird das PDF im Browser erzeugt. Es werden keine Daten an den Server gesendet.
   - Diese Seite ist von Suchmaschinen ausgenommen (noindex).
   - **Abweichung von der früheren Abmachung:** `/datenschutzvereinbarung` leitet auf diese Seite weiter statt auf `datenschutz.html`, damit der Link für Klientinnen und Klienten weiter funktioniert.
7. **Webinare, unterer Abschnitt.** Auf der Live-Seite ist der Text links abgeschnitten (Layoutfehler bei Wix). Hier ist er korrekt dargestellt.
8. **Popups, die nirgends geöffnet werden**, wurden nicht übernommen: «Mangelernährung», «Angebot im Aufbau» und «Side Cart». Sie sind in Wix angelegt, aber mit keinem Button verknüpft. `/copy-of-angebot-im-aufbau` lieferte schon auf Wix einen 404 und leitet jetzt auf das Angebot.
9. **Blog, Menüs und Online-Buchung** (passwortgeschützte Wix-Vorlagen, englische Beispieltexte) wurden nicht übernommen, sondern weitergeleitet (siehe Kapitel 2).
10. **Kontaktformular, Ergänzungen:**
    - Pflicht-Checkbox Datenschutz mit Link.
    - Unsichtbarer Spam-Schutz.
    - Fehlermeldungen auf Deutsch direkt am Feld.
11. **Ländervorwahl:** Auswahl CH/DE/AT/LI/FR/IT als Text statt Wix-Flaggenbild.

---

## 5. Bildquellen

Alle Bilder liegen als WebP und JPG (bzw. PNG bei Transparenz) in 1×- und 2×-Grösse vor, höchstens 2000 px breit. Alle sind lazy geladen und haben Alt-Text, Breite und Höhe.

| Verwendung | Quelle |
|---|---|
| Logo | originals/_edited.png |
| Startseite Hero (Desktop / Handy) | originals/55JRU_7188_edited.jpg / …_edited_edited_edited.jpg |
| Startseite Frühstück | originals/breakfast-1663295_960_720.jpg |
| Über uns Hero | originals/healthy.jpg |
| Jolanda Arnold / Melinda Wessner | originals/35JRU_7089.jpg / 39JRU_7118.jpg |
| Zuweisende Hero | originals/55JRU_7188_edited_edited.jpg |
| SVDE-Label | originals/svde_label_d_rgb_.jpg |
| Zuweisende Team | originals/61JRU_7206.jpg |
| Angebot: Erstberatung | **neu:** originals/1JRU_6824.jpg (statt Wix-Bild «Young Businesswomen») |
| Angebot: Folgeberatung 45 min | originals/two women taking … pens_edited.jpg (wie Original, Unsplash) |
| Angebot: Folgeberatung 30 min | **neu:** originals/53JRU_7179.jpg (statt Wix-Stock «Tablet mit Grafiken») |
| Angebot: Telefonische Beratung | **neu:** originals/33JRU_7086.jpg (statt Wix-Stock «Hotline Consultant») |
| Angebot: BIA-Messung | **neu:** originals/23JRU_7027.jpg (statt Shutterstock-Bild, über Wix gekauft; gerne später durch ein Foto einer echten BIA-Messung ersetzen) |
| Angebot: Schulungen & Vorträge | **neu:** originals/43JRU_7147.jpg (statt Wix-Stock «Vortrag») |
| Angebot: Ernährungstherapie | **neu:** originals/hands.jpg (statt Wix-Stock «älterer Mann») |
| Angebot: Webinare + Webinare-Seite | **neu:** originals/breakfast_sweet.jpg (statt Wix-Stock «Laptop») |
| RADIUS Care | **neu:** originals/nutritional-supplement.jpg (statt Wix-Stock «Pflegerin mit Tablett») |
| Standorte Wauwil / Menziken | **neu:** originals/59JRU_7200.jpg (statt «Reception», wahrscheinlich Wix-Bild) |
| Partnerschaften Hero | originals/41JRU_7144.jpg |
| PFGM-Logo | originals/PFGM_Logo_farbig.jpg (CMYK → RGB umgewandelt) |
| Favicon, App-Icons | aus originals/favicon-32x32.png bzw. dem Logo |
| og-image.jpg (Vorschau beim Teilen) | aus originals/55JRU_7188_edited.jpg |

**Von Wix heruntergeladen** (lag nicht in originals/):

- Die beiden Verordnungsformulare (Word) → `assets/docs/Verordnungsformular-Wauwil.docx` und `-Menziken.docx`.

**Hinweise zu Lizenzen:**

Herkunft geprüft am 9.12.2026 per Wix-Medien-ID und Rückwärts-Bildersuche (Yandex):

| Bild | Herkunft | Status |
|---|---|---|
| Fotos aus dem Shooting (`…JRU_…`), Logo, SVDE-Label | eigene Uploads | ✅ frei |
| breakfast-1663295_960_720.jpg | Pixabay | ✅ frei |
| healthy.jpg (Über uns) | Pixabay | ✅ frei |
| nutritional-supplement.jpg (RADIUS Care) | Pexels | ✅ frei |
| «two women … holding pens» (Folgeberatung 45) | Unsplash | ✅ frei |
| **BIA-Bild** («Close up of Athlete's Body Composition Analysis …») | **Shutterstock**, über Wix gekauft | ❌ Wix-Lizenz gilt nur auf Wix → **ersetzt** |
| **Erstberatung** (chrome_jjEzxeXbCI.png = Wix-Datei «Young Businesswomen_edited») | **Bildagentur** (Treffer auf Alamy), Name im Stil der Wix-Bibliothek | ❌ sehr wahrscheinlich Wix-Bild → **ersetzt** |
| Reception_edited (Standorte), Receptionist_edited (Telefonische Beratung) | keine Quelle gefunden; wird auf vielen fremden Websites verwendet; Name im Stil der Wix-Bibliothek | ⚠️ wahrscheinlich Wix-Bild → **ersetzt** |
| hands.jpg (Ernährungstherapie), breakfast_sweet.jpg (Webinare) | Pixabay (Treffer «Foto: Pixabay» bzw. «Frühstück Waffeln Obst – Kostenloses Foto auf Pixabay») | ✅ frei |
| *Nicht verwendet:* aepfel, beetroot, brot, cherry, chia | Pixabay | ✅ frei |
| *Nicht verwendet:* food-1146822_1280 | Dateiname im Pixabay-Format (Bild-Nr. 1146822), Suche ohne Quellenangabe | ✅ sehr wahrscheinlich frei |
| *Nicht verwendet:* carrot, feigen | keine Quelle gefunden, vielfach im Netz, Bildgrösse typisch für Pixabay | ⚠️ wahrscheinlich frei, nicht bestätigt |
| *Nicht verwendet:* Jolanda PF, external-file_edited (Logo), Farbwelt.bmp, IMG_5414_edited (graue Fläche) | eigene Dateien | ✅ frei (nicht hochgeladen) |
| *Gelöscht:* BIA-Bild, chrome_jjEzxeXbCI, Reception_edited, Receptionist_edited, 12 Wix-Vorlagenbilder (inject-…) | Wix/Shutterstock | lokal entfernt |
| Meeting Room, Hotline Consultant, Medical Consultation, Business Meeting, «A man looking …», Webinar- und Care-Bild des Originals | Wix-Bibliothek (Medien-ID `11062b_`) | ❌ bereits ersetzt |

---

## 6. Kontaktformular

### Variante A (umgesetzt): PHP + PHPMailer über SMTP

- **Dateien:** `assets/php/kontakt.php`; PHPMailer 7.5.0 in `assets/php/PHPMailer/`.
- **Konfiguration:** Vorlage `assets/php/config.sample.php`.
- **Gesucht wird in dieser Reihenfolge:**
  1. Umgebungsvariable `RADIUS_CONFIG`.
  2. `radius-config.php` **einen Ordner über dem Web-Root** (empfohlen).
  3. `assets/php/config.php`. Diese Datei ist per `.htaccess` gegen Abruf gesperrt.
- **Spam-Schutz ohne Google:**
  - Honeypot-Feld: Bots erhalten scheinbar «OK», es wird aber keine Mail versendet.
  - Mindestens 3 Sekunden zwischen dem Laden der Seite und dem Absenden.
  - Höchstens 10 Anfragen pro Stunde und IP. Gespeichert wird nur ein gesalzener Hash der IP mit Zeitstempeln.
- **Server-seitige Prüfung** aller Felder mit deutschen Meldungen.
- **Schutz vor Header-Injection:** Zeilenumbrüche in der E-Mail-Adresse werden abgelehnt (getestet). Alle Eingaben werden vor der Ausgabe in der Mail escaped.
- **Mail an die Praxis** (HTML + Text, übersichtliche Tabelle):
  - «Antworten» geht direkt an die anfragende Person (Reply-To).
  - Optional geht eine Bestätigungsmail an die Person, **ohne** Gesundheitsangaben.
- **Keine Speicherung der Formulardaten** auf dem Server.
- **Ohne JavaScript:** Nach dem Absenden erscheint `danke.html`, bei Fehlern `angebot.html?fehler=1#kontakt` mit Fehlermeldung.

**Lokal getestet mit Mailpit:**

| Test | Ergebnis |
|---|---|
| Leeres Formular | 9 Feldfehler, keine Mail |
| Ungültige E-Mail | Fehler am Feld «Email» |
| Zu schnell abgeschickt (< 3 s) | abgewiesen |
| Honeypot ausgefüllt | «OK», aber keine Mail |
| Gültige Anfrage | Mail an radius@hin.ch mit Reply-To + Bestätigungsmail |
| Header-Injection in E-Mail-Feld | abgewiesen |
| Rate-Limit überschritten | HTTP 429 mit Meldung |
| Absenden im Browser (JavaScript) | Erfolgsmeldung im Design der Website, Formular geleert |

Auch ohne die PHP-Erweiterung mbstring läuft das Skript.

### Variante B: Formulardienst statt eigenem PHP

Falls Ihr Hoster kein PHP/SMTP anbietet:

1. Einen Formulardienst mit **Datenhaltung in der EU/Schweiz** wählen und einen Auftragsverarbeitungsvertrag abschliessen. Beispiele: Jotform mit EU-Rechenzentrum (eu.jotform.com), Tally (Firma in Belgien). Wichtig sind Gesundheitsdaten-Tauglichkeit und Verschlüsselung.
2. Im Dienst ein Formular mit denselben Feldern anlegen. Benachrichtigung an radius@hin.ch einrichten und **automatisches Löschen der Einsendungen** aktivieren (sonst werden Gesundheitsdaten beim Anbieter gespeichert).
3. Die Ziel-URL des Dienstes (Endpoint) kopieren.
4. In `_dev/pages/angebot.html` beim `<form>` das `action="assets/php/kontakt.php"` durch die URL des Dienstes ersetzen.
5. Die Feldnamen gemäss Anleitung des Dienstes anpassen und `python _dev/build.py` ausführen.
6. Die Datenschutzerklärung ergänzen: Name, Sitz und Zweck des Dienstes.
7. In der `.htaccess` die Adresse des Dienstes bei `form-action` im Content-Security-Policy-Header ergänzen.

---

## 7. Datenschutzerklärung – was Sie anpassen müssen

`datenschutz.html` enthält die Abschnitte 1–7 der «Datenschutzerklärung Version 10/25» wörtlich. Neu ist **Abschnitt 8 «Datenschutz auf dieser Website»**. Er ist auf der Seite **gelb hinterlegt und gestrichelt umrandet**, bis Sie ihn geprüft haben.

Bitte prüfen bzw. ausfüllen:

1. **Hosting:** `[NAME DES HOSTERS, Land]` und `[ANZAHL]` Tage Aufbewahrung der Server-Logs. Die Werte stehen beim Hoster.
2. **Kontaktformular:** `[ANBIETER]` des E-Mail-Servers (SMTP), z. B. Ihr Hoster oder HIN. Dazu ein Hinweis zu radius@hin.ch: Die Formular-Mail läuft vom Webserver zu HIN. Klären Sie mit HIN, ob diese Mails verschlüsselt ankommen. Bei normalem SMTP ist das Transportverschlüsselung, keine Ende-zu-Ende-Verschlüsselung.
3. **Karten (OpenStreetMap) und Video (YouTube):** Laden erst nach Klick. Der Text ist vorformuliert.
4. **Keine Cookies, keine Statistik, Schriften lokal:** trifft so zu, solange Sie nichts ergänzen.
5. **Abschnitt 3 nennt «ASANA Spital Menziken».** Die Website spricht sonst überall vom «Gesundheitszentrum Menziken». Bitte vereinheitlichen, falls nötig.
6. **Nach der Prüfung** in `_dev/pages/datenschutz.html` die Klasse `anpassen` entfernen (Suche nach `anpassen`) und `python _dev/build.py` ausführen.

Den Text habe ich nach bestem Wissen formuliert. Er ersetzt keine Rechtsberatung (revDSG).

---

## 8. Tests

| Test | Ergebnis |
|---|---|
| Visueller Vergleich Desktop 1440 px und Handy (320/390 px), alle Seiten | Bis auf wenige Pixel deckungsgleich (Screenshots in `_dev/shots/cmp-*.png`) |
| Link-Check aller 14 Seiten (Links, Bilder, srcset, Anker) | keine kaputten Links |
| Externe Links | alle erreichbar (LinkedIn blockiert automatische Abfragen, im Browser ok) |
| Suche nach wixstatic / parastorage / wix.com | keine Treffer in der Website |
| W3C HTML-Validator | alle 14 Seiten ohne Fehler |
| W3C CSS-Validator | 0 Fehler |
| Lighthouse Startseite (Handy / Desktop) | Performance 98 / 100, Barrierefreiheit 90 / 95, Best Practices 100, SEO 100 |
| Lighthouse Angebot (Handy / Desktop) | 98 / 100, 96 / 96, 100, 100 |
| Lighthouse Über uns (Handy / Desktop) | 97 / 100, 95 / 95, 100, 100 |
| Formular mit Mailpit | siehe Kapitel 6 |

**Abzüge bei der Barrierefreiheit:**

- Einige Farbkombinationen haben zu wenig Kontrast (z. B. Schiefer auf Salbei im Footer, Text auf den Lebenslauf-Buttons). Das sind die Originalfarben; ich habe sie für den 1:1-Nachbau nicht verändert.
- Die Links im Footer sind auf dem Handy etwas klein.

Wenn gewünscht, verbessere ich beides mit minimal angepassten Farbtönen.

**Nicht lokal testbar:** Die `.htaccess` (lokal läuft PHPs eingebauter Server ohne Apache). Sie muss nach dem Upload kurz geprüft werden, siehe Kapitel 10, Schritt 4.

---

## 9. Offene Punkte für Sie

1. **Bildauswahl Angebot / RADIUS Care / Webinare bestätigen** (Kapitel 5).
2. **LinkedIn Melinda Wessner:** Im Original ist nur `https://www.linkedin.com` verlinkt, kein Profil. Bitte die Profil-Adresse nennen oder den Button entfernen lassen.
3. **Datenschutz Abschnitt 8** ausfüllen (Kapitel 7).
4. **SMTP-Zugangsdaten** in die Konfigurationsdatei eintragen (Kapitel 10, Schritt 2).
5. **Nutzungsrechte** für hands.jpg, breakfast_sweet.jpg und nutritional-supplement.jpg bestätigen.
6. Optional: Kontraste für bessere Barrierefreiheit anpassen.

---

## 10. Umzug Schritt für Schritt

**Wichtig:** Das Wix-Abo erst kündigen, wenn alles auf dem neuen Hoster läuft (Schritt 8).

1. **Hosting bestellen**, z. B. bei einem Schweizer Anbieter wie Infomaniak, Hostpoint oder cyon. Benötigt werden Apache mit `.htaccess` (mod_rewrite, mod_headers), PHP ≥ 8.1 und ein SMTP-Postfach oder Relay für `formular@radius-ernaehrung.ch`.
2. **Konfiguration für das Formular:**
   - `assets/php/config.sample.php` kopieren, als `radius-config.php` **eine Ebene über dem Web-Root** ablegen (z. B. neben `public_html/`) und ausfüllen: `smtp_host`, `smtp_port` (587), `smtp_secure` (`tls`), `smtp_user`, `smtp_pass`, `from_email`, `to_email` (radius@hin.ch) und einen zufälligen `rate_limit_salt`.
   - Erlaubt der Hoster keine Dateien ausserhalb des Web-Roots: als `assets/php/config.php` ablegen. Die `.htaccess` sperrt diese Datei.
3. **Dateien hochladen** per SFTP (z. B. FileZilla oder WinSCP; Zugangsdaten vom Hoster) in den Web-Root. Die Liste steht in Kapitel 1. Die versteckte Datei `.htaccess` nicht vergessen (in FileZilla «Versteckte Dateien anzeigen»).
4. **Vor der Domain-Umstellung testen** über die temporäre Adresse des Hosters (oder einen Hosts-Eintrag):
   - Alle Seiten aufrufen.
   - `…/team-1` muss auf `ueber-uns.html` weiterleiten.
   - `…/irgendwas` muss die 404-Seite zeigen.
   - `…/assets/php/config.php` muss «Forbidden» liefern.
5. **SSL-Zertifikat** beim Hoster aktivieren (meist Let's Encrypt, kostenlos) für `radius-ernaehrung.ch` **und** `www.radius-ernaehrung.ch`.
   - Hinweis: Terminiert der Hoster SSL vor Apache (Proxy), kann die HTTPS-Weiterleitung in der `.htaccess` eine Schleife erzeugen. Dann `%{HTTPS}` durch `%{HTTP:X-Forwarded-Proto} !https` ersetzen oder mich fragen.
6. **DNS umstellen.** Dort, wo die Domain verwaltet wird (bei Wix: «Domains»; sonst beim Registrar):
   - **A-Record** für `radius-ernaehrung.ch` auf die IP des neuen Hosters.
   - **CNAME** (oder A-Record) für `www` auf den neuen Hoster.
   - **MX-Records (E-Mail) NICHT verändern oder löschen!** Ebenso SPF/DKIM-TXT-Einträge. Sonst kommen keine E-Mails mehr an. Vorher einen Screenshot aller DNS-Einträge machen.
   - Ist die Domain bei Wix registriert: Entweder nur die DNS-Einträge bei Wix ändern, oder die Domain zu einem Schweizer Registrar transferieren (Transfer-Code bei Wix anfordern). Beim Transfer alle DNS-Einträge (vor allem MX) beim neuen Anbieter vorher identisch anlegen.
   - Die Umstellung wirkt nach Minuten bis etwa 24 Stunden.
7. **Live-Formulartest:** Auf `https://www.radius-ernaehrung.ch/angebot.html#kontakt` eine Testanfrage senden. Die Mail muss bei radius@hin.ch ankommen, «Antworten» muss an die Absender-Adresse gehen, und die Bestätigungsmail muss ankommen. Landet etwas im Spam: beim Hoster SPF/DKIM für den Absender einrichten lassen.
8. **Erst jetzt das Wix-Premium-Abo kündigen.** Die Domain dabei nicht mitkündigen, falls sie bei Wix liegt.
9. **Google Search Console** (search.google.com/search-console):
   - Domain-Property `radius-ernaehrung.ch` hinzufügen (Bestätigung per DNS-TXT-Eintrag).
   - Unter «Sitemaps» `https://www.radius-ernaehrung.ch/sitemap.xml` einreichen.
   - In den folgenden Wochen «Seiten» / «Nicht gefunden (404)» beobachten. Die alten Wix-Adressen leiten per 301 weiter und werden von Google automatisch ersetzt.
10. Optional: Den Google-Unternehmenseintrag und Verzeichniseinträge (local.ch, search.ch) auf die neuen Seitenadressen prüfen.

---

## 11. Alternative: Hosting auf GitHub Pages

**Kurz: ja, aber mit Einschränkungen.** GitHub Pages liefert nur statische Dateien aus.

| Funktion | Auf GitHub Pages |
|---|---|
| Alle Seiten, Bilder, Schriften, Menü, Lebenslauf-Popups | ✅ funktioniert |
| Karte (OpenStreetMap) und Video nach Klick | ✅ funktioniert |
| Datenschutzvereinbarung mit PDF (läuft im Browser) | ✅ funktioniert |
| Eigene Domain www.radius-ernaehrung.ch mit HTTPS | ✅ kostenlos (Einstellungen → Pages → Custom domain, «Enforce HTTPS») |
| `404.html` | ✅ wird automatisch verwendet |
| **Kontaktformular (PHP)** | ❌ **kein PHP**: Variante B (Formulardienst, Kapitel 6) ist nötig |
| **`.htaccess`** | ❌ wird ignoriert, siehe unten |

**Was ohne `.htaccess` wegfällt:**

- Die 301-Weiterleitungen der alten Wix-Adressen (`/team-1` usw.) funktionieren nicht; alte Links und Google-Treffer führen auf die 404-Seite. Ersatz wären kleine Weiterleitungsseiten (z. B. `team-1/index.html` mit `<meta http-equiv="refresh">` + `<link rel="canonical">`). Google akzeptiert das, es ist aber schwächer als ein echter 301.
- Die Sicherheits-Header (CSP usw.) und das Sperren interner Ordner entfallen. Darum dürfen `_dev/`, `_referenz/` und `originals/` dann nicht im veröffentlichten Ordner liegen.

**Weitere Punkte:**

- Im kostenlosen Plan muss das Repository **öffentlich** sein. Alles, was im Repository liegt, ist dann sichtbar.
- Die Website muss unter der **eigenen Domain** laufen, nicht unter `rogerulrich.github.io/radius_web/`. Die 404-Seite verwendet `<base href="/">` und funktioniert nur im Root.
- DNS: `www` als CNAME auf `rogerulrich.github.io`. Für die Domain ohne www vier A-Records auf die GitHub-IP-Adressen (siehe GitHub-Dokumentation «Managing a custom domain»). **MX-Records unverändert lassen.**
- Gesundheitsdaten laufen dann über den Formulardienst. Die Datenschutzerklärung muss GitHub (USA) als Hoster und den Formulardienst nennen.

**Empfehlung:** Für eine Praxis mit Gesundheitsdaten ist ein Schweizer Hoster mit PHP (Kapitel 10) die bessere Wahl: Das Formular läuft ohne Drittanbieter, die Weiterleitungen funktionieren, und die Daten bleiben in der Schweiz. GitHub Pages eignet sich gut als kostenlose Vorschau oder Testumgebung.

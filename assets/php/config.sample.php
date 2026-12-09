<?php
/**
 * Vorlage für die Zugangsdaten des Kontaktformulars.
 *
 * EMPFOHLEN: Diese Datei als "radius-config.php" EINE EBENE ÜBER dem Web-Root
 * ablegen (z. B. /home/benutzer/radius-config.php, wenn die Webseite in
 * /home/benutzer/public_html/ liegt). Dort ist sie per Browser nicht erreichbar.
 *
 * Fallback: als "config.php" in diesem Ordner (assets/php/). Der Zugriff per
 * Browser ist dann durch assets/php/.htaccess gesperrt.
 */
return [
    // SMTP-Server des E-Mail-Anbieters (z. B. Hostpoint: asmtp.mail.hostpoint.ch,
    // Infomaniak: mail.infomaniak.com, Cyon: mail.cyon.ch)
    'smtp_host'   => 'SMTP_HOST',
    'smtp_port'   => 587,          // 587 mit 'tls' (STARTTLS) oder 465 mit 'ssl'
    'smtp_secure' => 'tls',        // 'tls', 'ssl' oder 'none' (nur lokal zum Testen)
    'smtp_user'   => 'SMTP_BENUTZER',
    'smtp_pass'   => 'SMTP_PASSWORT',

    // Absender: muss eine Adresse der eigenen Domain sein (SPF/DKIM), z. B. formular@radius-ernaehrung.ch
    'from_email'  => 'formular@radius-ernaehrung.ch',
    'from_name'   => 'RADIUS Webseite',

    // Empfänger der Anfragen
    'to_email'    => 'radius@hin.ch',
    'to_name'     => 'RADIUS Praxis für Ernährung',

    // Automatische Eingangsbestätigung an die anfragende Person (ohne Gesundheitsangaben)
    'send_confirmation' => true,

    // Beliebige zufällige Zeichenkette (für den IP-Hash des Rate-Limits)
    'rate_limit_salt' => 'BITTE-DURCH-ZUFAELLIGE-ZEICHEN-ERSETZEN',
];

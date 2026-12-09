/* RADIUS Praxis für Ernährung – Seitenlogik (ohne Framework) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- Menü */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    var closeBtn = menu.querySelector('.menu-close');
    var lastFocus = null;

    var open = function () {
      lastFocus = document.activeElement;
      menu.hidden = false;
      // Reflow erzwingen, damit die Einblend-Animation greift
      void menu.offsetWidth;
      menu.classList.add('ist-offen');
      document.body.classList.add('menu-offen');
      toggle.setAttribute('aria-expanded', 'true');
      (menu.querySelector('[aria-current="page"]') || menu.querySelector('a')).focus();
    };
    var close = function () {
      menu.classList.remove('ist-offen');
      document.body.classList.remove('menu-offen');
      toggle.setAttribute('aria-expanded', 'false');
      setTimeout(function () { if (!menu.classList.contains('ist-offen')) menu.hidden = true; }, 400);
      if (lastFocus) lastFocus.focus();
    };

    toggle.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    var overlay = document.querySelector('.menu-overlay');
    if (overlay) overlay.addEventListener('click', close);
    menu.addEventListener('click', function (e) {
      if (e.target === menu) close();
      var a = e.target.closest('a');
      // Anker auf derselben Seite: Menü schliessen
      if (a && a.hash && a.pathname === location.pathname) close();
    });
    document.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('ist-offen')) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var f = menu.querySelectorAll('a, button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  /* ------------------------------------------------- Kontaktformular */
  var form = document.getElementById('kontaktformular');
  if (form) {
    var start = Date.now();
    var meldung = form.querySelector('.f-meldung');
    var knopf = form.querySelector('.f-senden');
    var MSG = {
      vorname: 'Bitte geben Sie Ihren Vornamen ein.',
      nachname: 'Bitte geben Sie Ihren Nachnamen ein.',
      geburtsdatum: 'Bitte geben Sie ein gültiges Geburtsdatum ein.',
      telefon: 'Bitte geben Sie eine gültige Telefonnummer ein.',
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      standort: 'Bitte wählen Sie einen Standort.',
      beratungsform: 'Bitte wählen Sie mindestens eine Beratungsform.',
      verordnung: 'Bitte beantworten Sie diese Frage.',
      datenschutz: 'Bitte bestätigen Sie, dass Sie die Datenschutzerklärung gelesen haben.'
    };
    var val = function (n) { var e = form.elements[n]; return e ? String(e.value || '').trim() : ''; };
    var checked = function (sel) { return form.querySelectorAll(sel + ':checked').length > 0; };

    var pruefen = function () {
      var err = {};
      if (!val('vorname')) err.vorname = MSG.vorname;
      if (!val('nachname')) err.nachname = MSG.nachname;
      var d = +val('geb_tag'), m = +val('geb_monat'), y = +val('geb_jahr');
      var dt = new Date(y, m - 1, d);
      if (!/^\d{1,2}$/.test(val('geb_tag')) || !m || !/^\d{4}$/.test(val('geb_jahr')) || y < 1900 ||
          dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d || dt > new Date()) err.geburtsdatum = MSG.geburtsdatum;
      var tel = val('telefon'), ziffern = tel.replace(/\D/g, '');
      if (!/^[0-9 ()\/.\-]+$/.test(tel) || ziffern.length < 6 || ziffern.length > 15) err.telefon = MSG.telefon;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) err.email = MSG.email;
      if (!checked('[name="standort"]')) err.standort = MSG.standort;
      if (!checked('[name="beratungsform[]"]')) err.beratungsform = MSG.beratungsform;
      if (!checked('[name="verordnung"]')) err.verordnung = MSG.verordnung;
      if (!checked('[name="datenschutz"]')) err.datenschutz = MSG.datenschutz;
      return err;
    };

    var zeigeFehler = function (err) {
      form.querySelectorAll('[data-feld]').forEach(function (feld) {
        var k = feld.getAttribute('data-feld'), p = document.getElementById('e-' + k);
        var ctrls = feld.querySelectorAll('input, select, textarea');
        if (err[k]) {
          feld.classList.add('ist-fehler');
          if (p) { p.textContent = err[k]; p.hidden = false; }
          ctrls.forEach(function (c) { c.setAttribute('aria-invalid', 'true'); if (p) c.setAttribute('aria-describedby', p.id); });
        } else {
          feld.classList.remove('ist-fehler');
          if (p) { p.textContent = ''; p.hidden = true; }
          ctrls.forEach(function (c) { c.removeAttribute('aria-invalid'); });
        }
      });
    };

    var zeigeMeldung = function (text, ok) {
      meldung.textContent = text;
      meldung.classList.toggle('ist-ok', !!ok);
      meldung.hidden = false;
      meldung.setAttribute('tabindex', '-1');
      meldung.focus();
    };

    // Fehler beim erneuten Ändern laufend nachführen
    form.addEventListener('change', function () {
      if (form.querySelector('.ist-fehler')) zeigeFehler(pruefen());
    });

    // Rückfall ohne JavaScript: kontakt.php leitet bei Fehlern auf ?fehler=1 zurück
    if (/[?&]fehler=1/.test(location.search)) {
      zeigeMeldung('Ihre Nachricht konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben oder rufen Sie uns an: 041 980 55 55.', false);
    }

    form.addEventListener('submit', function (e) {
      form.elements._elapsed.value = String(Date.now() - start);
      var err = pruefen();
      zeigeFehler(err);
      var keys = Object.keys(err);
      if (keys.length) {
        e.preventDefault();
        meldung.hidden = true;
        var erstes = form.querySelector('.ist-fehler input, .ist-fehler select');
        if (erstes) erstes.focus();
        return;
      }
      if (!window.fetch || !window.FormData) return;   // normaler Versand
      e.preventDefault();
      knopf.disabled = true;
      knopf.textContent = 'Wird gesendet …';
      fetch(form.action, {
        method: 'POST', body: new FormData(form),
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' }
      }).then(function (r) {
        return r.json().catch(function () { return { ok: false }; });
      }).then(function (res) {
        if (res.ok) {
          form.reset();
          start = Date.now();
          zeigeFehler({});
          zeigeMeldung(res.message || 'Vielen Dank für Ihre Kontaktaufnahme. Wir werden uns schnellstmöglich mit Ihnen in Verbindung setzen.', true);
        } else {
          if (res.errors) zeigeFehler(res.errors);
          zeigeMeldung(res.message || 'Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut oder rufen Sie uns an: 041 980 55 55.', false);
        }
      }).catch(function () {
        zeigeMeldung('Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut oder rufen Sie uns an: 041 980 55 55.', false);
      }).then(function () {
        knopf.disabled = false;
        knopf.textContent = 'Senden';
      });
    });
  }

  /* ------------------------------------------------- Karte erst nach Klick laden */
  document.querySelectorAll('.karte[data-karte]').forEach(function (k) {
    var b = k.querySelector('button');
    if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = k.getAttribute('data-karte');
      f.title = 'Karte (OpenStreetMap)';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer';
      k.innerHTML = '';
      k.appendChild(f);
    });
  });

  /* ------------------------------------------------- YouTube erst nach Klick laden */
  document.querySelectorAll('.video[data-youtube]').forEach(function (v) {
    var b = v.querySelector('.video-play');
    if (!b) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.getAttribute('data-youtube')) + '?autoplay=1&rel=0';
      f.title = v.getAttribute('data-titel') || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      v.innerHTML = '';
      v.appendChild(f);
    });
  });

  /* ------------------------------------------------- Popups (Lightboxen) */
  var openDialog = function (dlg, opener) {
    if (!dlg || typeof dlg.showModal !== 'function') return;
    dlg._opener = opener || null;
    dlg.showModal();
    document.body.classList.add('dialog-offen');
  };
  document.querySelectorAll('[data-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openDialog(document.getElementById(btn.getAttribute('data-dialog')), btn);
    });
  });
  document.querySelectorAll('dialog.lightbox').forEach(function (dlg) {
    dlg.addEventListener('close', function () {
      document.body.classList.remove('dialog-offen');
      if (dlg._opener) dlg._opener.focus();
    });
    // Klick neben das Popup schliesst es
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    var c = dlg.querySelector('.lightbox-close');
    if (c) c.addEventListener('click', function () { dlg.close(); });
  });
})();

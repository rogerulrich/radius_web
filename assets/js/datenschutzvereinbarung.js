/* Einwilligung Datenschutz: Unterschrift + PDF (läuft komplett im Browser, keine Datenübertragung). */
(function () {
    // ---------- Helpers ----------
    const pad2 = (n) => String(n).padStart(2, '0');
    const safeFilePart = (s) =>
      (s || '')
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^\wäöüÄÖÜß-]/g, '')
        .slice(0, 60) || 'Patient';

    function formatLocalCH(d) {
      const date = `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}`;
      const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
      return `${date} ${time}`;
    }
    function formatUTC(d) {
      const y = d.getUTCFullYear();
      const m = pad2(d.getUTCMonth()+1);
      const day = pad2(d.getUTCDate());
      const hh = pad2(d.getUTCHours());
      const mm = pad2(d.getUTCMinutes());
      return `${y}-${m}-${day} ${hh}:${mm} UTC`;
    }
    function isoDate(d) {
      const y = d.getFullYear();
      const m = pad2(d.getMonth()+1);
      const day = pad2(d.getDate());
      return `${y}-${m}-${day}`;
    }
    function formatBirthForPrint(iso) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
      if (!m) return "—";
      return `${m[3]}.${m[2]}.${m[1]}`;
    }

    // ---------- Auto-Date (nur Datum) ----------
    (function setAutoDate() {
      const el = document.getElementById('autoDate');
      const now = new Date();
      el.textContent = `${pad2(now.getDate())}.${pad2(now.getMonth()+1)}.${now.getFullYear()}`;
    })();

    // ---------- Elements ----------
    const canvas = document.getElementById('sigCanvas');
    const sigBox = document.getElementById('sigBox');
    const btnDownload = document.getElementById('btnDownload');
    const btnClearSig = document.getElementById('btnClearSig');
    const sigHint = document.getElementById('sigHint');
    const statusEl = document.getElementById('status');
    const timestampEl = document.getElementById('signTimestamp');

    const nameInput = document.getElementById('patientName');
    const nameError = document.getElementById('nameError');
    const patientNamePrint = document.getElementById('patientNamePrint');

    const birthInput = document.getElementById('birthDate');
    const birthError = document.getElementById('birthError');
    const birthDatePrint = document.getElementById('birthDatePrint');

    const ctx = canvas.getContext('2d');

    let drawing = false;
    let last = null;
    let hasSignature = false;
    let signatureTimestamp = null;

    // ---------- Required: Name + Birthdate ----------
    function isNameValid() {
      return nameInput.value.trim().length >= 2;
    }
    function isBirthValid() {
      return birthInput.value && birthInput.value.trim().length > 0;
    }

    function syncPatientPrint() {
      const v = nameInput.value.trim();
      patientNamePrint.textContent = v.length ? v : '—';
    }
    function syncBirthPrint() {
      birthDatePrint.textContent = isBirthValid() ? formatBirthForPrint(birthInput.value) : '—';
    }

    function updateNameUI() {
      const ok = isNameValid();
      nameInput.classList.toggle('required', !ok);
      nameError.style.display = ok ? 'none' : 'block';
    }
    function updateBirthUI() {
      const ok = isBirthValid();
      birthInput.classList.toggle('required', !ok);
      birthError.style.display = ok ? 'none' : 'block';
    }

    // ---------- Signature ----------
    function setTimestampIfNeeded() {
      if (signatureTimestamp) return;
      signatureTimestamp = new Date();
      timestampEl.textContent = `${formatLocalCH(signatureTimestamp)} (Lokal) / ${formatUTC(signatureTimestamp)}`;
    }

    function updateDownloadState() {
      updateNameUI();
      updateBirthUI();
      syncPatientPrint();
      syncBirthPrint();

      const ok = hasSignature && isNameValid() && isBirthValid();
      btnDownload.disabled = !ok;

      if (!hasSignature && (!isNameValid() || !isBirthValid())) {
        sigHint.textContent = 'Bitte Patientenname und Geburtsdatum ausfüllen und unterschreiben, um das PDF herunterladen zu können.';
        sigHint.classList.add('danger');
      } else if (!isNameValid() || !isBirthValid()) {
        sigHint.textContent = 'Bitte Patientenname und Geburtsdatum ausfüllen, um das PDF herunterzuladen.';
        sigHint.classList.add('danger');
      } else if (!hasSignature) {
        sigHint.textContent = 'Bitte unterschreiben, um das PDF herunterladen zu können.';
        sigHint.classList.add('danger');
      } else {
        sigHint.textContent = 'Alle Pflichtfelder erfüllt. PDF-Download ist freigeschaltet.';
        sigHint.classList.remove('danger');
      }
    }

    function setSignatureState(signed) {
      hasSignature = signed;
      sigBox.classList.toggle('required', !signed);
      if (!signed) {
        timestampEl.textContent = '—';
        signatureTimestamp = null;
      }
      updateDownloadState();
    }

    // ---------- Canvas sizing ----------
    function resizeCanvas() {
      const rect = sigBox.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));

      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // ---------- Drawing ----------
    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      last = getPos(e);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const pos = getPos(e);

      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      last = pos;

      setTimestampIfNeeded();
      if (!hasSignature) setSignatureState(true);
    });

    function endDraw(e) {
      drawing = false;
      last = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointercancel', endDraw);
    canvas.addEventListener('pointerleave', () => { drawing = false; last = null; });

    btnClearSig.addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setSignatureState(false);
    });

    // Live validation
    nameInput.addEventListener('input', updateDownloadState);
    birthInput.addEventListener('input', updateDownloadState);
    birthInput.addEventListener('change', updateDownloadState);

    // Initial state
    setSignatureState(false);
    updateDownloadState();

    // ---------- PDF Export ----------
    btnDownload.addEventListener('click', async () => {
      // Extra-Sicherheit: falls Pflichtfelder fehlen -> highlight + focus
      if (!isNameValid()) {
        updateDownloadState();
        nameInput.focus();
        return;
      }
      if (!isBirthValid()) {
        updateDownloadState();
        birthInput.focus();
        return;
      }
      if (!hasSignature) {
        updateDownloadState();
        return;
      }

      btnDownload.disabled = true;
      statusEl.textContent = 'Erstelle PDF…';
      document.body.classList.add('pdf-exporting');

      try {
        const root = document.getElementById('pdfRoot');

        // 1) Haupt-PDF (Screenshot von Header+Inhalt)
        const shot = await html2canvas(root, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: -window.scrollY
        });

        const imgData = shot.toDataURL('image/jpeg', 0.92);

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const imgProps = pdf.getImageProperties(imgData);
        const imgWidth = pageWidth;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = position - pageHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        // 2) Zusätzliche Seite: Unterschrift separat
        const sigDataUrl = canvas.toDataURL('image/png');

        pdf.addPage();
        pdf.setFontSize(16);
        pdf.text('Unterschrift (separat)', 14, 18);

        const patient = safeFilePart(nameInput.value);
        const birth = formatBirthForPrint(birthInput.value);
        const ts = signatureTimestamp ? signatureTimestamp : new Date();

        pdf.setFontSize(11);
        pdf.text(`Patient: ${patient}`, 14, 28);
        pdf.text(`Geburtsdatum: ${birth}`, 14, 34);
        pdf.text(`Zeitstempel: ${formatLocalCH(ts)} (Lokal) / ${formatUTC(ts)}`, 14, 40);

        const sigImgProps = pdf.getImageProperties(sigDataUrl);
        const maxW = pageWidth - 28;
        const maxH = pageHeight - 70;

        let w = maxW;
        let h = (sigImgProps.height * w) / sigImgProps.width;
        if (h > maxH) {
          h = maxH;
          w = (sigImgProps.width * h) / sigImgProps.height;
        }

        const x = (pageWidth - w) / 2;
        const y = 50;

        pdf.addImage(sigDataUrl, 'PNG', x, y, w, h);

        // 3) Dateiname: Patientenname + Geburtsdatum + Datum
        const today = isoDate(new Date());
        const birthIso = (birthInput.value || '').trim(); // YYYY-MM-DD
        pdf.save(`Datenschutzerklaerung_${patient}_${birthIso}_${today}.pdf`);

        statusEl.textContent = '';
      } catch (err) {
        console.error(err);
        statusEl.textContent = 'PDF konnte nicht erstellt werden.';
      } finally {
        document.body.classList.remove('pdf-exporting');
        btnDownload.disabled = !(hasSignature && isNameValid() && isBirthValid());
      }
    });
  
})();

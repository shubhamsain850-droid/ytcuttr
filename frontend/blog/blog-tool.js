(function () {
  function extractYtId(raw) {
    if (!raw) return null;
    const s = raw.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function parseTs(str) {
    const parts = String(str || '').trim().split(':').map(Number);
    if (parts.some(isNaN)) return 0;
    if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
    if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1]);
    if (parts.length === 1) return Math.max(0, parts[0]);
    return 0;
  }

  function fmtTs(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map(n => String(n).padStart(2, '0')).join(':');
  }

  window.btNudge = function (which, delta) {
    const box = document.getElementById('blog-tool-box');
    if (!box) return;
    const sEl = box.querySelector('input[name="start"]');
    const eEl = box.querySelector('input[name="end"]');
    if (!sEl || !eEl) return;
    let s = parseTs(sEl.value);
    let e = parseTs(eEl.value);
    if (which === 'start') {
      s = Math.max(0, s + delta);
      if (s >= e) e = s + 10;
    } else {
      e = Math.max(s + 1, e + delta);
    }
    sEl.value = fmtTs(s);
    eEl.value = fmtTs(e);
    if (box.dataset.previewActive === '1') window.btPreview(which);
  };

  window.btApplyRange = function (startSec, endSec, btn) {
    const box = document.getElementById('blog-tool-box');
    if (!box) return;
    const sEl = box.querySelector('input[name="start"]');
    const eEl = box.querySelector('input[name="end"]');
    if (sEl && typeof startSec === 'number') sEl.value = fmtTs(startSec);
    if (eEl && typeof endSec === 'number') eEl.value = fmtTs(endSec);
    if (btn && btn.parentElement) {
      btn.parentElement.querySelectorAll('.bt-chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
    }
    if (box.dataset.previewActive === '1') window.btPreview('start');
  };

  window.btSwitchMode = function (btn) {
    const box = document.getElementById('blog-tool-box');
    if (!box || !btn) return;
    const form = box.querySelector('form');
    const submitBtn = box.querySelector('.bt-submit-btn');
    const controls = box.querySelector('.bt-controls');
    const presets = box.querySelector('.bt-presets');
    const fmtRow = box.querySelector('.bt-fmt-chips');
    const sEl = box.querySelector('input[name="start"]');
    const eEl = box.querySelector('input[name="end"]');

    if (btn.parentElement) {
      btn.parentElement.querySelectorAll('.bt-mode-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    }

    const action = btn.dataset.action || '/';
    const showTrim = btn.dataset.trim !== '0';
    const showFmt = btn.dataset.fmt === '1';

    if (form) form.setAttribute('action', action);
    if (submitBtn && btn.dataset.cta) submitBtn.innerHTML = btn.dataset.cta;

    if (controls) controls.classList.toggle('is-hidden', !showTrim);
    if (presets) presets.style.display = showTrim ? 'flex' : 'none';
    if (fmtRow) fmtRow.style.display = showFmt ? 'flex' : 'none';

    if (sEl) sEl.disabled = !showTrim;
    if (eEl) eEl.disabled = !showTrim;
  };

  window.btPreview = function (jumpTo) {
    const box = document.getElementById('blog-tool-box');
    if (!box) return;
    const urlInput = box.querySelector('.bt-url-input');
    const errEl = box.querySelector('.bt-err');
    const wrap = box.querySelector('.bt-preview-wrap');
    const frame = wrap ? wrap.querySelector('iframe') : null;
    const vid = extractYtId(urlInput ? urlInput.value : '');
    if (!vid) {
      if (errEl) {
        errEl.textContent = box.dataset.errMsg || 'Paste a valid YouTube URL first to preview.';
        errEl.classList.add('visible');
      }
      if (urlInput) urlInput.focus();
      return;
    }
    if (errEl) errEl.classList.remove('visible');
    const sEl = box.querySelector('input[name="start"]');
    const eEl = box.querySelector('input[name="end"]');
    const sSec = sEl && !sEl.disabled ? parseTs(sEl.value) : 0;
    const eSec = eEl && !eEl.disabled ? parseTs(eEl.value) : 0;
    const seekSec = jumpTo === 'end' ? Math.max(0, eSec - 3) : sSec;
    let src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0&start=${seekSec}`;
    if (eSec > sSec && jumpTo !== 'end') src += `&end=${eSec}`;
    if (frame && wrap) {
      frame.src = src;
      wrap.classList.add('visible');
      box.dataset.previewActive = '1';
    }
  };

  window.btPickChip = function (btn) {
    const parent = btn.parentElement;
    if (!parent) return;
    parent.querySelectorAll('.bt-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const box = document.getElementById('blog-tool-box');
    const hid = box ? box.querySelector('input[name="fmt"]') : null;
    if (hid && btn.dataset.val) hid.value = btn.dataset.val;
  };

  window.btSubmit = function (e) {
    const box = document.getElementById('blog-tool-box');
    if (!box) return true;
    const urlInput = box.querySelector('.bt-url-input');
    const errEl = box.querySelector('.bt-err');
    const vid = extractYtId(urlInput ? urlInput.value : '');
    if (!vid) {
      e.preventDefault();
      if (errEl) {
        errEl.textContent = box.dataset.errMsg || 'Please paste a valid YouTube link.';
        errEl.classList.add('visible');
      }
      if (urlInput) urlInput.focus();
      return false;
    }
    if (errEl) errEl.classList.remove('visible');
    return true;
  };
})();

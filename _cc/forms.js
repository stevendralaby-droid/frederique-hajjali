/* Formulaires du site : même validation et mêmes messages que l'original, envoi vers /api/contact. */
(function () {
  var started = Date.now();
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var FORMS = {
    'Contact form 12': {
      kind: 'contact',
      success: 'Merci, votre demande a bien été envoyée. Je vous recontacte très vite.',
      fields: [
        { id: 'Votre Nom', key: 'nom', required: 'Merci d\'indiquer votre nom' },
        { id: 'Téléphone', key: 'telephone', required: 'Merci d\'indiquer votre numéro de téléphone' },
        { id: 'Votre adresse mail', key: 'email', required: 'Merci d\'indiquer votre adresse e-mail', email: 'Adresse e-mail non valide' },
        { id: 'Age du patient', key: 'age' }
      ]
    },
    'Subscribe form': {
      kind: 'subscribe',
      success: 'Merci, message envoyé avec succès',
      fields: [
        { id: 'Email', key: 'email', required: 'Champ e-mail requis ici', email: 'Merci d\'entrer une adresse e-mail valide' }
      ]
    }
  };

  function inputOf(form, id) {
    var all = form.querySelectorAll('input');
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function errorFor(f, value) {
    if (f.required && !value) return f.required;
    if (f.email && value && !EMAIL_RE.test(value)) return f.email;
    return '';
  }

  function showError(input, msg) {
    var wrap = input.closest('.input');
    var old = wrap && wrap.querySelector('.cc-err');
    if (old) old.remove();
    input.classList.toggle('input__component--error', !!msg);
    if (!msg || !wrap) return;
    var d = document.createElement('div');
    d.className = 'cc-err';
    var p = document.createElement('p');
    p.className = 'input__error-message text-body-2';
    p.setAttribute('data-v-3b08353a', '');
    p.textContent = msg;
    d.appendChild(p);
    wrap.appendChild(d);
  }

  function postMessage(form, state, text) {
    var box = form.parentNode.querySelector(':scope > .cc-submit');
    if (!box) {
      box = document.createElement('div');
      box.className = 'submit-message cc-submit';
      box.setAttribute('data-v-536dc4c9', '');
      box.style.setProperty('--submit-element-border', 'var(--color-gray)');
      form.parentNode.appendChild(box);
    }
    box.innerHTML = '';
    if (state === 'loading') {
      var l = document.createElement('div');
      l.className = 'loader';
      l.setAttribute('data-v-38075d76', '');
      l.style.setProperty('--v0e93075a', 'var(--grid-button-primary-background-color)');
      for (var i = 0; i < 5; i++) {
        var e = document.createElement('div');
        e.className = 'loader__element';
        e.setAttribute('data-v-38075d76', '');
        l.appendChild(e);
      }
      box.appendChild(l);
    } else if (state === 'success') {
      var s = document.createElement('div');
      s.className = 'success-message__heading';
      s.setAttribute('data-v-536dc4c9', '');
      s.textContent = text;
      box.appendChild(s);
    } else {
      var h = document.createElement('div');
      h.className = 'submit-message__heading';
      h.setAttribute('data-v-536dc4c9', '');
      h.textContent = 'Une erreur est survenue';
      var t = document.createElement('div');
      t.textContent = 'Merci de réessayer plus tard, ou de m\'appeler au 06 62 04 35 05.';
      box.appendChild(h);
      box.appendChild(t);
    }
    try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
  }

  function setup(form) {
    var cfg = FORMS[form.getAttribute('name')];
    if (!cfg || form.dataset.ccReady) return;
    form.dataset.ccReady = '1';
    if (getComputedStyle(form.parentNode).position === 'static') form.parentNode.style.position = 'relative';

    var hp = document.createElement('input');
    hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
    form.appendChild(hp);

    var shown = false;
    cfg.fields.forEach(function (f) {
      var el = inputOf(form, f.id);
      if (!el) return;
      if (f.email) { el.setAttribute('inputmode', 'email'); el.setAttribute('autocomplete', 'email'); }
      el.addEventListener('input', function () {
        if (shown) showError(el, errorFor(f, el.value.trim()));
      });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var values = {}, firstBad = null;
      cfg.fields.forEach(function (f) {
        var el = inputOf(form, f.id);
        if (!el) return;
        el.value = el.value.trim();
        values[f.key] = el.value;
        var msg = errorFor(f, el.value);
        showError(el, msg);
        if (msg && !firstBad) firstBad = el;
      });
      shown = true;
      if (firstBad) {
        try { firstBad.closest('.input').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        return;
      }
      form.classList.add('form__control--invisible');
      postMessage(form, 'loading');
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          form: cfg.kind,
          fields: values,
          website: hp.value,
          elapsed: Date.now() - started,
          page: location.pathname
        })
      }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) { postMessage(form, res && res.ok ? 'success' : 'error', cfg.success); })
        .catch(function () { postMessage(form, 'error'); });
    });
  }

  function init() {
    var forms = document.querySelectorAll('form.form__control');
    for (var i = 0; i < forms.length; i++) setup(forms[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

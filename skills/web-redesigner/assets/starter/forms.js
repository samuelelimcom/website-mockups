/* Web Redesigner starter: progressive-enhancement forms. No dependencies.
   Features: accessible inline validation, multi-step, ZIP checker, UTM/gclid capture,
   honeypot + time trap, double-submit protection, dataLayer events, fetch submit.
   The server MUST re-validate everything: this script is a convenience, not security. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const track = (event, detail = {}) => {
    (window.dataLayer = window.dataLayer || []).push({ event, ...detail });
  };
  const MIN_FILL_MS = 3000; // faster than this looks like a bot; server should enforce too

  /* ---------- First-touch attribution (UTM, click ids, landing page) ---------- */
  const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid'];
  function attribution() {
    let stored = {};
    try { stored = JSON.parse(sessionStorage.getItem('wr_attr') || '{}'); } catch (_) { /* storage blocked */ }
    const params = new URLSearchParams(location.search);
    let changed = false;
    ATTR_KEYS.forEach((k) => { if (params.get(k) && !stored[k]) { stored[k] = params.get(k); changed = true; } });
    if (!stored.landing_page) { stored.landing_page = location.pathname; stored.referrer = document.referrer || ''; changed = true; }
    if (changed) { try { sessionStorage.setItem('wr_attr', JSON.stringify(stored)); } catch (_) { /* ignore */ } }
    return stored;
  }

  /* ---------- Validation ---------- */
  let uid = 0;
  const labelOf = (el) => {
    const field = el.closest('.field');
    const l = (el.id && $(`label[for="${CSS.escape(el.id)}"]`)) || (field && ($('.field__label', field) || $('legend', field)));
    if (!l) return 'this field';
    // lower-case words but keep acronyms like ZIP or ID
    return l.textContent.replace('*', '').replace(/\(optional\)/i, '').trim()
      .split(/\s+/).map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase())).join(' ');
  };

  function messageFor(el) {
    const v = el.validity;
    const custom = el.dataset.msg;
    if (custom) return custom;
    if (v.valueMissing) {
      if (el.type === 'checkbox') return 'Please tick the box to continue.';
      if (el.type === 'radio' || el.tagName === 'SELECT') return 'Please choose an option.';
      return `Please enter your ${labelOf(el)}.`;
    }
    if (v.typeMismatch && el.type === 'email') return 'Enter an email like name@example.com.';
    if (v.typeMismatch) return 'That format does not look right.';
    if (v.patternMismatch) return el.title || 'That format does not look right.';
    if (v.tooShort) return `Please use at least ${el.minLength} characters.`;
    if (v.tooLong) return `Please keep it under ${el.maxLength} characters.`;
    return 'Please check this field.';
  }

  function setError(el, msg) {
    const field = el.closest('.field');
    if (!field) return;
    let err = $('.field__error', field);
    if (!err) { err = document.createElement('p'); err.className = 'field__error'; field.appendChild(err); }
    if (!err.id) err.id = `err-${++uid}`;
    const controls = el.type === 'radio' ? $$(`input[type="radio"][name="${CSS.escape(el.name)}"]`, field) : [el];
    field.classList.toggle('is-invalid', Boolean(msg));
    err.textContent = msg || '';
    controls.forEach((c) => {
      if (msg) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', err.id); }
      else { c.removeAttribute('aria-invalid'); }
    });
  }

  function skippable(el) {
    if (el.disabled || el.type === 'hidden' || el.closest('.hp')) return true;
    const hidden = el.closest('[hidden]');
    return Boolean(hidden && !hidden.hasAttribute('data-step')); // a hidden *step* is still validated on final submit
  }

  function validateControl(el) {
    if (skippable(el)) return true;
    let msg = '';
    if (el.type === 'radio') {
      const group = $$(`input[type="radio"][name="${CSS.escape(el.name)}"]`, el.form);
      if (group.some((r) => r.required) && !group.some((r) => r.checked)) msg = messageFor(group[0]);
    } else if (!el.checkValidity()) {
      msg = messageFor(el);
    }
    setError(el, msg);
    return !msg;
  }

  /** Validate every control in scope. Returns the first invalid control or null. */
  function validateScope(scope) {
    let first = null;
    const seenRadio = new Set();
    $$('input, select, textarea', scope).forEach((el) => {
      if (el.type === 'radio') { if (seenRadio.has(el.name)) return; seenRadio.add(el.name); }
      if (!validateControl(el) && !first) first = el;
    });
    return first;
  }

  /* ---------- Form wiring ---------- */
  function initForm(form) {
    const name = form.dataset.form || 'form';
    const startedAt = Date.now();
    const attr = attribution();
    const status = $('[data-status]', form) || (() => {
      const s = document.createElement('div');
      s.className = 'form__status form__status--error'; s.hidden = true;
      s.setAttribute('role', 'alert'); s.setAttribute('data-status', '');
      form.appendChild(s); return s;
    })();
    let started = false;
    let sending = false;

    form.noValidate = true; // we show our own accessible messages

    // Fill hidden attribution inputs by name
    $$('input[data-attr]', form).forEach((i) => { if (attr[i.name] !== undefined) i.value = attr[i.name]; });
    const page = $('input[name="page_url"]', form); if (page) page.value = location.href;

    // Analytics: first interaction and error-on-blur
    form.addEventListener('focusin', () => { if (!started) { started = true; track('form_start', { form_name: name }); } });
    form.addEventListener('focusout', (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || !t.matches('input, select, textarea')) return;
      if (t.type === 'radio' || t.type === 'checkbox') return;
      if (t.value === '' && !t.required) return;
      if (!validateControl(t)) track('form_error', { form_name: name, field: t.name });
    });
    // Clear an error as soon as the user fixes it
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (t.closest && t.closest('.field.is-invalid')) validateControl(t);
    });
    form.addEventListener('change', (e) => {
      const t = e.target;
      if (t.type === 'radio' || t.type === 'checkbox' || t.tagName === 'SELECT') { if (t.closest('.field.is-invalid')) validateControl(t); }
    });

    /* Multi-step */
    const steps = $$('[data-step]', form);
    let current = 0;
    const bar = $('[data-progress-bar]', form);
    const label = $('[data-progress-label]', form);
    const back = $('[data-prev]', form);
    const next = $('[data-next]', form);
    const submitBtn = $('[type="submit"]', form);

    function showStep(i, moveFocus) {
      current = i;
      steps.forEach((s, k) => { s.hidden = k !== i; });
      if (bar) bar.style.width = `${Math.round(((i + 1) / steps.length) * 100)}%`;
      if (label) label.textContent = `Step ${i + 1} of ${steps.length}`;
      if (back) back.hidden = i === 0;
      if (next) next.hidden = i === steps.length - 1;
      if (submitBtn) submitBtn.hidden = i !== steps.length - 1;
      if (moveFocus) {
        const title = $('[data-step-title]', steps[i]);
        if (title) { title.tabIndex = -1; title.focus(); }
      }
      if (moveFocus) track('form_step', { form_name: name, step: i + 1 });
    }
    if (steps.length) {
      showStep(0, false);
      if (next) next.addEventListener('click', () => {
        const bad = validateScope(steps[current]);
        if (bad) { bad.focus(); return; }
        showStep(Math.min(current + 1, steps.length - 1), true);
      });
      if (back) back.addEventListener('click', () => showStep(Math.max(current - 1, 0), true));
      // Enter inside a non-final step should go to the next step, not submit
      form.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < steps.length - 1) { e.preventDefault(); next && next.click(); }
      });
    }

    /* Submit */
    form.addEventListener('submit', async (e) => {
      const endpoint = form.dataset.endpoint || form.getAttribute('action');
      const demo = !endpoint || endpoint === '#';
      e.preventDefault();
      if (sending) return;
      status.hidden = true;

      // Validate all steps in order; jump to the first step with a problem
      let bad = null;
      if (steps.length) {
        for (let i = 0; i < steps.length && !bad; i++) { bad = validateScope(steps[i]); if (bad) showStep(i, false); }
      } else { bad = validateScope(form); }
      if (bad) { bad.focus(); track('form_error', { form_name: name, field: bad.name }); return; }

      // Honeypot: pretend success so bots learn nothing
      const hp = $('.hp input', form);
      if (hp && hp.value) { return succeed(form, name, true); }

      const fd = new FormData(form);
      fd.set('form_name', name);
      fd.set('elapsed_ms', String(Date.now() - startedAt));
      if (Date.now() - startedAt < MIN_FILL_MS) fd.set('too_fast', '1'); // flag only; server decides

      sending = true;
      const label0 = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.setAttribute('aria-busy', 'true'); submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }
      try {
        if (demo) {
          console.info('[forms.js demo mode] Would POST to your endpoint:', Object.fromEntries(fd.entries()));
          await new Promise((r) => setTimeout(r, 700));
        } else {
          const res = await fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        }
        succeed(form, name, false);
      } catch (err) {
        status.textContent = 'Sorry, something went wrong and your details were not sent. Please try again, or call us on the number above.';
        status.hidden = false;
        status.focus && status.focus();
        track('form_error', { form_name: name, field: '_submit' });
      } finally {
        sending = false;
        if (submitBtn) { submitBtn.removeAttribute('aria-busy'); submitBtn.disabled = false; submitBtn.textContent = label0; }
      }
    });
  }

  function succeed(form, name, silent) {
    if (!silent) track('form_submit', { form_name: name });
    const thanks = form.dataset.thanks;
    if (thanks && !silent) { location.assign(thanks); return; }
    // The success panel is either a sibling of the form (swap them) or inside it (hide the other children)
    const sibling = $('[data-success]', form.parentElement);
    const box = form.contains(sibling) ? null : sibling;
    const inner = $('[data-success]', form);
    if (box) {
      form.hidden = true;
      box.hidden = false; box.tabIndex = -1; box.focus();
    } else if (inner) {
      Array.from(form.children).forEach((n) => { if (n !== inner) n.hidden = true; });
      inner.hidden = false; inner.tabIndex = -1; inner.focus();
    }
  }

  /* ---------- ZIP / service-area checker ---------- */
  function initZip(box) {
    const areas = (box.dataset.areas || '').split(',').map((s) => s.trim().toUpperCase().replace(/\s+/g, '')).filter(Boolean);
    const form = $('form', box) || box;
    const input = $('input', box);
    const out = $('[data-zip-result]', box);
    const go = (e) => {
      e.preventDefault();
      const raw = input.value.trim().toUpperCase().replace(/\s+/g, '');
      if (!input.checkValidity() || !raw) { setError(input, 'Enter a valid postal code.'); input.focus(); return; }
      setError(input, '');
      const yes = areas.includes(raw);
      out.hidden = false;
      out.className = `zip__result ${yes ? 'zip__result--yes' : 'zip__result--no'}`;
      out.innerHTML = '';
      const msg = document.createElement('span');
      msg.textContent = yes ? `Good news: we serve ${input.value.trim()}. ` : `We do not list ${input.value.trim()} yet. Call us, as we may still be able to help. `;
      out.appendChild(msg);
      const cta = box.dataset.cta;
      if (cta) {
        const a = document.createElement('a');
        if (cta.startsWith('#')) {
          // Same-page CTA: carry the ZIP into any prefillable field, then follow the anchor
          a.href = cta;
          a.addEventListener('click', () => { $$('input[data-prefill="zip"]').forEach((f) => { f.value = input.value.trim(); }); });
        } else {
          a.href = `${cta}${cta.includes('?') ? '&' : '?'}zip=${encodeURIComponent(input.value.trim())}`;
        }
        a.textContent = yes ? 'Get your free quote' : 'Contact us';
        out.appendChild(a);
      }
      track('zip_check', { result: yes ? 'in_area' : 'out_of_area' });
    };
    form.addEventListener('submit', go);
  }

  /* ---------- Prefill from ?zip=, ?service= ---------- */
  function prefill() {
    const p = new URLSearchParams(location.search);
    $$('input[data-prefill], select[data-prefill]').forEach((el) => {
      const v = p.get(el.dataset.prefill); if (v) el.value = v;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    $$('form[data-form]').forEach(initForm);
    $$('[data-zip-check]').forEach(initZip);
    prefill();
  });
})();

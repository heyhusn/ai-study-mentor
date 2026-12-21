/* AI Study Mentor - functional core layer (added by Muse).
   Original design HTML/CSS untouched; this file wires behaviour.
   Module files register handlers with App.page('Screen.html', fn). */
(function () {
  'use strict';
  var PREFIX = 'asm:';
  var pageName = 'Landing.html'; var pageHandlers = []; var delegated = [];
  var handlers = [];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var store = {
    get: function (k, dflt) { try { var v = localStorage.getItem(PREFIX + k);
      return v === null ? (dflt === undefined ? null : dflt) : JSON.parse(v); }
      catch (e) { return dflt === undefined ? null : dflt; } },
    set: function (k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} }
  };

  function toast(msg, kind) {
    var wrap = $('.asm-toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'asm-toast-wrap';
      wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    var t = document.createElement('div');
    t.className = 'asm-toast' + (kind ? ' asm-toast--' + kind : '');
    t.innerHTML = msg; wrap.appendChild(t);
    setTimeout(function () { t.remove(); }, 4200);
  }

  function modal(html) {
    var ov = document.createElement('div'); ov.className = 'asm-overlay';
    ov.innerHTML = '<div class="asm-dialog" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', onKey);
    var first = $('button,input,select,textarea', ov); if (first) first.focus();
    return { el: ov, close: close };
  }

  function confirmDlg(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var m = modal('<h2>' + esc(opts.title || 'Are you sure?') + '</h2>' +
        (opts.body ? '<p>' + esc(opts.body) + '</p>' : '') +
        '<div class="asm-actions">' +
        '<button type="button" class="sa-btn" data-x="no">' + esc(opts.cancelLabel || 'Cancel') + '</button>' +
        '<button type="button" class="sa-btn ' + (opts.danger ? 'sa-btn-danger' : 'sa-btn-primary') +
        '" data-x="yes">' + esc(opts.confirmLabel || 'Confirm') + '</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        m.close(); resolve(b.getAttribute('data-x') === 'yes');
      });
    });
  }

  /* Navigate to another screen: App.go('02-find-book/Main.html') */
  function go(path) { location.hash = '#/' + String(path).split('/').pop(); }

  function user() { return store.get('user', null); }
  function setUser(u) { store.set('user', u); }
  function fmtPKR(n) { return 'PKR ' + Number(n || 0).toLocaleString('en-PK'); }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }

  function fieldError(input, msg) {
    clearError(input);
    input.classList.add('asm-invalid'); input.setAttribute('aria-invalid', 'true');
    var e = document.createElement('div'); e.className = 'asm-field-error'; e.textContent = msg;
    input.insertAdjacentElement('afterend', e);
    input.addEventListener('input', function () { clearError(input); }, { once: true });
  }
  function clearError(input) {
    input.classList.remove('asm-invalid'); input.removeAttribute('aria-invalid');
    var n = input.nextElementSibling;
    if (n && n.classList.contains('asm-field-error')) n.remove();
  }

  /* Delegated click: App.click('.selector', function(el, ev){}) */
  function click(sel, fn) {
    var listener = function (ev) {
      var el = ev.target.closest(sel); if (el) fn(el, ev);
    };
    delegated.push([listener, false]);
    document.addEventListener('click', listener);
  }
  function txtOf(el) {
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  }
  function labelOfEl(el) {
    return ((el && el.getAttribute('aria-label')) || txtOf(el)).trim();
  }
  function isUrdu() {
    return /^(Ur|PhoneUr)/.test(pageName) ||
      document.documentElement.getAttribute('dir') === 'rtl' ||
      !!$('[dir="rtl"]');
  }

  /* Live search/filter: hide items whose text does not match input value.
     App.filterList(inputEl, itemSelector) */
  function filterList(input, itemSel, emptyEl) {
    if (!input) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      $$(itemSel).forEach(function (it) {
        var hit = !q || it.textContent.toLowerCase().indexOf(q) !== -1;
        it.classList.toggle('asm-hidden', !hit); if (hit) shown++;
      });
      if (emptyEl) emptyEl.classList.toggle('asm-hidden', shown > 0);
    });
  }

  /* Persist any toggle switch (except dark mode) by its label. */
  function persistToggles(scope) {
    $$('.sa-toggle', scope).forEach(function (t) {
      if (t.dataset.asmBound) return; t.dataset.asmBound = '1';
      var label = (t.getAttribute('aria-label') || t.textContent || '').trim();
      if (!label || /dark mode|ڈارک/i.test(label)) return;
      var key = 'toggle:' + pageName + ':' + label;
      var saved = store.get(key, null);
      if (saved !== null) t.setAttribute('aria-checked', String(saved));
      t.addEventListener('click', function () {
        var next = t.getAttribute('aria-checked') !== 'true';
        t.setAttribute('aria-checked', String(next)); store.set(key, next);
      });
    });
  }

  /* Pill / chip single-select groups: .opt, .ch, [data-pill] siblings */
  function pillGroups() {
    click('.opt,.ch', function (el) {
      var parent = el.parentElement; if (!parent) return;
      $$('.opt,.ch', parent).forEach(function (s) {
        if (s.parentElement === parent) {
          s.removeAttribute('data-on'); s.setAttribute('aria-pressed', 'false');
          s.classList.remove('is-on', 'on', 'selected');
        }
      });
      el.setAttribute('data-on', 'true'); el.setAttribute('aria-pressed', 'true');
    });
  }

  /* Generic tabs: [role=tab] within a tablist toggles aria-selected;
     panels with matching data-panel / id are shown when present. */
  function tabs() {
    click('[role="tab"]', function (el) {
      var list = el.closest('[role="tablist"]') || el.parentElement;
      $$('[role="tab"]', list).forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
      el.setAttribute('aria-selected', 'true');
      var target = el.getAttribute('aria-controls') || el.getAttribute('data-target');
      if (target) {
        $$('[data-panel]').forEach(function (p) {
          p.classList.toggle('asm-hidden', p.getAttribute('data-panel') !== target);
        });
      }
    });
  }

  /* Accordions: button[aria-expanded] toggling next panel / aria-controls */
  function accordions() {
    click('button[aria-expanded][aria-controls]', function (el) {
      if (el.classList.contains('menu-btn')) return;
      var panel = document.getElementById(el.getAttribute('aria-controls'));
      if (!panel) return;
      var open = el.getAttribute('aria-expanded') === 'true';
      el.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('asm-hidden', open);
      if (panel.hasAttribute('hidden')) panel.removeAttribute('hidden');
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $$('[data-theme]').forEach(function (el) { el.setAttribute('data-theme', theme); });
  }
  function darkMode() {
    var saved = store.get('theme', null);
    if (saved) applyTheme(saved);
    $$('.sa-toggle').forEach(function (t) {
      if (!/dark mode|ڈارک/i.test(t.getAttribute('aria-label') || '')) return;
      t.setAttribute('aria-checked', String(document.documentElement.getAttribute('data-theme') === 'dark'));
      t.addEventListener('click', function () {
        var dark = document.documentElement.getAttribute('data-theme') !== 'dark';
        applyTheme(dark ? 'dark' : 'light');
        store.set('theme', dark ? 'dark' : 'light');
        $$('.sa-toggle').forEach(function (x) {
          if (/dark mode|ڈارک/i.test(x.getAttribute('aria-label') || ''))
            x.setAttribute('aria-checked', String(dark));
        });
      });
    });
  }

  /* Mobile side menu: .menu-btn opens a drawer cloned from the sidebar
     (the design CSS hides .side on small screens and styles .drawer). */
  function drawer() {
    /* The design ships two menu buttons: .menu-btn (43 screens) and a
       mobile-only "Open menu" button with no .menu-btn class (118
       screens, previously dead), plus a mobile bottom-tab "More"
       button (previously dead on desktop-module screens). Phone/Urdu
       screens are owned by m10-11's dispatcher, so skip those here to
       avoid opening two menus at once. */
    click('.menu-btn,button[aria-label="Open menu"],' +
          'button[aria-label="مینیو کھولیں"],.mtab', function (el) {
      if (/^(Phone|Ur)/.test(pageName)) return;
      if (el.classList.contains('mtab') &&
          !/^(more|مزید)$/i.test(txtOf(el))) return;
      var existing = $('.asm-drawer-wrap');
      if (existing) { existing.remove(); el.setAttribute('aria-expanded', 'false'); return; }
      var side = $('.side');
      var wrap = document.createElement('div');
      wrap.className = 'asm-drawer-wrap';
      var links = side ? side.innerHTML
        : '<a class="dl" href="../../screens/02-find-book/Main.html">Find a mentor</a>' +
          '<a class="dl" href="../../screens/03-bookings-messages/Bookings.html">My bookings</a>' +
          '<a class="dl" href="../../screens/03-bookings-messages/Messages.html">Messages</a>' +
          '<a class="dl" href="../../screens/05-ai-agents/Assistant.html">AI assistant</a>' +
          '<a class="dl" href="../../screens/05-ai-agents/Checklist.html">Checklist</a>' +
          '<a class="dl" href="../../screens/06-community/Community.html">Community</a>' +
          '<a class="dl" href="../../screens/12-account-money-safety/Notifications.html">Notifications</a>' +
          '<a class="dl" href="../../screens/07-account/Settings.html">Settings</a>' +
          '<a class="dl" href="../../screens/09-system-content/Help.html">Help</a>';
      wrap.innerHTML = '<div class="drawer-back"></div>' +
        '<aside class="drawer" aria-label="Menu">' +
        '<button type="button" class="sa-btn sa-btn-ghost sa-btn-sm asm-drawer-close" ' +
        'aria-label="Close menu" style="align-self:flex-end">Close</button>' + links + '</aside>';
      document.body.appendChild(wrap);
      el.setAttribute('aria-expanded', 'true');
      function close() { wrap.remove(); el.setAttribute('aria-expanded', 'false');
        document.removeEventListener('keydown', onKey); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      wrap.addEventListener('click', function (e) {
        if (e.target.classList.contains('drawer-back') ||
            e.target.closest('.asm-drawer-close') || e.target.closest('a')) close();
      });
    });
  }

  /* Detail drawers that slide over a list page (Lead overview and
     the same pattern on BillingRefund, PayoutsStatement,
     AdminAuditEntry, AdminUsersUser): the cross and the dark
     backdrop behind the drawer must both close it and return to
     the list. Before this, the cross only hid the drawer and left
     the full-screen backdrop (.sd-back) covering the page, so the
     page looked stuck and needed a reload. */
  function sideDrawerClose() {
    var back = {
      'AdminLeadQueueLead.html': '16-mentor-sourcing/AdminLeadQueue.html',
      'BillingRefund.html': '12-account-money-safety/Billing.html',
      'PayoutsStatement.html': '13-mentor-business/Payouts.html',
      'AdminAuditEntry.html': '14-admin-console/AdminAudit.html',
      'AdminUsersUser.html': '14-admin-console/AdminUsers.html'
    }[pageName];
    if (!back || !$('aside.side-drawer')) return;
    function close(el, ev) {
      if (ev) ev.preventDefault();
      $$('aside.side-drawer,.sd-back').forEach(function (el) {
        el.classList.add('asm-hidden');
      });
      go(back);
    }
    click('aside.side-drawer button[aria-label="Close"]', close);
    click('.sd-back', close);
  }

  /* Show/hide password buttons */
  function passwordToggles() {
    click('button[aria-label*="password" i],button[aria-label*="Show" i]', function (el) {
      var wrap = el.closest('.field,div'); if (!wrap) return;
      var input = $('input[type="password"],input[data-pw]', wrap);
      if (!input) return;
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password'; input.setAttribute('data-pw', '1');
      el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  }

  /* Personalise: replace demo name placeholders with saved user name. */
  function personalise() {
    var u = user(); if (!u || !u.name) return;
    $$('[data-user-name]').forEach(function (el) { el.textContent = u.name; });
  }

  /* Every screen gets a side-panel menu button. The design only put one
     on 43 screens and hid it on desktop; sidebar screens (AI, admin...)
     had a panel, top-nav screens (Landing, Find a mentor...) had none. */
  function ensureMenuButton() {
    if ($('.menu-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sa-btn sa-btn-sm menu-btn asm-menu-injected';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    /* Screens that already show a sidebar on desktop do not need the
       button there (it overlaps the brand); keep it for small screens
       where the sidebar is hidden. */
    if ($('.side')) btn.classList.add('asm-menu-when-sidebar');
    var header = $('header');
    if (header) header.insertBefore(btn, header.firstChild);
    else { btn.classList.add('asm-menu-fixed'); document.body.appendChild(btn); }
  }

  /* Header bell button (126 screens): open Notifications. It had no
     handler at all, so clicking it did nothing. */
  function headerButtons() {
    click('button[aria-label^="Notifications"],button[aria-label^="اطلاعات"]', function (el, ev) {
      ev.preventDefault();
      var urdu = /^(Ur|PhoneUr)/.test(pageName) ||
        (el.getAttribute('aria-label') || '').indexOf('اطلاعات') === 0;
      if (/Notifications\.html$/.test(pageName)) {
        toast(urdu ? 'آپ پہلے ہی اطلاعات پر ہیں۔' : 'You are already on Notifications.');
        window.scrollTo(0, 0);
      } else {
        go(urdu ? '11-urdu-rtl/UrBookingsNotifications.html'
                : '12-account-money-safety/Notifications.html');
      }
    });
  }

  /* Design placeholder links have no real URL yet: respond on the
     front end instead of doing nothing. */
  function placeholderLinks() {
    click('a[href="#src"],a[href="#official"],a[href="#page"],a[href="#"]', function (el, ev) {
      ev.preventDefault();
      toast('This link will connect when the back end is ready.');
    });
  }

  /* Any form without a module handler: prevent dead submit, toast. */
  function formGuard() {
    $$('form').forEach(function (f) {
      f.addEventListener('submit', function (ev) {
        if (f.getAttribute('data-handled') === '1') return;
        ev.preventDefault();
        toast('Saved. (Demo front end - connects to the backend API later.)', 'ok');
      });
    });
  }

  /* Theme pills (Match device / Light / Dark) appear on Settings and
     its variants; only Settings itself had a handler, the variants
     (SettingsExport, SettingsParent, PhoneSettings) were dead. */
  function themePills() {
    click('button.pill', function (el) {
      var choice = txtOf(el);
      if (['Match device', 'Light', 'Dark'].indexOf(choice) === -1) return;
      var parent = el.parentElement;
      $$('button.pill', parent).forEach(function (p) {
        if (p.parentElement === parent)
          p.setAttribute('aria-pressed', String(p === el));
      });
      var dark = choice === 'Dark' ||
        (choice === 'Match device' && window.matchMedia &&
         window.matchMedia('(prefers-color-scheme: dark)').matches);
      applyTheme(dark ? 'dark' : 'light');
      store.set('theme', dark ? 'dark' : 'light');
      $$('.sa-toggle').forEach(function (x) {
        if (/dark mode|ڈارک/i.test(x.getAttribute('aria-label') || ''))
          x.setAttribute('aria-checked', String(dark));
      });
    });
  }

  /* The "English" link on the Urdu landing points at the Urdu landing
     itself in the design, so it did nothing. Send it to the English
     counterpart; same guard the other way for an Urdu link that
     points at its own page. */
  function languageLinks() {
    click('a[href]', function (el) {
      var target = (el.getAttribute('href') || '').split('/').pop();
      if (target !== pageName) return;
      var label = txtOf(el);
      if (/^english$/i.test(label) && /^Ur/.test(pageName))
        go(pageName.replace(/^Ur/, ''));
      else if (label === 'اردو' && !/^(Ur|PhoneUr)/.test(pageName))
        go('Ur' + pageName);
    });
  }

  /* Urdu/English toggle on EVERY page (20 Dec 2026, Umar's request):
     the design only put a language link on public pages, so inside
     the app there was no way to switch on the page you were on.
     This adds a small EN | اردو control to the topbar/header of
     every screen (fixed in the corner on screens with no header).
     Switching saves the choice (asm:language, read by the router
     in App.jsx) and opens the same page in the other language
     where the design has that version; pages with no Urdu version
     stay in English but the Urdu choice is remembered. */
  var URDU_OF = {
    'Landing.html': 'UrLanding.html', 'Main.html': 'UrMain.html',
    'MainEmpty.html': 'UrMainEmpty.html', 'Mentor.html': 'UrMentor.html',
    'MentorRequested.html': 'UrMentorRequested.html',
    'Checkout.html': 'UrCheckout.html', 'Bookings.html': 'UrBookings.html',
    'BookingsNotifications.html': 'UrBookingsNotifications.html',
    'Messages.html': 'UrMessages.html', 'SignIn.html': 'UrSignIn.html',
    'SignInError.html': 'UrSignInError.html',
    'PhoneLanding.html': 'PhoneUrLanding.html',
    'PhoneLandingMenu.html': 'PhoneUrLandingMenu.html',
    'PhoneMain.html': 'PhoneUrMain.html',
    'PhoneMainFilters.html': 'PhoneUrMainFilters.html',
    'PhoneMentor.html': 'PhoneUrMentor.html',
    'PhoneMentorRequested.html': 'PhoneUrMentorRequested.html',
    'PhoneCheckout.html': 'PhoneUrCheckout.html',
    'PhoneBookings.html': 'PhoneUrBookings.html',
    'PhoneBookingsMenu.html': 'PhoneUrBookingsMenu.html',
    'PhoneBookingsNotifications.html': 'PhoneUrBookingsNotifications.html',
    'PhoneMessages.html': 'PhoneUrMessages.html',
    'PhoneMessagesMenu.html': 'PhoneUrMessagesMenu.html',
    'PhoneSignIn.html': 'PhoneUrSignIn.html',
    'PhoneSignInError.html': 'PhoneUrSignInError.html'
  };
  var ENGLISH_OF = {};
  Object.keys(URDU_OF).forEach(function (en) { ENGLISH_OF[URDU_OF[en]] = en; });

  function languageToggle() {
    if ($('.asm-lang-toggle')) return;
    var current = store.get('language', null) ||
      (ENGLISH_OF[pageName] ? 'ur' : 'en');
    var wrap = document.createElement('div');
    wrap.className = 'asm-lang-toggle';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language / زبان');
    wrap.innerHTML =
      '<button type="button" data-lang="en" aria-label="English" ' +
        'aria-pressed="' + (current === 'en') + '">EN</button>' +
      '<button type="button" data-lang="ur" aria-label="اردو (Urdu)" ' +
        'aria-pressed="' + (current === 'ur') + '">اردو</button>';

    var topbar = $('.topbar');
    var header = $('.hdr');
    if (topbar) {
      var actions = topbar.querySelector(':scope > div');
      if (actions) actions.insertBefore(wrap, actions.firstChild);
      else topbar.appendChild(wrap);
    } else if (header) {
      /* Replace the design's single desktop-only language link with
         the toggle, so both options show on every width. */
      var link = $$('a', header).filter(function (a) {
        return /^(اردو|English)$/.test(txtOf(a));
      })[0];
      if (link) { link.parentNode.insertBefore(wrap, link); link.remove(); }
      else {
        var acts = $('.hdr-actions', header);
        if (acts) acts.insertBefore(wrap, acts.firstChild);
        else header.appendChild(wrap);
      }
    } else {
      wrap.classList.add('asm-lang-fixed');
      document.body.appendChild(wrap);
    }

    click('.asm-lang-toggle button', function (el, ev) {
      ev.preventDefault();
      var lang = el.getAttribute('data-lang');
      var before = store.get('language', null) ||
        (ENGLISH_OF[pageName] ? 'ur' : 'en');
      store.set('language', lang);
      var s = store.get('settings', {}) || {};
      s.language = lang === 'ur' ? 'اردو (Urdu)' : 'English';
      store.set('settings', s);
      $$('.asm-lang-toggle button').forEach(function (b) {
        b.setAttribute('aria-pressed',
          String(b.getAttribute('data-lang') === lang));
      });
      var target = lang === 'ur' ? URDU_OF[pageName] : ENGLISH_OF[pageName];
      if (target) { go(target); return; }
      if (lang === before) {
        toast(lang === 'ur' ? 'زبان پہلے سے اردو ہے۔'
          : 'Language is already English.', 'ok');
      } else if (lang === 'ur') {
        toast('زبان اردو کر دی گئی ہے۔ اس page کا Urdu version design ' +
          'میں نہیں ہے، باقی Urdu pages اب اردو میں کھلیں گے۔', 'ok');
      } else {
        toast('Language set to English. Pages will show in English.', 'ok');
      }
    });
  }

  /* ---- Nothing silently dead -------------------------------------
     Audit (Dec 18) found hundreds of controls whose click produced no
     observable effect at all. Pattern handlers above fix the common
     cases for real; this safety net catches the rest: it snapshots
     the page in the capture phase (before any handler runs), then
     shortly after the click checks whether anything observable
     changed (DOM, hash, storage, control values, focus, scroll). If
     nothing did, it performs a sensible front-end action for the
     label, or shows a clear demo/backend message. Already-selected
     tabs/pills/current nav items are intentional no-ops and are
     left alone. */
  function signature() {
    var html = document.body ? document.body.innerHTML : '';
    var h = 5381;
    for (var i = 0; i < html.length; i++)
      h = ((h << 5) + h + html.charCodeAt(i)) | 0;
    var ctl = '';
    $$('input,select,textarea').forEach(function (c) {
      ctl += '|' + c.value + (c.checked ? ':1' : '');
    });
    var ls = '';
    try {
      for (var j = 0; j < localStorage.length; j++) {
        var k = localStorage.key(j);
        ls += k + '=' + localStorage.getItem(k) + ';';
      }
    } catch (e) {}
    var ae = document.activeElement;
    return [location.hash, window.scrollY || 0, html.length, h, ctl, ls,
      ae ? ae.tagName + (ae.id || '') + (ae.className || '') : ''].join('\n');
  }

  function demoToast(label) {
    if (isUrdu()) {
      toast('یہ ڈیمو ہے — اصل نظام بعد میں جڑے گا۔');
    } else {
      toast('Demo front end — ' +
        (label ? '“' + esc(label.slice(0, 48)) + '” ' : 'this ') +
        'will connect to the backend later.');
    }
  }

  function pickFileFallback(el, label) {
    var input = document.createElement('input');
    input.type = 'file';
    if (/photo|picture|avatar/i.test(label)) input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      input.remove();
      if (f) toast('Selected: ' + esc(f.name) +
        ' (demo — upload connects to the backend later.)', 'ok');
    });
    input.click();
  }

  function simpleModal(label, placeholder, doneText) {
    var m = modal('<h2>' + esc(label) + '</h2>' +
      '<input class="ctl" type="text" placeholder="' + esc(placeholder || '') +
      '" style="width:100%">' +
      '<div class="asm-actions">' +
      '<button type="button" class="sa-btn" data-x="no">Cancel</button>' +
      '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Save</button></div>');
    m.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return;
      if (b.getAttribute('data-x') === 'yes') {
        var v = ($('input', m.el) || {}).value || '';
        store.set('demoAction:' + label, { value: v.trim(), at: Date.now() });
        toast(esc(doneText || (label + ' saved (demo).')), 'ok');
      }
      m.close();
    });
  }

  function confirmAction(label, danger) {
    confirmDlg({ title: label + '?',
      body: 'Demo front end — this will connect to the backend later, ' +
        'so nothing real happens yet.',
      confirmLabel: label, danger: !!danger }).then(function (yes) {
      if (yes) {
        store.set('demoAction:' + label, { at: Date.now() });
        toast(esc(label) + ' done (demo).', 'ok');
      }
    });
  }

  function hidePanel(el) {
    var panel = el.closest('aside,[role="dialog"],.drawer,.modal,.modal-back,section');
    if (panel && panel !== document.body &&
        $$('button,a[href],input,select', panel).length <= 60) {
      panel.classList.add('asm-hidden');
      /* Never leave a full-screen backdrop behind a hidden panel:
         it would cover the page and make it look stuck. */
      $$('.sd-back,.drawer-back').forEach(function (b) {
        b.classList.add('asm-hidden');
      });
      return true;
    }
    return false;
  }

  function fallbackAction(el) {
    var label = labelOfEl(el);
    var text = txtOf(el);
    var urdu = isUrdu();
    var href = el.getAttribute && el.getAttribute('href');

    /* Placeholder hash links (#s, #help, #sec, ...): scroll to the
       section when it exists, otherwise explain. */
    if (el.tagName === 'A' && href && href.charAt(0) === '#' &&
        href.indexOf('#/') !== 0) {
      var target = href.length > 1 && document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) target.focus();
      } else {
        toast(urdu ? 'یہ لنک اصل نظام کے ساتھ جڑے گا۔'
                   : 'This link will connect when the back end is ready.');
      }
      return;
    }
    /* Link to the page you are already on (current nav item, logo). */
    if (el.tagName === 'A' && href &&
        href.split('/').pop().split(/[?#]/)[0] === pageName) {
      window.scrollTo(0, 0);
      toast(urdu ? 'آپ پہلے ہی اسی صفحے پر ہیں۔'
                 : 'You are already on this page.');
      return;
    }
    /* Time slots (phone/Urdu mentor screens had no slot handler). */
    if (el.classList.contains('sa-slot')) {
      el.setAttribute('aria-pressed',
        String(el.getAttribute('aria-pressed') !== 'true'));
      var n = $$('.sa-slot[aria-pressed="true"]').length;
      $$('button,a').forEach(function (b) {
        if (/request booking|بکنگ کی درخواست/i.test(txtOf(b)) && /\d/.test(txtOf(b)))
          b.textContent = txtOf(b).replace(/\d+/, String(n));
      });
      return;
    }
    /* Star rating (phone after-session screen had no handler). */
    if (el.classList.contains('starbtn')) {
      var stars = $$('.starbtn');
      var rating = stars.indexOf(el) + 1;
      stars.forEach(function (s, i) {
        s.setAttribute('data-on', String(i < rating));
        s.setAttribute('aria-checked', String(i < rating));
        s.style.opacity = i < rating ? '1' : '0.35';
      });
      store.set('sessionFeedback',
        Object.assign({}, store.get('sessionFeedback', {}) || {}, { rating: rating }));
      return;
    }
    /* Assistant suggestion questions: fill the chat box and send. */
    if (el.classList.contains('pill') && /\?\s*$/.test(text)) {
      var box = $('textarea') || $('input[type="text"],input:not([type])');
      if (box) {
        box.value = text;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        var send = $$('button').filter(function (b) {
          return /^(send|بھیجیں)$/i.test(labelOfEl(b));
        })[0];
        if (send) { send.click(); return; }
        box.focus();
        return;
      }
    }
    /* Pills/chips: single-select when the group already has a chosen
       one, toggle when it is a multi-select tag group. */
    if (el.classList.contains('pill') || el.classList.contains('opt') ||
        el.classList.contains('ch')) {
      var parent = el.parentElement;
      var sibs = parent ? $$('.pill,.opt,.ch', parent).filter(function (s) {
        return s.parentElement === parent;
      }) : [el];
      var groupChosen = sibs.some(function (s) {
        return s.getAttribute('aria-pressed') === 'true' ||
               s.getAttribute('data-on') === 'true';
      });
      if (groupChosen) {
        sibs.forEach(function (s) {
          s.setAttribute('aria-pressed', String(s === el));
          if (s.hasAttribute('data-on'))
            s.setAttribute('data-on', String(s === el));
        });
      } else {
        el.setAttribute('aria-pressed',
          String(el.getAttribute('aria-pressed') !== 'true'));
      }
      return;
    }
    if (/close filters|فلٹر بند/i.test(label)) {
      if (!hidePanel(el)) toast(urdu ? 'فلٹر بند ہو گئے۔' : 'Filters closed.');
      return;
    }
    if (/^(close|بند کریں)$/i.test(label)) {
      if (!hidePanel(el)) demoToast(label);
      return;
    }
    if (/^clear all/i.test(text)) {
      $$('input[type="checkbox"]').forEach(function (c) { c.checked = false; });
      $$('input[type="search"],input[type="text"]').forEach(function (c) {
        if (/search|filter/i.test((c.placeholder || '') + (c.id || ''))) c.value = '';
      });
      $$('select').forEach(function (s) { s.selectedIndex = 0; });
      toast('Filters cleared.', 'ok');
      return;
    }
    if (/^(show \d+ mentors?|search mentors)$/i.test(text)) {
      var main = /^PhoneUr/.test(pageName) ? 'PhoneUrMain.html'
        : /^Phone/.test(pageName) ? 'PhoneMain.html'
        : /^Ur/.test(pageName) ? 'UrMain.html' : 'Main.html';
      if (pageName === main) { window.scrollTo(0, 0); toast('Showing mentors.'); }
      else go(main);
      return;
    }
    if (/^(send|بھیجیں)$/i.test(label)) {
      var input = $('textarea') ||
        $$('input').filter(function (i) {
          return /text|search|/.test(i.type) && i.type !== 'hidden';
        })[0];
      if (input && !input.value.trim()) {
        input.focus();
        toast(urdu ? 'پہلے پیغام لکھیں۔' : 'Type a message first.', 'err');
      } else demoToast(label);
      return;
    }
    if (/upload|attach|browse/i.test(label)) { pickFileFallback(el, label); return; }
    if (/^(go back|back|واپس)$/i.test(text)) {
      if (window.history && history.length > 1) history.back();
      else go(/^(Ur|PhoneUr)/.test(pageName) ? 'UrLanding.html' : 'Landing.html');
      return;
    }
    if (/^try again/i.test(text)) {
      toast('Trying again…');
      setTimeout(function () { location.reload(); }, 350);
      return;
    }
    if (/leave session/i.test(label)) {
      if (/Leave/.test(pageName))
        toast('Choose an option above to leave the session.');
      else go(/^Phone/.test(pageName) ? 'PhoneAfterSession.html' : 'AfterSession.html');
      return;
    }
    if (/^cancel booking$/i.test(text)) {
      if (/Cancel/.test(pageName))
        toast('Choose “Cancel and refund” to confirm, or keep your booking.');
      else go('BookingDetailCancel.html');
      return;
    }
    if (/ask to reschedule/i.test(text)) {
      if (/Reschedule/.test(pageName))
        toast('Pick new times above, then send them to your mentor.');
      else go('BookingDetailReschedule.html');
      return;
    }
    if (/request booking|درخواست بھیجیں/i.test(text)) {
      toast(urdu ? 'درخواست پہلے ہی بھیجی جا چکی ہے۔'
                 : 'Your request has already been sent.');
      return;
    }
    if (/^receipt$/i.test(text)) {
      var b = store.get('booking', {}) || {};
      var lines = ['AI Study Mentor — receipt (demo)',
        'Mentor: ' + (b.mentor || 'Ayesha M.'),
        'Session: ' + (b.session || '60-min video call'),
        'When: ' + [b.date, b.time].filter(Boolean).join(' · '),
        'Amount: ' + fmtPKR(b.price || 5000)];
      var url = URL.createObjectURL(
        new Blob([lines.join('\n')], { type: 'text/plain' }));
      var a = document.createElement('a');
      a.href = url; a.download = 'receipt.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      toast('Receipt downloaded.', 'ok');
      return;
    }
    if (/^track$/i.test(text)) {
      toast('Refund is on its way to your original payment method (demo).');
      return;
    }
    if (/report/i.test(label)) {
      confirmDlg({ title: label + '?',
        body: 'Our team will review this. Demo front end — reports ' +
          'connect to the backend later.',
        confirmLabel: 'Send report' }).then(function (yes) {
        if (yes) toast('Report sent. Thank you.', 'ok');
      });
      return;
    }
    if (/^remove file$/i.test(label)) {
      var row = el.closest('li,div');
      if (row && row !== document.body) row.classList.add('asm-hidden');
      toast('File removed.', 'ok');
      return;
    }
    if (/^notify me$/i.test(text)) {
      simpleModal('Get notified', 'you@example.com',
        'You are on the list. We will email you (demo).');
      return;
    }
    if (/^not interested$/i.test(text)) {
      toast('No problem — you can change your mind any time.');
      return;
    }
    if (/opt out/i.test(text)) { confirmAction(text, true); return; }
    if (/delete account/i.test(text)) {
      confirmDlg({ title: 'Delete account?',
        body: 'Demo front end — account deletion connects to the ' +
          'backend later, so nothing is deleted yet.',
        confirmLabel: 'Delete account', danger: true }).then(function (yes) {
        if (yes) toast('Nothing was deleted in this demo.');
      });
      return;
    }
    if (/booked by/i.test(label)) {
      toast(esc(label) + ' (demo).');
      return;
    }
    if (/^search$/i.test(text)) {
      var q = $('input[type="search"],input[type="text"]');
      if (q && !q.value.trim()) { q.focus(); toast('Type what you are looking for first.'); }
      else if (q) {
        q.dispatchEvent(new Event('input', { bubbles: true }));
        toast('Showing matches for “' + esc(q.value.trim()) + '”.');
      } else demoToast(label);
      return;
    }
    if (/^(new post|new request)$/i.test(text)) {
      var field = $('textarea,input[type="text"]');
      if (field) { field.focus(); toast('Write it below, then send.'); }
      else demoToast(label);
      return;
    }
    /* Create / invite / add / edit / change: a small demo form. */
    if (/^(new|add|invite|edit|change|create)\b/i.test(text)) {
      simpleModal(text, '', text + ' saved (demo).');
      return;
    }
    /* Consequential actions: confirm first, then a clear demo note. */
    if (/^(approve|reject|prepare|stop|disconnect|sign out|turn on|set up|send report|invite teammate)/i
        .test(text)) {
      confirmAction(text, /reject|stop|disconnect|sign out/i.test(text));
      return;
    }
    /* Plain button groups (admin filter rows with no pill class):
       mark the choice and filter obvious list rows by keyword. */
    var parentEl = el.parentElement;
    if (el.tagName === 'BUTTON' && parentEl) {
      var sibBtns = $$('button', parentEl).filter(function (s) {
        return s.parentElement === parentEl;
      });
      if (sibBtns.length >= 2 && text.length <= 32) {
        sibBtns.forEach(function (s) {
          s.setAttribute('aria-pressed', String(s === el));
        });
        var rows = $$('article,tbody tr,li').filter(function (r) {
          return !r.closest('nav,aside,header,footer');
        });
        if (/^all$/i.test(text)) {
          rows.forEach(function (r) { r.classList.remove('asm-hidden'); });
        } else if (rows.length) {
          var hits = rows.filter(function (r) {
            return txtOf(r).toLowerCase().indexOf(text.toLowerCase()) !== -1;
          });
          if (hits.length && hits.length < rows.length)
            rows.forEach(function (r) {
              r.classList.toggle('asm-hidden', hits.indexOf(r) === -1);
            });
        }
        toast('Showing: ' + esc(text) + '.');
        return;
      }
    }
    demoToast(label);
  }

  function safetyNet() {
    var listener = function (ev) {
      var el = ev.target.closest &&
        ev.target.closest('button,a[href],[role="button"],[role="tab"],' +
          '[role="switch"],[role="radio"],summary,.pill,.opt,.ch,.mtab,.sa-slot,.starbtn');
      if (!el || el.disabled ||
          el.getAttribute('aria-disabled') === 'true') return;
      /* Intentional no-ops: already-selected tab/pill/current item.
         (Slots are excluded: clicking a chosen slot must deselect.) */
      if (el.getAttribute('aria-selected') === 'true') return;
      /* Current nav links still get an "already here" toast via the
         fallback; a current button/tab is left alone. */
      if (el.hasAttribute('aria-current') && el.tagName !== 'A') return;
      if (el.getAttribute('aria-pressed') === 'true' &&
          !el.classList.contains('sa-slot')) return;
      var href = el.getAttribute && el.getAttribute('href');
      if (href && (/^(https?:|mailto:|tel:|blob:|data:)/i.test(href) ||
          el.hasAttribute('download'))) return;
      var before = signature();
      var atPage = pageName;
      setTimeout(function () {
        if (pageName !== atPage) return;
        if (!document.contains(el)) return;
        if (signature() !== before) return;
        fallbackAction(el);
      }, 350);
    };
    delegated.push([listener, true]);
    document.addEventListener('click', listener, true);
  }

  window.App = {
    $: $, $$: $$, esc: esc, store: store, toast: toast, modal: modal,
    confirm: confirmDlg, go: go, user: user, setUser: setUser,
    fmtPKR: fmtPKR, emailOk: emailOk, fieldError: fieldError,
    clearError: clearError, click: click, filterList: filterList,
    get pageName() { return pageName; },
    page: function (names, fn) {
      var list = Array.isArray(names) ? names : [names];
      pageHandlers.push({ names: list, fn: fn });
    },
    /* React: call after each route mounts. Cleans the previous page's
       delegated listeners, then runs this page's handlers. */
    __runPage: function (name) {
      pageName = name;
      delegated.forEach(function (d) {
        document.removeEventListener('click', d[0], d[1]);
      });
      delegated = [];
      darkMode(); persistToggles(); pillGroups(); tabs(); accordions();
      ensureMenuButton(); drawer(); sideDrawerClose(); passwordToggles(); personalise(); placeholderLinks(); headerButtons();
      themePills(); languageLinks(); languageToggle(); safetyNet();
      pageHandlers.forEach(function (h) {
        if (h.names.indexOf(name) !== -1) {
          try { h.fn(window.App); } catch (e) { if (window.console) console.error(name, e); }
        }
      });
      formGuard();
    }
  };

  /* React drives page setup via App.__runPage(name). */
})();

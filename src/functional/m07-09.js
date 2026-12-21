/* AI Study Mentor - modules 07 (account), 08 (mentor/admin/university),
   09 (system/content). Original design HTML/CSS untouched; this file only
   wires behaviour onto the existing markup via js/core.js (window.App).
   Demo front end: all state lives in localStorage (asm: keys) until the
   backend API exists. OTP codes accept any 6 digits, admin decisions,
   invites and downloads are recorded locally only. */
(function () {
  'use strict';
  var App = window.App;
  if (!App) return;
  var $, $$, esc, store, toast;
  $ = App.$; $$ = App.$$; esc = App.esc; store = App.store; toast = App.toast;

  /* ---------- small helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function settings() { return store.get('settings', {}) || {}; }
  function saveSettings(patch) {
    var s = settings();
    Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
    store.set('settings', s); return s;
  }
  function recordAdmin(action, detail) {
    var list = store.get('adminActions', []) || [];
    list.push({ action: action, detail: detail, at: new Date().toISOString() });
    store.set('adminActions', list);
  }
  function lastAdmin(action, detail) {
    var list = store.get('adminActions', []) || [], found = null;
    list.forEach(function (a) { if (a.action === action && a.detail === detail) found = a; });
    return found;
  }
  /* Click handler for buttons identified by their visible label. */
  function onButton(label, fn) {
    App.click('button', function (el, ev) {
      if (txt(el) === label) fn(el, ev);
    });
  }
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  /* Simple validated form inside a core modal.
     fields: [{id,label,type,value,placeholder}] -> onSubmit(values) returns
     an error string to keep the modal open, or nothing to close it. */
  function formModal(title, fields, submitLabel, onSubmit) {
    var html = '<h2>' + esc(title) + '</h2><form data-handled="1" class="stack" style="gap:12px;">' +
      fields.map(function (f) {
        return '<label class="stack" style="gap:6px;"><span class="small" style="font-weight:600;">' +
          esc(f.label) + '</span><input class="ctl" id="asm-f-' + esc(f.id) + '" type="' +
          esc(f.type || 'text') + '" value="' + esc(f.value || '') + '" placeholder="' +
          esc(f.placeholder || '') + '"></label>';
      }).join('') +
      '<div class="asm-actions"><button type="button" class="sa-btn" data-x="cancel">Cancel</button>' +
      '<button type="submit" class="sa-btn sa-btn-primary">' + esc(submitLabel) + '</button></div></form>';
    var m = App.modal(html), form = $('form', m.el);
    form.setAttribute('data-handled', '1');
    $('[data-x="cancel"]', m.el).addEventListener('click', m.close);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var values = {}, bad = null;
      fields.forEach(function (f) {
        var input = $('#asm-f-' + f.id, m.el);
        values[f.id] = input.value.trim();
        if (!bad && f.required && !values[f.id]) bad = { input: input, msg: f.label + ' is required.' };
        if (!bad && f.email && !App.emailOk(values[f.id]))
          bad = { input: input, msg: 'Enter a valid email address.' };
      });
      if (bad) { App.fieldError(bad.input, bad.msg); bad.input.focus(); return; }
      var err = onSubmit(values);
      if (err) { toast(esc(err), 'err'); return; }
      m.close();
    });
    return m;
  }

  /* Admin section tabs (08): route to the matching admin screen.
     Payments/Payouts have no screen in module 08, so they open Finance. */
  function adminTabs() {
    var routes = {
      'Verification': '08-mentor-admin-university/Admin.html',
      'Payments': '14-admin-console/AdminFinance.html',
      'Payouts': '14-admin-console/AdminFinance.html',
      'Disputes': '08-mentor-admin-university/AdminConfirm.html',
      'Moderation': '08-mentor-admin-university/AdminModeration.html',
      'Fact cards': '08-mentor-admin-university/AdminFacts.html',
      'Metrics': '08-mentor-admin-university/AdminMetrics.html',
      'Platform': '08-mentor-admin-university/AdminPlatform.html'
    };
    App.click('button.tab[role="tab"]', function (el) {
      var name = txt(el).replace(/\s*\(\d+\)\s*$/, '');
      if (routes[name] && el.getAttribute('aria-selected') !== 'true') App.go(routes[name]);
    });
  }

  /* ================= 07 · account ================= */

  function settingsPage() {
    var u = App.user() || {}, s = settings();
    var name = $('#sn'), city = $('#sc'), lang = $('#lg'), tz = $('#tz');
    if (name && u.name) name.value = u.name;
    if (city && s.city) city.value = s.city;
    if (lang && s.language) lang.value = s.language;
    if (tz && s.timezone) tz.value = s.timezone;
    /* Show the saved account email instead of the demo one. */
    if (u.email) $$('main *').forEach(function (el) {
      if (!el.children.length && el.textContent.indexOf('sara.k@example.com') !== -1)
        el.textContent = el.textContent.replace('sara.k@example.com', u.email);
    });

    function saveProfile(announce) {
      var n = name ? name.value.trim() : '';
      if (name && n.length < 2) { App.fieldError(name, 'Enter your full name.'); return false; }
      var user = App.user() || {};
      if (n) user.name = n;
      App.setUser(user);
      saveSettings({ city: city ? city.value.trim() : s.city });
      if (announce) toast('Profile saved.', 'ok');
      return true;
    }
    /* The design has no save button, so add one under the profile fields
       and also save on field change. */
    if (city) {
      var wrap = city.closest('label,div') || city.parentElement;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sa-btn sa-btn-primary sa-btn-sm';
      btn.textContent = 'Save profile'; btn.style.marginTop = '10px';
      btn.addEventListener('click', function () { saveProfile(true); });
      wrap.insertAdjacentElement('afterend', btn);
    }
    [name, city].forEach(function (input) {
      if (input) input.addEventListener('change', function () { saveProfile(true); });
    });

    onButton('Upload photo', function () {
      var picker = document.createElement('input');
      picker.type = 'file'; picker.accept = 'image/*';
      picker.addEventListener('change', function () {
        var file = picker.files && picker.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast('Photo must be under 5 MB.', 'err'); return; }
        saveSettings({ photoName: file.name });
        toast('Photo saved (' + esc(file.name) + '). Demo: uploaded with the backend later.', 'ok');
      });
      picker.click();
    });

    /* Email "Change" (first Change button) and Google Disconnect. */
    var changeSeen = false;
    App.click('button', function (el) {
      if (txt(el) !== 'Change' || changeSeen) return;
      changeSeen = true;
      formModal('Change email', [
        { id: 'email', label: 'New email', type: 'email', required: true, email: true,
          value: (App.user() || {}).email || '' }
      ], 'Save email', function (v) {
        var user = App.user() || {}; user.email = v.email; App.setUser(user);
        toast('Email updated to ' + esc(v.email) + '. Verification email is a backend step.', 'ok');
      });
      setTimeout(function () { changeSeen = false; }, 0);
    });
    onButton('Disconnect', function (el) {
      App.confirm({ title: 'Disconnect Google?',
        body: 'You will sign in with your email and password instead.',
        confirmLabel: 'Disconnect', danger: true }).then(function (yes) {
        if (!yes) return;
        saveSettings({ googleConnected: false });
        el.textContent = 'Connect';
        toast('Google disconnected (demo).', 'ok');
      });
    });
    onButton('Connect', function (el) {
      saveSettings({ googleConnected: true });
      el.textContent = 'Disconnect';
      toast('Google connected (demo - real OAuth comes with the backend).', 'ok');
    });

    /* Notification toggles are persisted by core; mirror them into
       settings{} so other screens can read one object. */
    $$('.sa-toggle').forEach(function (t) {
      var label = t.getAttribute('aria-label') || '';
      if (!label || /dark mode/i.test(label)) return;
      t.addEventListener('click', function () {
        var prefs = settings().notifications || {};
        prefs[label] = t.getAttribute('aria-checked') === 'true';
        saveSettings({ notifications: prefs });
        toast(esc(label) + (prefs[label] ? ' on.' : ' off.'), 'ok');
      });
    });

    if (lang) lang.addEventListener('change', function () {
      saveSettings({ language: lang.value });
      /* Save the choice where the router reads it, so Urdu stays on
         every page until English is chosen again. */
      store.set('language', /urdu|اردو/i.test(lang.value) ? 'ur' : 'en');
      if (/urdu|اردو/i.test(lang.value)) {
        toast('Switching to Urdu (right-to-left).', 'ok');
        App.go('11-urdu-rtl/UrBookings.html');
      } else toast('Language saved.', 'ok');
    });
    if (tz) tz.addEventListener('change', function () {
      saveSettings({ timezone: tz.value }); toast('Time zone saved.', 'ok');
    });
    /* Theme pills: Match device / Light / Dark. */
    App.click('button.pill', function (el) {
      var choice = txt(el);
      if (['Match device', 'Light', 'Dark'].indexOf(choice) === -1) return;
      $$('button.pill').forEach(function (p) { p.setAttribute('aria-pressed', String(p === el)); });
      var dark = choice === 'Dark' ||
        (choice === 'Match device' && window.matchMedia &&
         window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      store.set('theme', dark ? 'dark' : 'light');
      saveSettings({ themeChoice: choice });
      toast('Theme: ' + esc(choice) + '.', 'ok');
    });

    /* Parent access: invite / edit / remove. */
    onButton('Invite a parent or sponsor', function () {
      formModal('Invite a parent or sponsor', [
        { id: 'name', label: 'Their name', required: true, placeholder: 'e.g. Nadia Khan' },
        { id: 'email', label: 'Their email', type: 'email', required: true, email: true,
          placeholder: 'parent@example.com' }
      ], 'Send invite', function (v) {
        saveSettings({ parentInvite: { name: v.name, email: v.email, at: new Date().toISOString() } });
        toast('Invite sent to ' + esc(v.email) + ' (demo - no real email yet).', 'ok');
      });
    });
    onButton('Edit', function () {
      var parent = settings().parent || {};
      formModal('Edit parent access', [
        { id: 'name', label: 'Name', required: true, value: parent.name || 'Nadia Khan' },
        { id: 'email', label: 'Email', type: 'email', required: true, email: true,
          value: parent.email || '' }
      ], 'Save', function (v) {
        saveSettings({ parent: { name: v.name, email: v.email } });
        toast('Parent access updated.', 'ok');
      });
    });
    onButton('Remove', function (el) {
      App.confirm({ title: 'Remove parent access?',
        body: 'They will no longer see your bookings, payments or receipts.',
        confirmLabel: 'Remove', danger: true }).then(function (yes) {
        if (!yes) return;
        saveSettings({ parent: null, parentInvite: null });
        var row = el.closest('div');
        if (row) row.classList.add('asm-hidden');
        toast('Parent access removed.', 'ok');
      });
    });

    onButton('Request download', function () {
      var data = { user: App.user(), onboarding: store.get('onboarding', {}),
        bookings: store.get('bookings', []), settings: settings() };
      download('ai-study-mentor-my-data.json', JSON.stringify(data, null, 2));
      toast('Your data file is downloading.', 'ok');
    });
    /* Plain "Delete account" opens the delete pop-up screen; the danger
       button inside that pop-up is handled on SettingsDelete. */
    App.click('button', function (el) {
      if (txt(el) === 'Delete account' && !el.classList.contains('sa-btn-danger') &&
          App.pageName !== 'SettingsDelete.html')
        App.go('07-account/SettingsDelete.html');
    });
  }

  App.page(['Settings.html', 'SettingsDelete.html'], settingsPage);

  App.page('SettingsDelete.html', function () {
    var input = $('#dc');
    var del = $$('button.sa-btn-danger').filter(function (b) {
      return txt(b) === 'Delete account';
    })[0];
    if (input && del) {
      var sync = function () { del.disabled = input.value.trim() !== 'DELETE'; };
      input.addEventListener('input', sync); sync();
    }
    onButton('Keep my account', function () { App.go('07-account/Settings.html'); });
    if (del) del.addEventListener('click', function () {
      if (input && input.value.trim() !== 'DELETE') {
        App.fieldError(input, 'Type DELETE to confirm.'); return;
      }
      App.confirm({ title: 'Delete your account?',
        body: 'This clears your saved profile, bookings and settings on this device and cannot be undone.',
        confirmLabel: 'Delete account', danger: true }).then(function (yes) {
        if (!yes) return;
        /* Clear every asm: key this app saved. */
        Object.keys(localStorage).filter(function (k) { return k.indexOf('asm:') === 0; })
          .forEach(function (k) { localStorage.removeItem(k); });
        App.go('01-sign-up-onboarding/Landing.html');
      });
    });
  });

  App.page('ParentView.html', function () {
    var u = App.user() || {}, ob = store.get('onboarding', {}) || {};
    var booking = store.get('booking', null);
    var bookings = store.get('bookings', []) || [];
    if (!booking && bookings.length) booking = bookings[bookings.length - 1];
    /* Reflect the saved student/plan where the demo text allows. */
    var plan = [ob.degree, ob.field, ob.country || ob.destination, ob.intake]
      .filter(Boolean).join(' · ');
    $$('main *').forEach(function (el) {
      if (el.children.length) return;
      if (u.name && el.textContent.indexOf('Sara Khan') !== -1)
        el.textContent = el.textContent.replace('Sara Khan', u.name);
      if (plan && /Master's · Computer Science · Germany/.test(el.textContent))
        el.textContent = plan;
    });
    /* Saved booking summary panel (only when real local data exists). */
    if (booking) {
      var main = $('main');
      if (main) {
        var panel = document.createElement('section');
        panel.className = 'panel stack'; panel.style.gap = '8px';
        var amount = booking.amount || booking.price || booking.total;
        panel.innerHTML = '<strong>Latest saved booking</strong>' +
          '<span class="small muted">' + esc(booking.mentor || booking.mentorName || 'Mentor') +
          (booking.time || booking.when ? ' · ' + esc(booking.time || booking.when) : '') +
          (booking.status ? ' · ' + esc(booking.status) : '') +
          (amount ? ' · ' + esc(App.fmtPKR(amount)) : '') + '</span>';
        main.appendChild(panel);
      }
    }
    App.click('a[href="#receipts"]', function (el, ev) {
      ev.preventDefault();
      var rows = bookings.length ? bookings : (booking ? [booking] : []);
      if (!rows.length) { toast('No saved bookings yet, so there are no receipts to download.', 'err'); return; }
      var text = rows.map(function (b, i) {
        return 'Receipt ' + (i + 1) + ': ' + (b.mentor || b.mentorName || 'Mentor') +
          ' | ' + (b.time || b.when || '') + ' | ' + (b.status || '') + ' | ' +
          App.fmtPKR(b.amount || b.price || b.total || 0);
      }).join('\n');
      download('receipts.txt', text, 'text/plain');
      toast('Receipts downloaded (demo text file, PDF comes with the backend).', 'ok');
    });
  });

  /* ================= 08 · mentor / admin / university ================= */

  App.page('MentorDash.html', function () {
    var bookings = store.get('bookings', []) || [];
    /* Stats reflect saved bookings when there are any. */
    var held = bookings.filter(function (b) { return /held|accepted|paid/i.test(b.status || ''); })
      .reduce(function (sum, b) { return sum + Number(b.amount || b.price || b.total || 0); }, 0);
    if (held > 0) $$('main strong.kbd').forEach(function (el) {
      if (txt(el) === 'PKR 10,000') el.textContent = App.fmtPKR(held);
    });
    /* Pick a requested time; Accept label follows the choice. */
    var accept = $$('button').filter(function (b) { return /^Accept /.test(txt(b)); })[0];
    App.click('button.sa-slot:not([disabled])', function (el) {
      $$('button.sa-slot').forEach(function (s) { s.setAttribute('aria-pressed', String(s === el)); });
      if (accept) accept.textContent = 'Accept ' + txt(el).replace(/\s*Berlin.*$/, '');
    });
    if (accept) accept.addEventListener('click', function () {
      var slot = $('button.sa-slot[aria-pressed="true"]');
      var when = slot ? txt(slot) : txt(accept).replace(/^Accept /, '');
      var list = store.get('bookings', []) || [];
      list.push({ mentor: 'Ayesha M.', student: 'Mahnoor S.', time: when,
        amount: 5000, status: 'accepted' });
      store.set('bookings', list);
      store.set('booking', list[list.length - 1]);
      accept.disabled = true; accept.textContent = 'Accepted';
      toast('Session accepted for ' + esc(when) + '. Mahnoor is notified (demo).', 'ok');
    });
    onButton('Suggest other times', function () {
      formModal('Suggest other times', [
        { id: 'times', label: 'Times you can do', required: true,
          placeholder: 'e.g. Fri 23 Oct 18:00, Sat 24 Oct 11:00 (Berlin)' }
      ], 'Send suggestion', function (v) {
        saveSettings({ suggestedTimes: v.times });
        toast('Suggestion sent to Mahnoor (demo).', 'ok');
      });
    });
    onButton('Decline', function (el) {
      App.confirm({ title: 'Decline this request?',
        body: 'Mahnoor will be told you cannot take this session.',
        confirmLabel: 'Decline', danger: true }).then(function (yes) {
        if (!yes) return;
        el.disabled = true; if (accept) accept.disabled = true;
        toast('Request declined (demo).', 'ok');
      });
    });
    /* Join / Message links already point at Lobby (04) / Messages (03). */
  });

  App.page('MentorAvailability.html', function () {
    var slots = $$('button[aria-label]').filter(function (b) {
      return /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d{2}:\d{2} /.test(b.getAttribute('aria-label'));
    });
    var saved = store.get('availability', {}) || {};
    function paint(slot, state) {
      var key = slot.getAttribute('aria-label').replace(/ (open|closed|booked.*)$/, '');
      slot.setAttribute('aria-label', key + ' ' + state);
      slot.setAttribute('aria-pressed', String(state === 'open'));
      var label = $('span', slot); if (label) label.textContent = state === 'open' ? 'Open' : '';
      slot.style.background = state === 'open' ? 'var(--brand-soft)' : 'var(--surface-raised)';
      slot.style.borderColor = state === 'open' ? 'var(--brand)' : 'var(--line)';
    }
    function countOpen() {
      var n = slots.filter(function (s) { return / open$/.test(s.getAttribute('aria-label')); }).length;
      $$('main *').forEach(function (el) {
        if (!el.children.length && /hours open/.test(el.parentElement ? el.parentElement.textContent : '') &&
            /^\d+$/.test(txt(el))) el.textContent = String(n);
      });
      return n;
    }
    slots.forEach(function (slot) {
      var key = slot.getAttribute('aria-label').replace(/ (open|closed|booked.*)$/, '');
      if (/booked/.test(slot.getAttribute('aria-label'))) return; /* booked slots stay locked */
      if (saved[key]) paint(slot, saved[key]);
      slot.addEventListener('click', function () {
        var open = / open$/.test(slot.getAttribute('aria-label'));
        var next = open ? 'closed' : 'open';
        paint(slot, next);
        var avail = store.get('availability', {}) || {};
        avail[key] = next; store.set('availability', avail);
        toast(key + ' ' + next + ' · ' + countOpen() + ' hours open. Saved.', 'ok');
      });
    });
    countOpen();
    var instant = $('label.opt input[type="checkbox"]');
    if (instant) {
      instant.checked = !!saved.instantBooking;
      instant.addEventListener('change', function () {
        var avail = store.get('availability', {}) || {};
        avail.instantBooking = instant.checked; store.set('availability', avail);
        toast('Instant booking ' + (instant.checked ? 'on' : 'off') + '.', 'ok');
      });
    }
    onButton('Add a session', function () {
      formModal('Add a session type', [
        { id: 'name', label: 'Session name', required: true, placeholder: 'e.g. Visa interview prep' },
        { id: 'length', label: 'Length', required: true, placeholder: 'e.g. 45 min' },
        { id: 'price', label: 'Your price (PKR)', type: 'number', required: true, placeholder: '4000' }
      ], 'Add session', function (v) {
        var price = Number(v.price);
        if (!price || price < 0) return 'Enter a valid price in PKR.';
        var services = settings().mentorServices || [];
        services.push({ name: v.name, length: v.length, price: price });
        saveSettings({ mentorServices: services });
        var tbody = $('table tbody');
        if (tbody) {
          var tr = document.createElement('tr');
          tr.innerHTML = '<td>' + esc(v.name) + '</td><td>' + esc(v.length) + '</td><td>' +
            esc(App.fmtPKR(price)) + '</td><td>—</td><td>Live</td>';
          tbody.appendChild(tr);
        }
        toast('Session added and live (demo).', 'ok');
      });
    });
  });

  App.page('Admin.html', function () {
    adminTabs();
    var rows = $$('table tbody tr');
    var detail = $$('section.panel').filter(function (p) {
      return /Waiting for review|Approved|Rejected/.test(txt(p));
    })[0];
    var current = rows.length ? txt($('.stepbtn', rows[0])) : '';
    /* Search box for the queue (design has none, so add one). */
    var table = $('table.tbl');
    if (table) {
      var search = document.createElement('input');
      search.className = 'ctl'; search.type = 'search';
      search.placeholder = 'Search mentor or university';
      search.style.marginBottom = '10px';
      table.parentElement.insertAdjacentElement('beforebegin', search);
      App.filterList(search, 'table tbody tr');
    }
    function statusOf(name) {
      var a = lastAdmin('verification', name);
      return a ? a.decision : null;
    }
    function paintRow(row) {
      var name = txt($('.stepbtn', row)), decision = statusOf(name);
      row.style.opacity = decision ? '0.55' : '';
      var cell = row.cells && row.cells[row.cells.length - 1];
      if (decision && cell && !$('.asm-decision', row)) {
        var tag = document.createElement('span');
        tag.className = 'asm-decision small';
        tag.textContent = ' · ' + decision;
        cell.appendChild(tag);
      }
    }
    rows.forEach(paintRow);
    function select(row) {
      current = txt($('.stepbtn', row));
      rows.forEach(function (r) { r.style.background = r === row ? 'var(--brand-soft)' : 'transparent'; });
      if (!detail) return;
      var uni = row.cells[1] ? txt(row.cells[1]) : '';
      var strong = $('strong', detail); if (strong) strong.textContent = current;
      var sub = $('.small.muted', detail);
      if (sub && uni) sub.textContent = uni;
      var badge = $('.sa-badge', detail);
      if (badge) badge.textContent = statusOf(current) || 'Waiting for review';
    }
    App.click('.stepbtn', function (el) { var row = el.closest('tr'); if (row) select(row); });
    function decide(decision) {
      if (!current) return;
      if (decision === 'Approved') {
        var unchecked = $$('input[type="checkbox"]', detail || document)
          .filter(function (c) { return !c.checked; });
        if (unchecked.length) { toast('Tick every check before approving.', 'err'); return; }
        var until = $('#vu');
        if (until && !until.value.trim()) { App.fieldError(until, 'Enter the valid-until date.'); return; }
      }
      App.confirm({ title: decision + ': ' + current + '?',
        body: 'This decision is logged with your name and the time.',
        confirmLabel: decision, danger: decision === 'Rejected' }).then(function (yes) {
        if (!yes) return;
        var list = store.get('adminActions', []) || [];
        list.push({ action: 'verification', detail: current, decision: decision,
          at: new Date().toISOString() });
        store.set('adminActions', list);
        rows.forEach(paintRow);
        var row = rows.filter(function (r) { return txt($('.stepbtn', r)) === current; })[0];
        if (row) select(row);
        toast(current + ' ' + decision.toLowerCase() + ' (demo, logged locally).', 'ok');
      });
    }
    onButton('Approve', function () { decide('Approved'); });
    onButton('Reject', function () { decide('Rejected'); });
    onButton('Ask for more', function () { decide('More info requested'); });
    onButton('Open securely', function () {
      toast('Document opens in the secure viewer with the backend; nothing is stored here.', 'ok');
    });
  });

  App.page('AdminConfirm.html', function () {
    adminTabs();
    var modalBack = $('.modal-back');
    function closeModal() { if (modalBack) modalBack.classList.add('asm-hidden'); }
    function decide(label) {
      var email = $('input[type="checkbox"]', modalBack || document);
      recordAdmin('dispute-decision', 'SAM-24766: ' + label);
      closeModal();
      $$('button').forEach(function (b) {
        if (['Approve 50% refund', 'Full refund', 'Release to mentor'].indexOf(txt(b)) !== -1)
          b.disabled = true;
      });
      toast('Decision recorded: ' + esc(label) +
        (email && email.checked ? '. Both people emailed (demo).' : '.'), 'ok');
    }
    onButton('Cancel', function () { closeModal(); toast('No decision made.', 'ok'); });
    onButton('Approve refund', function () { decide('50% refund approved'); });
    ['Approve 50% refund', 'Full refund', 'Release to mentor'].forEach(function (label) {
      onButton(label, function () {
        if (label === 'Approve 50% refund' && modalBack &&
            modalBack.classList.contains('asm-hidden')) {
          modalBack.classList.remove('asm-hidden'); return;
        }
        if (label === 'Approve 50% refund') return; /* modal already open */
        App.confirm({ title: label + '?',
          body: 'Ledger entries cannot be undone once recorded.',
          confirmLabel: label, danger: label === 'Release to mentor' }).then(function (yes) {
          if (yes) decide(label);
        });
      });
    });
  });

  App.page('AdminFacts.html', function () {
    adminTabs();
    var tbody = $('table tbody');
    function addRow(fact) {
      if (!tbody) return;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><strong>' + esc(fact.title) + '</strong><br><span class="small muted">Source: ' +
        esc(fact.source) + '</span></td><td>' + esc(fact.country) + '</td><td>' +
        esc(fact.verified || 'Today') + '</td><td>0</td><td>Current</td>';
      tbody.appendChild(tr); wireEdit(tr);
    }
    function wireEdit(row) {
      var cell = row.cells[row.cells.length - 1];
      if (!cell || $('.asm-edit', row)) return;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sa-btn sa-btn-sm asm-edit';
      btn.textContent = 'Edit'; btn.style.marginLeft = '8px';
      btn.addEventListener('click', function () {
        var title = txt($('strong', row) || row.cells[0]);
        formModal('Edit fact card', [
          { id: 'title', label: 'Fact', required: true, value: title },
          { id: 'country', label: 'Country', required: true, value: txt(row.cells[1]) },
          { id: 'source', label: 'Source', required: true,
            value: txt(row.cells[0]).replace(/^.*Source:\s*/, '') }
        ], 'Save fact', function (v) {
          var strong = $('strong', row); if (strong) strong.textContent = v.title;
          row.cells[1].textContent = v.country;
          row.cells[2].textContent = 'Today';
          cell.firstChild.textContent = 'Current';
          recordAdmin('fact-edit', v.title);
          toast('Fact card updated and marked verified today.', 'ok');
        });
      });
      cell.appendChild(btn);
    }
    $$('table tbody tr').forEach(wireEdit);
    (settings().factCards || []).forEach(addRow);
    onButton('New fact card', function () {
      formModal('New fact card', [
        { id: 'title', label: 'Fact', required: true, placeholder: 'e.g. Blocked account amount' },
        { id: 'country', label: 'Country', required: true, placeholder: 'e.g. Germany' },
        { id: 'source', label: 'Source', required: true, placeholder: 'e.g. auswaertiges-amt.de' }
      ], 'Add fact card', function (v) {
        var facts = settings().factCards || [];
        facts.push(v); saveSettings({ factCards: facts });
        addRow(v); recordAdmin('fact-add', v.title);
        toast('Fact card added.', 'ok');
      });
    });
  });

  App.page('AdminMetrics.html', function () {
    adminTabs();
    var select = $('select[aria-label="Period"]');
    var numbers = $$('main strong.kbd').filter(function (el) {
      return /^[\d,]+$/.test(txt(el));
    });
    var base = numbers.map(function (el) { return Number(txt(el).replace(/,/g, '')); });
    if (!select) return;
    select.addEventListener('change', function () {
      /* Demo derivation: 7-day figures are ~24% of the 30-day sample. */
      var factor = /7 days/.test(select.value) ? 0.24 : 1;
      numbers.forEach(function (el, i) {
        el.textContent = Math.round(base[i] * factor).toLocaleString('en-PK');
      });
      $$('main *').forEach(function (el) {
        if (!el.children.length && /Booking funnel/.test(el.textContent))
          el.textContent = 'Booking funnel · ' + select.value.toLowerCase();
      });
      toast('Showing ' + esc(select.value.toLowerCase()) + ' (sample numbers).', 'ok');
    });
  });

  App.page('AdminModeration.html', function () {
    adminTabs();
    function rowKey(row) { return txt(row.cells[1] || row).slice(0, 60); }
    function paint(row, decision) {
      var badge = $('.sa-badge', row);
      if (badge) badge.textContent = decision;
      $$('button', row).forEach(function (b) { b.disabled = true; });
      row.style.opacity = '0.6';
    }
    $$('table tbody tr').forEach(function (row) {
      var prior = lastAdmin('moderation', rowKey(row));
      if (prior && prior.decision) paint(row, prior.decision);
    });
    ['Warn', 'Suspend', 'Keep hidden', 'Remove post'].forEach(function (label) {
      onButton(label, function (el) {
        var row = el.closest('tr'); if (!row) return;
        var danger = label === 'Suspend' || label === 'Remove post';
        var run = function () {
          var list = store.get('adminActions', []) || [];
          list.push({ action: 'moderation', detail: rowKey(row), decision: label,
            at: new Date().toISOString() });
          store.set('adminActions', list);
          paint(row, { Warn: 'Warned', Suspend: 'Suspended',
            'Keep hidden': 'Kept hidden', 'Remove post': 'Post removed' }[label] || label);
          toast('Moderation action recorded: ' + esc(label) + ' (demo).', 'ok');
        };
        if (!danger) { run(); return; }
        App.confirm({ title: label + '?', body: 'This action is logged.',
          confirmLabel: label, danger: true }).then(function (yes) { if (yes) run(); });
      });
    });
  });

  App.page('AdminPlatform.html', function () {
    adminTabs();
    /* Core persists each switch; also log it and mirror into settings. */
    $$('.sa-toggle').forEach(function (t) {
      var label = t.getAttribute('aria-label') || '';
      if (!label || /dark mode/i.test(label)) return;
      t.addEventListener('click', function () {
        var on = t.getAttribute('aria-checked') === 'true';
        var platform = settings().platform || {};
        platform[label] = on; saveSettings({ platform: platform });
        recordAdmin('platform-switch', label + ': ' + (on ? 'on' : 'off'));
        toast(esc(label) + ' ' + (on ? 'on' : 'off') + '. Change logged (demo).', 'ok');
      });
    });
  });

  /* 6-digit code entry shared by AdminTwoFA + TwoFASetup.
     Demo: any 6 digits pass; real verification is a backend step. */
  function codeEntry(linkText, done) {
    var inputs = $$('input[inputmode="numeric"][maxlength="1"]');
    inputs.forEach(function (input, i) {
      input.addEventListener('input', function () {
        input.value = input.value.replace(/\D/g, '').slice(-1);
        if (input.value && inputs[i + 1]) inputs[i + 1].focus();
      });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Backspace' && !input.value && inputs[i - 1]) inputs[i - 1].focus();
      });
      input.addEventListener('paste', function (ev) {
        ev.preventDefault();
        var digits = ((ev.clipboardData || {}).getData
          ? ev.clipboardData.getData('text') : '').replace(/\D/g, '').slice(0, 6);
        digits.split('').forEach(function (d, j) { if (inputs[j]) inputs[j].value = d; });
        if (inputs[Math.min(digits.length, 5)]) inputs[Math.min(digits.length, 5)].focus();
      });
    });
    App.click('a', function (el, ev) {
      if (txt(el) !== linkText) return;
      ev.preventDefault();
      var code = inputs.map(function (i) { return i.value; }).join('');
      if (!/^\d{6}$/.test(code)) {
        toast('Enter the full 6-digit code.', 'err');
        var empty = inputs.filter(function (i) { return !i.value; })[0];
        if (empty) empty.focus();
        return;
      }
      done();
    });
  }
  App.page('AdminTwoFA.html', function () {
    codeEntry('Verify', function () {
      saveSettings({ adminTwoFactorVerifiedAt: new Date().toISOString() });
      toast('Verified (demo: any 6 digits).', 'ok');
      App.go('08-mentor-admin-university/Admin.html');
    });
  });
  App.page('TwoFASetup.html', function () {
    codeEntry('Turn on and continue', function () {
      saveSettings({ twoFactor: true });
      recordAdmin('two-factor', 'enabled');
      toast('2-step verification is on (demo: any 6 digits).', 'ok');
      App.go('08-mentor-admin-university/Admin.html');
    });
  });

  App.page('UniPortal.html', function () {
    var tbody = $('table tbody'), table = $('table');
    if (table) {
      var search = document.createElement('input');
      search.className = 'ctl'; search.type = 'search';
      search.placeholder = 'Search programmes';
      search.style.marginBottom = '10px';
      table.parentElement.insertAdjacentElement('beforebegin', search);
      App.filterList(search, 'table tbody tr');
    }
    function addRow(p) {
      if (!tbody) return null;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + esc(p.name) + '</td><td>' + esc(p.language) + '</td><td>' +
        esc(p.intake) + '</td><td>[DEADLINE]</td><td>Draft</td><td></td>';
      tbody.appendChild(tr); wireEdit(tr); return tr;
    }
    function wireEdit(row) {
      var cell = row.cells[row.cells.length - 1];
      if (!cell || cell.getAttribute('data-asm-wired')) return;
      cell.setAttribute('data-asm-wired', '1');
      var btn = $('button', cell);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'sa-btn sa-btn-sm'; btn.textContent = 'Edit';
        cell.appendChild(btn);
      }
      btn.addEventListener('click', function () {
        formModal('Edit programme', [
          { id: 'name', label: 'Programme', required: true, value: txt(row.cells[0]) },
          { id: 'language', label: 'Language', required: true, value: txt(row.cells[1]) },
          { id: 'intake', label: 'Intake', required: true, value: txt(row.cells[2]) }
        ], 'Save programme', function (v) {
          row.cells[0].textContent = v.name;
          row.cells[1].textContent = v.language;
          row.cells[2].textContent = v.intake;
          toast('Programme updated (demo).', 'ok');
        });
      });
    }
    $$('table tbody tr').forEach(wireEdit);
    (settings().programmes || []).forEach(addRow);
    onButton('Add a programme', function () {
      formModal('Add a programme', [
        { id: 'name', label: 'Programme', required: true, placeholder: 'e.g. MSc Data Science' },
        { id: 'language', label: 'Language', required: true, placeholder: 'e.g. English' },
        { id: 'intake', label: 'Intake', required: true, placeholder: 'e.g. Winter' }
      ], 'Add programme', function (v) {
        var list = settings().programmes || [];
        list.push(v); saveSettings({ programmes: list });
        addRow(v);
        toast('Programme added as a draft.', 'ok');
      });
    });
    onButton('Send for review', function () {
      var title = $('#wt'), date = $('#wd');
      if (title && !title.value.trim()) { App.fieldError(title, 'Give the webinar a title.'); return; }
      if (date && !date.value.trim()) { App.fieldError(date, 'Choose a date.'); return; }
      saveSettings({ webinar: { title: title.value.trim(), date: date.value.trim() } });
      toast('Webinar sent for review (demo).', 'ok');
    });
  });

  /* ================= 09 · system / content ================= */

  App.page('Help.html', function () {
    var input = $('#hs');
    var items = 'details.panel, a.cardlink';
    function runSearch() {
      if (!input) return;
      var q = input.value.trim().toLowerCase(), shown = 0;
      $$(items).forEach(function (it) {
        var hit = !q || it.textContent.toLowerCase().indexOf(q) !== -1;
        it.classList.toggle('asm-hidden', !hit);
        if (hit) { shown++; if (it.tagName === 'DETAILS' && q) it.open = true; }
      });
      if (q) toast(shown ? shown + ' result' + (shown === 1 ? '' : 's') + ' for "' + esc(input.value.trim()) + '".'
                          : 'No help articles match "' + esc(input.value.trim()) + '".',
                   shown ? 'ok' : 'err');
    }
    if (input) input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      $$(items).forEach(function (it) {
        it.classList.toggle('asm-hidden',
          !!q && it.textContent.toLowerCase().indexOf(q) === -1);
      });
    });
    onButton('Search', runSearch);
    if (input) input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); runSearch(); }
    });
    App.click('a.cardlink', function (el, ev) {
      ev.preventDefault();
      if (input) { input.value = txt($('strong', el) || el); runSearch(); input.focus(); }
    });
    App.click('a[href="#wa"], a[href="#email"]', function (el, ev) {
      ev.preventDefault();
      toast('Support contact opens with the backend. Demo: message us 10:00-22:00 PKT with your SAM- booking code.', 'ok');
    });
  });

  App.page('Legal.html', function () {
    var links = $$('nav[aria-label="Legal pages"] a.side-sec');
    links.forEach(function (link) {
      link.addEventListener('click', function (ev) {
        ev.preventDefault();
        links.forEach(function (l) {
          var active = l === link;
          l.style.fontWeight = active ? '600' : '500';
          l.style.color = active ? 'var(--brand-ink)' : 'var(--ink-muted)';
          l.style.background = active ? 'var(--brand-soft)' : 'transparent';
        });
        if (txt(link) !== 'Terms of use')
          toast(esc(txt(link)) + ' text is still in legal review; showing the Terms draft.', 'ok');
        var article = $('article');
        if (article) article.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  });

  App.page('Maintenance.html', function () {
    var main = $('main');
    if (!main) return;
    /* Design has no notify form, so add one under the status list. */
    var form = document.createElement('form');
    form.className = 'panel stack'; form.style.gap = '10px';
    form.setAttribute('data-handled', '1');
    var saved = settings().maintenanceNotify || '';
    form.innerHTML = '<strong>Email me when bookings reopen</strong>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;">' +
      '<input class="ctl" type="email" placeholder="you@example.com" value="' + esc(saved) +
      '" style="flex:1 1 220px;">' +
      '<button type="submit" class="sa-btn sa-btn-primary">Notify me</button></div>';
    main.appendChild(form);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = $('input', form);
      if (!App.emailOk(input.value)) { App.fieldError(input, 'Enter a valid email address.'); return; }
      saveSettings({ maintenanceNotify: input.value.trim() });
      toast('We will email ' + esc(input.value.trim()) + ' when bookings reopen (demo).', 'ok');
    });
  });

  App.page(['NotFound.html', 'NotFoundError.html'], function () {
    /* Home / Find a mentor / Get help links already route correctly;
       add Back (and Try again on the 500 page). */
    var home = $$('a').filter(function (a) { return txt(a) === 'Go to the home page'; })[0];
    if (!home) return;
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'sa-btn sa-btn-ghost';
    back.textContent = 'Go back';
    back.addEventListener('click', function () {
      if (window.history.length > 1) window.history.back();
      else App.go('01-sign-up-onboarding/Landing.html');
    });
    home.parentElement.appendChild(back);
    if (App.pageName === 'NotFoundError.html') {
      var retry = document.createElement('button');
      retry.type = 'button'; retry.className = 'sa-btn';
      retry.textContent = 'Try again';
      retry.addEventListener('click', function () { location.reload(); });
      home.parentElement.appendChild(retry);
    }
  });
})();

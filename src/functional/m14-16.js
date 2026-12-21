/* Modules 14 (admin console), 15 (system states), 16 (mentor sourcing).
   Demo front end: state lives in localStorage via App.store; sends, runs and
   approvals are simulated locally until the backend API exists. */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var $ = A.$, $$ = A.$$, esc = A.esc, store = A.store;

  /* ---------- shared helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function on(re, fn) { /* delegated button handler matched by label */
    A.click('button', function (el, ev) { if (re.test(txt(el))) fn(el, ev); });
  }
  function actions() { return store.get('adminActions', []); }
  function logAction(type, detail) {
    var list = actions();
    list.push({ type: type, detail: detail || {}, at: new Date().toISOString() });
    store.set('adminActions', list);
    return list;
  }
  function lastAction(type) {
    var list = actions();
    for (var i = list.length - 1; i >= 0; i--) if (list[i].type === type) return list[i];
    return null;
  }
  function flash(msg) { logAction('flash', { msg: msg, shown: false }); }
  function showFlash() {
    var list = actions(), changed = false;
    list.forEach(function (a) {
      if (a.type === 'flash' && a.detail && !a.detail.shown) {
        A.toast(esc(a.detail.msg), 'ok'); a.detail.shown = true; changed = true;
      }
    });
    if (changed) store.set('adminActions', list);
  }
  function queue() { return store.get('leadQueue', {}); }
  function saveQueue(q) { store.set('leadQueue', q); }
  function outreach() { return store.get('outreach', {}); }
  function saveOutreach(o) { store.set('outreach', o); }

  function download(name, content, type) {
    var blob = new Blob([content], { type: type || 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
  /* CSV of the visible rows of the first table that has a body. */
  function exportVisibleCSV(filename) {
    var tables = $$('table'), table = null;
    for (var i = 0; i < tables.length; i++) {
      if ($$('tbody tr', tables[i]).length) { table = tables[i]; break; }
    }
    if (!table) { A.toast('Nothing to export on this screen.', 'err'); return 0; }
    var lines = [];
    $$('tr', table).forEach(function (tr) {
      if (tr.classList.contains('asm-hidden')) return;
      var cells = $$('th,td', tr).map(function (c) { return csvCell(txt(c)); });
      if (cells.join('').replace(/"/g, '')) lines.push(cells.join(','));
    });
    download(filename, lines.join('\n'));
    return lines.length - 1;
  }
  function hideModal() {
    $$('.modal-back,.modal').forEach(function (m) { m.classList.add('asm-hidden'); });
  }
  function wireModalClose(backPath) {
    on(/^Cancel$/, function () { if (backPath) A.go(backPath); else hideModal(); });
    A.click('.modal-x', function () { if (backPath) A.go(backPath); else hideModal(); });
  }
  /* Single-select .pill groups (core only handles .opt/.ch). */
  function pills(scope) {
    $$('.pill', scope || document).forEach(function (p) {
      p.addEventListener('click', function () {
        $$('.pill', p.parentElement).forEach(function (s) {
          s.removeAttribute('data-on'); s.setAttribute('aria-pressed', 'false');
        });
        p.setAttribute('data-on', 'true'); p.setAttribute('aria-pressed', 'true');
      });
    });
  }
  function selectedPill(scope) {
    var p = $('.pill[data-on="true"]', scope || document);
    return p ? txt(p) : '';
  }
  function rowName(tr) { /* person name from a checkbox aria-label or 2nd cell */
    var cb = $('input[type="checkbox"][aria-label^="Select "]', tr);
    if (cb) return cb.getAttribute('aria-label').replace(/^Select /, '');
    var cells = $$('td', tr);
    return cells.length > 1 ? txt(cells[1]) : txt(tr);
  }
  function checkedNames() {
    return $$('tbody input[type="checkbox"]:checked').map(function (cb) {
      return (cb.getAttribute('aria-label') || '').replace(/^Select /, '');
    }).filter(Boolean);
  }
  function wireSelectAll() {
    var all = $('input[type="checkbox"][aria-label="Select all"]');
    if (!all) return;
    all.addEventListener('change', function () {
      $$('tbody input[type="checkbox"]').forEach(function (cb) {
        var tr = cb.closest('tr');
        if (tr && !tr.classList.contains('asm-hidden')) cb.checked = all.checked;
      });
    });
  }
  function pager(totalLabel) {
    on(/^(Previous|Next)$/, function () {
      A.toast('Showing all ' + totalLabel + ' (demo data fits on one page).');
    });
  }
  function codeOk(input) { /* demo 2-step code: any 6 digits */
    if (!input) return true;
    if (/^\d{6}$/.test(input.value.trim())) return true;
    A.fieldError(input, 'Enter the 6-digit code from your authenticator app.');
    input.focus();
    return false;
  }

  /* ================================================================
     14 · Admin console
     ================================================================ */

  /* ---- Users list (shared base of list / detail / suspend screens) ---- */
  function usersBase() {
    var rows = $$('tbody tr');
    /* Re-apply persisted restrictions to the status column. */
    var restricted = {};
    actions().forEach(function (a) {
      if (a.type === 'restrict') restricted[a.detail.name] = a.detail;
      if (a.type === 'unrestrict') delete restricted[a.detail.name];
    });
    rows.forEach(function (tr) {
      var name = rowName(tr), cells = $$('td', tr);
      if (restricted[name] && cells[3]) cells[3].textContent = 'Restricted';
    });

    var search = $('#us');
    var roleSel = $('select[aria-label="Role"]');
    var statusSel = $('select[aria-label="Status"]');
    var joinedSel = $('select[aria-label="Joined"]');
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var role = roleSel ? roleSel.value : 'All roles';
      var status = statusSel ? statusSel.value : 'Any status';
      var joined = joinedSel ? joinedSel.value : '';
      var shown = 0;
      rows.forEach(function (tr) {
        var cells = $$('td', tr), text = txt(tr).toLowerCase();
        var hit = !q || text.indexOf(q) !== -1;
        if (hit && role !== 'All roles') {
          var want = role.replace(/s$/, ''); /* Students -> Student */
          hit = cells[2] && txt(cells[2]) === want;
        }
        if (hit && status !== 'Any status') {
          hit = cells[3] && txt(cells[3]).indexOf(status.replace(/ \(30 days\)/, '')) !== -1;
        }
        if (hit && /Last (\d+) days/.test(joined)) {
          var limit = Number(RegExp.$1), last = cells[6] ? txt(cells[6]) : '';
          var days = /(\d+) days ago/.test(last) ? Number(RegExp.$1)
            : /Yesterday/.test(last) ? 1 : 0;
          hit = days <= limit;
        }
        tr.classList.toggle('asm-hidden', !hit);
        if (hit) shown++;
      });
      return shown;
    }
    if (search) search.addEventListener('input', apply);
    [roleSel, statusSel, joinedSel].forEach(function (s) {
      if (s) s.addEventListener('change', apply);
    });
    wireSelectAll();
    pager('6 users');

    on(/^Export \(CSV\)$/, function () {
      var n = exportVisibleCSV('admin-users.csv');
      if (n) A.toast('Exported ' + n + ' visible user(s) as CSV.', 'ok');
    });
    on(/^Open$/, function (el) {
      var tr = el.closest('tr');
      logAction('open-user', { name: tr ? rowName(tr) : '' });
      A.go('14-admin-console/AdminUsersUser.html');
    });
    function needSelection(verb) {
      var names = checkedNames();
      if (!names.length) A.toast('Select at least one user to ' + verb + '.', 'err');
      return names;
    }
    on(/^Email$/, function () {
      var names = needSelection('email');
      if (!names.length) return;
      var m = A.modal('<h2>Email ' + names.length + ' user(s)</h2>' +
        '<p class="small muted">To: ' + esc(names.join(', ')) + '</p>' +
        '<label>Subject<input class="ctl" data-f="subject" placeholder="Subject"></label>' +
        '<label>Message<textarea class="ctl" rows="4" data-f="body"></textarea></label>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="send">Send (simulated)</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'no') { m.close(); return; }
        var subject = $('[data-f="subject"]', m.el), body = $('[data-f="body"]', m.el);
        if (!subject.value.trim()) { A.fieldError(subject, 'Add a subject.'); return; }
        if (!body.value.trim()) { A.fieldError(body, 'Write a message.'); return; }
        logAction('email-users', { names: names, subject: subject.value.trim() });
        m.close();
        A.toast('Email queued for ' + names.length + ' user(s). (Simulated send.)', 'ok');
      });
    });
    on(/^Re-check enrolment$/, function () {
      var names = needSelection('re-check');
      if (!names.length) return;
      logAction('recheck-enrolment', { names: names });
      A.toast('Enrolment re-check started for ' + names.join(', ') + '. (Simulated.)', 'ok');
    });
    on(/^Restrict$/, function () {
      var names = needSelection('restrict');
      if (!names.length) return;
      logAction('restrict-open', { name: names[0] });
      A.go('14-admin-console/AdminUsersSuspend.html');
    });
  }

  A.page('AdminUsers.html', function () { showFlash(); usersBase(); });

  A.page('AdminUsersUser.html', function () {
    usersBase();
    var opened = lastAction('open-user');
    var name = opened && opened.detail.name ? opened.detail.name : 'Faisal Qureshi';
    $$('h2').forEach(function (h) { if (txt(h) === 'Faisal Qureshi') h.textContent = name; });

    on(/^Reveal phone$/, function (el) {
      logAction('reveal-phone', { name: name });
      el.textContent = '+92 3•• ••• 4410';
      A.toast('Phone reveal logged in the audit trail. (Demo number stays masked.)');
    });
    on(/^Reset 2FA$/, function () {
      A.confirm({ title: 'Reset 2FA for ' + name + '?',
        body: 'They will set up a new authenticator at next sign-in.',
        confirmLabel: 'Reset 2FA', danger: true }).then(function (ok) {
        if (!ok) return;
        logAction('reset-2fa', { name: name });
        A.toast('2FA reset for ' + name + '. (Simulated.)', 'ok');
      });
    });
    on(/^(Pause|Resume) payouts$/, function (el) {
      var pausing = /^Pause/.test(txt(el));
      logAction(pausing ? 'pause-payouts' : 'resume-payouts', { name: name });
      el.textContent = pausing ? 'Resume payouts' : 'Pause payouts';
      A.toast('Payouts ' + (pausing ? 'paused' : 'resumed') + ' for ' + name + '.', 'ok');
    });
    on(/^Restrict account$/, function () {
      logAction('restrict-open', { name: name });
      A.go('14-admin-console/AdminUsersSuspend.html');
    });
    /* Admin note: add a save button next to the existing textarea. */
    var note = $('textarea[placeholder*="admins only"]');
    if (note && !note.getAttribute('data-wired')) {
      note.setAttribute('data-wired', '1');
      var saved = actions().filter(function (a) {
        return a.type === 'user-note' && a.detail.name === name;
      });
      if (saved.length) note.value = saved[saved.length - 1].detail.note;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sa-btn sa-btn-sm';
      btn.textContent = 'Save note';
      note.insertAdjacentElement('afterend', btn);
      btn.addEventListener('click', function () {
        if (!note.value.trim()) { A.fieldError(note, 'Write a note first.'); return; }
        logAction('user-note', { name: name, note: note.value.trim() });
        A.toast('Note saved for ' + name + ' (admins only, logged).', 'ok');
      });
    }
  });

  A.page('AdminUsersSuspend.html', function () {
    usersBase();
    pills();
    var opened = lastAction('restrict-open');
    var name = opened && opened.detail.name ? opened.detail.name : 'Faisal Qureshi';
    $$('h2').forEach(function (h) {
      if (/^Restrict .*\\?$/.test(txt(h))) h.textContent = 'Restrict ' + name + '?';
    });
    var duration = '14 days';
    $$('.pill').forEach(function (p) {
      if (txt(p) === duration) p.setAttribute('data-on', 'true');
      p.addEventListener('click', function () {
        duration = txt(p);
        $$('button').forEach(function (b) {
          if (/^Restrict/.test(txt(b)) && b.classList.contains('sa-btn-danger')) {
            b.textContent = duration === 'Permanent ban'
              ? 'Ban permanently' : 'Restrict for ' + duration;
          }
        });
      });
    });
    wireModalClose('14-admin-console/AdminUsers.html');
    on(/^(Restrict for|Ban permanently)/, function () {
      var reason = $('#rs'), note = $('#in');
      if (note && !note.value.trim()) {
        A.fieldError(note, 'An internal note is required.');
        note.focus();
        return;
      }
      A.confirm({ title: (duration === 'Permanent ban' ? 'Ban ' : 'Restrict ') + name + '?',
        body: 'Reason shown to the user: ' + (reason ? reason.value : '') +
          ' · Duration: ' + duration + '.',
        confirmLabel: 'Yes, restrict', danger: true }).then(function (ok) {
        if (!ok) return;
        logAction('restrict', { name: name, reason: reason ? reason.value : '',
          duration: duration, note: note ? note.value.trim() : '' });
        flash(name + ' restricted (' + duration + '). Status saved.');
        A.go('14-admin-console/AdminUsers.html');
      });
    });
  });

  /* ---- Cases & disputes ---- */
  function caseBase() {
    var assignee = $('select[aria-label="Assignee"]');
    if (assignee) {
      var saved = lastAction('case-assignee');
      if (saved) assignee.value = saved.detail.assignee;
      assignee.addEventListener('change', function () {
        logAction('case-assignee', { assignee: assignee.value });
        A.toast('Case assigned to ' + assignee.value.replace(/^Assigned: /, '') + '.', 'ok');
      });
    }
    var note = $('textarea[placeholder*="note for other admins"]');
    if (note && !note.getAttribute('data-wired')) {
      note.setAttribute('data-wired', '1');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sa-btn sa-btn-sm';
      btn.textContent = 'Add note';
      note.insertAdjacentElement('afterend', btn);
      var list = document.createElement('div');
      btn.insertAdjacentElement('afterend', list);
      function renderNotes() {
        list.innerHTML = actions().filter(function (a) { return a.type === 'case-note'; })
          .map(function (a) {
            return '<p class="small"><strong>Admin note:</strong> ' + esc(a.detail.note) + '</p>';
          }).join('');
      }
      renderNotes();
      btn.addEventListener('click', function () {
        if (!note.value.trim()) { A.fieldError(note, 'Write a note first.'); return; }
        logAction('case-note', { note: note.value.trim() });
        note.value = ''; renderNotes();
        A.toast('Note added to the case.', 'ok');
      });
    }
    function chosenOutcome() {
      var r = $('input[name="out"]:checked');
      var label = r ? r.closest('label') : null;
      return label ? txt(label) : 'Free redo session';
    }
    on(/^Review and decide$/, function () {
      var msg = $('#msg');
      var template = $$('input[type="checkbox"]').filter(function (c) {
        var l = c.closest('label');
        return l && /Use template/.test(txt(l));
      })[0];
      if (msg && !msg.value.trim() && template && template.checked) {
        msg.value = 'We reviewed your session. The connection failed on our side, ' +
          'so we are arranging a free redo and holding the payment until it is confirmed.';
      }
      if (msg && !msg.value.trim()) {
        A.fieldError(msg, 'Write the message both parties will receive, or use the template.');
        msg.focus();
        return;
      }
      logAction('case-draft', { outcome: chosenOutcome(),
        message: msg ? msg.value.trim() : '' });
      A.go('14-admin-console/AdminCaseDecide.html');
    });
    return chosenOutcome;
  }

  A.page('AdminCase.html', function () { showFlash(); caseBase(); });

  A.page('AdminCaseDecide.html', function () {
    var chosenOutcome = caseBase();
    var draft = lastAction('case-draft');
    var outcome = draft ? draft.detail.outcome : chosenOutcome();
    /* Show the chosen outcome inside the confirm dialog. */
    var heading = $$('h2').filter(function (h) { return txt(h) === 'Confirm decision'; })[0];
    if (heading) {
      var p = document.createElement('p');
      p.className = 'small';
      p.innerHTML = '<strong>Outcome:</strong> ' + esc(outcome) +
        (draft && draft.detail.message
          ? '<br><strong>Message:</strong> ' + esc(draft.detail.message) : '');
      heading.insertAdjacentElement('afterend', p);
    }
    on(/^Back$/, function () { A.go('14-admin-console/AdminCase.html'); });
    A.click('.modal-x', function () { A.go('14-admin-console/AdminCase.html'); });
    on(/^Confirm and notify$/, function () {
      if (!codeOk($('#tc'))) return;
      logAction('case-decision', { outcome: outcome,
        message: draft ? draft.detail.message : '' });
      flash('Decision saved: ' + outcome + '. Both parties notified (simulated).');
      A.go('14-admin-console/AdminDispute.html');
    });
  });

  A.page('AdminDispute.html', function () {
    showFlash();
    /* Quick-decision panel for CASE-1110. */
    var decided = lastAction('dispute-decision');
    function markDecided(label) {
      $$('button').forEach(function (b) {
        if (/^(Approve 50% refund|Full refund|Release to mentor)$/.test(txt(b))) {
          b.disabled = true;
        }
      });
      $$('.sa-badge').forEach(function (badge) {
        if (/Open/.test(txt(badge))) badge.textContent = 'Decided · ' + label;
      });
    }
    if (decided) markDecided(decided.detail.decision);
    on(/^(Approve 50% refund|Full refund|Release to mentor)$/, function (el) {
      var decision = txt(el);
      A.confirm({ title: decision + '?',
        body: 'CASE-1110 · PKR 3,150 held. This moves money and notifies both parties.',
        confirmLabel: decision, danger: /refund/i.test(decision) }).then(function (ok) {
        if (!ok) return;
        logAction('dispute-decision', { case: 'CASE-1110', decision: decision });
        markDecided(decision);
        A.toast('CASE-1110 decided: ' + decision + '. (Simulated money movement.)', 'ok');
      });
    });
    A.click('a[href*="AdminCase.html"]', function (el) {
      var tr = el.closest('tr');
      if (tr) logAction('open-case', { row: txt(tr).slice(0, 80) });
    });
  });

  /* ---- Finance ---- */
  function financeBase() {
    var period = $('select[aria-label="Period"]');
    if (period) {
      var saved = lastAction('finance-period');
      if (saved) period.value = saved.detail.period;
      period.addEventListener('change', function () {
        logAction('finance-period', { period: period.value });
        $$('p,span,div').forEach(function (el) {
          if (el.children.length === 0 && /· all amounts in PKR/.test(txt(el))) {
            el.textContent = period.value + ' · all amounts in PKR · ' +
              'ledger entries can\'t be edited or deleted';
          }
        });
        A.toast(period.value === 'October 2026'
          ? 'Showing October 2026.'
          : 'Period set to ' + period.value + '. Demo rows below are October data; ' +
            'the backend will return ' + period.value + ' figures.');
      });
    }
    on(/^Reports$/, function () { A.go('14-admin-console/AdminFinanceExport.html'); });
    on(/^Prepare batch$/, function () { A.go('14-admin-console/AdminFinancePayout.html'); });
    on(/^Review mismatches$/, function () {
      var held = $$('tbody tr').filter(function (tr) {
        return /On hold|New method/.test(txt(tr));
      }).map(function (tr) { return '<li>' + esc(txt(tr)) + '</li>'; }).join('');
      var m = A.modal('<h2>Payout mismatches</h2><ul>' +
        (held || '<li>None.</li>') + '</ul>' +
        '<div class="asm-actions"><button type="button" class="sa-btn sa-btn-primary" data-x="ok">Done</button></div>');
      m.el.addEventListener('click', function (e) {
        if (e.target.closest('[data-x]')) m.close();
      });
    });
  }

  A.page('AdminFinance.html', function () { showFlash(); financeBase(); });

  A.page('AdminFinanceExport.html', function () {
    financeBase();
    pills();
    wireModalClose('14-admin-console/AdminFinance.html');
    on(/^Export$/, function () {
      var from = $('#fr'), to = $('#to'), report = $('#rt');
      if (from && !from.value.trim()) { A.fieldError(from, 'Pick a start date.'); return; }
      if (to && !to.value.trim()) { A.fieldError(to, 'Pick an end date.'); return; }
      var format = selectedPill() || 'CSV';
      /* Demo: every format downloads the visible rows as CSV. */
      var n = exportVisibleCSV('finance-report.csv');
      var repeat = $$('input[type="checkbox"]').filter(function (c) {
        var l = c.closest('label');
        return l && /Repeat monthly/.test(txt(l));
      })[0];
      logAction('finance-export', { report: report ? report.value : '',
        from: from ? from.value : '', to: to ? to.value : '', format: format,
        repeatMonthly: !!(repeat && repeat.checked) });
      if (n) {
        A.toast('Exported ' + n + ' visible row(s) as CSV' +
          (format !== 'CSV' ? ' (demo: ' + format + ' is generated by the backend later)' : '') +
          (repeat && repeat.checked ? ' · monthly repeat saved' : '') + '.', 'ok');
      }
    });
  });

  A.page('AdminFinancePayout.html', function () {
    financeBase();
    wireModalClose('14-admin-console/AdminFinance.html');
    on(/^Send for approval$/, function () {
      if (!codeOk($('#pc'))) return;
      A.confirm({ title: 'Send payout batch for approval?',
        body: 'PKR 204,405 to 31 mentors. A second admin must approve before money moves.',
        confirmLabel: 'Send for approval' }).then(function (ok) {
        if (!ok) return;
        logAction('payout-approval', { amount: 204405, mentors: 31 });
        flash('Payout batch sent for approval (simulated). No money has moved yet.');
        A.go('14-admin-console/AdminFinance.html');
      });
    });
  });

  /* ---- Support inbox ---- */
  A.page('AdminSupport.html', function () {
    showFlash();
    var tickets = $$('a[href="#t"]');
    var mine = ['SUP-4480', 'SUP-4471'];
    var unassigned = ['SUP-4466', 'SUP-4459'];
    var topicSel = $('select[aria-label="Topic"]');
    var sortSel = $('select[aria-label="Sort"]');
    var statusSel = $('select[aria-label="Status"]');
    var current = 'SUP-4471';
    var mode = 'reply';

    function ticketId(el) {
      var m = txt(el).match(/SUP-\d+/);
      return m ? m[0] : '';
    }
    function statuses() {
      var map = {};
      actions().forEach(function (a) {
        if (a.type === 'support-status') map[a.detail.ticket] = a.detail.status;
      });
      return map;
    }
    function applyFilter() {
      var tabBtn = $$('button').filter(function (b) {
        return /^(Mine|Unassigned|All open)/.test(txt(b)) &&
          b.getAttribute('aria-pressed') === 'true';
      })[0];
      var tab = tabBtn ? txt(tabBtn) : 'All open';
      var topic = topicSel ? topicSel.value : 'All topics';
      tickets.forEach(function (t) {
        var id = ticketId(t), hit = true;
        if (/^Mine/.test(tab)) hit = mine.indexOf(id) !== -1;
        if (/^Unassigned/.test(tab)) hit = unassigned.indexOf(id) !== -1;
        if (hit && topic !== 'All topics') hit = txt(t).indexOf(topic) !== -1;
        t.classList.toggle('asm-hidden', !hit);
      });
    }
    $$('button').forEach(function (b) {
      if (/^(Mine|Unassigned|All open)/.test(txt(b))) {
        b.addEventListener('click', function () {
          $$('button').forEach(function (x) {
            if (/^(Mine|Unassigned|All open)/.test(txt(x))) {
              x.setAttribute('aria-pressed', String(x === b));
            }
          });
          applyFilter();
        });
      }
    });
    if (topicSel) topicSel.addEventListener('change', applyFilter);
    if (sortSel) sortSel.addEventListener('change', function () {
      if (!tickets.length) return;
      var parent = tickets[0].parentElement;
      var sorted = tickets.slice().sort(function (a, b) {
        return sortSel.value === 'Newest'
          ? ticketId(b).localeCompare(ticketId(a))
          : (/Overdue/.test(txt(b)) ? 1 : 0) - (/Overdue/.test(txt(a)) ? 1 : 0);
      });
      sorted.forEach(function (t) { parent.appendChild(t); });
      tickets = sorted;
      A.toast('Sorted by ' + sortSel.value + '.');
    });

    tickets.forEach(function (t) {
      t.addEventListener('click', function (ev) {
        ev.preventDefault();
        current = ticketId(t) || current;
        var subject = txt(t).replace(/\s*(Overdue.*|Waiting|\d+ [hd] left).*$/, '');
        $$('h2,h3').forEach(function (h) {
          if (/Refund hasn't reached/.test(txt(h))) h.textContent = subject;
        });
        if (statusSel) statusSel.value = statuses()[current] || 'Open';
        A.toast('Opened ' + current + '. (Demo detail panel.)');
      });
    });
    if (statusSel) statusSel.addEventListener('change', function () {
      logAction('support-status', { ticket: current, status: statusSel.value });
      A.toast(current + ' set to "' + statusSel.value + '".', 'ok');
    });
    on(/^Escalate to finance$/, function () {
      A.confirm({ title: 'Escalate ' + current + ' to finance?',
        body: 'Finance gets the ticket, the booking and the ledger reference.',
        confirmLabel: 'Escalate' }).then(function (ok) {
        if (!ok) return;
        logAction('support-escalate', { ticket: current });
        A.toast(current + ' escalated to finance. (Simulated.)', 'ok');
      });
    });

    var form = $('form');
    if (form) form.setAttribute('data-handled', '1');
    on(/^Reply to user$/, function () { mode = 'reply'; A.toast('Replying to the user.'); });
    on(/^Internal note$/, function () {
      mode = 'note'; A.toast('Internal note — the user will not see this.');
    });
    var savedReply = $('select[aria-label="Saved reply"]');
    var replyBox = $('#ar');
    if (savedReply && replyBox) {
      savedReply.addEventListener('change', function () {
        if (/Refund settled/.test(savedReply.value)) {
          replyBox.value = 'Hi Sara, Safepay confirms the refund was settled on 30 Sep. ' +
            'Easypaisa sometimes takes a little longer to show it — could you check your ' +
            'wallet history and share a screenshot if it is still missing?';
        } else if (/screenshot/i.test(savedReply.value)) {
          replyBox.value = 'Could you share a screenshot of your wallet history so we can ' +
            'trace this with the payment provider?';
        }
      });
    }
    on(/^Send reply$/, function () {
      if (!replyBox) return;
      if (!replyBox.value.trim()) {
        A.fieldError(replyBox, mode === 'note' ? 'Write the note first.' : 'Write a reply first.');
        return;
      }
      var waiting = $$('input[type="checkbox"]', form || document).filter(function (c) {
        var l = c.closest('label');
        return l && /Waiting for user/.test(txt(l));
      })[0];
      logAction(mode === 'note' ? 'support-note' : 'support-reply',
        { ticket: current, body: replyBox.value.trim() });
      if (form) {
        var p = document.createElement('p');
        p.className = 'small';
        p.innerHTML = '<strong>' + (mode === 'note' ? 'Internal note' : 'Reply sent') +
          ':</strong> ' + esc(replyBox.value.trim());
        form.parentElement.insertBefore(p, form);
      }
      replyBox.value = '';
      if (waiting && waiting.checked && statusSel) {
        statusSel.value = 'Waiting for user';
        logAction('support-status', { ticket: current, status: 'Waiting for user' });
      }
      A.toast(mode === 'note' ? 'Internal note saved.' :
        'Reply sent on ' + current + '. (Simulated send.)', 'ok');
    });
  });

  /* ---- Team & roles ---- */
  function teamBase() {
    var tbody = $('tbody');
    /* Re-apply removals, role edits and invites. */
    var removed = {}, roles = {}, invites = [];
    actions().forEach(function (a) {
      if (a.type === 'team-remove') removed[a.detail.email] = true;
      if (a.type === 'team-role') roles[a.detail.email] = a.detail.role;
      if (a.type === 'team-invite') invites.push(a.detail);
    });
    $$('tbody tr').forEach(function (tr) {
      var m = txt(tr).match(/[\w.]+@studyabroadmentor\.pk/);
      if (!m) return;
      if (removed[m[0]]) tr.classList.add('asm-hidden');
      var cells = $$('td', tr);
      if (roles[m[0]] && cells[1]) cells[1].textContent = roles[m[0]];
    });
    if (tbody) {
      invites.forEach(function (inv) {
        if (removed[inv.email] || txt(tbody).indexOf(inv.email) !== -1) return;
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + esc(inv.email) + '</td><td>' + esc(inv.role) +
          '</td><td>Invite sent</td><td>—</td>' +
          '<td><button type="button" class="sa-btn sa-btn-ghost sa-btn-sm">Resend</button></td>';
        tbody.appendChild(tr);
      });
    }
    on(/^Invite teammate$/, function () { A.go('14-admin-console/AdminTeamInvite.html'); });
    on(/^Resend$/, function (el) {
      var tr = el.closest('tr');
      logAction('team-resend', { row: tr ? txt(tr).slice(0, 80) : '' });
      A.toast('Invite re-sent. (Simulated email.)', 'ok');
    });
    on(/^Edit role$/, function (el) {
      var tr = el.closest('tr'), cells = tr ? $$('td', tr) : [];
      var m = tr ? txt(tr).match(/[\w.]+@studyabroadmentor\.pk/) : null;
      var email = m ? m[0] : '';
      var m2 = A.modal('<h2>Edit role</h2><p class="small muted">' + esc(email) + '</p>' +
        '<label>Role<select class="ctl" data-f="role">' +
        ['Trust & safety', 'Finance', 'Support', 'Content'].map(function (r) {
          return '<option' + (cells[1] && txt(cells[1]) === r ? ' selected' : '') +
            '>' + r + '</option>';
        }).join('') + '</select></label>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="remove">Remove member</button>' +
        '<button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="save">Save role</button></div>');
      m2.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        var act = b.getAttribute('data-x');
        if (act === 'no') { m2.close(); return; }
        if (act === 'save') {
          var role = $('[data-f="role"]', m2.el).value;
          logAction('team-role', { email: email, role: role });
          if (cells[1]) cells[1].textContent = role;
          m2.close();
          A.toast(email + ' is now ' + role + '.', 'ok');
          return;
        }
        m2.close();
        A.confirm({ title: 'Remove ' + email + '?',
          body: 'They lose admin access immediately. This is logged.',
          confirmLabel: 'Remove member', danger: true }).then(function (ok) {
          if (!ok) return;
          logAction('team-remove', { email: email });
          if (tr) tr.classList.add('asm-hidden');
          A.toast(email + ' removed from the team.', 'ok');
        });
      });
    });
    on(/^Manage$/, function () {
      A.toast('The owner account is managed from account security. ' +
        'Use Edit role for other members.');
    });
  }

  A.page('AdminTeam.html', function () { showFlash(); teamBase(); });

  A.page('AdminTeamInvite.html', function () {
    teamBase();
    wireModalClose('14-admin-console/AdminTeam.html');
    on(/^Send invite$/, function () {
      var email = $('#ie'), expiry = $('#ix');
      var roleRadio = $('input[name="role"]:checked');
      var roleLabel = roleRadio ? roleRadio.closest('label') : null;
      if (email && !A.emailOk(email.value)) {
        A.fieldError(email, 'Enter a valid work email.'); email.focus(); return;
      }
      if (!roleRadio) { A.toast('Pick a role for this teammate.', 'err'); return; }
      if (expiry && expiry.value.trim() &&
          !/^\d{1,2} [A-Za-z]{3} \d{4}$/.test(expiry.value.trim())) {
        A.fieldError(expiry, 'Use the format dd mmm yyyy, e.g. 31 Dec 2026.');
        return;
      }
      var role = roleLabel ? txt(roleLabel).split(/ (Verification|Ledger|Inbox|Fact)/)[0] : 'Support';
      logAction('team-invite', { email: email ? email.value.trim() : '', role: role,
        accessEnds: expiry ? expiry.value.trim() : '' });
      flash('Invite sent to ' + (email ? email.value.trim() : '') + ' as ' + role +
        '. (Simulated email.)');
      A.go('14-admin-console/AdminTeam.html');
    });
  });

  /* ---- Audit log ---- */
  function auditBase() {
    var rows = $$('tbody tr');
    var search = $('#as');
    var adminSel = $('select[aria-label="Admin"]');
    var actionSel = $('select[aria-label="Action"]');
    var whenSel = $('select[aria-label="When"]');
    var categories = {
      'Money moved': /paid|payout|refund/i,
      'Account restricted': /restrict/i,
      'Personal data viewed': /viewed|opened dispute/i,
      'Settings changed': /paused|edited fact/i
    };
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      rows.forEach(function (tr) {
        var cells = $$('td', tr), hit = !q || txt(tr).toLowerCase().indexOf(q) !== -1;
        if (hit && adminSel && adminSel.value !== 'All admins') {
          hit = cells[1] && txt(cells[1]) === adminSel.value;
        }
        if (hit && actionSel && categories[actionSel.value]) {
          hit = categories[actionSel.value].test(txt(tr));
        }
        /* Demo rows are all from 20–21 Oct, inside both 7- and 30-day windows. */
        tr.classList.toggle('asm-hidden', !hit);
      });
    }
    if (search) search.addEventListener('input', apply);
    [adminSel, actionSel].forEach(function (s) {
      if (s) s.addEventListener('change', apply);
    });
    if (whenSel) whenSel.addEventListener('change', function () {
      if (/Custom/.test(whenSel.value)) {
        A.toast('Custom range needs the backend; demo rows are 20–21 Oct.');
      } else apply();
    });
    on(/^Export \(CSV\)$/, function () {
      var n = exportVisibleCSV('audit-log.csv');
      if (n) A.toast('Exported ' + n + ' visible audit entr' + (n === 1 ? 'y' : 'ies') + '.', 'ok');
    });
    on(/^View$/, function (el) {
      var tr = el.closest('tr'), cells = tr ? $$('td', tr) : [];
      logAction('audit-open', {
        time: cells[0] ? txt(cells[0]) : '', admin: cells[1] ? txt(cells[1]) : '',
        action: cells[2] ? txt(cells[2]) : '', target: cells[3] ? txt(cells[3]) : '',
        from: cells[4] ? txt(cells[4]) : ''
      });
      A.go('14-admin-console/AdminAuditEntry.html');
    });
  }

  A.page('AdminAudit.html', function () { auditBase(); });

  A.page('AdminAuditEntry.html', function () {
    auditBase();
    var entry = lastAction('audit-open');
    if (entry && entry.detail.action) {
      var d = entry.detail;
      $$('h2').forEach(function (h) {
        if (txt(h) === 'Platform setting changed') h.textContent = d.action;
      });
      /* Swap the demo detail values for the row that was opened. */
      var swaps = [
        [/Wed 21 Oct 2026, 16:02:11 PKT/, d.time + ' PKT'],
        [/Husnain A\. · Owner · 2FA verified/, d.admin + ' · 2FA verified'],
        [/39\.45\.12\.88 · Lahore · Chrome 129/, d.from]
      ];
      $$('dd,td,p,span,div').forEach(function (el) {
        if (el.children.length) return;
        swaps.forEach(function (s) {
          if (s[0].test(el.textContent)) el.textContent = el.textContent.replace(s[0], s[1]);
        });
      });
    }
    A.click('button[aria-label="Close"]', function () {
      A.go('14-admin-console/AdminAudit.html');
    });
    on(/^Copy entry as JSON$/, function () {
      var d = entry ? entry.detail : { action: 'Platform setting changed' };
      var json = JSON.stringify(d, null, 2);
      function done() { A.toast('Audit entry copied as JSON.', 'ok'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(done, function () {
          download('audit-entry.json', json, 'application/json'); done();
        });
      } else {
        download('audit-entry.json', json, 'application/json'); done();
      }
    });
  });

  /* ================================================================
     15 · System states & feedback patterns
     ================================================================ */

  A.page('Errors.html', function () {
    /* Links (bookings / switch account / support) already navigate.
       Add an explicit back action for completeness. */
    on(/^(Retry|Try again|Back|Go back|Home)$/, function (el) {
      if (/Home/.test(txt(el))) A.go('01-sign-up-onboarding/Landing.html');
      else if (history.length > 1) history.back();
      else A.go('03-bookings-messages/Bookings.html');
    });
  });

  A.page('ErrorsBrowser.html', function () {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        A.toast('Install the latest ' + txt(a).replace(/ Recommended$/, '') +
          ' from its official site, then reopen your session link.');
      });
    });
    /* The design has no continue button; add one so users are not stuck. */
    var main = $('main') || document.body;
    var wrap = document.createElement('p');
    var ua = navigator.userAgent;
    var browser = /Edg\//.test(ua) ? 'Microsoft Edge'
      : /Firefox\//.test(ua) ? 'Firefox'
      : /Chrome\//.test(ua) ? 'Google Chrome'
      : /Safari\//.test(ua) ? 'Safari' : 'this browser';
    wrap.innerHTML = '<span class="small muted">You are using ' + esc(browser) +
      '. Everything except video calls still works here.</span> ';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sa-btn';
    btn.textContent = 'Continue anyway';
    btn.addEventListener('click', function () { A.go('02-find-book/Main.html'); });
    wrap.appendChild(btn);
    main.appendChild(wrap);
  });

  A.page('ErrorsOffline.html', function () {
    var retryBtn = $$('button').filter(function (b) { return /^Try again$/.test(txt(b)); })[0];
    var statusLine = $$('p,span,div').filter(function (el) {
      return !el.children.length && /Retrying in \d+ seconds/.test(txt(el));
    })[0];
    var seconds = 8, timer = null;
    function retry() {
      if (navigator.onLine) {
        A.toast('You are back online.', 'ok');
        if (history.length > 1) history.back();
        else A.go('03-bookings-messages/Bookings.html');
      } else {
        A.toast('Still offline. Check Wi-Fi or mobile data.', 'err');
        seconds = 8;
      }
    }
    if (retryBtn) retryBtn.addEventListener('click', retry);
    function tick() {
      if (statusLine) {
        statusLine.textContent = navigator.onLine
          ? 'Connection restored.' : 'Retrying in ' + seconds + ' seconds…';
      }
      if (!navigator.onLine) {
        seconds--;
        if (seconds < 0) { seconds = 8; retry(); }
      }
    }
    timer = setInterval(tick, 1000);
    tick();
    window.addEventListener('online', function () {
      A.toast('Back online — unsent messages will send now.', 'ok');
      tick();
    });
    window.addEventListener('offline', function () {
      A.toast('You went offline. Saved pages still work.', 'err');
      tick();
    });
    window.addEventListener('beforeunload', function () { clearInterval(timer); });
  });

  A.page('ErrorsRatelimit.html', function () {
    var btn = $$('button').filter(function (b) { return /^Try again/.test(txt(b)); })[0];
    if (!btn) return;
    var m = txt(btn).match(/(\d+):(\d{2})/);
    var seconds = m ? Number(m[1]) * 60 + Number(m[2]) : 42;
    btn.disabled = true;
    function render() {
      btn.textContent = seconds > 0
        ? 'Try again in ' + Math.floor(seconds / 60) + ':' +
          ('0' + (seconds % 60)).slice(-2)
        : 'Try again';
      btn.disabled = seconds > 0;
    }
    render();
    var timer = setInterval(function () {
      seconds--;
      render();
      if (seconds <= 0) clearInterval(timer);
    }, 1000);
    btn.addEventListener('click', function () {
      if (seconds > 0) return;
      A.toast('Thanks for waiting — trying again.', 'ok');
      if (history.length > 1) history.back();
      else A.go('01-sign-up-onboarding/Landing.html');
    });
  });

  A.page('Patterns.html', function () {
    /* Toast demos: the static toast cards and their action buttons. */
    $$('.toast').forEach(function (t) {
      t.style.cursor = 'pointer';
      t.title = 'Click to preview this toast';
      t.addEventListener('click', function (ev) {
        if (ev.target.closest('button')) return;
        A.toast(esc(txt(t).replace(/\s*(View|Undo|Retry now)$/, '')), 'ok');
      });
    });
    on(/^View$/, function () { A.toast('Opening the booking request… (demo)'); });
    on(/^Undo$/, function () { A.toast('Undone. The message is back.', 'ok'); });
    on(/^Retry now$/, function () { A.toast('Checklist saved on retry. (Simulated.)', 'ok'); });
    on(/^Resend email$/, function (el) {
      el.disabled = true;
      var left = 30, label = txt(el);
      el.textContent = 'Resent — wait ' + left + 's';
      var t = setInterval(function () {
        left--;
        if (left <= 0) { clearInterval(t); el.disabled = false; el.textContent = label; }
        else el.textContent = 'Resent — wait ' + left + 's';
      }, 1000);
      A.toast('Verification email re-sent. (Simulated.)', 'ok');
    });
    A.click('button[aria-label="Dismiss"]', function (el) {
      var banner = el.closest('div,section,aside');
      if (banner) banner.classList.add('asm-hidden');
      A.toast('Banner dismissed.');
    });
    on(/^Try again$/, function () {
      A.toast('Reloaded. (Demo empty state — no data changed.)', 'ok');
    });
    on(/^Keep booking$/, function (el) {
      var dialog = el.closest('div,section');
      if (dialog) dialog.classList.add('asm-hidden');
      A.toast('Booking kept.', 'ok');
    });
    on(/^Cancel and refund$/, function (el) {
      A.confirm({ title: 'Cancel this booking?',
        body: 'The student is refunded in full. This cannot be undone.',
        confirmLabel: 'Cancel and refund', danger: true }).then(function (ok) {
        if (!ok) return;
        var dialog = el.closest('div,section');
        if (dialog) dialog.classList.add('asm-hidden');
        logAction('pattern-cancel-demo', {});
        A.toast('Booking cancelled and refunded. (Demo dialog.)', 'ok');
      });
    });
    /* Inline-error demo fields validate live. */
    var em = $('#em'), pw = $('#pw');
    if (em) em.addEventListener('blur', function () {
      if (!A.emailOk(em.value)) A.fieldError(em, 'Enter a valid email address.');
      else if (em.value === 'sara.k@example.com') {
        A.fieldError(em, 'This address already has an account — sign in instead.');
      }
    });
    if (pw) pw.addEventListener('blur', function () {
      if (pw.value.length < 10) A.fieldError(pw, 'Use at least 10 characters.');
    });
  });

  /* ================================================================
     16 · Mentor sourcing
     ================================================================ */

  /* ---- Leads (searches) list ---- */
  A.page(['AdminLeads.html', 'AdminLeadsEmpty.html'], function () {
    showFlash();
    on(/^(New search|Start your first search)$/, function () {
      A.go('16-mentor-sourcing/AdminLeadsNew.html');
    });
    /* Country tabs filter the searches table. */
    var rows = $$('tbody tr');
    $$('button').forEach(function (b) {
      if (!/^(All|Germany|United Kingdom)$/.test(txt(b))) return;
      b.addEventListener('click', function () {
        $$('button').forEach(function (x) {
          if (/^(All|Germany|United Kingdom)$/.test(txt(x))) {
            x.setAttribute('aria-pressed', String(x === b));
          }
        });
        rows.forEach(function (tr) {
          var hit = txt(b) === 'All' || txt(tr).indexOf(txt(b)) !== -1;
          tr.classList.toggle('asm-hidden', !hit);
        });
      });
    });
    /* Searches created on AdminLeadsNew appear as extra rows. */
    var tbody = $('tbody');
    if (tbody) {
      store.get('leads', []).forEach(function (lead) {
        if (lead.type !== 'search') return;
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + esc(lead.country) + ' · moved in last ' +
          esc(lead.movedWindow || '12 months') +
          (lead.focus ? ' · ' + esc(lead.focus) : '') + '</td>' +
          '<td>Running · just started</td><td>—</td><td>—</td><td>—</td>' +
          '<td><a class="sa-btn sa-btn-sm" href="../../screens/16-mentor-sourcing/AdminLeadRun.html">View run</a></td>';
        tbody.appendChild(tr);
      });
    }
  });

  A.page('AdminLeadsNew.html', function () {
    pills();
    wireModalClose('16-mentor-sourcing/AdminLeads.html');
    var movedWindow = '12 months';
    $$('button').forEach(function (b) {
      if (/^(6 months|12 months|2 years)$/.test(txt(b))) {
        b.addEventListener('click', function () { movedWindow = txt(b); });
      }
    });
    A.click('a[href*="AdminLeadRun.html"]', function (el, ev) {
      if (!/Start search/.test(txt(el))) return;
      ev.preventDefault();
      var country = $('#nc'), focus = $('#nu'), max = $('#nm'), repeat = $('#nr');
      var sources = $$('.modal input[type="checkbox"]:checked, .modal-back input[type="checkbox"]:checked');
      if (!sources.length) {
        A.toast('Pick at least one source for the agent to search.', 'err');
        return;
      }
      var leads = store.get('leads', []);
      leads.push({ type: 'search', country: country ? country.value : 'Germany',
        movedWindow: movedWindow, city: selectedPill() || 'All cities',
        focus: focus ? focus.value.trim() : '',
        stopAfter: max ? max.value : '', repeat: repeat ? repeat.value : '',
        sources: sources.length, at: new Date().toISOString() });
      store.set('leads', leads);
      var q = queue();
      q.run = { status: 'running', progress: 5, country: country ? country.value : 'Germany',
        startedAt: new Date().toISOString() };
      saveQueue(q);
      flash('Search started for ' + (country ? country.value : 'Germany') +
        '. (Simulated agent run.)');
      A.go('16-mentor-sourcing/AdminLeadRun.html');
    });
  });

  /* ---- Lead review queue (shared base + modal/drawer variants) ---- */
  function leadStatuses() { return queue().statuses || {}; }
  function setLeadStatus(name, status, extra) {
    var q = queue();
    q.statuses = q.statuses || {};
    q.statuses[name] = status;
    if (extra) { q.details = q.details || {}; q.details[name] = extra; }
    saveQueue(q);
  }
  function queueBase() {
    var rows = $$('tbody tr');
    var statuses = leadStatuses();
    rows.forEach(function (tr) {
      var name = rowName(tr), cells = $$('td', tr);
      if (statuses[name] && cells[5]) {
        cells[5].innerHTML = '<strong>' + esc(statuses[name]) + '</strong>';
      }
    });
    wireSelectAll();
    pager('8 leads');

    var search = $('#ls');
    var countrySel = $('select[aria-label="Country"]');
    var movedSel = $('select[aria-label="Moved"]');
    var confSel = $('select[aria-label="Confidence"]');
    var contactSel = $('select[aria-label="Contact"]');
    var tab = 'All';
    var months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6,
      Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    function movedWithin(tr, limitMonths) {
      var m = txt(tr).match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/);
      if (!m) return false; /* "Last year" / unclear dates drop out of strict windows */
      var then = new Date(Number(m[2]), months[m[1]], 1);
      var now = new Date(2026, 9, 21); /* demo "today" used across the screens */
      return (now - then) / (30.44 * 24 * 3600 * 1000) <= limitMonths;
    }
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      rows.forEach(function (tr) {
        var cells = $$('td', tr), text = txt(tr).toLowerCase();
        var status = cells[5] ? txt(cells[5]) : '';
        var hit = !q || text.indexOf(q) !== -1;
        if (hit && countrySel && countrySel.value !== 'All countries') {
          hit = countrySel.value === 'Germany'; /* demo rows are all German universities */
        }
        if (hit && movedSel) {
          var limit = /3 months/.test(movedSel.value) ? 3
            : /6 months/.test(movedSel.value) ? 6 : 12;
          hit = movedWithin(tr, limit);
        }
        if (hit && confSel && confSel.value !== 'Any confidence') {
          var conf = cells[3] ? txt(cells[3]) : '';
          hit = confSel.value === 'High only' ? conf === 'High'
            : conf === 'High' || conf === 'Medium';
        }
        if (hit && contactSel && contactSel.value !== 'Any contact') {
          var socialOnly = /Social only/.test(status);
          hit = contactSel.value === 'Social only' ? socialOnly : !socialOnly;
        }
        if (hit && tab !== 'All') {
          if (tab === 'To review') hit = /^New/.test(status);
          else if (tab === 'Approved') hit = /^(Approved|Emailed|Replied)/.test(status);
          else if (tab === 'Possible duplicates') hit = /duplicate/i.test(status);
          else if (tab === 'Rejected') hit = /^Rejected/.test(status);
        }
        tr.classList.toggle('asm-hidden', !hit);
      });
    }
    if (search) search.addEventListener('input', apply);
    [countrySel, movedSel, confSel, contactSel].forEach(function (s) {
      if (s) s.addEventListener('change', apply);
    });
    $$('[role="tab"]').forEach(function (t) {
      t.addEventListener('click', function () {
        tab = txt(t).replace(/\s*\d+$/, '');
        apply();
      });
    });

    function selection(verb) {
      var names = checkedNames();
      if (!names.length) A.toast('Select at least one lead to ' + verb + '.', 'err');
      return names;
    }
    function rememberSelection(names) {
      var q = queue(); q.selected = names; saveQueue(q);
    }
    /* Toolbar actions (the first Reject/Approve pair on the page). */
    var toolbar = $$('button').filter(function (b) {
      return /^(Reject|Approve|Approve and email)$/.test(txt(b)) && !b.closest('.modal,.modal-back');
    });
    toolbar.slice(0, 3).forEach(function (b) { /* drawer duplicates handled per-page */
      b.addEventListener('click', function () {
        var names = selection(txt(b).toLowerCase());
        if (!names.length) return;
        rememberSelection(names);
        if (txt(b) === 'Approve') {
          names.forEach(function (n) { setLeadStatus(n, 'Approved'); });
          /* Update the rows in place instead of reloading the page. */
          $$('tbody tr').forEach(function (tr) {
            var cells = $$('td', tr);
            if (names.indexOf(rowName(tr)) !== -1 && cells[5]) {
              cells[5].innerHTML = '<strong>Approved</strong>';
            }
            var cb = $('input[type="checkbox"]', tr);
            if (cb) cb.checked = false;
          });
          A.toast('Approved ' + names.length + ' lead(s): ' + names.join(', ') + '.', 'ok');
        } else if (txt(b) === 'Reject') {
          A.go('16-mentor-sourcing/AdminLeadQueueReject.html');
        } else {
          A.go(names.length > 1
            ? '16-mentor-sourcing/AdminLeadQueueBulk.html'
            : '16-mentor-sourcing/AdminLeadQueueEmail.html');
        }
      });
    });
    on(/^Open$/, function (el) {
      var tr = el.closest('tr');
      var q = queue(); q.currentLead = tr ? rowName(tr) : ''; saveQueue(q);
      A.go('16-mentor-sourcing/AdminLeadQueueLead.html');
    });
    on(/^Check match$/, function (el) {
      var tr = el.closest('tr');
      var q = queue(); q.currentLead = tr ? rowName(tr) : ''; saveQueue(q);
      A.go('16-mentor-sourcing/AdminLeadQueueDuplicate.html');
    });
    on(/^WhatsApp$/, function (el) {
      if (el.closest('.modal,.modal-back')) return;
      var tr = el.closest('tr');
      var q = queue(); q.currentLead = tr ? rowName(tr) : 'Omer Farooq'; saveQueue(q);
      A.go('16-mentor-sourcing/AdminLeadQueueWhatsapp.html');
    });
  }

  A.page('AdminLeadQueue.html', function () { showFlash(); queueBase(); });

  A.page('AdminLeadQueueLead.html', function () {
    queueBase();
    var q = queue();
    var name = q.currentLead || 'Areeba Siddiqui';
    $$('h2').forEach(function (h) {
      if (txt(h) === 'Areeba Siddiqui') h.textContent = name;
    });
    on(/^Reveal$/, function (el) {
      logAction('lead-reveal-contact', { name: name });
      el.textContent = 'a.s•••@tu-dortmund.de';
      A.toast('Contact reveal logged. (Demo address stays masked.)');
    });
    on(/^Search LinkedIn$/, function () {
      A.toast('Manual lookup only — LinkedIn terms do not allow automated collection. ' +
        'Search "' + name + '" there yourself.');
    });
    on(/^Open profile$/, function () {
      A.toast('Source profile opens in a new tab in the live product. (Demo.)');
    });
    on(/^view saved copy$/i, function () {
      var m = A.modal('<h2>Saved copy of the source page</h2>' +
        '<p class="small">Snapshot kept as evidence for ' + esc(name) +
        '. In the live product this shows the archived public page with the ' +
        'move-date statement highlighted.</p>' +
        '<div class="asm-actions"><button type="button" class="sa-btn sa-btn-primary" data-x="ok">Close</button></div>');
      m.el.addEventListener('click', function (e) {
        if (e.target.closest('[data-x]')) m.close();
      });
    });
    /* Drawer decision buttons (second Reject/Approve pair, outside the table). */
    $$('button').forEach(function (b) {
      if (b.closest('tbody') || b.closest('.modal,.modal-back')) return;
      if (!/^(Reject|Approve|Approve and email|WhatsApp)$/.test(txt(b))) return;
      if (b.getAttribute('data-drawer')) return;
      b.setAttribute('data-drawer', '1');
    });
    /* The drawer's own decision buttons act on the person whose
       overview is open, whatever rows happen to be checked in the
       table behind it. (Before this, pre-checked rows made these
       buttons do nothing at all.) */
    A.click('button[data-drawer]', function (el) {
      var q2 = queue(); q2.selected = [name]; saveQueue(q2);
      if (txt(el) === 'Approve') {
        setLeadStatus(name, 'Approved');
        flash(name + ' approved.');
        A.go('16-mentor-sourcing/AdminLeadQueue.html');
      } else if (txt(el) === 'Reject') {
        A.go('16-mentor-sourcing/AdminLeadQueueReject.html');
      } else if (txt(el) === 'Approve and email') {
        A.go('16-mentor-sourcing/AdminLeadQueueEmail.html');
      } else if (txt(el) === 'WhatsApp') {
        A.go('16-mentor-sourcing/AdminLeadQueueWhatsapp.html');
      }
    });
  });

  A.page('AdminLeadQueueReject.html', function () {
    queueBase();
    wireModalClose('16-mentor-sourcing/AdminLeadQueue.html');
    on(/^Reject lead$/, function () {
      var reason = $('input[name="rr"]:checked');
      var label = reason ? reason.closest('label') : null;
      if (!reason) { A.toast('Pick a reason for rejecting this lead.', 'err'); return; }
      var q = queue();
      var names = (q.selected && q.selected.length) ? q.selected
        : [q.currentLead || 'Areeba Siddiqui'];
      var suppress = $$('.modal input[type="checkbox"], .modal-back input[type="checkbox"]')
        .filter(function (c) {
          var l = c.closest('label');
          return l && /do-not-contact/.test(txt(l));
        })[0];
      names.forEach(function (n) {
        setLeadStatus(n, 'Rejected', { reason: label ? txt(label) : '' });
      });
      if (suppress && suppress.checked) {
        q = queue();
        q.suppressed = q.suppressed || [];
        names.forEach(function (n) {
          q.suppressed.push({ value: n, reason: 'Rejected · added by admin',
            at: new Date().toISOString() });
        });
        saveQueue(q);
      }
      flash('Rejected ' + names.join(', ') + ' — ' + (label ? txt(label) : '') +
        (suppress && suppress.checked ? ' · added to do-not-contact list' : '') + '.');
      A.go('16-mentor-sourcing/AdminLeadQueue.html');
    });
  });

  A.page('AdminLeadQueueEmail.html', function () {
    queueBase();
    wireModalClose('16-mentor-sourcing/AdminLeadQueue.html');
    var template = $('#et'), subject = $('#es'), body = $('#eb');
    if (template) template.addEventListener('change', function () {
      A.toast('Template "' + template.value + '" loaded. Edit before sending if needed.');
    });
    on(/^Send a test to me$/, function () {
      if (subject && !subject.value.trim()) { A.fieldError(subject, 'Add a subject.'); return; }
      if (body && !body.value.trim()) { A.fieldError(body, 'Write the message.'); return; }
      A.toast('Test email sent to you. (Simulated.)', 'ok');
    });
    on(/^Approve and send$/, function () {
      if (subject && !subject.value.trim()) { A.fieldError(subject, 'Add a subject.'); return; }
      if (body && body.value.trim().length < 20) {
        A.fieldError(body, 'The message looks too short — check the template loaded.');
        return;
      }
      var q = queue();
      var name = q.currentLead || (q.selected && q.selected[0]) || 'Areeba Siddiqui';
      setLeadStatus(name, 'Emailed', { subject: subject ? subject.value.trim() : '' });
      var o = outreach();
      o.sent = o.sent || [];
      o.sent.push({ channel: 'email', to: name,
        subject: subject ? subject.value.trim() : '', at: new Date().toISOString(),
        simulated: true });
      saveOutreach(o);
      flash(name + ' approved and emailed. (Simulated send.)');
      A.go('16-mentor-sourcing/AdminLeadQueue.html');
    });
  });

  A.page('AdminLeadQueueWhatsapp.html', function () {
    queueBase();
    wireModalClose('16-mentor-sourcing/AdminLeadQueue.html');
    var template = $('#wt');
    if (template) template.addEventListener('change', function () {
      A.toast('Template "' + template.value + '" selected.');
    });
    on(/^Send on WhatsApp$/, function () {
      var q = queue();
      var name = q.currentLead || 'Omer Farooq';
      A.confirm({ title: 'Send WhatsApp to ' + name + '?',
        body: 'Only approved templates can be sent, and only after the lead replied.',
        confirmLabel: 'Send (simulated)' }).then(function (ok) {
        if (!ok) return;
        setLeadStatus(name, 'Replied', { whatsappAt: new Date().toISOString() });
        var o = outreach();
        o.sent = o.sent || [];
        o.sent.push({ channel: 'whatsapp', to: name,
          template: template ? template.value : '', at: new Date().toISOString(),
          simulated: true });
        saveOutreach(o);
        flash('WhatsApp sent to ' + name + '. (Simulated send.)');
        A.go('16-mentor-sourcing/AdminLeadQueue.html');
      });
    });
  });

  A.page('AdminLeadQueueBulk.html', function () {
    queueBase();
    wireModalClose('16-mentor-sourcing/AdminLeadQueue.html');
    var q = queue();
    var names = (q.selected && q.selected.length) ? q.selected
      : ['Areeba Siddiqui', 'Hamid Raza'];
    $$('h2').forEach(function (h) {
      if (/^Approve and email \d+ leads$/.test(txt(h))) {
        h.textContent = 'Approve and email ' + names.length + ' leads';
      }
    });
    $$('button').forEach(function (b) {
      if (/^Approve and send \d+ emails$/.test(txt(b))) {
        b.textContent = 'Approve and send ' + names.length + ' emails';
      }
    });
    on(/^Approve and send \d+ emails$/, function () {
      var template = $('#bt');
      names.forEach(function (n) { setLeadStatus(n, 'Emailed'); });
      var o = outreach();
      o.sent = o.sent || [];
      names.forEach(function (n) {
        o.sent.push({ channel: 'email', to: n,
          template: template ? template.value : '', at: new Date().toISOString(),
          simulated: true, bulk: true });
      });
      saveOutreach(o);
      flash('Approved and emailed ' + names.length + ' lead(s): ' + names.join(', ') +
        '. (Simulated sends.)');
      A.go('16-mentor-sourcing/AdminLeadQueue.html');
    });
  });

  A.page('AdminLeadQueueDuplicate.html', function () {
    queueBase();
    wireModalClose('16-mentor-sourcing/AdminLeadQueue.html');
    var q = queue();
    var name = q.currentLead || 'Hira S.';
    on(/^Different people, keep lead$/, function () {
      setLeadStatus(name, 'New', { duplicateChecked: 'different-people' });
      flash(name + ' kept as a separate lead.');
      A.go('16-mentor-sourcing/AdminLeadQueue.html');
    });
    on(/^Same person, skip lead$/, function () {
      A.confirm({ title: 'Skip ' + name + ' as a duplicate?',
        body: 'The lead is merged into the existing mentor record and removed from review.',
        confirmLabel: 'Skip lead', danger: true }).then(function (ok) {
        if (!ok) return;
        setLeadStatus(name, 'Rejected', { reason: 'Duplicate of existing mentor' });
        flash(name + ' merged into the existing record and skipped.');
        A.go('16-mentor-sourcing/AdminLeadQueue.html');
      });
    });
  });

  /* ---- Sourcing run ---- */
  function runBase() {
    var q = queue();
    q.run = q.run || { status: 'running', progress: 62 };
    var bar = $$('[style*="width"]').filter(function (el) {
      return /width:\s*\d+%/.test(el.getAttribute('style') || '');
    })[0];
    var logBox = null;
    $$('div,section').forEach(function (el) {
      if (!logBox && /Agent log/.test(txt(el)) && el.children.length > 2 &&
          txt(el).length < 4000) logBox = el;
    });
    var follow = $$('input[type="checkbox"]').filter(function (c) {
      var l = c.closest('label');
      return l && /Follow new lines/.test(txt(l));
    })[0];
    var lines = [
      'Reading public profile pages…',
      'Checking move-date statements…',
      'Removing duplicates against existing mentors…',
      'Scoring confidence for new leads…'
    ];
    var i = 0;
    function render() {
      if (bar) bar.style.width = Math.min(100, q.run.progress) + '%';
    }
    render();
    var timer = null;
    if (q.run.status === 'running' && A.pageName !== 'AdminLeadRunDone.html') {
      timer = setInterval(function () {
        var cur = queue();
        if (!cur.run || cur.run.status !== 'running') return;
        cur.run.progress = Math.min(100, (cur.run.progress || 62) + 1);
        saveQueue(cur);
        q = cur;
        render();
        if (logBox && (!follow || follow.checked)) {
          var p = document.createElement('p');
          p.className = 'small muted';
          p.textContent = new Date().toLocaleTimeString('en-GB') + ' ' +
            lines[i++ % lines.length] + ' (' + q.run.progress + '%)';
          logBox.appendChild(p);
        }
        if (q.run.progress >= 100) {
          clearInterval(timer);
          cur.run.status = 'done'; saveQueue(cur);
          flash('Run finished. New leads are waiting in Lead review. (Simulated run.)');
          A.go('16-mentor-sourcing/AdminLeadRunDone.html');
        }
      }, 2500);
    }
    on(/^(Pause|Resume)$/, function (el) {
      var cur = queue();
      cur.run = cur.run || { progress: 62 };
      var pausing = txt(el) === 'Pause';
      cur.run.status = pausing ? 'paused' : 'running';
      saveQueue(cur);
      el.textContent = pausing ? 'Resume' : 'Pause';
      A.toast(pausing ? 'Run paused. Progress is kept.'
        : 'Run resumed. (Simulated agent.)', 'ok');
      if (!pausing) setTimeout(function () { location.reload(); }, 500);
    });
    if (q.run.status === 'paused') {
      $$('button').forEach(function (b) {
        if (txt(b) === 'Pause') b.textContent = 'Resume';
      });
    }
    on(/^Stop run$/, function (el) {
      if (el.closest('.modal,.modal-back')) return; /* modal confirm handled below */
      A.go('16-mentor-sourcing/AdminLeadRunStop.html');
    });
    A.click('a[href*="AdminLeadQueue.html"]', function () { /* review links navigate */ });
  }

  A.page('AdminLeadRun.html', function () { showFlash(); runBase(); });

  A.page('AdminLeadRunBlocked.html', function () {
    runBase();
    /* Resolve actions for the rate-limited source banner. */
    var banner = $$('div,section').filter(function (el) {
      return /One source asked us to slow down/.test(txt(el)) && txt(el).length < 1200;
    }).sort(function (a, b) { return txt(a).length - txt(b).length; })[0];
    if (banner && !banner.getAttribute('data-wired')) {
      banner.setAttribute('data-wired', '1');
      var wrap = document.createElement('p');
      var keep = document.createElement('button');
      keep.type = 'button'; keep.className = 'sa-btn sa-btn-sm';
      keep.textContent = 'Keep source paused & continue';
      var retry = document.createElement('button');
      retry.type = 'button'; retry.className = 'sa-btn sa-btn-sm';
      retry.textContent = 'Retry source now';
      wrap.appendChild(keep); wrap.appendChild(document.createTextNode(' '));
      wrap.appendChild(retry);
      banner.appendChild(wrap);
      keep.addEventListener('click', function () {
        var q = queue();
        q.run = q.run || {}; q.run.blockedSource = 'paused-20min'; saveQueue(q);
        banner.classList.add('asm-hidden');
        A.toast('Source stays paused for 20 minutes; other sources continue.', 'ok');
      });
      retry.addEventListener('click', function () {
        retry.disabled = true;
        retry.textContent = 'Retrying…';
        setTimeout(function () {
          var q = queue();
          q.run = q.run || {}; q.run.blockedSource = 'recovered'; saveQueue(q);
          banner.classList.add('asm-hidden');
          A.toast('Source responded again and rejoined the run. (Simulated.)', 'ok');
        }, 1200);
      });
    }
  });

  A.page('AdminLeadRunDone.html', function () {
    showFlash();
    var q = queue();
    if (q.run) { q.run.status = 'done'; q.run.progress = 100; saveQueue(q); }
    on(/^Run again$/, function () {
      var cur = queue();
      cur.run = { status: 'running', progress: 5, startedAt: new Date().toISOString() };
      saveQueue(cur);
      flash('New run started. (Simulated agent.)');
      A.go('16-mentor-sourcing/AdminLeadRun.html');
    });
  });

  A.page('AdminLeadRunStop.html', function () {
    runBase();
    on(/^Keep running$/, function () { A.go('16-mentor-sourcing/AdminLeadRun.html'); });
    A.click('.modal-x', function () { A.go('16-mentor-sourcing/AdminLeadRun.html'); });
    $$('button').forEach(function (b) {
      if (txt(b) !== 'Stop run' || !b.closest('.modal,.modal-back')) return;
      b.addEventListener('click', function () {
        var keep = $('input[name="keep"]:checked');
        var keepLabel = keep ? keep.closest('label') : null;
        var discard = keepLabel && /Discard/.test(txt(keepLabel));
        var reason = $('#sr');
        A.confirm({ title: 'Stop this run?',
          body: discard
            ? 'Everything found in this run will be deleted now.'
            : 'Leads found so far are kept for review.',
          confirmLabel: 'Stop run', danger: true }).then(function (ok) {
          if (!ok) return;
          var q = queue();
          q.run = q.run || {};
          q.run.status = 'stopped';
          q.run.stopReason = reason ? reason.value : '';
          q.run.discarded = !!discard;
          saveQueue(q);
          logAction('lead-run-stop', { discard: !!discard,
            reason: reason ? reason.value : '' });
          flash('Run stopped' + (discard ? ' and its leads discarded.' :
            '; leads found so far were kept.'));
          A.go('16-mentor-sourcing/AdminLeads.html');
        });
      });
    });
  });

  /* ---- Agent settings & do-not-contact list ---- */
  function settingsBase() {
    var q = queue();
    var saved = q.settings || {};
    ['dw', 'l1', 'l2', 'l3', 'l4', 'r1', 'r2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && saved[id] !== undefined) el.value = saved[id];
    });
    on(/^Save changes$/, function () {
      var l1 = $('#l1'), l3 = $('#l3');
      if (l1 && (!/^\d+$/.test(l1.value.trim()) || Number(l1.value) < 1 || Number(l1.value) > 60)) {
        A.fieldError(l1, 'Requests per site per minute: 1–60.');
        return;
      }
      if (l3 && (!/^\d+$/.test(l3.value.trim()) || Number(l3.value) < 1)) {
        A.fieldError(l3, 'Enter a positive number of new leads per search.');
        return;
      }
      var cur = queue();
      cur.settings = {};
      ['dw', 'l1', 'l2', 'l3', 'l4', 'r1', 'r2'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) cur.settings[id] = el.value;
      });
      saveQueue(cur);
      logAction('lead-settings-save', cur.settings);
      A.toast('Agent settings saved and logged.', 'ok');
    });
    on(/^Add$/, function () {
      A.go('16-mentor-sourcing/AdminLeadSettingsSuppress.html');
    });
    /* Locally added suppressed entries, with remove buttons. */
    var tbody = $('tbody');
    if (tbody && q.suppressed && q.suppressed.length) {
      q.suppressed.forEach(function (entry, idx) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>Local</td><td>' + esc(entry.value) + '</td><td>' +
          esc(entry.reason || 'Added by admin') + '</td><td>Just now</td>' +
          '<td><button type="button" class="sa-btn sa-btn-ghost sa-btn-sm" ' +
          'data-remove-suppressed="' + idx + '">Remove</button></td>';
        tbody.appendChild(tr);
      });
      A.click('[data-remove-suppressed]', function (el) {
        var cur = queue();
        var removedEntry = (cur.suppressed || [])[Number(el.getAttribute('data-remove-suppressed'))];
        cur.suppressed.splice(Number(el.getAttribute('data-remove-suppressed')), 1);
        saveQueue(cur);
        var tr = el.closest('tr');
        if (tr) tr.classList.add('asm-hidden');
        A.toast('Removed ' + (removedEntry ? removedEntry.value : 'entry') +
          ' from the do-not-contact list.', 'ok');
      });
    }
  }

  A.page('AdminLeadSettings.html', function () { showFlash(); settingsBase(); });

  A.page('AdminLeadSettingsSuppress.html', function () {
    settingsBase();
    wireModalClose('16-mentor-sourcing/AdminLeadSettings.html');
    var box = $('#sx'), reason = $('#sy');
    function entries() {
      return box ? box.value.split(/\n|,/).map(function (s) { return s.trim(); })
        .filter(Boolean) : [];
    }
    function refreshCount() {
      $$('button').forEach(function (b) {
        if (/^Add \d+ entries$/.test(txt(b))) {
          b.textContent = 'Add ' + entries().length + ' entries';
        }
      });
    }
    if (box) { box.addEventListener('input', refreshCount); refreshCount(); }
    on(/^Add \d+ entries$/, function () {
      var list = entries();
      if (!list.length) {
        if (box) A.fieldError(box, 'Add at least one email, phone number or handle.');
        return;
      }
      var bad = list.filter(function (v) {
        return v.indexOf('@') !== -1 && !A.emailOk(v) && !/^@[\w.]+$/.test(v);
      });
      if (bad.length) {
        if (box) A.fieldError(box, 'Check these entries: ' + bad.join(', '));
        return;
      }
      var q = queue();
      q.suppressed = q.suppressed || [];
      list.forEach(function (v) {
        q.suppressed.push({ value: v, reason: reason ? reason.value : '',
          at: new Date().toISOString() });
      });
      saveQueue(q);
      var deleteMatching = $$('.modal input[type="checkbox"], .modal-back input[type="checkbox"]')
        .filter(function (c) {
          var l = c.closest('label');
          return l && /delete any lead/.test(txt(l));
        })[0];
      flash('Added ' + list.length + ' entr' + (list.length === 1 ? 'y' : 'ies') +
        ' to the do-not-contact list' +
        (deleteMatching && deleteMatching.checked ? ' and deleted matching leads' : '') + '.');
      A.go('16-mentor-sourcing/AdminLeadSettings.html');
    });
  });

  /* ---- Outreach templates ---- */
  A.page('AdminOutreach.html', function () {
    showFlash();
    var rows = $$('tbody tr');
    $$('button').forEach(function (b) {
      if (!/^(All|Email|WhatsApp)$/.test(txt(b))) return;
      b.addEventListener('click', function () {
        $$('button').forEach(function (x) {
          if (/^(All|Email|WhatsApp)$/.test(txt(x))) {
            x.setAttribute('aria-pressed', String(x === b));
          }
        });
        rows.forEach(function (tr) {
          var cells = $$('td', tr);
          var channel = cells[1] ? txt(cells[1]) : '';
          tr.classList.toggle('asm-hidden',
            txt(b) !== 'All' && channel !== txt(b));
        });
      });
    });
    on(/^Edit$/, function (el) {
      var tr = el.closest('tr'), cells = tr ? $$('td', tr) : [];
      var o = outreach();
      o.editing = cells[0] ? txt(cells[0]) : '';
      saveOutreach(o);
      A.go('16-mentor-sourcing/AdminOutreachTemplate.html');
    });
    on(/^New template$/, function () {
      var o = outreach();
      o.editing = '';
      saveOutreach(o);
      A.go('16-mentor-sourcing/AdminOutreachTemplate.html');
    });
  });

  A.page('AdminOutreachTemplate.html', function () {
    wireModalClose('16-mentor-sourcing/AdminOutreach.html');
    var name = $('#tn'), subject = $('#ts'), body = $('#tb');
    var previewAs = $('select[aria-label="Preview as"]');
    var o = outreach();
    if (o.editing === '' && name) { name.value = ''; if (subject) subject.value = ''; }
    if (name && o.templates && o.templates[name.value]) {
      var saved = o.templates[name.value];
      if (subject) subject.value = saved.subject;
      if (body) body.value = saved.body;
    }
    var people = {
      'As Areeba Siddiqui': { first_name: 'Areeba', university: 'TU Dortmund',
        programme: 'MSc Data Science', city: 'Dortmund', start_month: 'October 2025',
        sender_name: 'Husnain' },
      'As Hamid Raza': { first_name: 'Hamid', university: 'TU Chemnitz',
        programme: 'MSc Automotive Software', city: 'Chemnitz',
        start_month: 'April 2026', sender_name: 'Husnain' }
    };
    var preview = document.createElement('div');
    preview.className = 'small';
    if (body) body.insertAdjacentElement('afterend', preview);
    function renderPreview() {
      var person = people[previewAs ? previewAs.value : ''] || people['As Areeba Siddiqui'];
      function fill(s) {
        return String(s || '').replace(/\{(\w+)\}/g, function (m, k) {
          return person[k] !== undefined ? person[k] : m;
        });
      }
      preview.innerHTML = '<strong>Preview:</strong> ' +
        esc(fill(subject ? subject.value : '')) + '<br>' +
        esc(fill(body ? body.value : '')).replace(/\n/g, '<br>');
    }
    [subject, body].forEach(function (el) {
      if (el) el.addEventListener('input', renderPreview);
    });
    if (previewAs) previewAs.addEventListener('change', renderPreview);
    renderPreview();
    /* Variable chips insert at the cursor in the message body. */
    $$('button').forEach(function (b) {
      if (!/^\{\w+\}$/.test(txt(b))) return;
      b.addEventListener('click', function () {
        if (!body) return;
        var start = body.selectionStart || body.value.length;
        body.value = body.value.slice(0, start) + txt(b) + body.value.slice(start);
        body.focus();
        body.selectionStart = body.selectionEnd = start + txt(b).length;
        renderPreview();
      });
    });
    on(/^Send a test to me$/, function () {
      if (body && !body.value.trim()) { A.fieldError(body, 'Write the message first.'); return; }
      A.toast('Test message sent to you with sample values. (Simulated.)', 'ok');
    });
    on(/^Save template$/, function () {
      if (name && !name.value.trim()) { A.fieldError(name, 'Give the template a name.'); return; }
      if (subject && !subject.value.trim()) {
        A.fieldError(subject, 'Add a subject (email templates need one).');
        return;
      }
      if (body && body.value.trim().length < 20) {
        A.fieldError(body, 'The message looks too short.');
        return;
      }
      var cur = outreach();
      cur.templates = cur.templates || {};
      cur.templates[name ? name.value.trim() : 'Template'] = {
        subject: subject ? subject.value.trim() : '',
        body: body ? body.value : '', at: new Date().toISOString()
      };
      saveOutreach(cur);
      flash('Template "' + (name ? name.value.trim() : '') + '" saved.');
      A.go('16-mentor-sourcing/AdminOutreach.html');
    });
  });

  /* ---- Mentor invitation (public) ---- */
  function inviteBase(optoutPage) {
    on(/^Not interested$/, function () { A.go('16-mentor-sourcing/' + optoutPage); });
    on(/^Opt out and delete my details$/, function () {
      A.go('16-mentor-sourcing/' + optoutPage);
    });
    on(/^Download what we hold$/, function () {
      download('my-details.json', JSON.stringify({
        name: 'Areeba Siddiqui', source: 'Public PSA committee page',
        university: 'TU Dortmund', programme: 'MSc Data Science',
        note: 'Demo export — the live product returns everything held about you.'
      }, null, 2), 'application/json');
      A.toast('Your details downloaded as JSON. (Demo data.)', 'ok');
    });
    /* Apply / Become a mentor / Get started links already go to MentorApply. */
  }
  function optoutBase(invitePage) {
    inviteBase(A.pageName);
    on(/^Keep my invitation$/, function () { A.go('16-mentor-sourcing/' + invitePage); });
    A.click('.modal-x', function () { A.go('16-mentor-sourcing/' + invitePage); });
    on(/^Delete my details$/, function () {
      var reason = $('#ow');
      var never = $$('.modal input[type="checkbox"], .modal-back input[type="checkbox"]')
        .filter(function (c) {
          var l = c.closest('label');
          return l && /Never contact me/.test(txt(l));
        })[0];
      A.confirm({ title: 'Stop emails and delete your details?',
        body: 'We delete what we hold about you' +
          (never && never.checked
            ? ' and keep only a scrambled fingerprint so we never contact you again.'
            : '.'),
        confirmLabel: 'Delete my details', danger: true }).then(function (ok) {
        if (!ok) return;
        var o = outreach();
        o.optedOut = { reason: reason ? reason.value : '',
          neverContact: !!(never && never.checked), at: new Date().toISOString() };
        saveOutreach(o);
        var q = queue();
        q.suppressed = q.suppressed || [];
        q.suppressed.push({ value: 'Areeba Siddiqui',
          reason: 'Opted out from email link', at: new Date().toISOString() });
        saveQueue(q);
        setLeadStatus('Areeba Siddiqui', 'Rejected', { reason: 'Opted out' });
        flash('Your details were deleted and you will not be contacted again. (Demo.)');
        A.go('01-sign-up-onboarding/Landing.html');
      });
    });
  }

  A.page('MentorInvite.html', function () { inviteBase('MentorInviteOptout.html'); });
  A.page('PhoneMentorInvite.html', function () {
    inviteBase('PhoneMentorInviteOptout.html');
  });
  A.page('MentorInviteOptout.html', function () { optoutBase('MentorInvite.html'); });
  A.page('PhoneMentorInviteOptout.html', function () {
    optoutBase('PhoneMentorInvite.html');
  });
})();

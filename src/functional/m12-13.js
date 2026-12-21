/* Modules 12 (account, money & safety) + 13 (mentor business).
   Demo front end: state lives in localStorage via App.store; anything that
   would need a server (email, real payment/refund, 2FA enrolment, payout)
   is simulated locally and labelled as demo in the toast/README.
   Original design HTML/CSS untouched; handlers match the real markup. */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var $ = A.$, $$ = A.$$, esc = A.esc, store = A.store;

  /* ---------- small helpers ---------- */
  function txt(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function main() { return $('main') || document.body; }
  /* All buttons/links in <main> whose visible text matches. */
  function btns(re, root) {
    return $$('button,a', root || main()).filter(function (b) { return re.test(txt(b)); });
  }
  function on(re, fn, root) {
    btns(re, root).forEach(function (b) {
      b.addEventListener('click', function (ev) { fn(b, ev); });
    });
  }
  function hideModal(el) {
    var m = el && el.closest ? (el.closest('.modal-back') || el.closest('.modal')) : null;
    if (m) { m.style.display = 'none'; return true; }
    return false;
  }
  function download(name, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }
  function radioLabel(name) {
    var r = $('input[name="' + name + '"]:checked');
    if (!r) return '';
    var lab = r.closest('label');
    return lab ? txt(lab) : (r.value || '');
  }
  function pushTo(key, item) {
    var list = store.get(key, []);
    if (!Array.isArray(list)) list = [];
    list.push(item); store.set(key, list); return list;
  }
  function nowISO() { return new Date().toISOString(); }
  /* Hidden file picker with type/size validation. cb(file) on success. */
  function pickFile(accept, maxMB, cb) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = accept; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; inp.remove();
      if (!f) return;
      if (f.size > maxMB * 1024 * 1024) {
        A.toast(esc(f.name) + ' is over ' + maxMB + ' MB. Choose a smaller file.', 'err'); return;
      }
      cb(f);
    });
    inp.click();
  }
  /* Generic close (X) buttons on modal screens: hide the overlay. */
  function wireCloseX(fallbackPath) {
    $$('.modal-x,button[aria-label="Close"]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!hideModal(b) && fallbackPath) A.go(fallbackPath);
      });
    });
  }
  function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }

  /* =====================================================================
     MODULE 12
     ===================================================================== */

  /* ---- AccountState: sign-in paused ---- */
  A.page('AccountState.html', function () {
    on(/^Email me a sign-in link instead$/, function (b, ev) {
      ev.preventDefault();
      var u = A.user();
      A.toast('Sign-in link sent' + (u && u.email ? ' to ' + esc(u.email) : '') +
        '. (Demo: no real email is sent.)', 'ok');
    });
    /* Live countdown from the "in 14:32" text, if present. */
    var node = $$('strong,span,p', main()).filter(function (e) {
      return /in \d+:\d{2}/.test(txt(e)) && e.children.length === 0;
    })[0] || $$('*', main()).filter(function (e) {
      return e.children.length === 0 && /^\d+:\d{2}$/.test(txt(e));
    })[0];
    if (node) {
      var m = txt(node).match(/(\d+):(\d{2})/);
      var left = m ? (+m[1]) * 60 + (+m[2]) : 0;
      var base = node.textContent;
      var iv = setInterval(function () {
        if (left <= 0) { clearInterval(iv); A.toast('You can try signing in again now.', 'ok'); return; }
        left--;
        node.textContent = base.replace(/\d+:\d{2}/,
          Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2));
      }, 1000);
    }
  });

  /* ---- AccountStateExpired: sign back in ---- */
  A.page('AccountStateExpired.html', function () {
    var em = $('#em2'), pw = $('#pw2'), u = A.user();
    if (em && u && u.email) em.value = u.email;
    on(/^Sign in and go back$/, function (b, ev) {
      ev.preventDefault();
      if (em && !A.emailOk(em.value)) { A.fieldError(em, 'Enter a valid email address.'); em.focus(); return; }
      if (pw && !pw.value) { A.fieldError(pw, 'Enter your password.'); pw.focus(); return; }
      var cur = A.user() || {};
      cur.email = em ? em.value.trim() : cur.email;
      A.setUser(cur);
      A.toast('Signed in again. (Demo: password is not checked.)', 'ok');
      A.go('03-bookings-messages/Bookings.html');
    });
  });

  /* ---- AccountStateSuspended: appeal ---- */
  A.page('AccountStateSuspended.html', function () {
    var ta = $('#ap');
    var prev = store.get('accountAppeal', null);
    on(/^Send appeal$/, function (b) {
      if (prev && prev.status === 'sent') { A.toast('Your appeal is already with the trust team.', 'ok'); return; }
      if (!ta || ta.value.trim().length < 20) {
        if (ta) { A.fieldError(ta, 'Please explain what happened (at least 20 characters).'); ta.focus(); }
        return;
      }
      A.confirm({ title: 'Send this appeal?', body: 'One appeal per decision. We reply within 3 working days.',
        confirmLabel: 'Send appeal' }).then(function (yes) {
        if (!yes) return;
        store.set('accountAppeal', { text: ta.value.trim(), status: 'sent', at: nowISO() });
        prev = store.get('accountAppeal', null);
        b.textContent = 'Appeal sent'; b.disabled = true; ta.disabled = true;
        A.toast('Appeal sent. Reference TS-2208. (Demo: stored on this device.)', 'ok');
      });
    });
    if (prev && prev.status === 'sent' && ta) {
      ta.value = prev.text || ta.value; ta.disabled = true;
      btns(/^Send appeal$/).forEach(function (b) { b.textContent = 'Appeal sent'; b.disabled = true; });
    }
  });

  /* ---- Billing / BillingReceipt / BillingRefund (shared table) ---- */
  function billingRows() { return $$('table.tbl tbody tr, table tbody tr', main()); }
  function receiptText() {
    var u = A.user() || {}, p = store.get('payment', {}) || {};
    var modal = $('.modal');
    var body = modal ? txt(modal) : '';
    return ['Study Abroad Mentor - payment receipt',
      '------------------------------------',
      'Billed to: ' + (u.name || 'Sara Khan') + (u.email ? ' <' + u.email + '>' : ''),
      'Booking: ' + (p.bookingId || p.id || 'SAM-24817'),
      'Service: ' + (p.service || '60-min video call with Ayesha M. (TU Berlin)'),
      'Amount: ' + A.fmtPKR(p.amount || 5250),
      'Method: ' + (p.method || 'Visa ending 4421 via Safepay'),
      'Status: ' + (p.status || 'Held until you confirm the session'),
      'Generated: ' + new Date().toLocaleString('en-GB'),
      body ? '\nOn-screen receipt:\n' + body : '',
      '\nDemo receipt generated locally in your browser.'].join('\n');
  }
  A.page(['Billing.html', 'BillingReceipt.html', 'BillingRefund.html'], function () {
    /* Reflect a saved payment (from checkout) as a row at the top. */
    var p = store.get('payment', null);
    var tbody = $('table tbody', main());
    if (p && p.amount && tbody && document.body.textContent.indexOf(p.bookingId || '\u0000') === -1) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="kbd">' + esc(p.date || new Date().toLocaleDateString('en-GB',
          { day: 'numeric', month: 'short', year: 'numeric' })) + '</td>' +
        '<td>' + esc(p.service || 'Mentor session') + '<br><span class="small muted kbd">' +
          esc(p.bookingId || '') + '</span></td>' +
        '<td>' + esc(p.method || 'Card') + '</td>' +
        '<td>' + esc(p.status || 'Held') + '</td>' +
        '<td class="kbd" style="text-align:end;font-weight:600;">' + esc(A.fmtPKR(p.amount)) + '</td>' +
        '<td style="text-align:end;"><button type="button" class="sa-btn sa-btn-sm sa-btn-ghost">Receipt</button></td>';
      tbody.insertBefore(tr, tbody.firstChild);
    }
    /* Status filter chips + year select. */
    var active = 'All';
    function applyFilter() {
      var yr = $('#yr') ? $('#yr').value : '';
      billingRows().forEach(function (tr) {
        var t = txt(tr).toLowerCase(), show = true;
        if (active === 'Payments') show = !/refund|declined|failed/.test(t);
        if (active === 'Refunds') show = /refund/.test(t);
        if (active === 'Failed') show = /declined|failed/.test(t);
        if (yr && t.indexOf(yr) === -1 && !/held|session done/.test(t)) show = show && t.indexOf(yr) !== -1;
        tr.style.display = show ? '' : 'none';
      });
    }
    ['All', 'Payments', 'Refunds', 'Failed'].forEach(function (label) {
      on(new RegExp('^' + label + '$'), function (b) {
        active = label;
        btns(/^(All|Payments|Refunds|Failed)$/).forEach(function (x) {
          x.removeAttribute('data-on'); x.setAttribute('aria-pressed', 'false');
        });
        b.setAttribute('data-on', 'true'); b.setAttribute('aria-pressed', 'true');
        applyFilter();
      });
    });
    var yr = $('#yr');
    if (yr) yr.addEventListener('change', applyFilter);
    /* Row actions. */
    on(/^Receipt$/, function () { A.go('12-account-money-safety/BillingReceipt.html'); });
    on(/^Track$/, function () { A.go('12-account-money-safety/BillingRefund.html'); });
    on(/^Details$/, function (b) {
      var tr = b.closest('tr');
      A.modal('<h2>Payment details</h2><p>' + esc(tr ? txt(tr) : '') + '</p>' +
        '<div class="asm-actions"><button type="button" class="sa-btn sa-btn-primary" data-close>Close</button></div>')
        .el.addEventListener('click', function (e) {
          if (e.target.closest('[data-close]')) e.target.closest('.asm-overlay').remove();
        });
    });
    on(/^Download all \(CSV\)$/, function () {
      var lines = billingRows().filter(function (tr) { return tr.style.display !== 'none'; })
        .map(function (tr) {
          return $$('td', tr).slice(0, 5).map(function (td) { return csvCell(txt(td)); }).join(',');
        });
      download('payments-and-receipts.csv',
        'Date,Description,Method,Status,Amount\n' + lines.join('\n'), 'text/csv;charset=utf-8');
      A.toast('CSV downloaded.', 'ok');
    });
  });

  A.page('BillingReceipt.html', function () {
    wireCloseX('12-account-money-safety/Billing.html');
    on(/^Download PDF$/, function () {
      /* Honest demo: a real text receipt file, not a generated PDF. */
      download('receipt-SAM-24817.txt', receiptText());
      A.toast('Receipt downloaded as a text file. (Demo: PDF generation needs the backend.)', 'ok');
    });
    on(/^Email to me$/, function () {
      var u = A.user();
      A.toast('Receipt emailed' + (u && u.email ? ' to ' + esc(u.email) : '') +
        '. (Demo: no real email is sent.)', 'ok');
    });
  });

  A.page('BillingRefund.html', function () {
    /* The design shows refund status; add a working request flow on top. */
    var saved = store.get('refundRequests', []);
    var mainEl = main();
    var bar = document.createElement('div');
    bar.className = 'panel stack';
    bar.innerHTML = '<strong>Need a refund for another payment?</strong>' +
      '<span class="small muted">' + (saved.length
        ? 'Latest request: ' + esc(saved[saved.length - 1].reason) + ' - ' +
          esc(saved[saved.length - 1].status) + '.'
        : 'Tell us why and we will review it against the booking.') + '</span>' +
      '<div class="row"><button type="button" class="sa-btn sa-btn-primary" id="asm-refund-req">Request a refund</button></div>';
    mainEl.appendChild(bar);
    $('#asm-refund-req').addEventListener('click', function () {
      var m = A.modal('<h2>Request a refund</h2>' +
        '<label>Reason<select id="asm-rf-reason" class="ctl">' +
        '<option value="">Choose a reason</option><option>Mentor did not join</option>' +
        '<option>Session was cut short</option><option>Charged twice</option>' +
        '<option>Cancelled in time</option><option>Other</option></select></label>' +
        '<label>Details<textarea id="asm-rf-detail" class="ctl" rows="3" ' +
        'placeholder="Booking reference and what happened"></textarea></label>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Send request</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'no') { m.close(); return; }
        var reason = $('#asm-rf-reason', m.el), detail = $('#asm-rf-detail', m.el);
        if (!reason.value) { A.fieldError(reason, 'Choose a reason.'); return; }
        if (detail.value.trim().length < 10) {
          A.fieldError(detail, 'Add a few details (at least 10 characters).'); return;
        }
        pushTo('refundRequests', { reason: reason.value, detail: detail.value.trim(),
          status: 'Under review', at: nowISO() });
        m.close();
        A.toast('Refund request sent - status: under review. (Demo: stored on this device.)', 'ok');
        setTimeout(function () { location.reload(); }, 900);
      });
    });
  });

  /* ---- BookingsWelcome / Tour / Terms / Timeout ---- */
  A.page('BookingsWelcome.html', function () {
    wireCloseX();
    on(/^Maybe later$/, function (b) {
      store.set('welcomeSeen', true); hideModal(b);
      A.toast('No problem - the tour is in Help whenever you want it.', 'ok');
    });
    on(/^Take a 1-min tour$/, function (b, ev) {
      ev.preventDefault(); store.set('welcomeSeen', true);
      A.go('12-account-money-safety/BookingsTour.html');
    });
  });

  A.page('BookingsTour.html', function () {
    var steps = [
      ['Your next session lives here',
       'The Join button turns on 10 minutes before the start. Test your camera in the lobby any time before that.'],
      ['Pay only when it is confirmed',
       'Your money stays held with us until you confirm the session happened.'],
      ['Message your mentor here',
       'Keep chats on the platform so your payment stays protected.'],
      ['Your checklist keeps you on track',
       'Deadlines, documents and visa steps, in order, with reminders.']
    ];
    var i = 1; /* design opens on "Tip 2 of 4" */
    var coach = $('.coach'), title = $('#ct-t');
    var cap = coach ? $$('.cap', coach)[0] : null;
    var body = coach ? $$('.small.muted', coach)[0] : null;
    function finish(msg) {
      store.set('tourDone', true);
      if (coach) coach.style.display = 'none';
      A.toast(msg, 'ok');
      A.go('03-bookings-messages/Bookings.html');
    }
    on(/^Next$/, function (b) {
      i++;
      if (i >= steps.length) { finish('Tour done. You are all set.'); return; }
      if (cap) cap.textContent = 'Tip ' + (i + 1) + ' of 4';
      if (title) title.textContent = steps[i][0];
      if (body) body.textContent = steps[i][1];
      if (i === steps.length - 1) b.textContent = 'Finish';
    });
    on(/^Skip tour$/, function () { finish('Tour skipped.'); });
    $$('button[aria-label="Close tour"]').forEach(function (b) {
      b.addEventListener('click', function () { finish('Tour closed.'); });
    });
  });

  A.page('BookingsTerms.html', function () {
    var box = $$('input[type="checkbox"]', main()).filter(function (c) {
      return /agree|accept|terms/i.test(txt(c.closest('label') || c.parentElement));
    })[0] || $('input[type="checkbox"]', main());
    var accept = btns(/^Accept and continue$/)[0];
    function gate() { if (accept && box) accept.disabled = !box.checked; }
    if (box) { box.addEventListener('change', gate); gate(); }
    on(/^Accept and continue$/, function (b) {
      if (box && !box.checked) { A.toast('Tick the box to accept the updated terms first.', 'err'); return; }
      store.set('termsAccepted', { version: '2026-11-01', at: nowISO() });
      hideModal(b);
      A.toast('Thanks - updated terms accepted.', 'ok');
      A.go('03-bookings-messages/Bookings.html');
    });
    on(/^Remind me later$/, function (b) {
      store.set('termsRemindLater', nowISO()); hideModal(b);
      A.toast('We will remind you next time you sign in.', 'ok');
    });
  });

  A.page('BookingsTimeout.html', function () {
    var clock = $$('strong.kbd', main())[0];
    var left = 108; /* 1:48 as designed */
    function render() {
      if (clock) clock.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
    }
    render();
    var iv = setInterval(function () {
      left--; render();
      if (left <= 0) {
        clearInterval(iv);
        store.del('user');
        A.go('12-account-money-safety/AccountStateExpired.html');
      }
    }, 1000);
    on(/^Stay signed in$/, function (b) {
      clearInterval(iv); left = 30 * 60; render();
      store.set('sessionExtendedAt', nowISO());
      hideModal(b);
      A.toast('You are staying signed in for another 30 minutes.', 'ok');
    });
    on(/^Sign out now$/, function (b, ev) {
      ev.preventDefault(); clearInterval(iv);
      A.confirm({ title: 'Sign out now?', confirmLabel: 'Sign out', danger: true }).then(function (yes) {
        if (!yes) return;
        store.del('user');
        A.go('01-sign-up-onboarding/SignIn.html');
      });
    });
  });

  /* ---- Dispute / DisputeOpen ---- */
  A.page('Dispute.html', function () {
    var form = $('form', main());
    if (form) form.setAttribute('data-handled', '1');
    var dd = $('#dd');
    var counter = $$('span.small.muted', main()).filter(function (e) {
      return /\/ 2,000/.test(txt(e));
    })[0];
    if (dd && counter) {
      dd.addEventListener('input', function () {
        counter.textContent = counter.textContent.replace(/[\d,]+ \/ 2,000/,
          dd.value.length + ' / 2,000');
      });
    }
    var evidence = [];
    var browse = btns(/^browse$/)[0];
    if (browse) browse.addEventListener('click', function () {
      pickFile('.png,.jpg,.jpeg,.pdf', 10, function (f) {
        evidence.push({ name: f.name, size: f.size });
        A.toast('Evidence added: ' + esc(f.name) + ' (demo: file itself is not uploaded).', 'ok');
      });
    });
    var drop = $('.drop', main());
    if (drop) {
      drop.addEventListener('dragover', function (e) { e.preventDefault(); });
      drop.addEventListener('drop', function (e) {
        e.preventDefault();
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (!f) return;
        if (!/\.(png|jpe?g|pdf)$/i.test(f.name)) { A.toast('Evidence must be PNG, JPG or PDF.', 'err'); return; }
        if (f.size > 10 * 1024 * 1024) { A.toast('Evidence files must be under 10 MB.', 'err'); return; }
        evidence.push({ name: f.name, size: f.size });
        A.toast('Evidence added: ' + esc(f.name), 'ok');
      });
    }
    function submit(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var why = radioLabel('why'), want = radioLabel('want');
      if (!why) { A.toast('Choose what happened first.', 'err'); return; }
      if (!dd || dd.value.trim().length < 20) {
        if (dd) { A.fieldError(dd, 'Tell us a bit more (at least 20 characters).'); dd.focus(); }
        return;
      }
      if (!want) { A.toast('Choose what would make this right.', 'err'); return; }
      var id = 'CASE-' + (1100 + (store.get('disputes', []).length || 0));
      pushTo('disputes', { id: id, booking: 'SAM-24770', why: why, want: want,
        detail: dd.value.trim(), evidence: evidence, status: 'Open', at: nowISO() });
      A.toast('Report sent (' + id + '). Payment stays on hold while we look into it.', 'ok');
      setTimeout(function () { A.go('12-account-money-safety/DisputeOpen.html'); }, 700);
    }
    if (form) form.addEventListener('submit', submit);
    on(/^Send report$/, submit);
    on(/^Cancel$/, function (b, ev) {
      ev.preventDefault(); A.go('03-bookings-messages/BookingDetail.html');
    });
  });

  A.page('DisputeOpen.html', function () {
    var reply = $('#cr');
    on(/^Send$/, function () {
      if (!reply || reply.value.trim().length < 2) {
        if (reply) { A.fieldError(reply, 'Write a reply first.'); reply.focus(); }
        return;
      }
      var list = store.get('disputes', []);
      if (list.length) {
        list[list.length - 1].replies = (list[list.length - 1].replies || [])
          .concat([{ text: reply.value.trim(), at: nowISO() }]);
        store.set('disputes', list);
      } else {
        pushTo('disputes', { id: 'CASE-1093', status: 'Open',
          replies: [{ text: reply.value.trim(), at: nowISO() }], at: nowISO() });
      }
      var bubble = document.createElement('div');
      bubble.className = 'bubble bubble-me'; bubble.textContent = reply.value.trim();
      reply.value = '';
      var anchor = reply.closest('section,div');
      if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(bubble, anchor);
      A.toast('Reply sent to the trust team. (Demo: stored on this device.)', 'ok');
    });
    on(/^Attach file$/, function () {
      pickFile('.png,.jpg,.jpeg,.pdf', 10, function (f) {
        A.toast('Attached ' + esc(f.name) + ' (demo: file itself is not uploaded).', 'ok');
      });
    });
    on(/^Withdraw report$/, function (b) {
      A.confirm({ title: 'Withdraw this report?',
        body: 'The held payment will be released to your mentor.',
        confirmLabel: 'Withdraw report', danger: true }).then(function (yes) {
        if (!yes) return;
        var list = store.get('disputes', []);
        list.forEach(function (d) { d.status = 'Withdrawn'; });
        store.set('disputes', list);
        b.disabled = true; b.textContent = 'Report withdrawn';
        A.toast('Report withdrawn.', 'ok');
      });
    });
  });

  /* ---- Cookies ---- */
  function hideBanner(btn) {
    var el = btn;
    for (var i = 0; i < 6 && el; i++) {
      el = el.parentElement;
      if (el && /cookies/i.test(txt(el)) && txt(el).length < 500) { el.style.display = 'none'; return; }
    }
    if (btn.parentElement) btn.parentElement.style.display = 'none';
  }
  A.page('LandingCookies.html', function () {
    var prev = store.get('cookieConsent', null);
    if (prev) btns(/^(Accept all|Essential only)$/).forEach(function (b) { hideBanner(b); });
    on(/^Accept all$/, function (b) {
      store.set('cookieConsent', { essential: true, analytics: true, callQuality: true, at: nowISO() });
      hideBanner(b); A.toast('Cookie choices saved: all cookies on.', 'ok');
    });
    on(/^Essential only$/, function (b) {
      store.set('cookieConsent', { essential: true, analytics: false, callQuality: false, at: nowISO() });
      hideBanner(b); A.toast('Cookie choices saved: essential only.', 'ok');
    });
    on(/^Choose$/, function (b, ev) {
      ev.preventDefault(); A.go('12-account-money-safety/LandingCookieprefs.html');
    });
  });

  A.page('LandingCookieprefs.html', function () {
    wireCloseX();
    var prev = store.get('cookieConsent', null);
    function toggle(label) {
      return $$('.sa-toggle').filter(function (t) {
        return (t.getAttribute('aria-label') || '') === label;
      })[0];
    }
    var analytics = toggle('Analytics cookies'), quality = toggle('Call quality cookies');
    if (prev) {
      if (analytics) analytics.setAttribute('aria-checked', String(!!prev.analytics));
      if (quality) quality.setAttribute('aria-checked', String(!!prev.callQuality));
    }
    function save(a, q, b, msg) {
      store.set('cookieConsent', { essential: true, analytics: a, callQuality: q, at: nowISO() });
      if (analytics) analytics.setAttribute('aria-checked', String(a));
      if (quality) quality.setAttribute('aria-checked', String(q));
      hideModal(b); A.toast(msg, 'ok');
    }
    on(/^Save choices$/, function (b) {
      save(analytics && analytics.getAttribute('aria-checked') === 'true',
           quality && quality.getAttribute('aria-checked') === 'true',
           b, 'Cookie choices saved.');
    });
    on(/^Reject optional$/, function (b) {
      save(false, false, b, 'Optional cookies rejected. Essential cookies stay on.');
    });
  });

  /* ---- LobbyBlocked ---- */
  A.page('LobbyBlocked.html', function () {
    on(/^Try again$/, function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        A.toast('This browser cannot check camera/microphone here. You can still join with audio only.', 'err');
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(function (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        store.set('deviceCheck', { camera: true, mic: true, at: nowISO() });
        A.toast('Camera and microphone are working now. Join when ready.', 'ok');
      }).catch(function () {
        A.toast('Still blocked. Allow camera + microphone in the address bar, or join with audio only.', 'err');
      });
    });
    on(/^Join with audio only$/, function (b, ev) {
      ev.preventDefault();
      store.set('joinMode', 'audio-only');
      A.go('04-live-session/Room.html');
    });
    ['mic', 'cam', 'spk'].forEach(function (id) {
      var sel = document.getElementById(id);
      if (!sel) return;
      var prefs = store.get('devicePrefs', {});
      if (prefs[id]) sel.value = prefs[id];
      sel.addEventListener('change', function () {
        prefs = store.get('devicePrefs', {}); prefs[id] = sel.value;
        store.set('devicePrefs', prefs);
        A.toast('Device preference saved.', 'ok');
      });
    });
    $$('button[aria-label^="Mute"],button[aria-label^="Turn camera"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var off = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(off));
        A.toast((/Mute/.test(b.getAttribute('aria-label')) ? 'Microphone ' : 'Camera ') +
          (off ? 'off.' : 'on.'), 'ok');
      });
    });
    /* Support escape hatch (design has no appeal action on this screen). */
    var join = btns(/^Join session$/)[0];
    if (join && join.parentElement) {
      var help = document.createElement('button');
      help.type = 'button'; help.className = 'sa-btn sa-btn-ghost';
      help.textContent = 'Still blocked? Contact support';
      help.addEventListener('click', function () { A.go('12-account-money-safety/SupportNew.html'); });
      join.parentElement.appendChild(help);
    }
  });

  /* ---- MessagesReport ---- */
  A.page('MessagesReport.html', function () {
    wireCloseX();
    on(/^Send report$/, function () {
      var reason = radioLabel('rr');
      if (!reason) { A.toast('Choose a reason first.', 'err'); return; }
      var detail = $('#rd');
      var block = $$('input[type="checkbox"]', main()).filter(function (c) {
        return /block/i.test(txt(c.closest('label') || c.parentElement));
      })[0];
      pushTo('reports', { type: 'message', against: 'Ayesha M.', reason: reason,
        detail: detail ? detail.value.trim() : '',
        blocked: !!(block && block.checked), at: nowISO() });
      A.toast('Report sent privately' + (block && block.checked ? ' and Ayesha is blocked' : '') +
        '. Our trust team reviews within 24 hours.', 'ok');
      setTimeout(function () { A.go('03-bookings-messages/Messages.html'); }, 700);
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('03-bookings-messages/Messages.html');
    });
  });

  /* ---- Notifications / NotificationsEmpty ---- */
  function notifId(row) {
    return (row.getAttribute('href') || '') + '|' + txt(row).slice(0, 60);
  }
  A.page(['Notifications.html', 'NotificationsEmpty.html'], function () {
    var rows = $$('a.row', main()).filter(function (r) {
      return /Lobby|Checkout|Messages|Billing|Security|AfterSession/.test(r.getAttribute('href') || '');
    });
    function readSet() { return store.get('notificationsRead', []); }
    function paint() {
      var read = readSet();
      rows.forEach(function (r) {
        var isRead = read.indexOf(notifId(r)) !== -1;
        if (isRead) { r.style.background = 'transparent'; r.style.opacity = '0.75'; }
      });
    }
    paint();
    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var read = readSet();
        if (read.indexOf(notifId(r)) === -1) { read.push(notifId(r)); store.set('notificationsRead', read); }
      });
    });
    on(/^Mark all as read$/, function () {
      store.set('notificationsRead', rows.map(notifId));
      paint();
      A.toast(rows.length ? 'All notifications marked as read.' : 'You are already all caught up.', 'ok');
    });
    /* Category pills + unread-only. */
    var cat = 'All';
    var unreadBox = $$('input[type="checkbox"]', main())[0];
    function apply() {
      var read = readSet();
      rows.forEach(function (r) {
        var t = txt(r).toLowerCase(), show = true;
        if (cat === 'Bookings') show = /session|accepted|rate your/.test(t);
        if (cat === 'Payments') show = /pay|refund/.test(t);
        if (cat === 'Messages') show = /message/.test(t);
        if (cat === 'Account & security') show = /sign-in|security/.test(t);
        if (unreadBox && unreadBox.checked && read.indexOf(notifId(r)) !== -1) show = false;
        r.style.display = show ? '' : 'none';
      });
    }
    $$('button.pill', main()).forEach(function (pill) {
      pill.addEventListener('click', function () {
        cat = txt(pill);
        $$('button.pill', main()).forEach(function (x) { x.removeAttribute('data-on'); });
        pill.setAttribute('data-on', 'true');
        apply();
      });
    });
    if (unreadBox) unreadBox.addEventListener('change', apply);
  });

  /* ---- ParentViewMinor ---- */
  A.page('ParentViewMinor.html', function () {
    var joinBox = $$('input[type="checkbox"]', main())[0];
    function decide(decision, b) {
      if (/^Approve/.test(decision) && joinBox && !joinBox.checked) {
        A.toast('Tick "I\'ll join this session" first - it is required for under-18s.', 'err');
        joinBox.focus(); return;
      }
      A.confirm({ title: decision + '?',
        body: '30-min video call with Bilal R. - Sat 24 Oct, 16:00 PKT - PKR 3,675.',
        confirmLabel: decision, danger: decision === 'Decline' }).then(function (yes) {
        if (!yes) return;
        store.set('parentApproval', { decision: decision, booking: 'Bilal R. 24 Oct',
          parentJoins: !!(joinBox && joinBox.checked), at: nowISO() });
        btns(/^(Approve and pay|Approve, Ayaan pays|Decline)$/).forEach(function (x) { x.disabled = true; });
        b.textContent = decision === 'Decline' ? 'Declined' : 'Approved';
        A.toast(decision === 'Decline' ? 'Booking declined. Ayaan has been told.'
          : 'Approved. (Demo: no real payment is taken.)', 'ok');
      });
    }
    on(/^Approve and pay$/, function (b) { decide('Approve and pay', b); });
    on(/^Approve, Ayaan pays$/, function (b) { decide('Approve, Ayaan pays', b); });
    on(/^Decline$/, function (b) { decide('Decline', b); });
  });

  /* ---- Security overview + sub-screens ---- */
  function securityCommon() {
    on(/^Turn on$/, function () { A.go('12-account-money-safety/SecurityTwofa.html'); });
    on(/^Set up$/, function () { A.go('12-account-money-safety/SecurityTwofa.html'); });
    on(/^Change$/, function () { A.go('12-account-money-safety/SecurityEmail.html'); });
    on(/^Disconnect$/, function (b) {
      A.confirm({ title: 'Disconnect Google?',
        body: 'You will sign in with email and password instead.',
        confirmLabel: 'Disconnect', danger: true }).then(function (yes) {
        if (!yes) return;
        store.set('googleConnected', false);
        b.textContent = 'Disconnected'; b.disabled = true;
        A.toast('Google disconnected. (Demo state saved on this device.)', 'ok');
      });
    });
    on(/^Sign out other devices$/, function () {
      A.go('12-account-money-safety/SecuritySignout.html');
    });
    /* Per-device sign out (rows in the devices table). */
    btns(/^Sign out$/).forEach(function (b) {
      b.addEventListener('click', function () {
        var tr = b.closest('tr');
        A.confirm({ title: 'Sign out this device?',
          body: tr ? txt(tr).slice(0, 90) : '', confirmLabel: 'Sign out', danger: true
        }).then(function (yes) {
          if (!yes) return;
          pushTo('signedOutDevices', { device: tr ? txt(tr).slice(0, 60) : 'device', at: nowISO() });
          if (tr) tr.style.opacity = '0.5';
          b.textContent = 'Signed out'; b.disabled = true;
          A.toast('Device signed out.', 'ok');
        });
      });
    });
    /* Reflect saved 2FA state in the "Off" label. */
    if (store.get('twofaEnabled', false)) {
      $$('*', main()).forEach(function (e) {
        if (e.children.length === 0 && txt(e) === 'Off') e.textContent = 'On';
      });
    }
    var u = A.user();
    if (u && u.email) {
      $$('*', main()).forEach(function (e) {
        if (e.children.length === 0 && /sara\.k@example\.com/.test(e.textContent)) {
          e.textContent = e.textContent.replace('sara.k@example.com', u.email);
        }
      });
    }
  }
  A.page(['Security.html', 'SecurityEmail.html', 'SecuritySignout.html', 'SecurityTwofa.html'],
    securityCommon);

  A.page('SecurityEmail.html', function () {
    wireCloseX('12-account-money-safety/Security.html');
    var digits = $$('input[aria-label^="Digit"]');
    digits.forEach(function (d, i) {
      d.setAttribute('inputmode', 'numeric'); d.maxLength = 1;
      d.addEventListener('input', function () {
        d.value = d.value.replace(/\D/g, '').slice(0, 1);
        if (d.value && digits[i + 1]) digits[i + 1].focus();
      });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !d.value && digits[i - 1]) digits[i - 1].focus();
      });
    });
    on(/^Resend$/, function () {
      A.toast('A new 6-digit code was sent. (Demo: any 6 digits work.)', 'ok');
    });
    on(/^Confirm new email$/, function () {
      var ne = $('#ne'), cp = $('#cp');
      if (!ne || !A.emailOk(ne.value)) {
        if (ne) { A.fieldError(ne, 'Enter a valid new email address.'); ne.focus(); } return;
      }
      if (!cp || cp.value.length < 6) {
        if (cp) { A.fieldError(cp, 'Enter your current password.'); cp.focus(); } return;
      }
      var code = digits.map(function (d) { return d.value; }).join('');
      if (!/^\d{6}$/.test(code)) {
        A.toast('Enter the 6-digit code sent to the new address. (Demo: any 6 digits.)', 'err');
        var empty = digits.filter(function (d) { return !d.value; })[0];
        if (empty) empty.focus();
        return;
      }
      var u = A.user() || {}; u.email = ne.value.trim(); A.setUser(u);
      A.toast('Email changed to ' + esc(u.email) + '. We also emailed your old address.', 'ok');
      setTimeout(function () { A.go('12-account-money-safety/Security.html'); }, 700);
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('12-account-money-safety/Security.html');
    });
  });

  A.page('SecuritySignout.html', function () {
    wireCloseX('12-account-money-safety/Security.html');
    on(/^Sign out 2 devices$/, function () {
      var alsoPw = $$('input[type="checkbox"]', main()).filter(function (c) {
        return /new password/i.test(txt(c.closest('label') || c.parentElement));
      })[0];
      A.confirm({ title: 'Sign out everywhere?',
        body: 'Other devices will need your password again, and you will be signed out here too.' +
          (alsoPw && alsoPw.checked ? ' You will choose a new password next.' : ''),
        confirmLabel: 'Sign out', danger: true }).then(function (yes) {
        if (!yes) return;
        store.set('signedOutDevices', [{ device: 'iPhone 13', at: nowISO() },
          { device: 'Chrome on Windows (Islamabad)', at: nowISO() }]);
        store.del('user');
        A.toast('Signed out. See you soon.', 'ok');
        setTimeout(function () { A.go('01-sign-up-onboarding/SignIn.html'); }, 600);
      });
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('12-account-money-safety/Security.html');
    });
  });

  A.page('SecurityTwofa.html', function () {
    wireCloseX('12-account-money-safety/Security.html');
    var code = $('#c6');
    var enabled = store.get('twofaEnabled', false);
    var verify = btns(/^Verify and continue$/)[0];
    if (enabled && verify) verify.textContent = 'Verify and turn off';
    on(/^Copy key$/, function () {
      var key = 'K7QP 4M2X J9RT 6WVA';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(key).then(function () {
          A.toast('Setup key copied.', 'ok');
        }, function () { A.toast('Setup key: ' + key, 'ok'); });
      } else A.toast('Setup key: ' + key, 'ok');
    });
    on(/^Verify and (continue|turn off)$/, function () {
      var v = code ? code.value.replace(/\D/g, '') : '';
      if (!/^\d{6}$/.test(v)) {
        if (code) { A.fieldError(code, 'Enter the 6-digit code from your authenticator app. (Demo: any 6 digits.)'); code.focus(); }
        return;
      }
      if (enabled) {
        A.confirm({ title: 'Turn off 2-step verification?',
          body: 'Your account will rely on your password alone.',
          confirmLabel: 'Turn off', danger: true }).then(function (yes) {
          if (!yes) return;
          store.set('twofaEnabled', false);
          A.toast('2-step verification turned off.', 'ok');
          setTimeout(function () { A.go('12-account-money-safety/Security.html'); }, 600);
        });
      } else {
        store.set('twofaEnabled', true);
        var backup = [];
        for (var i = 0; i < 10; i++) backup.push(String(Math.floor(100000 + Math.random() * 900000)));
        store.set('twofaBackupCodes', backup);
        var m = A.modal('<h2>2-step verification is on</h2>' +
          '<p>Save these one-time backup codes somewhere safe:</p><p class="kbd">' +
          backup.map(esc).join('<br>') + '</p>' +
          '<div class="asm-actions"><button type="button" class="sa-btn" data-x="dl">Download codes</button>' +
          '<button type="button" class="sa-btn sa-btn-primary" data-x="done">Done</button></div>');
        m.el.addEventListener('click', function (e) {
          var b = e.target.closest('[data-x]'); if (!b) return;
          if (b.getAttribute('data-x') === 'dl') {
            download('backup-codes.txt', 'Study Abroad Mentor backup codes\n' + backup.join('\n'));
          } else { m.close(); A.go('12-account-money-safety/Security.html'); }
        });
      }
    });
    on(/^Not now$/, function (b) {
      if (!hideModal(b)) A.go('12-account-money-safety/Security.html');
    });
  });

  /* ---- SettingsExport / SettingsParent ---- */
  function exportData() {
    var out = { exportedAt: nowISO(), note: 'Demo export of data saved in this browser (asm: keys).' };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('asm:') === 0) {
          try { out[k.slice(4)] = JSON.parse(localStorage.getItem(k)); }
          catch (e) { out[k.slice(4)] = localStorage.getItem(k); }
        }
      }
    } catch (e) { /* storage unavailable */ }
    return out;
  }
  function settingsCommon() {
    on(/^Invite a parent or sponsor$/, function () {
      A.go('12-account-money-safety/SettingsParent.html');
    });
    on(/^Request download$/, function () {
      A.go('12-account-money-safety/SettingsExport.html');
    });
    on(/^Remove$/, function (b) {
      A.confirm({ title: 'Remove parent access?',
        body: 'They will no longer see your bookings, payments or receipts.',
        confirmLabel: 'Remove access', danger: true }).then(function (yes) {
        if (!yes) return;
        store.del('parentAccess');
        b.disabled = true; b.textContent = 'Removed';
        A.toast('Parent access removed.', 'ok');
      });
    });
    on(/^Edit$/, function () { A.go('12-account-money-safety/SettingsParent.html'); });
    on(/^Delete account$/, function () {
      A.confirm({ title: 'Delete your account?',
        body: 'This permanently removes your profile, messages and plans. This cannot be undone.',
        confirmLabel: 'Delete account', danger: true }).then(function (yes) {
        if (!yes) return;
        A.toast('Account deletion is disabled in this demo front end.', 'err');
      });
    });
    on(/^Upload photo$/, function () {
      pickFile('image/*', 5, function (f) {
        A.toast('Photo chosen: ' + esc(f.name) + ' (demo: not uploaded).', 'ok');
      });
    });
  }
  A.page(['SettingsExport.html', 'SettingsParent.html'], settingsCommon);

  A.page('SettingsExport.html', function () {
    wireCloseX();
    on(/^Download ZIP$/, function () {
      /* Honest demo: JSON of the saved asm: data instead of a ZIP. */
      download('my-study-abroad-mentor-data.json',
        JSON.stringify(exportData(), null, 2), 'application/json');
      A.toast('Your data downloaded as JSON. (Demo: ZIP/PDF bundle needs the backend.)', 'ok');
    });
    on(/^Close$/, function (b) { hideModal(b); });
  });

  A.page('SettingsParent.html', function () {
    wireCloseX();
    var prev = store.get('parentAccess', null);
    if (prev) {
      if ($('#pn')) $('#pn').value = prev.name || $('#pn').value;
      if ($('#pe')) $('#pe').value = prev.email || $('#pe').value;
      if ($('#pr') && prev.relationship) $('#pr').value = prev.relationship;
    }
    on(/^Send invite$/, function (b) {
      var pn = $('#pn'), pe = $('#pe'), pr = $('#pr');
      if (!pn || pn.value.trim().length < 2) {
        if (pn) { A.fieldError(pn, 'Enter their name.'); pn.focus(); } return;
      }
      if (!pe || !A.emailOk(pe.value)) {
        if (pe) { A.fieldError(pe, 'Enter a valid email address.'); pe.focus(); } return;
      }
      var sees = $$('.modal input[type="checkbox"]:checked').map(function (c) {
        return txt(c.closest('label') || c.parentElement);
      });
      if (!sees.length) { A.toast('Choose at least one thing they can see.', 'err'); return; }
      store.set('parentAccess', { name: pn.value.trim(), email: pe.value.trim(),
        relationship: pr ? pr.value : '', canSee: sees, status: 'invited', at: nowISO() });
      hideModal(b);
      A.toast('Invite sent to ' + esc(pe.value.trim()) + '. (Demo: no real email is sent.)', 'ok');
    });
    on(/^Cancel$/, function (b) { hideModal(b); });
  });

  /* ---- Support / SupportNew ---- */
  function supportCommon() {
    var search = $('#hs');
    if (search) {
      A.filterList(search, 'a.stack', null);
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          A.toast('Showing requests matching "' + esc(search.value.trim()) + '". ' +
            'Full help articles live in the Help centre.', 'ok');
        }
      });
    }
    on(/^New request$/, function () { A.go('12-account-money-safety/SupportNew.html'); });
    /* Which request is open in the detail panel right now
       (support-settings-sections.js switches it). */
    function currentTicket() {
      var detail = $('section[aria-label^="Request"]');
      var m = detail && (detail.getAttribute('aria-label') || '').match(/SUP-\d+/);
      return m ? m[0] : 'SUP-4471';
    }
    /* Reply box on the open ticket. */
    var form = $$('form', main()).filter(function (f) { return $('#rp', f); })[0];
    if (form) {
      form.setAttribute('data-handled', '1');
      var send = function () {
        var rp = $('#rp', form);
        if (!rp || rp.value.trim().length < 2) {
          if (rp) { A.fieldError(rp, 'Write a reply first.'); rp.focus(); } return;
        }
        pushTo('supportReplies', { ticket: currentTicket(), text: rp.value.trim(), at: nowISO() });
        var bubble = document.createElement('div');
        bubble.className = 'bubble bubble-me'; bubble.textContent = rp.value.trim();
        bubble.dataset.ticket = currentTicket();
        form.parentElement.insertBefore(bubble, form);
        rp.value = '';
        A.toast('Reply sent. We reply within 1 working day.', 'ok');
      };
      form.addEventListener('submit', function (e) { e.preventDefault(); send(); });
      on(/^Send$/, send, form);
      on(/^Attach$/, function () {
        pickFile('.png,.jpg,.jpeg,.pdf,.docx', 10, function (f) {
          A.toast('Attached ' + esc(f.name) + ' (demo: file itself is not uploaded).', 'ok');
        });
      }, form);
      on(/^Mark as solved$/, function (b) {
        A.confirm({ title: 'Mark this request as solved?',
          confirmLabel: 'Mark as solved' }).then(function (yes) {
          if (!yes) return;
          store.set('supportSolved:' + currentTicket(), true);
          b.disabled = true; b.textContent = 'Solved';
          A.toast('Marked as solved. Thanks for letting us know.', 'ok');
        });
      }, form);
    }
    /* Show saved tickets in the list. */
    var nav = $('nav[aria-label="Your requests"]');
    var tickets = store.get('supportTickets', []);
    if (nav && tickets.length) {
      tickets.slice().reverse().forEach(function (t) {
        if (nav.textContent.indexOf(t.id) !== -1) return;
        var a = document.createElement('a');
        a.href = '#t'; a.className = 'stack';
        a.style.cssText = 'gap:6px;padding:14px 16px;text-decoration:none;color:var(--ink);border-bottom:1px solid var(--line);';
        a.innerHTML = '<strong style="font-size:14px;">' + esc(t.subject) + '</strong>' +
          '<span class="small muted kbd">Open - ' + esc(t.id) + '</span>';
        nav.appendChild(a);
      });
    }
  }
  A.page(['Support.html', 'SupportNew.html'], supportCommon);

  A.page('SupportNew.html', function () {
    wireCloseX('12-account-money-safety/Support.html');
    var category = '';
    $$('button.pill', main()).forEach(function (pill) {
      pill.addEventListener('click', function () {
        category = txt(pill);
        $$('button.pill', main()).forEach(function (x) { x.removeAttribute('data-on'); });
        pill.setAttribute('data-on', 'true');
      });
    });
    on(/^Send request$/, function () {
      var sj = $('#sj'), ms = $('#ms'), bk = $('#bk');
      if (!category) { A.toast('Choose what this is about first.', 'err'); return; }
      if (!sj || sj.value.trim().length < 5) {
        if (sj) { A.fieldError(sj, 'Give your request a short subject.'); sj.focus(); } return;
      }
      if (!ms || ms.value.trim().length < 10) {
        if (ms) { A.fieldError(ms, 'Tell us a little more (at least 10 characters).'); ms.focus(); } return;
      }
      var id = 'SUP-' + (4500 + (store.get('supportTickets', []).length || 0));
      pushTo('supportTickets', { id: id, category: category,
        booking: bk ? bk.value : '', subject: sj.value.trim(),
        message: ms.value.trim(), status: 'Open', at: nowISO() });
      A.toast('Request ' + id + ' sent. We reply within 1 working day.', 'ok');
      setTimeout(function () { A.go('12-account-money-safety/Support.html'); }, 700);
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('12-account-money-safety/Support.html');
    });
  });

  /* =====================================================================
     MODULE 13
     ===================================================================== */

  /* ---- Deliverable / DeliverableSent ---- */
  A.page(['Deliverable.html', 'DeliverableSent.html'], function () {
    on(/^Open$/, function () {
      A.toast('Files open in the document viewer in the full app. (Demo front end.)', 'ok');
    });
    on(/^Ask for an extension$/, function () {
      var m = A.modal('<h2>Ask Omar for more time</h2>' +
        '<label>Extra days<select id="asm-ext-days" class="ctl">' +
        '<option>1</option><option selected>2</option><option>3</option></select></label>' +
        '<label>Message<textarea id="asm-ext-msg" class="ctl" rows="3" ' +
        'placeholder="Why do you need more time?"></textarea></label>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Send request</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'no') { m.close(); return; }
        var msg = $('#asm-ext-msg', m.el);
        if (msg.value.trim().length < 5) { A.fieldError(msg, 'Add a short message for Omar.'); return; }
        store.set('deliverableExtension', { days: $('#asm-ext-days', m.el).value,
          message: msg.value.trim(), at: nowISO() });
        m.close();
        A.toast('Extension request sent to Omar.', 'ok');
      });
    });
  });

  A.page('Deliverable.html', function () {
    var sm = $('#sm');
    var draft = store.get('deliverableDraft', null);
    if (draft && sm && draft.summary) sm.value = draft.summary;
    var checks = $$('input[type="checkbox"]', main());
    var sendBtn = btns(/^Send round 1$/)[0];
    function gate() {
      if (sendBtn) sendBtn.disabled = !checks.every(function (c) { return c.checked; });
    }
    checks.forEach(function (c) { c.addEventListener('change', gate); });
    gate();
    var drop = $('.drop', main());
    if (drop) {
      drop.style.cursor = 'pointer';
      drop.addEventListener('click', function () {
        pickFile('.docx,.pdf', 20, function (f) {
          if (!/\.(docx|pdf)$/i.test(f.name)) { A.toast('Feedback files must be DOCX or PDF.', 'err'); return; }
          pushTo('deliverableFiles', { name: f.name, size: f.size, at: nowISO() });
          A.toast('Added ' + esc(f.name) + ' (demo: file itself is not uploaded).', 'ok');
        });
      });
    }
    $$('button[aria-label="Remove file"]').forEach(function (b) {
      b.addEventListener('click', function () {
        A.confirm({ title: 'Remove this feedback file?', confirmLabel: 'Remove', danger: true })
          .then(function (yes) {
            if (!yes) return;
            var row = b.closest('.row'); if (row) row.style.display = 'none';
            A.toast('File removed from this round.', 'ok');
          });
      });
    });
    on(/^Save draft$/, function () {
      store.set('deliverableDraft', { summary: sm ? sm.value : '',
        checks: checks.map(function (c) { return c.checked; }), at: nowISO() });
      A.toast('Draft saved on this device.', 'ok');
    });
    on(/^Send round 1$/, function () {
      if (!sm || sm.value.trim().length < 30) {
        if (sm) { A.fieldError(sm, 'Write a summary for Omar first (at least 30 characters).'); sm.focus(); }
        return;
      }
      if (!checks.every(function (c) { return c.checked; })) {
        A.toast('Tick all 3 checklist items before sending.', 'err'); return;
      }
      A.confirm({ title: 'Send round 1 to Omar?',
        body: 'He will have 7 days to upload a revised draft for round 2.',
        confirmLabel: 'Send round 1' }).then(function (yes) {
        if (!yes) return;
        store.set('deliverableSent', { summary: sm.value.trim(), round: 1, at: nowISO() });
        store.del('deliverableDraft');
        A.toast('Round 1 sent to Omar.', 'ok');
        setTimeout(function () { A.go('13-mentor-business/DeliverableSent.html'); }, 600);
      });
    });
  });

  /* ---- MentorProfile / Service / Unsaved ---- */
  function profileFields() {
    return { name: $('#dn'), university: $('#un'), headline: $('#hl'),
             about: $('#ab'), languages: $('#lg') };
  }
  function readProfile() {
    var f = profileFields(), out = {};
    Object.keys(f).forEach(function (k) { out[k] = f[k] ? f[k].value.trim() : ''; });
    out.skills = $$('button.pill[data-on="true"]', main()).map(txt);
    return out;
  }
  function saveProfile() {
    var p = readProfile();
    var prev = store.get('mentorProfile', {});
    p.services = prev.services || [];
    store.set('mentorProfile', p);
    return p;
  }
  function validateProfile() {
    var f = profileFields();
    if (f.name && f.name.value.trim().length < 2) {
      A.fieldError(f.name, 'Enter your display name.'); f.name.focus(); return false;
    }
    if (f.headline && f.headline.value.trim().length > 120) {
      A.fieldError(f.headline, 'Headline must be 120 characters or less.'); f.headline.focus(); return false;
    }
    if (f.about && f.about.value.trim().length < 40) {
      A.fieldError(f.about, 'Tell students a bit more about yourself (at least 40 characters).');
      f.about.focus(); return false;
    }
    var contact = /(\+?\d[\d\s-]{8,}\d)|([^\s@]+@[^\s@]+\.[^\s@]+)/;
    if (f.about && contact.test(f.about.value)) {
      A.fieldError(f.about, 'Remove phone numbers and emails - we hide them automatically.');
      f.about.focus(); return false;
    }
    return true;
  }
  A.page(['MentorProfile.html', 'MentorProfileService.html', 'MentorProfileUnsaved.html'], function () {
    var saved = store.get('mentorProfile', null);
    var u = A.user();
    var f = profileFields();
    if (saved) {
      if (f.name && saved.name) f.name.value = saved.name;
      if (f.university && saved.university) f.university.value = saved.university;
      if (f.headline && saved.headline) f.headline.value = saved.headline;
      if (f.about && saved.about) f.about.value = saved.about;
      if (f.languages && saved.languages) f.languages.value = saved.languages;
      if (saved.skills) $$('button.pill', main()).forEach(function (pill) {
        if (saved.skills.indexOf(txt(pill)) !== -1) pill.setAttribute('data-on', 'true');
      });
    } else if (u && u.name && f.name) {
      f.name.value = u.name;
    }
    /* Skill pills are multi-select toggles here. */
    $$('button.pill', main()).forEach(function (pill) {
      pill.addEventListener('click', function () {
        var onNow = pill.getAttribute('data-on') !== 'true';
        if (onNow) pill.setAttribute('data-on', 'true'); else pill.removeAttribute('data-on');
        pill.setAttribute('aria-pressed', String(onNow));
        markDirty();
      });
    });
    /* Dirty tracking + unsaved-changes warning on in-app navigation. */
    var snapshot = JSON.stringify(readProfile());
    var dirty = false;
    function markDirty() {
      dirty = JSON.stringify(readProfile()) !== snapshot;
      var banner = $('.banner', main());
      if (banner) banner.style.display = dirty ? '' : 'none';
    }
    Object.keys(f).forEach(function (k) {
      if (f[k]) f[k].addEventListener('input', markDirty);
    });
    markDirty();
    window.addEventListener('beforeunload', function (e) {
      if (dirty) { e.preventDefault(); e.returnValue = ''; }
    });
    $$('a[href]', main()).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        if (!dirty) return;
        ev.preventDefault();
        var href = a.getAttribute('href');
        A.confirm({ title: 'Leave with unsaved changes?',
          body: 'Your profile edits have not been saved yet.',
          confirmLabel: 'Save and leave', cancelLabel: 'Discard changes' }).then(function (save) {
          if (save) { if (!validateProfile()) return; saveProfile(); }
          dirty = false;
          location.hash = '#/' + String(href).split('/').pop();
        });
      });
    });
    on(/^Save changes$/, function () {
      if (!validateProfile()) return;
      saveProfile();
      snapshot = JSON.stringify(readProfile()); dirty = false; markDirty();
      A.toast('Profile saved. Students see the updated version.', 'ok');
    });
    on(/^Upload photo$/, function () {
      pickFile('image/*', 5, function (file) {
        A.toast('Photo chosen: ' + esc(file.name) + ' (demo: not uploaded).', 'ok');
      });
    });
    on(/^Remove$/, function (b) {
      /* Only the photo Remove (service modal has its own handler below). */
      if (b.closest('.modal')) return;
      A.confirm({ title: 'Remove your profile photo?', confirmLabel: 'Remove', danger: true })
        .then(function (yes) { if (yes) A.toast('Photo removed.', 'ok'); });
    });
    on(/^Record or upload$/, function () {
      pickFile('video/*', 50, function (file) {
        store.set('mentorIntroVideo', { name: file.name, at: nowISO() });
        A.toast('Intro video added: ' + esc(file.name) + ' (demo: not uploaded).', 'ok');
      });
    });
    on(/^Add service$/, function () {
      A.go('13-mentor-business/MentorProfileService.html');
    });
    $$('button[aria-label^="Edit "]').forEach(function (b) {
      b.addEventListener('click', function () {
        store.set('editingService', b.getAttribute('aria-label').replace(/^Edit /, ''));
        A.go('13-mentor-business/MentorProfileService.html');
      });
    });
    /* Headline counter. */
    if (f.headline) {
      f.headline.addEventListener('input', function () {
        $$('*', main()).forEach(function (e) {
          if (e.children.length === 0 && /^\d+ \/ 120$/.test(txt(e))) {
            e.textContent = f.headline.value.length + ' / 120';
          }
        });
      });
    }
  });

  A.page('MentorProfileService.html', function () {
    wireCloseX('13-mentor-business/MentorProfile.html');
    var editing = store.get('editingService', null);
    var st = $('#st');
    if (editing && st) st.value = editing;
    on(/^Save service$/, function () {
      var sd = $('#sd'), sty = $('#sty'), sdu = $('#sdu'), spr = $('#spr');
      if (!st || st.value.trim().length < 3) {
        if (st) { A.fieldError(st, 'Give the service a title.'); st.focus(); } return;
      }
      if (!sd || sd.value.trim().length < 10) {
        if (sd) { A.fieldError(sd, 'Describe what the student gets.'); sd.focus(); } return;
      }
      var price = spr ? parseInt(spr.value.replace(/[^\d]/g, ''), 10) : NaN;
      if (isNaN(price) || price < 0 || price > 100000) {
        if (spr) { A.fieldError(spr, 'Enter a price between PKR 0 and PKR 100,000.'); spr.focus(); } return;
      }
      var profile = store.get('mentorProfile', {});
      profile.services = profile.services || [];
      var svc = { title: st.value.trim(), description: sd.value.trim(),
        type: sty ? sty.value : '', duration: sdu ? sdu.value : '',
        price: price, at: nowISO() };
      var idx = profile.services.findIndex(function (s) { return s.title === svc.title; });
      if (idx >= 0) profile.services[idx] = svc; else profile.services.push(svc);
      store.set('mentorProfile', profile);
      store.del('editingService');
      A.toast('Service saved: ' + esc(svc.title) + ' - ' +
        (price === 0 ? 'Free' : A.fmtPKR(price)) + '.', 'ok');
      setTimeout(function () { A.go('13-mentor-business/MentorProfile.html'); }, 600);
    });
    on(/^Remove$/, function (b) {
      if (!b.closest('.modal')) return;
      A.confirm({ title: 'Remove this service?',
        body: 'Students will no longer be able to book it.',
        confirmLabel: 'Remove service', danger: true }).then(function (yes) {
        if (!yes) return;
        var profile = store.get('mentorProfile', {});
        profile.services = (profile.services || []).filter(function (s) {
          return !st || s.title !== st.value.trim();
        });
        store.set('mentorProfile', profile);
        A.toast('Service removed.', 'ok');
        setTimeout(function () { A.go('13-mentor-business/MentorProfile.html'); }, 500);
      });
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('13-mentor-business/MentorProfile.html');
    });
  });

  A.page('MentorProfileUnsaved.html', function () {
    on(/^Save and leave$/, function () {
      if (!validateProfile()) return;
      saveProfile();
      A.toast('Changes saved.', 'ok');
      setTimeout(function () { A.go('08-mentor-admin-university/MentorDash.html'); }, 500);
    });
    on(/^Discard changes$/, function () {
      A.confirm({ title: 'Discard your changes?', confirmLabel: 'Discard', danger: true })
        .then(function (yes) {
          if (!yes) return;
          A.toast('Changes discarded.', 'ok');
          A.go('08-mentor-admin-university/MentorDash.html');
        });
    });
  });

  /* ---- MentorWelcome ---- */
  A.page('MentorWelcome.html', function () {
    /* Reflect real progress from saved state. */
    var profile = store.get('mentorProfile', {});
    var payouts = store.get('payouts', {});
    var done = 2; /* enrolment + photo/intro as designed */
    if (profile.services && profile.services.length) done++;
    if (store.get('mentorAvailability', null)) done++;
    if (payouts.method) done++;
    $$('*', main()).forEach(function (e) {
      if (e.children.length === 0 && /^\d+ of 5 done$/.test(txt(e))) {
        e.textContent = Math.min(done, 5) + ' of 5 done';
      }
    });
    if (done >= 5) A.toast('All steps done - students can find and book you now.', 'ok');
    /* Step links already route to the right screens; record intent. */
    $$('a[href]', main()).forEach(function (a) {
      a.addEventListener('click', function () {
        store.set('mentorWelcomeStep', txt(a));
      });
    });
  });

  /* ---- Payouts / Method / Statement ---- */
  function statementText(rowText) {
    var payouts = store.get('payouts', {});
    return ['Study Abroad Mentor - payout statement',
      '---------------------------------------',
      rowText ? 'Payout: ' + rowText : 'Payout PO-0198 - Tue 20 Oct - PKR 14,250',
      'Paid to: ' + (payouts.method
        ? payouts.method.holder + ' - ' + payouts.method.type + ' ending ' +
          String(payouts.method.iban || '').replace(/\s/g, '').slice(-4)
        : 'Meezan Bank ending 4410'),
      'Sessions: SAM-24601 Daniyal K. 60-min call; SAM-24588 Hiba N. 30-min call; ' +
        'SAM-24310 Zainab A. SOP + CV review',
      'Total paid: PKR 14,250',
      'Bank reference: MZN-20261020-55821',
      'Generated: ' + new Date().toLocaleString('en-GB'),
      '\nDemo statement generated locally in your browser.'].join('\n');
  }
  A.page(['Payouts.html', 'PayoutsMethod.html', 'PayoutsStatement.html'], function () {
    var payouts = store.get('payouts', {});
    if (payouts.method) {
      $$('*', main()).forEach(function (e) {
        if (e.children.length === 0 && /Meezan Bank/.test(e.textContent) &&
            /4410/.test(e.textContent) && e.textContent.length < 80) {
          e.textContent = payouts.method.type + ' - ' + payouts.method.holder +
            ' - ending ' + String(payouts.method.iban || '').replace(/\s/g, '').slice(-4);
        }
      });
    }
    on(/^Export for taxes \(CSV\)$/, function () {
      var lines = $$('table tbody tr', main()).map(function (tr) {
        return $$('td', tr).slice(0, 5).map(function (td) { return csvCell(txt(td)); }).join(',');
      });
      download('payouts-2026.csv', 'Paid on,Sessions,To,Status,Amount\n' + lines.join('\n'),
        'text/csv;charset=utf-8');
      A.toast('Payout history downloaded as CSV.', 'ok');
    });
    on(/^Statement$/, function (b) {
      var tr = b.closest('tr');
      store.set('statementRow', tr ? txt(tr) : '');
      A.go('13-mentor-business/PayoutsStatement.html');
    });
    on(/^Change payout method$/, function () {
      A.go('13-mentor-business/PayoutsMethod.html');
    });
    var year = $('select[aria-label="Year"]', main());
    if (year) year.addEventListener('change', function () {
      $$('table tbody tr', main()).forEach(function (tr) {
        tr.style.display = txt(tr).indexOf(year.value) !== -1 || year.value === '2026' ? '' : 'none';
      });
      A.toast('Showing payouts for ' + esc(year.value) + '.', 'ok');
    });
  });

  A.page('PayoutsMethod.html', function () {
    wireCloseX('13-mentor-business/Payouts.html');
    var prev = (store.get('payouts', {}) || {}).method;
    if (prev) {
      if ($('#ib') && prev.iban) $('#ib').value = prev.iban;
      if ($('#ah') && prev.holder) $('#ah').value = prev.holder;
    }
    /* IBAN format check: country + check digits + BBAN, with the real
       length for PK/DE/GB. (Checksum verification belongs to the backend;
       the design's sample IBAN would fail mod-97.) */
    function ibanOk(v) {
      var s = String(v || '').replace(/\s/g, '').toUpperCase();
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return false;
      var len = { PK: 24, DE: 22, GB: 22 }[s.slice(0, 2)];
      if (len) return s.length === len;
      return s.length >= 15 && s.length <= 34;
    }
    on(/^Save payout method$/, function () {
      var type = radioLabel('pm') || 'Bank (Pakistan)';
      var ib = $('#ib'), ah = $('#ah'), cy = $('#cy');
      var isWallet = /jazzcash|wallet/i.test(type);
      if (!isWallet && (!ib || !ibanOk(ib.value))) {
        if (ib) { A.fieldError(ib, 'Enter a valid IBAN (check the digits - e.g. PK36 MEZN ...).'); ib.focus(); }
        return;
      }
      if (isWallet && ib && !/^03\d{9}$/.test(ib.value.replace(/[\s-]/g, ''))) {
        A.fieldError(ib, 'Enter the JazzCash mobile number (03XX-XXXXXXX).'); ib.focus(); return;
      }
      if (!ah || ah.value.trim().length < 3) {
        if (ah) { A.fieldError(ah, 'Enter the account holder name exactly as on the account.'); ah.focus(); }
        return;
      }
      A.confirm({ title: 'Save this payout method?',
        body: 'Payouts to the new method start after 48 hours, and we email you to confirm it was you.',
        confirmLabel: 'Save payout method' }).then(function (yes) {
        if (!yes) return;
        var payouts = store.get('payouts', {});
        payouts.method = { type: type, iban: ib ? ib.value.trim() : '',
          holder: ah.value.trim(), currency: cy ? cy.value : 'PKR', at: nowISO() };
        store.set('payouts', payouts);
        A.toast('Payout method saved. Confirm via the email link within 24 hours. (Demo.)', 'ok');
        setTimeout(function () { A.go('13-mentor-business/Payouts.html'); }, 700);
      });
    });
    on(/^Cancel$/, function (b) {
      if (!hideModal(b)) A.go('13-mentor-business/Payouts.html');
    });
  });

  A.page('PayoutsStatement.html', function () {
    wireCloseX('13-mentor-business/Payouts.html');
    on(/^Download PDF statement$/, function () {
      /* Honest demo: text statement file, not a generated PDF. */
      download('payout-statement-PO-0198.txt',
        statementText(store.get('statementRow', '')));
      A.toast('Statement downloaded as a text file. (Demo: PDF needs the backend.)', 'ok');
    });
  });

  /* ---- Reviews / ReviewsReport ---- */
  function reviewArticles() { return $$('article.panel', main()); }
  function starsOf(article) {
    var m = txt(article).match(/([1-5])\s*★/);
    if (m) return +m[1];
    /* Fall back: count filled star glyphs in the article. */
    var filled = (article.textContent.match(/★/g) || []).length;
    return filled || 5;
  }
  A.page(['Reviews.html', 'ReviewsReport.html'], function () {
    var articles = reviewArticles();
    articles.forEach(function (a, i) { a.setAttribute('data-idx', String(i)); });
    var filter = 'All';
    function apply() {
      articles.forEach(function (a) {
        var show = true;
        if (filter === 'Needs reply') show = !/Your (public )?reply/.test(txt(a)) &&
          !!btns(/^Reply publicly$/, a).length;
        if (filter === 'Low') show = starsOf(a) <= 3;
        a.style.display = show ? '' : 'none';
      });
    }
    btns(/^(All|Needs reply \(2\)|3 stars or less)$/).forEach(function (b) {
      b.addEventListener('click', function () {
        filter = /^All$/.test(txt(b)) ? 'All'
          : /Needs reply/.test(txt(b)) ? 'Needs reply' : 'Low';
        btns(/^(All|Needs reply \(2\)|3 stars or less)$/).forEach(function (x) {
          x.removeAttribute('data-on');
        });
        b.setAttribute('data-on', 'true');
        apply();
      });
    });
    var sort = $('select[aria-label="Sort"]', main());
    if (sort && articles.length && articles[0].parentElement) {
      sort.addEventListener('change', function () {
        var parent = articles[0].parentElement;
        var sorted = articles.slice().sort(function (x, y) {
          if (/lowest/i.test(sort.value)) return starsOf(x) - starsOf(y);
          return (+x.getAttribute('data-idx')) - (+y.getAttribute('data-idx'));
        });
        sorted.forEach(function (a) { parent.appendChild(a); });
        A.toast('Reviews sorted: ' + esc(sort.value) + '.', 'ok');
      });
    }
    /* Reply publicly: inline composer via modal, saved + shown. */
    on(/^Reply publicly$/, function (b) {
      var article = b.closest('article');
      var m = A.modal('<h2>Reply publicly</h2>' +
        '<p>Be kind and specific. No contact details - we hide them automatically.</p>' +
        '<textarea id="asm-rv-reply" class="ctl" rows="3" placeholder="Thank them and respond to their point"></textarea>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Post reply</button></div>');
      m.el.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-x]'); if (!btn) return;
        if (btn.getAttribute('data-x') === 'no') { m.close(); return; }
        var ta = $('#asm-rv-reply', m.el);
        if (ta.value.trim().length < 5) { A.fieldError(ta, 'Write a short reply first.'); return; }
        if (/(\+?\d[\d\s-]{8,}\d)|([^\s@]+@[^\s@]+\.[^\s@]+)/.test(ta.value)) {
          A.fieldError(ta, 'Remove contact details before posting.'); return;
        }
        pushTo('reviewReplies', { review: article ? txt(article).slice(0, 60) : '',
          reply: ta.value.trim(), at: nowISO() });
        if (article) {
          var p = document.createElement('p');
          p.innerHTML = '<strong>Your reply</strong><br>' + esc(ta.value.trim());
          article.appendChild(p);
        }
        b.disabled = true; b.textContent = 'Replied';
        m.close();
        A.toast('Reply posted publicly.', 'ok');
      });
    });
    on(/^Report review$/, function () {
      A.go('13-mentor-business/ReviewsReport.html');
    });
    /* Pre-written reply box (first review). */
    on(/^Post reply$/, function () {
      var rp = $('#rp1');
      if (!rp || rp.value.trim().length < 5) {
        if (rp) { A.fieldError(rp, 'Write a short reply first.'); rp.focus(); } return;
      }
      pushTo('reviewReplies', { review: 'Sana, Lahore', reply: rp.value.trim(), at: nowISO() });
      A.toast('Reply posted publicly.', 'ok');
    });
    on(/^Cancel$/, function (b) {
      if (b.closest('.modal')) return; /* report modal handled below */
      var rp = $('#rp1');
      if (rp) { rp.value = ''; A.toast('Reply draft cleared.', 'ok'); }
    });
  });

  A.page('ReviewsReport.html', function () {
    wireCloseX('13-mentor-business/Reviews.html');
    on(/^Send report$/, function () {
      var reason = radioLabel('rv');
      if (!reason) { A.toast('Choose a reason first.', 'err'); return; }
      var rx = $('#rx');
      pushTo('reports', { type: 'review', reason: reason,
        detail: rx ? rx.value.trim() : '', at: nowISO() });
      A.toast('Report sent. Our team reviews it against the session log.', 'ok');
      setTimeout(function () { A.go('13-mentor-business/Reviews.html'); }, 700);
    });
    on(/^Cancel$/, function (b) {
      if (b.closest('.modal') && !hideModal(b)) A.go('13-mentor-business/Reviews.html');
      else if (b.closest('.modal')) A.go('13-mentor-business/Reviews.html');
    });
  });
})();

/* Modules 01-03: sign-up/onboarding, find & book, bookings & messages.
   Wires the original design screens to localStorage state via window.App.
   Demo behaviours (no backend yet): Google sign-in is simulated, the OTP
   accepts any 6 digits, payment is simulated (Safepay redirect stand-in),
   mentor replies in Messages are simulated. Passwords are never stored. */
(function () {
  'use strict';
  if (!window.App) return;
  var A = window.App, $ = A.$, $$ = A.$$, store = A.store;

  /* ---------- small helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function firstName(u) { return u && u.name ? String(u.name).trim().split(/\s+/)[0] : ''; }
  function byText(sel, re, root) {
    return $$(sel, root).filter(function (el) { return re.test(txt(el)); })[0] || null;
  }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }
  function intercept(el, fn) {
    on(el, 'click', function (e) { e.preventDefault(); fn(el, e); });
  }
  function handled(form) { if (form) form.setAttribute('data-handled', '1'); }
  function labelOf(input) {
    var l = input && input.closest('label');
    return l ? txt(l) : '';
  }
  /* Replace text inside text nodes only (keeps markup/icons intact). */
  function swapText(pairs, root) {
    var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var v = node.nodeValue, orig = v;
      pairs.forEach(function (p) { v = v.replace(p[0], p[1]); });
      if (v !== orig) node.nodeValue = v;
    });
  }
  function money(s) {
    var m = String(s || '').replace(/,/g, '').match(/PKR\s*(\d+)/i);
    return m ? parseInt(m[1], 10) : 0;
  }
  function booking() { return store.get('booking', null); }
  function saveBooking(patch) {
    var b = booking() || {};
    Object.keys(patch || {}).forEach(function (k) { b[k] = patch[k]; });
    store.set('booking', b);
    return b;
  }
  function bookings() { return store.get('bookings', []) || []; }
  function upsertBooking(b) {
    var list = bookings().filter(function (x) {
      return !(x.mentor === b.mentor && x.date === b.date && x.time === b.time && x.session === b.session);
    });
    list.unshift(b);
    store.set('bookings', list);
    return list;
  }
  function syncBookingInList(b) {
    var list = bookings(), hit = false;
    list = list.map(function (x) {
      if (x.mentor === b.mentor && x.session === b.session &&
          (x.date === b.date || x.status !== 'cancelled')) { hit = true; return b; }
      return x;
    });
    if (!hit && b.mentor) list.unshift(b);
    store.set('bookings', list);
  }
  function totals(price) {
    var fee = Math.round((price || 0) * 0.05);
    return { price: price || 0, fee: fee, total: (price || 0) + fee };
  }
  /* Personalise the demo booking summary (Ayesha / Tue 20 Oct / PKR 5,250)
     with the saved booking wherever those strings appear. */
  function personaliseBooking() {
    var b = booking(); if (!b || !b.mentor) return b;
    var t = totals(b.price || 5000);
    var when = [b.date, b.time].filter(Boolean).join(' · ');
    swapText([
      [/60-min video call with Ayesha M\./g, (b.session || '60-min video call') + ' with ' + b.mentor],
      [/Message Ayesha/g, 'Message ' + firstName({ name: b.mentor })],
      [/Tue 20 Oct · 21:00 PKT/g, when || 'Tue 20 Oct · 21:00 PKT'],
      [/Tue 20 Oct, 21:00 PKT/g, [b.date, b.time].filter(Boolean).join(', ') || 'Tue 20 Oct, 21:00 PKT'],
      [/PKR 5,250/g, A.fmtPKR(t.total)],
      [/PKR 5,000/g, A.fmtPKR(t.price)],
      [/PKR 250/g, A.fmtPKR(t.fee)]
    ]);
    return b;
  }
  function downloadICS(b) {
    b = b || booking() || {};
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Study Abroad Mentor//EN',
      'BEGIN:VEVENT', 'UID:' + Date.now() + '@study-abroad-mentor',
      'SUMMARY:' + (b.session || 'Mentor session') + ' with ' + (b.mentor || 'your mentor'),
      'DESCRIPTION:' + [b.date, b.time].filter(Boolean).join(' ') +
        ' (PKT). Join from the Study Abroad Mentor lobby.',
      'END:VEVENT', 'END:VCALENDAR'];
    var url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    var a = document.createElement('a');
    a.href = url; a.download = 'mentor-session.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    A.toast('Calendar file downloaded.', 'ok');
  }
  /* Hidden file picker with type/size validation. cb(file) on success. */
  function pickFile(accept, maxMB, exts, cb) {
    var input = document.createElement('input');
    input.type = 'file'; input.accept = accept; input.style.display = 'none';
    document.body.appendChild(input);
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      input.remove();
      if (f) validateFile(f, maxMB, exts, cb);
    });
    input.click();
  }
  function validateFile(f, maxMB, exts, cb) {
    var ext = (f.name.split('.').pop() || '').toLowerCase();
    if (exts.indexOf(ext) === -1) {
      A.toast('Please choose a ' + exts.join(', ').toUpperCase() + ' file.', 'err'); return false;
    }
    if (f.size > maxMB * 1024 * 1024) {
      A.toast('That file is over ' + maxMB + ' MB. Please choose a smaller one.', 'err'); return false;
    }
    cb(f); return true;
  }
  function wireDrop(zone, maxMB, exts, cb) {
    if (!zone) return;
    ['dragover', 'dragenter'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); });
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) validateFile(f, maxMB, exts, cb);
    });
  }
  /* .pill single-select groups (core only handles .opt/.ch). */
  function pillSelect(scope) {
    $$('.pill', scope).forEach(function (p) {
      p.addEventListener('click', function () {
        var parent = p.parentElement; if (!parent) return;
        $$('.pill', parent).forEach(function (s) {
          if (s.parentElement === parent) s.setAttribute('aria-pressed', 'false');
        });
        p.setAttribute('aria-pressed', 'true');
      });
    });
  }
  function googleSignIn(role) {
    /* Demo: simulated Google OAuth until the backend exists. */
    var u = A.user() || {};
    A.setUser({
      name: u.name || 'Demo User',
      email: u.email || 'demo.user@example.com',
      role: role || u.role || 'student'
    });
    A.toast('Signed in with Google (demo).', 'ok');
    var r = (A.user() || {}).role;
    setTimeout(function () {
      A.go(r === 'mentor' ? '08-mentor-admin-university/MentorDash.html' : '02-find-book/Main.html');
    }, 450);
  }
  function wireGoogle(roleFn) {
    $$('button,a').forEach(function (el) {
      if (/with Google/i.test(txt(el))) {
        intercept(el, function () { googleSignIn(roleFn ? roleFn() : null); });
      }
    });
  }
  function roleFromRadios() {
    var radios = $$('input[type="radio"][name="role"]');
    var checked = radios.filter(function (r) { return r.checked; })[0] || radios[0];
    return /mentor/i.test(labelOf(checked)) ? 'mentor' : 'student';
  }

  /* ================= 01 · sign-up & onboarding ================= */

  A.page('Landing.html', function () {
    var input = $('#wl'); if (!input) return;
    var form = input.closest('form'); handled(form);
    var btn = byText('button', /Notify me/i, form) || byText('button', /Notify me/i);
    function join() {
      var email = input.value.trim();
      if (!A.emailOk(email)) { A.fieldError(input, 'Enter a valid email address.'); input.focus(); return; }
      var list = store.get('waitlist', []) || [];
      if (list.indexOf(email) === -1) list.push(email);
      store.set('waitlist', list);
      input.value = '';
      if (btn) { btn.textContent = "You're on the list ✓"; btn.disabled = true; }
      A.toast('You are on the waitlist. We will email ' + A.esc(email) + ' at launch.', 'ok');
    }
    intercept(btn, join);
    on(form, 'submit', function (e) { e.preventDefault(); join(); });
    var saved = store.get('waitlist', []) || [];
    if (saved.length && btn) { btn.textContent = "You're on the list ✓"; }
  });

  A.page('SignUp.html', function () {
    var form = $('form'); handled(form);
    wireGoogle(roleFromRadios);
    function submit() {
      var name = $('#nm'), email = $('#em'), pw = $('#pw');
      var boxes = $$('input[type="checkbox"]');
      var age = boxes[0], terms = boxes[1];
      if (!name || txt(name.value).length < 2) {
        if (name) { A.fieldError(name, 'Enter your full name.'); name.focus(); } return;
      }
      if (!email || !A.emailOk(email.value)) {
        if (email) { A.fieldError(email, 'Enter a valid email address.'); email.focus(); } return;
      }
      if (!pw || pw.value.length < 10) {
        if (pw) { A.fieldError(pw, 'Password must be at least 10 characters.'); pw.focus(); } return;
      }
      if (age && !age.checked) { A.toast('Please confirm you are 18 or older.', 'err'); age.focus(); return; }
      if (terms && !terms.checked) { A.toast('Please agree to the Terms and Privacy policy.', 'err'); terms.focus(); return; }
      A.setUser({ name: name.value.trim(), email: email.value.trim(), role: roleFromRadios() });
      A.toast('Account created. Check your email for the 6-digit code.', 'ok');
      setTimeout(function () { A.go('01-sign-up-onboarding/VerifyEmail.html'); }, 400);
    }
    intercept(byText('a,button', /Create account/i), submit);
    on(form, 'submit', function (e) { e.preventDefault(); submit(); });
  });

  A.page('VerifyEmail.html', function () {
    var boxes = $$('input[aria-label^="Digit"]');
    var u = A.user();
    if (u && u.email) swapText([[/sara\.k@example\.com/g, u.email]]);
    boxes.forEach(function (box, i) {
      box.addEventListener('input', function () {
        box.value = box.value.replace(/\D/g, '').slice(-1);
        if (box.value && boxes[i + 1]) boxes[i + 1].focus();
      });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !box.value && boxes[i - 1]) boxes[i - 1].focus();
        if (e.key === 'Enter') verify();
      });
      box.addEventListener('paste', function (e) {
        e.preventDefault();
        var digits = ((e.clipboardData || window.clipboardData).getData('text') || '')
          .replace(/\D/g, '').slice(0, 6);
        digits.split('').forEach(function (d, j) { if (boxes[j]) boxes[j].value = d; });
        var next = boxes[Math.min(digits.length, 5)]; if (next) next.focus();
      });
    });
    function verify() {
      var code = boxes.map(function (b) { return b.value; }).join('');
      if (!/^\d{6}$/.test(code)) {
        A.toast('Enter the full 6-digit code.', 'err');
        var empty = boxes.filter(function (b) { return !b.value; })[0];
        if (empty) empty.focus();
        return;
      }
      /* Demo: any 6 digits pass until the email service is connected. */
      var role = (A.user() || {}).role;
      A.toast('Email verified.', 'ok');
      setTimeout(function () {
        A.go(role === 'mentor'
          ? '01-sign-up-onboarding/MentorApply.html'
          : '01-sign-up-onboarding/Onboarding.html');
      }, 400);
    }
    intercept(byText('a,button', /Verify and continue/i), verify);
    /* Resend countdown (markup shows 0:42), then becomes a resend link. */
    var timer = $$('.kbd').filter(function (el) { return /^\d+:\d{2}$/.test(txt(el)); })[0];
    if (timer) {
      var parts = txt(timer).split(':'), left = (+parts[0]) * 60 + (+parts[1]);
      var iv = setInterval(function () {
        left--;
        if (left <= 0) {
          clearInterval(iv);
          timer.textContent = 'resend code';
          timer.style.cursor = 'pointer';
          timer.setAttribute('role', 'button');
          timer.addEventListener('click', function () {
            A.toast('A new code was sent' + (u && u.email ? ' to ' + A.esc(u.email) : '') + ' (demo).', 'ok');
          });
        } else {
          timer.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
        }
      }, 1000);
    }
    var firstEmpty = boxes.filter(function (b) { return !b.value; })[0];
    if (firstEmpty) firstEmpty.focus();
  });

  A.page('Onboarding.html', function () {
    pillSelect(document);
    var groups = [];
    $$('.pill').forEach(function (p) {
      if (groups.indexOf(p.parentElement) === -1) groups.push(p.parentElement);
    });
    var keys = ['country', 'level', 'start'];
    var saved = store.get('onboarding', {}) || {};
    groups.forEach(function (g, i) {
      if (!saved[keys[i]]) return;
      $$('.pill', g).forEach(function (p) {
        p.setAttribute('aria-pressed', String(txt(p) === saved[keys[i]]));
      });
    });
    intercept(byText('button,a', /^Continue$/i), function () {
      var out = {};
      groups.forEach(function (g, i) {
        var onPill = $$('.pill[aria-pressed="true"]', g)[0];
        if (keys[i]) out[keys[i]] = onPill ? txt(onPill) : '';
      });
      store.set('onboarding', out);
      A.toast('Saved. Here are mentors matched to your plans.', 'ok');
      setTimeout(function () { A.go('02-find-book/Main.html'); }, 400);
    });
    intercept(byText('a,button', /Skip for now/i), function () {
      A.go('02-find-book/Main.html');
    });
  });

  A.page(['SignIn.html', 'SignInError.html'], function () {
    var form = $('form'); handled(form);
    wireGoogle(null);
    var email = $('#em'), pw = $('#pw');
    var u = A.user();
    if (email && u && u.email && !email.value) email.value = u.email;
    function submit() {
      if (!email || !A.emailOk(email.value)) {
        if (email) { A.fieldError(email, 'Enter a valid email address.'); email.focus(); } return;
      }
      if (!pw || !pw.value) {
        if (pw) { A.fieldError(pw, 'Enter your password.'); pw.focus(); } return;
      }
      /* Demo rule: 'wrongpassword' shows the error screen; anything else
         signs in until the auth API exists. */
      if (pw.value === 'wrongpassword') {
        if (A.pageName === 'SignInError.html') {
          A.toast('That password is still not right. Try again or reset it.', 'err');
          pw.select();
        } else {
          A.go('01-sign-up-onboarding/SignInError.html');
        }
        return;
      }
      var prev = A.user() || {};
      A.setUser({
        name: prev.name || email.value.split('@')[0].replace(/[._-]+/g, ' '),
        email: email.value.trim(),
        role: prev.role || 'student'
      });
      A.toast('Welcome back, ' + A.esc(firstName(A.user())) + '.', 'ok');
      setTimeout(function () {
        A.go((A.user() || {}).role === 'mentor'
          ? '08-mentor-admin-university/MentorDash.html'
          : '02-find-book/Main.html');
      }, 400);
    }
    intercept(byText('a,button', /^Sign in$/i), submit);
    on(form, 'submit', function (e) { e.preventDefault(); submit(); });
  });

  A.page('ForgotPassword.html', function () {
    wireGoogle(null);
    var email = $('#fe');
    var u = A.user();
    if (email && u && u.email) email.value = u.email;
    intercept(byText('button,a', /Send reset link/i), function () {
      if (!email || !A.emailOk(email.value)) {
        if (email) { A.fieldError(email, 'Enter a valid email address.'); email.focus(); } return;
      }
      store.set('resetEmail', email.value.trim());
      A.go('01-sign-up-onboarding/ForgotPasswordSent.html');
    });
  });

  A.page('ForgotPasswordSent.html', function () {
    var email = store.get('resetEmail', null);
    if (email) swapText([[/sara\.k@example\.com/g, email]]);
    intercept(byText('button,a', /open the link/i), function () {
      A.go('01-sign-up-onboarding/ForgotPasswordReset.html');
    });
    var again = byText('button,a', /send it again/i);
    intercept(again, function () {
      if (again.disabled) return;
      again.disabled = true;
      A.toast('Reset link sent again' + (email ? ' to ' + A.esc(email) : '') + ' (demo).', 'ok');
      var left = 30, label = again.textContent;
      var iv = setInterval(function () {
        left--;
        if (left <= 0) { clearInterval(iv); again.disabled = false; again.textContent = label; }
        else again.textContent = 'send it again (' + left + 's)';
      }, 1000);
    });
  });

  A.page('ForgotPasswordReset.html', function () {
    intercept(byText('button,a', /Save new password/i), function () {
      var np = $('#np'), cp = $('#cp');
      if (!np || np.value.length < 10) {
        if (np) { A.fieldError(np, 'Password must be at least 10 characters.'); np.focus(); } return;
      }
      if (!cp || cp.value !== np.value) {
        if (cp) { A.fieldError(cp, 'Passwords do not match.'); cp.focus(); } return;
      }
      store.del('resetEmail');
      A.go('01-sign-up-onboarding/ForgotPasswordDone.html');
    });
  });

  A.page('ForgotPasswordDone.html', function () {
    /* Flow ends back at sign-in so the new password is used straight away. */
    intercept(byText('a,button', /Go to my bookings/i), function () {
      A.toast('Password changed. Sign in with your new password.', 'ok');
      setTimeout(function () { A.go('01-sign-up-onboarding/SignIn.html'); }, 500);
    });
  });

  function personaliseMentorPending() {
    var u = A.user(); if (!u || !u.name) return;
    swapText([[/Hi Ayesha/g, 'Hi ' + firstName(u)], [/Ayesha M\./g, u.name]]);
  }

  A.page('MentorApply.html', function () {
    pillSelect(document);
    var chosen = null;
    var pills = $$('.pill');
    function method() {
      var onPill = pills.filter(function (p) { return p.getAttribute('aria-pressed') === 'true'; })[0];
      return onPill && /video/i.test(txt(onPill)) ? 'video' : 'document';
    }
    function showFile(f) {
      chosen = f;
      swapText([[/Immatrikulationsbescheinigung_WiSe26\.pdf/g, f.name],
                [/412 KB · uploaded just now/g,
                 Math.max(1, Math.round(f.size / 1024)) + ' KB · uploaded just now']]);
      A.toast('Document added: ' + A.esc(f.name), 'ok');
    }
    var choose = byText('button,a', /Choose file/i);
    intercept(choose, function () {
      pickFile('.pdf,.jpg,.jpeg,.png', 10, ['pdf', 'jpg', 'jpeg', 'png'], showFile);
    });
    wireDrop($('.drop'), 10, ['pdf', 'jpg', 'jpeg', 'png'], showFile);
    intercept(byText('button,a', /Save and continue/i), function () {
      if (method() === 'document' && !chosen) {
        A.toast('Choose your enrolment document (PDF, JPG or PNG, up to 10 MB), or pick the video-call option.', 'err');
        return;
      }
      store.set('mentorApplication', {
        method: method(),
        fileName: chosen ? chosen.name : null,
        submittedAt: new Date().toISOString()
      });
      var u = A.user() || {};
      A.setUser({ name: u.name || 'Mentor Applicant', email: u.email || '', role: 'mentor' });
      A.toast(method() === 'video'
        ? 'Application saved. We will email you a video-call link.'
        : 'Application submitted for review.', 'ok');
      setTimeout(function () { A.go('01-sign-up-onboarding/MentorPending.html'); }, 500);
    });
    intercept(byText('button', /^Back$/i), function () {
      if (history.length > 1) history.back();
      else A.go('01-sign-up-onboarding/Landing.html');
    });
    $$('.stepbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        A.toast('Step "' + A.esc(txt(b)) + '" is saved. Finish verification to continue.', 'ok');
      });
    });
  });

  A.page(['MentorPending.html', 'MentorPendingMore.html'], function () {
    personaliseMentorPending();
    if (A.pageName !== 'MentorPendingMore.html') return;
    function done(f) {
      var app = store.get('mentorApplication', {}) || {};
      app.method = 'document'; app.fileName = f.name;
      app.submittedAt = new Date().toISOString();
      store.set('mentorApplication', app);
      A.toast('Document submitted: ' + A.esc(f.name) + '. Back to your application status.', 'ok');
      setTimeout(function () { A.go('01-sign-up-onboarding/MentorPending.html'); }, 700);
    }
    intercept(byText('button,a', /Choose file/i), function () {
      pickFile('.pdf,.jpg,.jpeg,.png', 10, ['pdf', 'jpg', 'jpeg', 'png'], done);
    });
    wireDrop($('.drop'), 10, ['pdf', 'jpg', 'jpeg', 'png'], done);
  });

  /* ================= 02 · find & book ================= */

  /* Demo inferences for filters the card markup does not carry as data:
     female mentors by name, and Ayesha (whose profile shows a free intro). */
  var FEMALE = ['Ayesha', 'Hira', 'Zainab'];
  var FREE_INTRO = ['Ayesha'];
  var TOPICS = [
    [/choosing programmes/i, /programme|shortlist|application/i],
    [/sop/i, /sop|cv/i],
    [/visa/i, /visa|cas|credibility|uni-assist/i],
    [/scholarship/i, /scholarship/i],
    [/housing/i, /housing|room|first month/i]
  ];

  function mentorCards() {
    return $$('a.cardlink').map(function (card, i) {
      var name = (card.getAttribute('aria-label') || '').replace(/^View\s+/i, '').split(',')[0].trim()
        || txt($('.sa-name', card));
      var rating = txt(card).match(/(\d\.\d)\s*\((\d+)\)/);
      var code = $('.sa-code-to', card);
      return {
        el: card, idx: i, name: name,
        price: money(txt(card)),
        rating: rating ? parseFloat(rating[1]) : 0,
        sessions: rating ? parseInt(rating[2], 10) : 0,
        country: code ? txt(code) : '',
        text: txt(card).toLowerCase()
      };
    });
  }

  function wireMainFilters() {
    var cards = mentorCards();
    if (!cards.length) return;
    var grid = cards[0].el.parentElement;
    var search = $('#q'), dest = $('#dest'), sort = $('#sort');
    var form = search ? search.closest('form') : null; handled(form);
    var countEl = $$('p,span,div').filter(function (el) {
      return /^\d+ mentors · sessions from/.test(txt(el)) && !el.querySelector('a.cardlink');
    })[0];
    var showBtn = byText('button', /Show \d+ mentors/i);
    var emptyBox = document.createElement('div');
    emptyBox.className = 'panel asm-hidden';
    emptyBox.style.cssText = 'padding:24px;text-align:center;grid-column:1/-1;';
    emptyBox.innerHTML = '<strong>No mentors match those filters.</strong>' +
      '<p class="muted">Try widening the price or destination, or ' +
      '<a href="../../screens/02-find-book/MainEmpty.html">see the empty state</a>.</p>';
    if (grid) grid.appendChild(emptyBox);

    function checkedLabel(input) { return input && input.checked ? labelOf(input) : ''; }
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var destRadio = $$('input[name="dest-f"]').filter(function (r) { return r.checked; })[0];
      var destVal = destRadio ? labelOf(destRadio) : (dest ? dest.value : '');
      var priceRadio = $$('input[name="price"]').filter(function (r) { return r.checked; })[0];
      var priceVal = priceRadio ? labelOf(priceRadio) : 'Any price';
      var topics = [], female = false, freeIntro = false, verified = false;
      $$('input[type="checkbox"]').forEach(function (c) {
        var l = labelOf(c); if (!c.checked) return;
        if (/female/i.test(l)) female = true;
        else if (/free intro/i.test(l)) freeIntro = true;
        else if (/verified/i.test(l)) verified = true;
        else TOPICS.forEach(function (t) { if (t[0].test(l)) topics.push(t[1]); });
      });
      var shown = 0;
      cards.forEach(function (c) {
        var ok = true;
        if (q && q.split(/\s+/).some(function (w) { return c.text.indexOf(w) === -1; })) ok = false;
        if (/^germany$/i.test(destVal) && c.country !== 'DE') ok = false;
        if (/united kingdom/i.test(destVal) && c.country !== 'UK') ok = false;
        if (/under/i.test(priceVal) && !(c.price < 3000)) ok = false;
        if (/3,000\s*[–-]\s*5,000/.test(priceVal) && !(c.price >= 3000 && c.price <= 5000)) ok = false;
        if (/over/i.test(priceVal) && !(c.price > 5000)) ok = false;
        if (female && FEMALE.indexOf(firstName({ name: c.name })) === -1) ok = false;
        if (freeIntro && FREE_INTRO.indexOf(firstName({ name: c.name })) === -1) ok = false;
        if (verified && c.text.indexOf('verified') === -1) ok = false;
        if (topics.length && !topics.some(function (re) { return re.test(c.text); })) ok = false;
        c.el.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      /* Sort by re-appending cards in order (hidden ones keep place at end). */
      var mode = sort ? sort.value : 'Best match';
      var ordered = cards.slice().sort(function (x, y) {
        if (/highest rated/i.test(mode)) return y.rating - x.rating || x.idx - y.idx;
        if (/lowest price/i.test(mode)) return x.price - y.price || x.idx - y.idx;
        if (/most sessions/i.test(mode)) return y.sessions - x.sessions || x.idx - y.idx;
        return x.idx - y.idx;
      });
      if (grid) ordered.forEach(function (c) { grid.appendChild(c.el); });
      if (grid) grid.appendChild(emptyBox);
      emptyBox.classList.toggle('asm-hidden', shown > 0);
      if (countEl) {
        var prices = cards.filter(function (c) { return !c.el.classList.contains('asm-hidden'); })
          .map(function (c) { return c.price; });
        countEl.textContent = shown + ' mentor' + (shown === 1 ? '' : 's') +
          (prices.length ? ' · sessions from ' + A.fmtPKR(Math.min.apply(null, prices)) : '');
      }
      if (showBtn) showBtn.textContent = 'Show ' + shown + ' mentor' + (shown === 1 ? '' : 's');
      return shown;
    }

    on(search, 'input', apply);
    on(dest, 'change', function () {
      $$('input[name="dest-f"]').forEach(function (r) {
        r.checked = labelOf(r) === dest.value;
      });
      apply();
    });
    $$('input[name="dest-f"]').forEach(function (r) {
      r.addEventListener('change', function () {
        if (dest && r.checked) dest.value = labelOf(r);
        apply();
      });
    });
    $$('input[name="price"], input[type="checkbox"]').forEach(function (i) {
      i.addEventListener('change', apply);
    });
    on(sort, 'change', apply);
    on(form, 'submit', function (e) { e.preventDefault(); apply(); });
    intercept(byText('button', /Search mentors/i), function () {
      var n = apply();
      A.toast(n + ' mentor' + (n === 1 ? '' : 's') + ' match your search.', n ? 'ok' : 'err');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    function clearAll() {
      if (search) search.value = '';
      if (dest) dest.selectedIndex = 0;
      if (sort) sort.selectedIndex = 0;
      $$('input[name="dest-f"], input[name="price"]').forEach(function (r, i, all) {
        r.checked = /germany and uk|any price/i.test(labelOf(r));
      });
      $$('input[type="checkbox"]').forEach(function (c) { c.checked = false; });
      apply();
    }
    intercept(byText('button', /^Clear all$/i), clearAll);
    intercept(showBtn, function () {
      apply();
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    /* Mobile filter panel toggle. */
    var panel = null;
    var anyFilter = $('input[name="dest-f"]');
    if (anyFilter) panel = anyFilter.closest('aside') || anyFilter.closest('section') ||
      anyFilter.closest('div');
    intercept(byText('button', /^Filters/i), function () {
      if (panel) panel.classList.toggle('asm-hidden');
    });
    intercept($('button[aria-label="Close filters"]'), function () {
      if (panel) panel.classList.add('asm-hidden');
    });
    /* Remember which mentor was opened so profile/checkout can use it. */
    cards.forEach(function (c) {
      c.el.addEventListener('click', function () {
        store.set('selectedMentor', { name: c.name, price: c.price });
        saveBooking({ mentor: c.name });
      });
    });
    /* Restore onboarding country as the destination filter. */
    var ob = store.get('onboarding', {}) || {};
    if (dest && /germany|united kingdom/i.test(ob.country || '')) {
      dest.value = ob.country;
      $$('input[name="dest-f"]').forEach(function (r) { r.checked = labelOf(r) === ob.country; });
    }
    apply();
  }

  A.page(['Main.html', 'MainPaused.html'], function () {
    wireMainFilters();
    if (A.pageName === 'MainPaused.html') {
      A.toast('New bookings are paused for maintenance until 22:00 PKT. Booked sessions go ahead.', 'err');
    }
  });

  A.page('MainLoading.html', function () {
    setTimeout(function () { A.go('02-find-book/Main.html'); }, 2500);
  });

  A.page('MainEmpty.html', function () {
    intercept(byText('button,a', /Clear all filters/i), function () {
      A.go('02-find-book/Main.html');
    });
    intercept(byText('button,a', /^Notify me$/i), function () {
      var u = A.user();
      if (u && u.email) {
        A.toast('We will email ' + A.esc(u.email) + ' when a matching mentor opens slots.', 'ok');
        return;
      }
      var m = A.modal('<h2>Get notified</h2><p>Leave your email and we will tell you ' +
        'when a mentor matching your filters is available.</p>' +
        '<input class="ctl" type="email" placeholder="you@example.com" style="width:100%">' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Notify me</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'yes') {
          var input = $('input', m.el);
          if (!A.emailOk(input.value)) { A.fieldError(input, 'Enter a valid email address.'); return; }
          var list = store.get('waitlist', []) || [];
          if (list.indexOf(input.value.trim()) === -1) list.push(input.value.trim());
          store.set('waitlist', list);
          A.toast('You are on the list. We will email you when slots open.', 'ok');
        }
        m.close();
      });
    });
  });

  function slotParts(el) {
    var t = txt(el);
    var m = t.match(/^(\w{3}\s+\d{1,2}\s+\w{3})\s+(\d{1,2}:\d{2}\s*PKT)/);
    return m ? { date: m[1], time: m[2], label: t } : { date: t, time: '', label: t };
  }
  function wireSlots(onChange) {
    var slots = $$('.sa-slot');
    slots.forEach(function (s) {
      s.addEventListener('click', function () {
        if (s.disabled) return;
        s.setAttribute('aria-pressed', String(s.getAttribute('aria-pressed') !== 'true'));
        if (onChange) onChange(selectedSlots());
      });
    });
    function selectedSlots() {
      return slots.filter(function (s) { return s.getAttribute('aria-pressed') === 'true'; })
        .map(slotParts);
    }
    return selectedSlots;
  }

  A.page(['Mentor.html', 'MentorRequested.html'], function () {
    var sel = store.get('selectedMentor', null);
    var mentorName = (sel && sel.name) || (booking() || {}).mentor || 'Ayesha M.';
    if (mentorName !== 'Ayesha M.') {
      var h1 = $('h1'); if (h1) h1.textContent = mentorName;
      swapText([[/About Ayesha/g, 'About ' + firstName({ name: mentorName })],
                [/Ask Ayesha/g, 'Ask ' + firstName({ name: mentorName })],
                [/Request sent to Ayesha/g, 'Request sent to ' + firstName({ name: mentorName })]]);
    }
    function gig() {
      var radios = $$('input[name="gig"]');
      var checked = radios.filter(function (r) { return r.checked; })[0] || radios[0];
      var label = labelOf(checked);
      var session = label.replace(/\s*(Free|PKR\s*[\d,]+)\s*$/i, '')
        .replace(/\s+(Say hello|Quick questions|Full application|2 rounds).*$/i, '').trim();
      return { session: session || '60-min video call', price: money(label) };
    }
    var requestBtns = $$('button,a').filter(function (el) { return /Request booking/i.test(txt(el)); });
    function refresh(slots) {
      requestBtns.forEach(function (b) {
        if (/·/.test(txt(b))) b.textContent = 'Request booking · ' + slots.length +
          ' time' + (slots.length === 1 ? '' : 's');
      });
    }
    var getSlots = wireSlots(refresh);
    refresh(getSlots());
    function request() {
      var slots = getSlots();
      if (!slots.length) { A.toast('Pick at least one time that suits you.', 'err'); return; }
      var g = gig();
      saveBooking({
        mentor: mentorName, session: g.session, price: g.price,
        date: slots[0].date, time: slots[0].time, slots: slots, status: 'requested'
      });
      A.go('02-find-book/MentorRequested.html');
    }
    requestBtns.forEach(function (b) { intercept(b, request); });
    if (A.pageName === 'MentorRequested.html') {
      var b = booking();
      if (!b || !b.mentor) { /* opened directly: seed from the design defaults */
        var g = gig(), slots = getSlots();
        b = saveBooking({ mentor: mentorName, session: g.session, price: g.price,
          date: slots[0] ? slots[0].date : '', time: slots[0] ? slots[0].time : '',
          slots: slots, status: 'requested' });
      }
      intercept($('.modal-x'), function () {
        var back = $('.modal-back'); if (back) back.classList.add('asm-hidden');
      });
      /* Prototype shortcut to checkout keeps the saved booking. */
      var skip = byText('a', /skip ahead/i);
      on(skip, 'click', function () { saveBooking({ status: 'accepted' }); });
    }
  });

  A.page('AskSenior.html', function () {
    var sel = store.get('selectedMentor', null);
    var mentorName = (sel && sel.name) || (booking() || {}).mentor || 'Ayesha M.';
    if (mentorName !== 'Ayesha M.') {
      swapText([[/Ask Ayesha/g, 'Ask ' + firstName({ name: mentorName })],
                [/Ayesha M\./g, mentorName], [/Ayesha replies/g, firstName({ name: mentorName }) + ' replies'],
                [/Ayesha will/g, firstName({ name: mentorName }) + ' will']]);
    }
    var q = $('#qt');
    var counter = $$('span,div,p').filter(function (el) {
      return /^\d+\s*\/\s*1,000$/.test(txt(el));
    })[0];
    function count() { if (counter && q) counter.textContent = q.value.length + ' / 1,000'; }
    on(q, 'input', count); count();
    var attachment = null;
    var drop = $('.drop');
    function showFile(f) {
      attachment = f;
      if (drop) {
        var strong = $('strong', drop);
        if (strong) strong.textContent = f.name;
      }
      A.toast('Attached: ' + A.esc(f.name), 'ok');
    }
    intercept(drop, function () { pickFile('.pdf', 5, ['pdf'], showFile); });
    wireDrop(drop, 5, ['pdf'], showFile);
    intercept(byText('a,button', /Pay PKR .* and send/i), function () {
      if (!q || q.value.trim().length < 20) {
        if (q) { A.fieldError(q, 'Write a specific question (at least 20 characters).'); q.focus(); }
        return;
      }
      if (q.value.length > 1000) { A.fieldError(q, 'Keep it under 1,000 characters.'); return; }
      saveBooking({
        mentor: mentorName, session: 'Written question', price: 1200,
        date: '', time: '', status: 'requested',
        question: q.value.trim(), attachment: attachment ? attachment.name : null
      });
      A.toast('Question saved. Pay to send it to ' + A.esc(firstName({ name: mentorName })) + '.', 'ok');
      setTimeout(function () { A.go('02-find-book/Checkout.html'); }, 450);
    });
  });

  A.page('Checkout.html', function () {
    var b = booking();
    if (!b || !b.mentor) {
      b = saveBooking({ mentor: 'Ayesha M.', session: '60-min video call', price: 5000,
        date: 'Tue 20 Oct', time: '21:00 PKT', status: 'accepted' });
    }
    personaliseBooking();
    var t = totals(b.price || 0);
    $$('a,button').forEach(function (el) {
      if (/^Pay PKR [\d,]+ with Safepay$/i.test(txt(el))) {
        el.textContent = 'Pay ' + A.fmtPKR(t.total) + ' with Safepay';
      }
    });
    function method() {
      var radios = $$('input[name="method"]');
      var checked = radios.filter(function (r) { return r.checked; })[0] || radios[0];
      return labelOf(checked).replace(/\s+(Visa|Mobile wallet).*$/i, '').trim() || 'Card';
    }
    /* No card fields in the design: Safepay hosts payment. Demo simulates it. */
    $$('a,button').filter(function (el) { return /Pay .*Safepay/i.test(txt(el)); })
      .forEach(function (el) {
        intercept(el, function () {
          var cur = saveBooking({ status: 'confirmed' });
          store.set('payment', { method: method(), amount: t.total, status: 'paid' });
          upsertBooking(cur);
          A.toast('Payment confirmed (demo). Your session is booked.', 'ok');
          setTimeout(function () { A.go('02-find-book/PaymentResult.html'); }, 500);
        });
      });
  });

  A.page('Booked.html', function () {
    personaliseBooking();
    intercept(byText('button,a', /Add to calendar/i), function () { downloadICS(); });
    intercept(byText('button,a', /Join call/i), function () {
      A.go('04-live-session/Lobby.html');
    });
  });

  A.page('PaymentResultPending.html', function () {
    setTimeout(function () {
      var p = store.get('payment', {}) || {};
      if (p.status !== 'paid') { p.status = 'paid'; store.set('payment', p); }
      A.go('02-find-book/PaymentResult.html');
    }, 2500);
  });
  /* PaymentResult / Failed / Cancelled: their links already route to
     Booked / Checkout (retry) / Bookings; nothing extra to wire. */

  /* ================= 03 · bookings & messages ================= */

  function statusLabel(b) {
    switch (b.status) {
      case 'cancelled': return 'Cancelled';
      case 'confirmed': return 'Paid & held';
      case 'accepted': return 'Accepted · pay now';
      case 'requested': return 'Requested';
      case 'reschedule-requested': return 'Reschedule asked';
      case 'done': return 'Session done';
      default: return b.status || 'Booked';
    }
  }
  function tabOf(text) {
    if (/cancelled|session done|completed|past/i.test(text)) return 'past';
    if (/accepted|pay now|requested|reschedule/i.test(text)) return 'action';
    return 'upcoming';
  }

  function wireBookings() {
    var u = A.user();
    var greet = $$('h2').filter(function (h) { return /Good (morning|afternoon|evening),/.test(txt(h)); })[0];
    if (greet && u && u.name) {
      var hour = new Date().getHours();
      var part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      greet.textContent = 'Good ' + part + ', ' + firstName(u);
    }
    var tbody = $('.tbl tbody');
    if (!tbody) return;
    /* Prepend saved bookings that are not already demo rows. */
    var demoText = txt(tbody).toLowerCase();
    bookings().slice().reverse().forEach(function (b) {
      if (!b.mentor) return;
      if (demoText.indexOf(b.mentor.toLowerCase()) !== -1 &&
          demoText.indexOf((b.session || '').toLowerCase()) !== -1) return;
      var initials = b.mentor.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      var tr = document.createElement('tr');
      tr.setAttribute('data-saved-booking', '1');
      tr.innerHTML =
        '<td><div class="row" style="gap:10px;flex-wrap:nowrap;">' +
        '<span class="sa-avatar" aria-hidden="true" style="width:36px;height:36px;font-size:12px;">' +
        A.esc(initials) + '</span><span class="stack"><strong style="font-size:14px;">' +
        A.esc(b.mentor) + '</strong><span class="small muted">Your mentor</span></span></div></td>' +
        '<td>' + A.esc(b.session || 'Session') + '<br><span class="small muted">' +
        A.esc(A.fmtPKR(totals(b.price || 0).total)) + '</span></td>' +
        '<td><span class="kbd">' + A.esc([b.date, (b.time || '').replace(/\s*PKT/i, '')]
          .filter(Boolean).join(' · ') || 'To be confirmed') + '</span></td>' +
        '<td><span class="sa-badge sa-badge-held"><span class="sa-dot" aria-hidden="true"></span>' +
        A.esc(statusLabel(b)) + '</span></td>' +
        '<td><a class="sa-btn sa-btn-sm" href="../../screens/03-bookings-messages/BookingDetail.html">View</a></td>';
      var view = $('a', tr);
      view.addEventListener('click', function () { store.set('booking', b); });
      tbody.insertBefore(tr, tbody.firstChild);
    });
    /* Tabs filter rows by status. */
    var tabs = $$('[role="tab"]');
    var rows = $$('tr', tbody);
    function counts() {
      var c = { action: 0, upcoming: 0, past: 0 };
      rows.forEach(function (r) { c[tabOf(txt(r))]++; });
      tabs.forEach(function (tab) {
        var label = txt(tab).replace(/\s*\(\d+\)\s*$/, '');
        var key = /action/i.test(label) ? 'action' : /upcoming/i.test(label) ? 'upcoming' : 'past';
        tab.textContent = label + (key === 'past' ? '' : ' (' + c[key] + ')');
      });
      return c;
    }
    function show(tab) {
      var label = txt(tab);
      var key = /action/i.test(label) ? 'action' : /upcoming/i.test(label) ? 'upcoming' : 'past';
      rows.forEach(function (r) {
        r.classList.toggle('asm-hidden', tabOf(txt(r)) !== key && !(key === 'upcoming' && tabOf(txt(r)) === 'action'));
      });
    }
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { show(tab); });
    });
    counts();
    var active = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    /* Land on Upcoming when the user has a saved booking to see. */
    if (bookings().length) {
      var upcoming = tabs.filter(function (t) { return /upcoming/i.test(txt(t)); })[0];
      if (upcoming) {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === upcoming)); });
        active = upcoming;
      }
    }
    if (active) show(active);
  }

  A.page('Bookings.html', wireBookings);

  A.page('BookingsNotifications.html', function () {
    wireBookings();
    var panel = $('.notif-panel');
    var rows = panel ? $$('a.row', panel) : [];
    function markRead(row) { if (row) row.style.background = 'transparent'; }
    function clearBadges() {
      $$('.cnt').forEach(function (c) { c.classList.add('asm-hidden'); });
      $$('[aria-label*="unread"]').forEach(function (el) {
        el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/,?\s*\d+ unread/i, ''));
      });
    }
    if (store.get('notificationsRead', false)) { rows.forEach(markRead); clearBadges(); }
    rows.forEach(function (row) {
      row.addEventListener('click', function () { markRead(row); });
    });
    intercept(byText('button,a', /Mark all read/i), function () {
      rows.forEach(markRead);
      clearBadges();
      store.set('notificationsRead', true);
      A.toast('All notifications marked as read.', 'ok');
    });
  });

  function wireBookingDetailBase() {
    var b = personaliseBooking() || booking() || {};
    /* Persist the before-session checklist. */
    var boxes = $$('input[type="checkbox"]');
    var savedChecks = store.get('bookingChecklist', []) || [];
    boxes.forEach(function (box, i) {
      if (savedChecks[i]) box.checked = true;
      box.addEventListener('change', function () {
        savedChecks[i] = box.checked;
        store.set('bookingChecklist', savedChecks);
      });
    });
    intercept(byText('button', /Add to calendar/i), function () { downloadICS(b); });
    return b;
  }

  A.page('BookingDetail.html', function () {
    wireBookingDetailBase();
    intercept(byText('button,a', /Ask to reschedule/i), function () {
      A.go('03-bookings-messages/BookingDetailReschedule.html');
    });
    intercept(byText('button,a', /Cancel booking/i), function () {
      A.go('03-bookings-messages/BookingDetailCancel.html');
    });
  });

  A.page('BookingDetailCancel.html', function () {
    var b = wireBookingDetailBase();
    intercept($('.modal-x'), function () {
      A.go('03-bookings-messages/BookingDetail.html');
    });
    intercept(byText('button,a', /Keep booking/i), function () {
      A.go('03-bookings-messages/BookingDetail.html');
    });
    intercept(byText('a,button', /Cancel and refund/i), function () {
      var reason = $('#cr');
      var cur = saveBooking({
        status: 'cancelled',
        cancelReason: reason ? reason.value : ''
      });
      syncBookingInList(cur);
      var p = store.get('payment', {}) || {};
      p.status = 'refunded'; store.set('payment', p);
      A.toast('Booking cancelled. ' + A.esc(A.fmtPKR(totals(cur.price || 0).total)) +
        ' will be refunded to your original payment method.', 'ok');
      setTimeout(function () { A.go('03-bookings-messages/Bookings.html'); }, 700);
    });
    /* The base page buttons behind the modal still route correctly. */
    intercept(byText('button', /Ask to reschedule/i), function () {
      A.go('03-bookings-messages/BookingDetailReschedule.html');
    });
    void b;
  });

  A.page('BookingDetailReschedule.html', function () {
    var b = wireBookingDetailBase();
    var sendBtn = byText('button,a', /Send \d+ new times/i);
    function refresh(slots) {
      if (sendBtn) sendBtn.textContent = 'Send ' + slots.length + ' new time' +
        (slots.length === 1 ? '' : 's');
    }
    var getSlots = wireSlots(refresh);
    refresh(getSlots());
    intercept($('.modal-x'), function () {
      A.go('03-bookings-messages/BookingDetail.html');
    });
    intercept(byText('button', /^Cancel$/i), function () {
      A.go('03-bookings-messages/BookingDetail.html');
    });
    intercept(sendBtn, function () {
      var slots = getSlots();
      if (!slots.length) { A.toast('Pick at least one new time.', 'err'); return; }
      var msg = $('#rm');
      var cur = saveBooking({
        date: slots[0].date, time: slots[0].time, slots: slots,
        status: 'reschedule-requested'
      });
      syncBookingInList(cur);
      if (msg && msg.value.trim() && cur.mentor) {
        var threads = store.get('threads', {}) || {};
        threads[cur.mentor] = threads[cur.mentor] || [];
        threads[cur.mentor].push({ from: 'me', text: msg.value.trim(), at: Date.now() });
        store.set('threads', threads);
      }
      A.toast('Reschedule request sent to ' +
        A.esc(firstName({ name: cur.mentor || 'your mentor' })) + ' with ' +
        slots.length + ' new time' + (slots.length === 1 ? '' : 's') + '.', 'ok');
      setTimeout(function () { A.go('03-bookings-messages/BookingDetail.html'); }, 700);
    });
    void b;
  });

  A.page('Messages.html', function () {
    var convRows = $$('.conv-list a.row');
    if (!convRows.length) convRows = $$('a.row[href="#c"]');
    A.filterList($('#cs'), '.conv-list a.row');
    var form = $('form'); handled(form);
    var input = $('#msg');
    var sendBtn = $('button[aria-label="Send"]');
    var firstBubble = $('.bubble');
    var pane = firstBubble ? firstBubble.parentElement : null;
    var headerName = null, headerAvatar = null;
    $$('strong').forEach(function (s) {
      if (!headerName && convRows.some(function (r) { return txt(r).indexOf(txt(s)) !== -1; }) &&
          !s.closest('.conv-list')) headerName = s;
    });
    if (headerName) {
      var header = headerName.closest('.row') || headerName.parentElement;
      headerAvatar = header ? $('.sa-avatar', header) : null;
    }
    function rowName(row) {
      var strong = $('strong', row);
      return strong ? txt(strong) : txt(row).split(' ')[0];
    }
    var current = convRows.length ? rowName(convRows[0]) : 'Ayesha M.';
    var threads = store.get('threads', {}) || {};

    /* Seed the open (Ayesha) thread from the design bubbles once. */
    if (!threads[current] && pane) {
      threads[current] = $$('.bubble', pane).map(function (bub) {
        return { from: bub.classList.contains('bubble-me') ? 'me' : 'them', text: txt(bub) };
      });
      store.set('threads', threads);
    }
    function render(name) {
      if (!pane) return;
      $$('.bubble', pane).forEach(function (b) { b.remove(); });
      $$('.typing', pane).forEach(function (t) {
        var row = t.closest('.row'); if (row) row.remove();
      });
      (threads[name] || []).forEach(function (m) { appendBubble(m, false); });
      pane.scrollTop = pane.scrollHeight;
    }
    function appendBubble(m, scroll) {
      if (!pane) return null;
      var div = document.createElement('div');
      div.className = 'bubble ' + (m.from === 'me' ? 'bubble-me' : 'bubble-them');
      div.textContent = m.text;
      pane.appendChild(div);
      if (scroll !== false) pane.scrollTop = pane.scrollHeight;
      return div;
    }
    function clearUnread(row) {
      $$('.cnt', row).forEach(function (c) { c.remove(); });
      row.style.background = 'transparent';
      var navCount = $$('.nv .cnt, .cnt').filter(function (c) {
        return c.closest('.nv') && /messages/i.test(txt(c.closest('.nv')));
      })[0];
      if (navCount) {
        var n = parseInt(txt(navCount), 10) - 1;
        if (n > 0) navCount.textContent = String(n);
        else navCount.classList.add('asm-hidden');
      }
    }
    function openThread(row) {
      current = rowName(row);
      if (headerName) headerName.textContent = current;
      if (headerAvatar) {
        headerAvatar.textContent = current.split(/\s+/)
          .map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      }
      if (!threads[current]) {
        threads[current] = [{ from: 'them',
          text: 'Assalam-o-Alaikum! Thanks for booking. Send me your questions before our call and we will make the most of the time.' }];
        store.set('threads', threads);
      }
      clearUnread(row);
      render(current);
      if (input) input.focus();
    }
    convRows.forEach(function (row) {
      intercept(row, function () { openThread(row); });
    });
    function preview(name, text) {
      convRows.forEach(function (row) {
        if (rowName(row) !== name) return;
        var spans = $$('.small.muted', row);
        if (spans[0]) spans[0].textContent = 'now';
        if (spans[1]) spans[1].textContent = text;
      });
    }
    var REPLIES = [
      'Thanks for sharing that. I will go through it before our call and note the key points.',
      'Good question. Short answer: yes, that plan works. We will go through the details together on the call.',
      'Got it. Please also keep your transcript and CV ready for the session.'
    ];
    function send() {
      if (!input) return;
      var text = input.value.trim();
      if (!text) return;
      /* Contact details stay private, like the design's hidden-number notice. */
      var safe = text.replace(/(\+?\d[\d\s-]{8,}\d)/g, '[hidden]');
      threads[current] = threads[current] || [];
      threads[current].push({ from: 'me', text: safe, at: Date.now() });
      store.set('threads', threads);
      appendBubble({ from: 'me', text: safe });
      preview(current, 'You: ' + safe);
      input.value = '';
      if (safe !== text) A.toast('We hid a phone number. Keep chats here so your payment stays protected.', 'err');
      /* Simulated mentor reply until the messaging backend exists. */
      var name = current;
      var typing = document.createElement('div');
      typing.className = 'row small muted';
      typing.style.gap = '8px';
      typing.innerHTML = '<span class="typing" aria-hidden="true"><span></span><span></span><span></span></span>' +
        A.esc(firstName({ name: name })) + ' is typing…';
      if (pane) { pane.appendChild(typing); pane.scrollTop = pane.scrollHeight; }
      setTimeout(function () {
        typing.remove();
        var reply = REPLIES[(threads[name] || []).length % REPLIES.length];
        threads[name].push({ from: 'them', text: reply, at: Date.now() });
        store.set('threads', threads);
        if (current === name) appendBubble({ from: 'them', text: reply });
        preview(name, reply);
      }, 1800);
    }
    intercept(sendBtn, send);
    on(form, 'submit', function (e) { e.preventDefault(); send(); });
    on(input, 'keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    var report = $$('button').filter(function (b) {
      return /Report or block/i.test(b.getAttribute('aria-label') || '');
    })[0];
    intercept(report, function () {
      A.confirm({
        title: 'Report or block ' + firstName({ name: current }) + '?',
        body: 'Our team will review this conversation. The mentor will not be told who reported them.',
        confirmLabel: 'Report', danger: true
      }).then(function (yes) {
        if (yes) A.toast('Report sent. Our team will review this conversation.', 'ok');
      });
    });
  });

  A.page('Emails.html', function () {
    personaliseBooking();
    /* The design stacks the templates with no search; inject one. */
    var blocks = $$('h2').filter(function (h) {
      return !/^Email templates$/i.test(txt(h));
    }).map(function (h) {
      return h.closest('section') || h.closest('article') || h.parentElement;
    }).filter(function (el, i, all) { return el && all.indexOf(el) === i; });
    if (!blocks.length) return;
    blocks.forEach(function (b) { b.setAttribute('data-email-block', '1'); });
    var wrap = document.createElement('div');
    wrap.style.cssText = 'margin:16px 0;';
    wrap.innerHTML = '<label class="lbl" for="asm-email-search">Search email templates</label>' +
      '<input id="asm-email-search" class="ctl" type="search" placeholder="Search templates">';
    var anchor = blocks[0].parentElement;
    if (anchor) anchor.insertBefore(wrap, blocks[0]);
    A.filterList($('#asm-email-search', wrap), '[data-email-block]');
  });
})();

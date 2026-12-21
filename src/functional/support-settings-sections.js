/* Small, scoped addition (20 Dec 2026, Umar's request):
   1. Help & support: every request shown in "Your requests" can be
      pressed and opens its own detail in the panel beside the list,
      instead of only the first request (SUP-4471) being viewable.
   2. Settings: the section links on the left (Profile, Sign-in and
      security, Notifications, Language and display, Privacy and
      data, Parent access) jump to and highlight their section,
      instead of doing nothing.
   Nothing else in the front end is changed by this file. The data
   below is the demo data already shown in the design; real tickets
   still come from the backend later. */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var $ = A.$, $$ = A.$$, store = A.store;

  function txt(el) {
    return (el && el.textContent || '').replace(/\s+/g, ' ').trim();
  }
  /* Replace an element's text but keep any icon (svg) inside it. */
  function setTextKeepIcon(el, text) {
    if (!el) return;
    var icon = el.querySelector('svg');
    el.textContent = '';
    if (icon) el.appendChild(icon);
    el.appendChild(document.createTextNode(text));
  }

  /* ---------------- Help & support requests ---------------- */
  var REQUESTS = {
    'SUP-4302': {
      title: 'Change the name on my receipt',
      meta: 'SUP-4302 · Payments · about your receipt',
      badge: 'Waiting for you · we need one detail',
      badgeClass: 'sa-badge sa-badge-held',
      mine: 'Hi, my receipt shows my name as "Sara Khan" but my passport ' +
        'says "Sara Kausar". Can you please update it?',
      replyWhen: 'Support reply · 12 Oct, 14:20',
      theirs: 'Of course — please reply with the exact spelling from your ' +
        'passport and we will reissue the receipt. Nothing else on the ' +
        'receipt will change.',
      article: 'How do I change details on a receipt?',
      articleSub: 'Name and address changes, step by step',
      assigned: 'Assigned to Bilal from payments · waiting for your reply'
    },
    'SUP-4119': {
      title: "Can't upload my transcript",
      meta: 'SUP-4119 · My account · documents',
      badge: 'Solved · 29 Sep',
      badgeClass: 'sa-badge sa-badge-verified',
      mine: 'Hi, my transcript PDF keeps failing to upload. It is 8 MB ' +
        'and the page just stops.',
      replyWhen: 'Support reply · 29 Sep, 11:05',
      theirs: 'Thanks for the screenshot — files over 5 MB are rejected. ' +
        'Please compress the PDF or upload clear photos of each page, ' +
        'then try again. We have marked this solved; reply here if it ' +
        'still fails.',
      article: 'Uploading documents',
      articleSub: 'Accepted formats and the 5 MB limit',
      assigned: 'Solved by Areeba from support · 29 Sep'
    }
  };

  function supportRequests() {
    var nav = $('nav[aria-label="Your requests"]');
    var detail = $('section[aria-label^="Request"]');
    if (!nav || !detail) return;

    var title = detail.querySelector('strong');
    var meta = detail.querySelector('span.small.muted');
    var badge = detail.querySelector('.sa-badge');
    var mine = detail.querySelector('.bubble-me');
    var theirs = detail.querySelector('.bubble-them');
    var replyWhen = $$('span.small.muted', detail).filter(function (s) {
      return /reply/i.test(txt(s));
    })[0];
    var article = detail.querySelector('a.src');
    var assigned = $$('div.row.small.muted', detail)[0];
    var solvedBtn = $$('button', detail).filter(function (b) {
      return /^(Mark as solved|Solved)$/.test(txt(b));
    })[0];

    /* Remember the request the design opens with (SUP-4471) exactly
       as shown, so pressing it again restores it word for word. */
    var firstId = (detail.getAttribute('aria-label') || '')
      .replace(/^Request\s+/, '') || 'SUP-4471';
    if (!REQUESTS[firstId]) {
      REQUESTS[firstId] = {
        title: txt(title),
        meta: txt(meta),
        badge: txt(badge),
        badgeClass: badge ? badge.className : 'sa-badge sa-badge-info',
        mine: txt(mine),
        replyWhen: txt(replyWhen),
        theirs: txt(theirs),
        article: article ? txt(article.querySelector('strong')) : '',
        articleSub: article ? txt(article.querySelector('span.muted')) : '',
        assigned: txt(assigned)
      };
    }

    function dataFor(id, link) {
      if (REQUESTS[id]) return REQUESTS[id];
      /* A request the student created on SupportNew and saved in
         this browser: show what they actually sent. */
      var saved = (store.get('supportTickets', []) || []).filter(function (t) {
        return t.id === id;
      })[0];
      if (saved) {
        return {
          title: saved.subject,
          meta: id + ' · ' + (saved.category || 'Support') +
            (saved.booking ? ' · ' + saved.booking : ''),
          badge: 'Open · reply within 1 working day',
          badgeClass: 'sa-badge sa-badge-info',
          mine: saved.message,
          replyWhen: 'Auto-reply · just now',
          theirs: "Thanks, we've got your request. We reply within " +
            '1 working day, Monday to Saturday, 10:00–22:00 PKT.',
          article: 'Visit the help centre',
          articleSub: 'Answers to common questions',
          assigned: 'Assigned to support · first reply within 1 working day'
        };
      }
      return {
        title: txt(link.querySelector('strong')) || txt(link),
        meta: id,
        badge: 'Open',
        badgeClass: 'sa-badge sa-badge-info',
        mine: '', replyWhen: '', theirs: '',
        article: '', articleSub: '', assigned: ''
      };
    }

    function open(id, link) {
      var d = dataFor(id, link);
      $$('a[href="#t"]', nav).forEach(function (a) {
        var active = a === link;
        a.style.background = active ? 'var(--brand-soft)' : 'transparent';
        if (active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      detail.setAttribute('aria-label', 'Request ' + id);
      if (title) title.textContent = d.title;
      if (meta) meta.textContent = d.meta;
      if (badge) {
        badge.className = d.badgeClass;
        setTextKeepIcon(badge, d.badge);
      }
      if (mine) mine.textContent = d.mine;
      if (replyWhen) replyWhen.textContent = d.replyWhen;
      if (theirs) theirs.textContent = d.theirs;
      if (article) {
        var at = article.querySelector('strong');
        var as = article.querySelector('span.muted');
        if (at) at.textContent = d.article;
        if (as) as.textContent = d.articleSub;
      }
      if (assigned) setTextKeepIcon(assigned, d.assigned);
      /* Replies typed in this session belong to one request only. */
      $$('.bubble[data-ticket]', detail).forEach(function (b) {
        b.classList.toggle('asm-hidden', b.dataset.ticket !== id);
      });
      if (solvedBtn) {
        var solved = /^Solved/.test(d.badge) ||
          !!store.get('supportSolved:' + id, false);
        solvedBtn.disabled = solved;
        solvedBtn.textContent = solved ? 'Solved' : 'Mark as solved';
      }
      if (window.innerWidth < 900 && detail.scrollIntoView) {
        detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    A.click('nav[aria-label="Your requests"] a[href="#t"]', function (a, ev) {
      ev.preventDefault();
      var m = txt(a).match(/SUP-\d+/);
      if (m) open(m[0], a);
    });
  }
  A.page(['Support.html', 'SupportNew.html', 'PhoneSupport.html'],
    supportRequests);

  /* ---------------- Settings sections ---------------- */
  function settingsSections() {
    /* Language choice on the Settings variants that have no handler
       of their own (SettingsExport / SettingsParent / PhoneSettings):
       save it where the router reads it, so Urdu stays on every page
       until English is chosen again, and show the saved choice. */
    var lang = $('#lg');
    if (lang) {
      var saved = store.get('language', null);
      if (saved === 'ur') lang.value = 'اردو (Urdu)';
      else if (saved === 'en') lang.value = 'English';
      if (!/^(Settings|SettingsDelete)\.html$/.test(A.pageName)) {
        lang.addEventListener('change', function () {
          var urdu = /urdu|اردو/i.test(lang.value);
          store.set('language', urdu ? 'ur' : 'en');
          var s = store.get('settings', {}) || {};
          s.language = lang.value; store.set('settings', s);
          if (urdu) {
            A.toast('Switching to Urdu (right-to-left).', 'ok');
            A.go(A.pageName.indexOf('Phone') === 0
              ? '11-urdu-rtl/PhoneUrBookings.html'
              : '11-urdu-rtl/UrBookings.html');
          } else {
            A.toast('Language saved. Pages will show in English.', 'ok');
          }
        });
      }
    }
    var links = $$('main a.side-sec');
    if (!links.length) return;
    A.click('main a.side-sec', function (a, ev) {
      var name = txt(a);
      var heading = $$('main h3').filter(function (h) {
        return txt(h) === name;
      })[0];
      if (!heading) return;
      ev.preventDefault();
      links.forEach(function (l) {
        var active = l === a;
        l.style.background = active ? 'var(--brand-soft)' : 'transparent';
        l.style.color = active ? 'var(--brand-ink)' : 'var(--ink-muted)';
        l.style.fontWeight = active ? '600' : '500';
        if (active) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
      var section = heading.closest('section') || heading;
      section.style.scrollMarginTop = '16px';
      if (section.scrollIntoView) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      /* Brief highlight so it is obvious which section opened. */
      var oldOutline = section.style.outline;
      section.style.outline = '2px solid var(--brand)';
      setTimeout(function () { section.style.outline = oldOutline; }, 1400);
    });
  }
  A.page(['Settings.html', 'SettingsDelete.html', 'SettingsExport.html',
    'SettingsParent.html', 'PhoneSettings.html'], settingsSections);
})();

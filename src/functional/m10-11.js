/* AI Study Mentor - modules 10 (phone) + 11 (Urdu / RTL).
   Original design HTML/CSS untouched; this file wires behaviour only.
   Phone and Urdu screens mirror the desktop flows, so shared helpers are
   applied by screen-name pattern instead of 64 bespoke handlers, with
   specific handlers where a screen needs them. State keys match desktop:
   user, onboarding, booking, bookings, payment, threads, checklist.
   Demo behaviours are commented where they occur (simulated sign-in,
   simulated replies/answers, payments and downloads are front-end only
   until the backend API exists). */
(function () {
  'use strict';
  if (!window.App || window.__asmM1011) return;
  window.__asmM1011 = true;
  var App = window.App, $ = App.$, $$ = App.$$, esc = App.esc, store = App.store;
  var page = App.pageName;

  var PAGES = [
    'PhoneAccountState.html','PhoneAfterSession.html','PhoneAssistant.html',
    'PhoneBilling.html','PhoneBillingReceipt.html','PhoneBookingDetail.html',
    'PhoneBookingDetailCancel.html','PhoneBookings.html','PhoneBookingsMenu.html',
    'PhoneBookingsNotifications.html','PhoneBookingsWelcome.html','PhoneChecklist.html',
    'PhoneCheckout.html','PhoneCommunity.html','PhoneDispute.html','PhoneLanding.html',
    'PhoneLandingMenu.html','PhoneLobby.html','PhoneMain.html','PhoneMainFilters.html',
    'PhoneMainMenu.html','PhoneMentor.html','PhoneMentorDash.html','PhoneMentorRequested.html',
    'PhoneMessages.html','PhoneMessagesMenu.html','PhoneNotifications.html',
    'PhoneOnboarding.html','PhonePaymentResult.html','PhonePayouts.html','PhoneRoom.html',
    'PhoneRoomChat.html','PhoneRoomLeave.html','PhoneSecurity.html','PhoneSettings.html',
    'PhoneSignIn.html','PhoneSignInError.html','PhoneSignUp.html','PhoneSupport.html',
    'PhoneUrBookings.html','PhoneUrBookingsMenu.html','PhoneUrBookingsNotifications.html',
    'PhoneUrCheckout.html','PhoneUrLanding.html','PhoneUrLandingMenu.html','PhoneUrMain.html',
    'PhoneUrMainFilters.html','PhoneUrMentor.html','PhoneUrMentorRequested.html',
    'PhoneUrMessages.html','PhoneUrMessagesMenu.html','PhoneUrSignIn.html',
    'PhoneUrSignInError.html','UrBookings.html','UrBookingsNotifications.html',
    'UrCheckout.html','UrLanding.html','UrMain.html','UrMainEmpty.html','UrMentor.html',
    'UrMentorRequested.html','UrMessages.html','UrSignIn.html','UrSignInError.html'
  ];

  /* ---------- language + screen family ---------- */
  var isUr = /Ur/.test(page); /* dir=rtl screens; refined in init */
  var EN = {
    saved: 'Saved.', sent: 'Sent.', demo: 'Demo front end - this connects to the backend later.',
    emailBad: 'Enter a valid email address.', pwShort: 'Password must be at least 10 characters.',
    pwEmpty: 'Enter your password.', nameEmpty: 'Enter your full name.',
    ageTerms: 'Please confirm you are 18 or older and agree to the terms.',
    signedIn: 'Signed in. Welcome back!', signedUp: 'Account created. Let us set up your plans.',
    wrongPw: 'That password does not match this account. Try again or reset it.',
    google: 'Signed in with Google. (Demo - real Google sign-in comes with the backend.)',
    waitlist: 'You are on the list. We will email you at launch.',
    filtersApplied: 'Filters applied.', filtersCleared: 'All filters cleared.',
    pickSlot: 'Pick at least one time first.', maxSlots: 'You can suggest up to 3 times.',
    requestSent: 'Booking request sent. You pay only after the mentor accepts.',
    payDone: 'Payment received and held until your session. (Demo payment.)',
    pickPay: 'Choose a payment method first.',
    msgSent: 'Message sent.', replySoon: 'Thanks for the update - I will reply properly before our call. (Simulated reply.)',
    cancelled: 'Booking cancelled. Refund is on its way to your original payment method.',
    kept: 'Good - your booking stays as it is.',
    allRead: 'All notifications marked as read.',
    downloaded: 'Download started.', emailed: 'Receipt emailed to you. (Demo - no real email sent.)',
    supportSent: 'Request sent. Our team replies within 2 working days.',
    disputeSent: 'Report sent. The payment stays on hold while we look into it.',
    needDetail: 'Please add a little more detail first.',
    signOutQ: 'Sign out?', signOutBody: 'You can sign back in any time.',
    signedOut: 'Signed out. See you soon.',
    muted: 'Microphone muted.', unmuted: 'Microphone on.',
    camOff: 'Camera off.', camOn: 'Camera on.',
    reviewSaved: 'Thanks - session confirmed and payment released to your mentor.',
    addedChecklist: 'Added to your checklist.',
    joined: 'Joined. Say salaam to the community!',
    helpful: 'Thanks for marking this helpful.',
    linkSent: 'Sign-in link sent to your email. (Demo - no real email sent.)',
    twofa: '2-step verification is on.', devicesOut: 'Signed out on all other devices.',
    dataReady: 'Your data download has started.',
    deleted: 'Account deleted. (Demo - data cleared on this device.)',
    accepted: 'Request accepted. The student can now pay to confirm.',
    declined: 'Request declined. The student has been told politely.',
    reschedule: 'Reschedule request sent to your mentor.',
    calendar: 'Calendar file downloaded - open it to add the session.',
    solved: 'Marked as solved. Thanks for telling us.',
    attached: 'File attached.', photo: 'Photo updated.',
    parentInvited: 'Parent invite sent. (Demo - no real email sent.)',
    payoutChanged: 'Payout method updated. Payouts pause for 48 hours for safety.',
    shareScreen: 'Screen sharing starts when the backend video service is connected. (Demo.)',
    audioOnly: 'Audio-only mode on - much less data.', videoMode: 'Video mode on.',
    newChat: 'New chat started.', reported: 'Thanks - our team will review this.',
    tourDone: 'That is the tour. Your bookings live here.',
    noResults: 'No mentors match - try clearing a filter.'
  };
  var UR = {
    saved: 'محفوظ ہو گیا۔', sent: 'بھیج دیا گیا۔', demo: 'یہ ڈیمو ہے، اصل نظام بعد میں جڑے گا۔',
    emailBad: 'درست ای میل لکھیں۔', pwShort: 'پاس ورڈ کم از کم 10 حروف کا ہو۔',
    pwEmpty: 'اپنا پاس ورڈ لکھیں۔', nameEmpty: 'اپنا پورا نام لکھیں۔',
    ageTerms: 'براہ کرم عمر اور شرائط کی تصدیق کریں۔',
    signedIn: 'سائن اِن ہو گیا۔ خوش آمدید!', signedUp: 'اکاؤنٹ بن گیا۔',
    wrongPw: 'پاس ورڈ درست نہیں۔ دوبارہ کوشش کریں۔',
    google: 'Google سے سائن اِن ہو گیا۔ (ڈیمو)',
    waitlist: 'آپ فہرست میں شامل ہو گئے۔ آغاز پر ای میل کریں گے۔',
    filtersApplied: 'فلٹر لگ گئے۔', filtersCleared: 'تمام فلٹر صاف ہو گئے۔',
    pickSlot: 'پہلے کم از کم ایک وقت چنیں۔', maxSlots: 'زیادہ سے زیادہ 3 وقت تجویز کر سکتے ہیں۔',
    requestSent: 'بکنگ کی درخواست بھیج دی گئی۔ ادائیگی مینٹور کی منظوری کے بعد ہوگی۔',
    payDone: 'ادائیگی مل گئی اور سیشن تک محفوظ ہے۔ (ڈیمو ادائیگی)',
    pickPay: 'پہلے ادائیگی کا طریقہ چنیں۔',
    msgSent: 'پیغام بھیج دیا گیا۔', replySoon: 'شکریہ، کال سے پہلے تفصیل سے جواب دوں گی۔ (ڈیمو جواب)',
    cancelled: 'بکنگ منسوخ ہو گئی۔ رقم واپس بھیجی جا رہی ہے۔',
    kept: 'ٹھیک ہے، آپ کی بکنگ برقرار ہے۔',
    allRead: 'تمام اطلاعات پڑھی ہوئی نشان زد ہو گئیں۔',
    downloaded: 'ڈاؤن لوڈ شروع ہو گیا۔', emailed: 'رسید ای میل کر دی گئی۔ (ڈیمو)',
    supportSent: 'درخواست بھیج دی گئی۔ ٹیم دو کاروباری دنوں میں جواب دے گی۔',
    disputeSent: 'رپورٹ بھیج دی گئی۔ جائزے تک ادائیگی روکی رہے گی۔',
    needDetail: 'براہ کرم کچھ مزید تفصیل لکھیں۔',
    signOutQ: 'سائن آؤٹ کریں؟', signOutBody: 'آپ کسی بھی وقت دوبارہ سائن اِن کر سکتے ہیں۔',
    signedOut: 'سائن آؤٹ ہو گیا۔ پھر ملیں گے۔',
    muted: 'مائیک بند ہو گیا۔', unmuted: 'مائیک چل گیا۔',
    camOff: 'کیمرہ بند ہو گیا۔', camOn: 'کیمرہ چل گیا۔',
    reviewSaved: 'شکریہ، سیشن کی تصدیق ہو گئی۔',
    addedChecklist: 'آپ کی چیک لسٹ میں شامل ہو گیا۔',
    joined: 'شامل ہو گئے۔ کمیونٹی کو سلام کہیں!',
    helpful: 'مددگار نشان زد کرنے کا شکریہ۔',
    linkSent: 'سائن اِن لنک ای میل کر دیا گیا۔ (ڈیمو)',
    twofa: 'دو مرحلہ تصدیق چل گئی۔', devicesOut: 'باقی تمام آلات سے سائن آؤٹ ہو گیا۔',
    dataReady: 'آپ کے ڈیٹا کا ڈاؤن لوڈ شروع ہو گیا۔',
    deleted: 'اکاؤنٹ حذف ہو گیا۔ (ڈیمو)',
    accepted: 'درخواست منظور ہو گئی۔', declined: 'درخواست مسترد ہو گئی۔',
    reschedule: 'وقت بدلنے کی درخواست بھیج دی گئی۔',
    calendar: 'کیلنڈر فائل ڈاؤن لوڈ ہو گئی۔',
    solved: 'حل شدہ نشان زد ہو گیا۔', attached: 'فائل منسلک ہو گئی۔',
    photo: 'تصویر بدل گئی۔', parentInvited: 'والدین کو دعوت بھیج دی گئی۔ (ڈیمو)',
    payoutChanged: 'ادائیگی کا طریقہ بدل گیا۔',
    shareScreen: 'اسکرین شیئرنگ اصل ویڈیو نظام کے ساتھ آئے گی۔ (ڈیمو)',
    audioOnly: 'صرف آواز کا موڈ چل گیا۔', videoMode: 'ویڈیو موڈ چل گیا۔',
    newChat: 'نئی گفتگو شروع ہو گئی۔', reported: 'شکریہ، ہماری ٹیم جائزہ لے گی۔',
    tourDone: 'یہی دورہ تھا۔ آپ کی بکنگز یہاں رہتی ہیں۔',
    noResults: 'کوئی مینٹور نہیں ملا، فلٹر صاف کر کے دیکھیں۔'
  };
  function t(k) { return (isUr ? UR : EN)[k] || EN[k] || k; }
  function toast(k, kind) { App.toast(t(k), kind || 'ok'); }

  /* Which variant of a screen exists per family, so flows stay in-family. */
  var FAMILY = {
    phone: { dir: '10-phone/', pre: 'Phone', screens: ['AccountState','AfterSession','Assistant','Billing','BillingReceipt','BookingDetail','BookingDetailCancel','Bookings','BookingsMenu','BookingsNotifications','BookingsWelcome','Checklist','Checkout','Community','Dispute','Landing','LandingMenu','Lobby','Main','MainFilters','MainMenu','Mentor','MentorDash','MentorRequested','Messages','MessagesMenu','Notifications','Onboarding','PaymentResult','Payouts','Room','RoomChat','RoomLeave','Security','Settings','SignIn','SignInError','SignUp','Support'] },
    phoneUr: { dir: '11-urdu-rtl/', pre: 'PhoneUr', screens: ['Bookings','BookingsMenu','BookingsNotifications','Checkout','Landing','LandingMenu','Main','MainFilters','Mentor','MentorRequested','Messages','MessagesMenu','SignIn','SignInError'] },
    ur: { dir: '11-urdu-rtl/', pre: 'Ur', screens: ['Bookings','BookingsNotifications','Checkout','Landing','Main','MainEmpty','Mentor','MentorRequested','Messages','SignIn','SignInError'] }
  };
  var fam = /^PhoneUr/.test(page) ? FAMILY.phoneUr : /^Ur/.test(page) ? FAMILY.ur : FAMILY.phone;
  /* Desktop fallbacks for screens a family does not have. */
  var DESKTOP = {
    Main: '02-find-book/Main.html', Mentor: '02-find-book/Mentor.html',
    MentorRequested: '02-find-book/MentorRequested.html', Checkout: '02-find-book/Checkout.html',
    PaymentResult: '02-find-book/PaymentResult.html', Booked: '02-find-book/Booked.html',
    Bookings: '03-bookings-messages/Bookings.html', Messages: '03-bookings-messages/Messages.html',
    SignIn: '01-sign-up-onboarding/SignIn.html', SignUp: '01-sign-up-onboarding/SignUp.html',
    Landing: '01-sign-up-onboarding/Landing.html', Onboarding: '01-sign-up-onboarding/Onboarding.html',
    Assistant: '05-ai-agents/Assistant.html', Checklist: '05-ai-agents/Checklist.html',
    Community: '06-community/Community.html', Settings: '07-account/Settings.html',
    Notifications: '12-account-money-safety/Notifications.html',
    Billing: '12-account-money-safety/Billing.html', Support: '12-account-money-safety/Support.html',
    Security: '12-account-money-safety/Security.html', Lobby: '04-live-session/Lobby.html',
    Room: '04-live-session/Room.html', AfterSession: '04-live-session/AfterSession.html'
  };
  function go(base) {
    if (fam.screens.indexOf(base) !== -1) App.go(fam.dir + fam.pre + base + '.html');
    else if (DESKTOP[base]) App.go(DESKTOP[base]);
  }

  /* ---------- small helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function has(re, s) { return re.test(s || ''); }
  function money(s) { var m = String(s || '').replace(/,/g, '').match(/(\d{3,})/); return m ? +m[1] : 0; }
  function download(name, content, type) {
    try {
      var url = URL.createObjectURL(new Blob([content], { type: type || 'text/plain' }));
      var a = document.createElement('a'); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    } catch (e) { /* download unsupported - toast still tells the user */ }
    toast('downloaded');
  }
  function pickFile(accept, done) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept || '';
    i.addEventListener('change', function () { if (i.files && i.files[0]) done(i.files[0]); });
    i.click();
  }
  function hideOverlay(el) {
    var d = el.closest('[role="dialog"],.modal,.overlay,.drawer,.drawer-back');
    var box = d ? (d.parentElement && d.parentElement !== document.body ? d.parentElement : d) : null;
    if (box) box.classList.add('asm-hidden');
    var back = $('.drawer-back'); if (back) back.classList.add('asm-hidden');
  }
  function bubble(container, text, mine) {
    if (!container) return null;
    var b = document.createElement('div');
    b.className = 'bubble ' + (mine ? 'bubble-me' : 'bubble-them');
    b.textContent = text; container.appendChild(b);
    b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return b;
  }
  /* Contact details are hidden in chat, exactly as the design promises. */
  function scrub(s) {
    return s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[hidden]')
            .replace(/(\+?\d[\d\s-]{8,}\d)/g, '[hidden]');
  }
  function upsertBooking(b) {
    var list = store.get('bookings', []);
    var i = list.findIndex(function (x) { return x.mentor === b.mentor && x.date === b.date && x.time === b.time; });
    if (i >= 0) list[i] = Object.assign({}, list[i], b); else list.push(b);
    store.set('bookings', list); store.set('booking', b);
    return b;
  }
  function currentBooking() {
    return store.get('booking', null) ||
      { mentor: 'Ayesha M.', date: 'Tue 20 Oct', time: '21:00 PKT', price: 5000, status: 'accepted' };
  }

  /* =====================================================================
     Shared behaviours, dispatched by pattern. One delegated click
     dispatcher (first matching rule wins) so nothing double-binds.
     ===================================================================== */
  function init() {
    isUr = isUr || document.documentElement.getAttribute('dir') === 'rtl';
    var name = page.replace(/\.html$/, '');
    var base = name.replace(/^PhoneUr|^Phone|^Ur/, '');

    /* ----- menu drawer (Menu variants ship with the drawer open) ----- */
    var drawer = $('.drawer'), drawerBack = $('.drawer-back');
    function setDrawer(open) {
      if (drawer) { drawer.classList.toggle('asm-hidden', !open); drawer.setAttribute('data-open', String(open)); }
      if (drawerBack) drawerBack.classList.toggle('asm-hidden', !open);
      $$('.menu-btn,[aria-label="Open menu"],[aria-label="مینیو کھولیں"]').forEach(function (b) {
        b.setAttribute('aria-expanded', String(open));
      });
      /* Core's drawer helper may hide the header nav; undo that here. */
      $$('nav[aria-label]').forEach(function (n) { if (n !== drawer) n.classList.remove('asm-hidden'); });
    }
    function navSheet() {
      var items = [
        ['Bookings', isUr ? 'میری بکنگز' : 'My bookings'], ['Main', isUr ? 'مینٹور تلاش کریں' : 'Find mentors'],
        ['Messages', isUr ? 'پیغامات' : 'Messages'], ['Assistant', isUr ? 'اے آئی معاون' : 'AI assistant'],
        ['Checklist', isUr ? 'چیک لسٹ' : 'Checklist'], ['Community', isUr ? 'کمیونٹیز' : 'Communities'],
        ['Notifications', isUr ? 'اطلاعات' : 'Notifications'], ['Billing', isUr ? 'ادائیگیاں اور رسیدیں' : 'Payments & receipts'],
        ['Support', isUr ? 'مدد' : 'Help & support'], ['Settings', isUr ? 'سیٹنگز' : 'Settings']
      ];
      var m = App.modal('<h2>' + (isUr ? 'مینیو' : 'Menu') + '</h2><div class="stack" style="gap:8px">' +
        items.map(function (it, i) {
          return '<button type="button" class="sa-btn" data-nav="' + it[0] + '" style="justify-content:flex-start">' + esc(it[1]) + '</button>';
        }).join('') + '</div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-nav]'); if (!b) return;
        m.close(); go(b.getAttribute('data-nav'));
      });
    }
    function openMenu() {
      if (drawer) { setDrawer(true); return; }
      var menuVariant = base + 'Menu';
      if (fam.screens.indexOf(menuVariant) !== -1) { go(menuVariant); return; }
      navSheet();
    }

    /* ----- generic form marking so core's guard stays out of the way -- */
    $$('form').forEach(function (f) { f.setAttribute('data-handled', '1'); });

    /* ================= auth: SignIn / SignUp / Landing =============== */
    function signInFlow() {
      var form = $('form'); if (!form) return;
      var email = $('input[type="email"]', form), pw = $('input[type="password"]', form);
      var u = App.user(); if (u && u.email && email && !email.value) email.value = u.email;
      function submit() {
        if (!email || !App.emailOk(email.value)) { if (email) App.fieldError(email, t('emailBad')); return; }
        if (!pw || !pw.value) { if (pw) App.fieldError(pw, t('pwEmpty')); return; }
        /* Demo rule, same as desktop: this password shows the error screen
           until the auth API exists. */
        if (pw.value === 'wrongpassword') {
          if (/SignInError/.test(page)) { App.fieldError(pw, t('wrongPw')); App.toast(t('wrongPw'), 'err'); }
          else go('SignInError');
          return;
        }
        var prev = App.user() || {};
        App.setUser({ name: prev.name || email.value.split('@')[0].replace(/[._-]+/g, ' '),
                      email: email.value.trim(), role: prev.role || 'student' });
        toast('signedIn'); go('Bookings');
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      form.__asmSubmit = submit;
    }
    function signUpFlow() {
      var form = $('form'); if (!form) return;
      var nm = $('#nm', form) || $('input:not([type])', form);
      var email = $('input[type="email"]', form), pw = $('input[type="password"]', form);
      function submit() {
        if (!nm || txt({ textContent: nm.value }).length < 2) { if (nm) App.fieldError(nm, t('nameEmpty')); return; }
        if (!email || !App.emailOk(email.value)) { if (email) App.fieldError(email, t('emailBad')); return; }
        if (!pw || pw.value.length < 10) { if (pw) App.fieldError(pw, t('pwShort')); return; }
        var checks = $$('input[type="checkbox"]', form);
        if (checks.some(function (c) { return !c.checked; })) { App.toast(t('ageTerms'), 'err'); return; }
        var role = 'student';
        $$('input[type="radio"]', form).forEach(function (r) {
          if (r.checked && /mentor/i.test(txt(r.closest('label')))) role = 'mentor';
        });
        App.setUser({ name: nm.value.trim(), email: email.value.trim(), role: role });
        toast('signedUp');
        if (role === 'mentor') App.go('01-sign-up-onboarding/MentorApply.html');
        else go('Onboarding');
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      form.__asmSubmit = submit;
    }
    function waitlistFlow() {
      var form = $('form'); if (!form) return;
      var email = $('input[type="email"]', form); if (!email) return;
      function submit() {
        if (!App.emailOk(email.value)) { App.fieldError(email, t('emailBad')); return; }
        store.set('waitlist', { email: email.value.trim(), at: Date.now() });
        email.value = ''; toast('waitlist');
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      form.__asmSubmit = submit;
    }
    function onboardingFlow() {
      var saved = store.get('onboarding', {});
      /* Restore earlier choices onto the option buttons. */
      $$('button.opt').forEach(function (b) {
        if (Object.keys(saved).some(function (k) { return saved[k] === txt(b); })) {
          b.setAttribute('data-on', 'true'); b.setAttribute('aria-pressed', 'true');
        }
      });
    }
    function onboardingContinue() {
      var groups = [], seen = [];
      $$('button.opt[data-on="true"]').forEach(function (b) {
        var p = b.parentElement;
        if (seen.indexOf(p) === -1) { seen.push(p); groups.push(txt(b)); }
      });
      var ob = store.get('onboarding', {});
      ob.country = groups[0] || ob.country || 'Germany';
      ob.level = groups[1] || ob.level || "Master's";
      ob.intake = groups[2] || ob.intake || 'September / October 2027';
      store.set('onboarding', ob);
      toast('saved'); go('Main');
    }

    /* ================= Main / Filters ================================ */
    function readFilters() {
      var f = { q: '', dest: '', sort: '', topics: [], price: '', female: false };
      var q = $('#q') || $('input[type="search"]'); if (q) f.q = q.value.trim();
      var dest = $('#dest'); if (dest) f.dest = dest.value;
      var sort = $('#sort'); if (sort) f.sort = sort.value;
      $$('#filters input[type="checkbox"],#filters input[type="radio"]').forEach(function (i) {
        if (!i.checked) return;
        var label = txt(i.closest('label'));
        if (/female|خواتین/i.test(label)) f.female = true;
        else if (/PKR|روپے|price|قیمت/i.test(label)) f.price = label;
        else if (label) f.topics.push(label);
      });
      return f;
    }
    function applyFilters(f) {
      var cards = $$('.cardlink'); if (!cards.length) return 0;
      var shown = 0;
      cards.forEach(function (card) {
        var text = txt(card), low = text.toLowerCase(), ok = true;
        if (f.q && low.indexOf(f.q.toLowerCase()) === -1) ok = false;
        if (f.dest && !/both|and|اور/i.test(f.dest)) {
          if (/germany|جرمنی/i.test(f.dest) && !/germany|جرمنی|berlin|munich|aachen|برلن|میونخ/i.test(text)) ok = false;
          if (/united kingdom|برطانیہ/i.test(f.dest) && !/united kingdom|برطانیہ|leeds|manchester|glasgow/i.test(text)) ok = false;
        }
        if (f.female && !/ayesha|hira|zainab|عائشہ|حرا|زینب/i.test(text)) ok = false;
        if (f.price) {
          var p = money((text.match(/PKR\s*[\d,]+/) || [''])[0]);
          if (/under|کم/i.test(f.price) && p && p >= 3000) ok = false;
          if (/over|زیادہ/i.test(f.price) && p && p <= 5000) ok = false;
          if (/3,000\s*[–-]|تا/.test(f.price) && p && (p < 3000 || p > 5000)) ok = false;
        }
        card.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      if (f.sort && cards[0].parentElement) {
        var grid = cards[0].parentElement;
        cards.slice().sort(function (a, b) {
          if (/price|قیمت/i.test(f.sort)) return money(txt(a).match(/PKR\s*[\d,]+/)) - money(txt(b).match(/PKR\s*[\d,]+/));
          if (/rated|ریٹنگ/i.test(f.sort)) return parseFloat((txt(b).match(/\b[45]\.\d\b/) || [0])[0]) - parseFloat((txt(a).match(/\b[45]\.\d\b/) || [0])[0]);
          return 0;
        }).forEach(function (c) { grid.appendChild(c); });
      }
      var showBtn = $$('button').filter(function (b) { return /show \d+ mentors|مینٹور دکھائیں/i.test(txt(b)); })[0];
      if (showBtn) showBtn.textContent = isUr ? shown + ' مینٹور دکھائیں' : 'Show ' + shown + ' mentors';
      return shown;
    }
    function mainFlow() {
      var saved = store.get('filters', null);
      var q = $('#q') || $('input[type="search"]');
      if (saved) {
        if (q && saved.q) q.value = saved.q;
        var dest = $('#dest'); if (dest && saved.dest) dest.value = saved.dest;
        var sort = $('#sort'); if (sort && saved.sort) sort.value = saved.sort;
        $$('#filters input[type="checkbox"],#filters input[type="radio"]').forEach(function (i) {
          var label = txt(i.closest('label'));
          if (saved.topics.indexOf(label) !== -1 || label === saved.price ||
              (saved.female && /female|خواتین/i.test(label))) i.checked = true;
        });
        applyFilters(saved);
      }
      if (q) q.addEventListener('input', function () {
        var f = readFilters(); store.set('filters', f); applyFilters(f);
      });
      $$('#filters select,#filters input').forEach(function (i) {
        i.addEventListener('change', function () {
          var f = readFilters(); store.set('filters', f); applyFilters(f);
        });
      });
      var form = $('form');
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault(); var f = readFilters(); store.set('filters', f);
        if (!applyFilters(f)) App.toast(t('noResults'), 'err');
      });
      /* Remember which mentor was tapped so Mentor/Checkout stay in sync. */
      $$('.cardlink').forEach(function (card) {
        card.addEventListener('click', function () {
          var nm = $('.sa-name', card);
          var b = currentBooking();
          b.mentor = nm ? txt(nm) : b.mentor;
          b.price = money((txt(card).match(/PKR\s*[\d,]+/) || [''])[0]) || b.price;
          b.status = 'draft'; store.set('booking', b);
        });
      });
    }
    function clearFilters(backToMain) {
      store.del('filters');
      $$('#filters input[type="checkbox"]').forEach(function (i) { i.checked = false; });
      var q = $('#q'); if (q) q.value = '';
      applyFilters({ q: '', dest: '', sort: '', topics: [], price: '', female: false });
      toast('filtersCleared');
      if (backToMain) go('Main');
    }

    /* ================= Mentor / Checkout ============================= */
    function mentorFlow() {
      var slots = $$('.sa-slot');
      function syncRequestBtn() {
        var n = slots.filter(function (s) { return s.getAttribute('aria-pressed') === 'true'; }).length;
        $$('button').forEach(function (b) {
          if (/request booking|بکنگ کی درخواست/i.test(txt(b)) && /times|وقت/.test(txt(b))) {
            b.innerHTML = esc(isUr ? 'بکنگ کی درخواست · ' + n + ' وقت' : 'Request booking · ' + n + (n === 1 ? ' time' : ' times'));
          }
        });
        return n;
      }
      slots.forEach(function (s) {
        s.addEventListener('click', function () {
          if (s.disabled) return;
          var on = s.getAttribute('aria-pressed') === 'true';
          if (!on && syncRequestBtn() >= 3) { App.toast(t('maxSlots'), 'err'); return; }
          s.setAttribute('aria-pressed', String(!on));
          s.toggleAttribute('data-on', !on);
          syncRequestBtn();
        });
      });
      $$('label.gig input[type="radio"]').forEach(function (r) {
        r.addEventListener('change', function () {
          $$('label.gig').forEach(function (g) { g.setAttribute('data-on', String(g.contains(r) && r.checked)); });
        });
      });
      syncRequestBtn();
    }
    function requestBooking() {
      var picked = $$('.sa-slot[aria-pressed="true"]');
      if (!picked.length) { App.toast(t('pickSlot'), 'err'); return; }
      var service = $$('label.gig').filter(function (g) {
        var r = $('input[type="radio"]', g); return r && r.checked;
      })[0];
      var b = currentBooking();
      var day = $('.sa-slot-day', picked[0]), main = $('.sa-slot-main', picked[0]);
      b.date = day ? txt(day) : b.date;
      b.time = main ? txt(main) : b.time;
      b.slots = picked.map(function (s) { return txt(s); });
      b.service = service ? txt(service).slice(0, 60) : (b.service || '60-min video call');
      b.price = service ? (money((txt(service).match(/PKR\s*[\d,]+/) || [''])[0]) || b.price) : b.price;
      b.status = 'requested';
      upsertBooking(b);
      if (/MentorRequested/.test(page)) toast('requestSent');
      else go('MentorRequested');
    }
    function checkoutFlow() {
      $$('label.gig input[type="radio"]').forEach(function (r) {
        r.addEventListener('change', function () {
          $$('label.gig').forEach(function (g) { g.setAttribute('data-on', String(g.contains(r) && r.checked)); });
        });
      });
    }
    function payNow() {
      var method = $$('label.gig').filter(function (g) {
        var r = $('input[type="radio"]', g); return r && r.checked;
      })[0];
      if (!method && $$('label.gig input[type="radio"]').length) { App.toast(t('pickPay'), 'err'); return; }
      var total = money((document.body.textContent.match(/Total\s*PKR\s*([\d,]+)/) || [])[1]) ||
                  money((document.body.textContent.match(/PKR\s*([\d,]+)\s*with Safepay/) || [])[1]) || 5250;
      var b = currentBooking();
      b.status = 'paid'; b.price = b.price || 5000;
      upsertBooking(b);
      /* Demo payment: no real charge; Safepay integration comes later. */
      store.set('payment', { method: method ? txt(method).slice(0, 40) : 'Safepay',
                             amount: total, status: 'paid', mentor: b.mentor, at: Date.now() });
      toast('payDone'); go('PaymentResult');
    }

    /* ================= Bookings / notifications ====================== */
    function bookingsFlow() {
      var tabs = $$('[role="tab"]');
      var rows = $$('tbody tr');
      function classify(row) {
        var s = txt(row).toLowerCase();
        if (/done|completed|past|گزشتہ|مکمل/.test(s)) return 2;
        if (/pay now|confirm|action|ادائیگی|تصدیق/.test(s)) return 0;
        return 1;
      }
      tabs.forEach(function (tab, idx) {
        tab.addEventListener('click', function () {
          rows.forEach(function (r) { r.classList.toggle('asm-hidden', classify(r) !== idx && rows.length > 2); });
        });
      });
    }
    function markAllRead() {
      store.set('notificationsRead', Date.now());
      $$('a,div').forEach(function (el) {
        if (el.style && /brand-soft/.test(el.getAttribute('style') || '')) el.style.background = '';
      });
      $$('[aria-label="Unread"]').forEach(function (el) { el.setAttribute('aria-label', 'Read'); });
      toast('allRead');
    }
    function notificationsFlow() {
      if (store.get('notificationsRead', null)) {
        $$('[aria-label="Unread"]').forEach(function (el) { el.setAttribute('aria-label', 'Read'); });
      }
      var items = $$('main a[href*="screens"],main .row a').filter(function (a) { return txt(a).length > 25; });
      $$('button.pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
          var label = txt(pill).toLowerCase();
          items.forEach(function (a) {
            var s = txt(a).toLowerCase(), show = true;
            if (/booking|بکنگ/.test(label)) show = /session|booking|accepted|بکنگ|سیشن/.test(s);
            else if (/payment|ادائیگی/.test(label)) show = /refund|pay|pkr|ادائیگی|رقم/.test(s);
            else if (/message|پیغام/.test(label)) show = /message|پیغام/.test(s);
            else if (/account|security|اکاؤنٹ/.test(label)) show = /sign-in|security|اکاؤنٹ/.test(s);
            a.classList.toggle('asm-hidden', !show);
          });
        });
      });
      var unreadOnly = $$('input[type="checkbox"]').filter(function (c) {
        return /unread/i.test(c.getAttribute('aria-label') || txt(c.closest('label')));
      })[0];
      if (unreadOnly) unreadOnly.addEventListener('change', function () {
        items.forEach(function (a) {
          var unread = /brand-soft/.test(a.getAttribute('style') || '');
          a.classList.toggle('asm-hidden', unreadOnly.checked && !unread);
        });
      });
    }
    function cancelBooking() {
      var b = currentBooking(); b.status = 'cancelled'; upsertBooking(b);
      store.set('payment', Object.assign({}, store.get('payment', {}), { status: 'refund-pending' }));
      toast('cancelled'); go('Bookings');
    }

    /* ================= Messages / Assistant / Room chat ============== */
    function chatFlow(kind) {
      var input = kind === 'assistant' ? ($('#ask') || $('input[placeholder*="Ask"]'))
        : kind === 'room' ? $('input[placeholder*="Message"]')
        : ($('#msg') || $('textarea'));
      if (!input) return;
      var bubbles = $$('.bubble');
      var container = bubbles.length ? bubbles[bubbles.length - 1].parentElement : null;
      var threadName = kind === 'assistant' ? 'assistant' : kind === 'room' ? 'room' : 'Ayesha M.';
      var header = $$('h1,h2,h3,strong').filter(function (h) { return /ayesha|عائشہ/i.test(txt(h)); })[0];
      if (kind === 'messages' && header) threadName = txt(header).slice(0, 30) || threadName;

      /* Restore messages saved on this device (demo persistence). */
      var threads = store.get('threads', {});
      (threads[threadName] || []).forEach(function (m) { bubble(container, m.text, m.me); });

      function persist(text, me) {
        var all = store.get('threads', {});
        all[threadName] = (all[threadName] || []).concat([{ text: text, me: me, at: Date.now() }]).slice(-60);
        store.set('threads', all);
      }
      function answer(q) {
        var s = q.toLowerCase();
        if (/ielts/.test(s)) return 'IELTS 6.5 is enough for many English-taught programmes, but some ask for 7.0 with no band below 6.5. Check each programme page, and add your test date to the checklist. (Demo answer - the RAG assistant connects later.)';
        if (/money|blocked|visa|fund/.test(s)) return 'For a German student visa you generally show a blocked account for one year of living costs, plus tuition if your programme charges it. Amounts change, so confirm on the official embassy and uni-assist pages before transferring money. (Demo answer.)';
        if (/deadline|october|intake|apply/.test(s)) return 'For an October 2027 start, many German programmes close applications around mid-July 2027, and uni-assist needs your documents earlier. Work backwards: IELTS, certified copies, then submission. (Demo answer.)';
        if (/housing|room|hostel|live/.test(s)) return 'Apply for student housing as soon as you have an offer - waiting lists in Berlin and Munich are long. Never pay a deposit before a signed contract and a video viewing. (Demo answer.)';
        if (/scholarship|funding/.test(s)) return 'Look at DAAD and university merit scholarships first, and check whether your programme has tuition waivers. A mentor who won one can review your motivation letter. (Demo answer.)';
        return 'Good question. Based on your plans, start with your shortlist and document checklist, then confirm details on official university pages. A mentor session is best for decisions about your own case. (Demo answer - the RAG assistant connects later.)';
      }
      function send(raw) {
        var text = scrub(String(raw == null ? input.value : raw).trim());
        if (!text) return;
        bubble(container, text, true); persist(text, true);
        input.value = '';
        /* Simulated reply/answer until messaging + RAG backends exist. */
        setTimeout(function () {
          var reply = kind === 'assistant' ? answer(text) : t('replySoon');
          bubble(container, reply, false); persist(reply, false);
        }, 1100);
      }
      input.__asmSend = send;
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
      });
      if (kind === 'messages') {
        var search = $('input[type="search"]');
        if (search) App.filterList(search, 'a[href="#c"]');
        $$('a[href="#c"]').forEach(function (a) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            var nm = txt($('strong', a)) || txt(a).split(' ')[0];
            if (header && nm) header.textContent = nm;
            App.toast((isUr ? 'گفتگو کھل گئی: ' : 'Conversation opened: ') + nm);
          });
        });
      }
      return send;
    }

    /* ================= Checklist ===================================== */
    function checklistFlow() {
      var boxes = $$('input[type="checkbox"][aria-label]');
      if (!boxes.length) return;
      var saved = store.get('checklist', null);
      if (saved) boxes.forEach(function (b) {
        var label = b.getAttribute('aria-label');
        if (Object.prototype.hasOwnProperty.call(saved, label)) b.checked = !!saved[label];
      });
      function sync() {
        var state = {}, done = 0;
        boxes.forEach(function (b) {
          state[b.getAttribute('aria-label')] = b.checked;
          if (b.checked) done++;
          var row = b.closest('.row'); var title = row && row.querySelector('span span,span');
          if (title) {
            title.style.textDecoration = b.checked ? 'line-through' : '';
            title.style.color = b.checked ? 'var(--ink-muted)' : '';
          }
        });
        store.set('checklist', state);
        $$('strong,span').forEach(function (el) {
          if (/^\d+ of \d+ steps done$/.test(txt(el)) && el.children.length === 0) {
            el.textContent = done + ' of ' + boxes.length + ' steps done';
          }
        });
        var bar = $('.bar span'); if (bar) bar.style.width = Math.round(done / boxes.length * 100) + '%';
        return { done: done, total: boxes.length, state: state };
      }
      boxes.forEach(function (b) { b.addEventListener('change', function () { sync(); toast('saved'); }); });
      sync();
      checklistFlow.state = sync;
    }

    /* ================= Billing / Payouts ============================= */
    function receiptText(row) {
      var pay = store.get('payment', {});
      return 'AI Study Mentor - receipt (demo)\n' +
        '--------------------------------\n' +
        (row ? txt(row) + '\n' : '') +
        'Mentor: ' + (pay.mentor || currentBooking().mentor) + '\n' +
        'Amount: ' + App.fmtPKR(pay.amount || 5250) + '\n' +
        'Method: ' + (pay.method || 'Safepay') + '\n' +
        'Status: ' + (pay.status || 'held') + '\n' +
        'Generated: ' + new Date().toLocaleString() + '\n';
    }
    function moneyFlow() {
      var rows = $$('tbody tr');
      $$('button.pill,button.tab').forEach(function (pill) {
        pill.addEventListener('click', function () {
          var label = txt(pill).toLowerCase();
          if (!/all|payment|refund|failed/.test(label)) return;
          rows.forEach(function (r) {
            var s = txt(r).toLowerCase(), show = true;
            if (/refund/.test(label)) show = /refund/.test(s);
            else if (/failed/.test(label)) show = /failed|returned/.test(s);
            else if (/payment/.test(label)) show = !/refund|failed/.test(s);
            r.classList.toggle('asm-hidden', !show);
          });
        });
      });
      $$('select').forEach(function (sel) {
        sel.addEventListener('change', function () {
          store.set('moneyYear:' + page, sel.value); toast('saved');
        });
      });
    }

    /* ================= Settings / Security =========================== */
    function settingsFlow() {
      var u = App.user() || {};
      var nm = $('#sn'); if (nm && u.name) nm.value = u.name;
      $$('input.ctl,select').forEach(function (i) {
        i.addEventListener('change', function () {
          var s = store.get('settings', {});
          s[i.id || txt(i.closest('.field')) || i.tagName] = i.value;
          store.set('settings', s);
          if (nm && i === nm && i.value.trim()) {
            var cur = App.user() || {}; cur.name = i.value.trim(); App.setUser(cur);
          }
          toast('saved');
        });
      });
    }
    function twoFAModal() {
      var m = App.modal('<h2>' + (isUr ? 'دو مرحلہ تصدیق' : '2-step verification') + '</h2>' +
        '<p>' + (isUr ? 'کوئی بھی 6 ہندسوں کا کوڈ لکھیں (ڈیمو)۔' : 'Enter any 6-digit code (demo until the auth API exists).') + '</p>' +
        '<input class="ctl" inputmode="numeric" maxlength="6" placeholder="123456" style="width:100%">' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">' + (isUr ? 'منسوخ' : 'Cancel') + '</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">' + (isUr ? 'چلائیں' : 'Turn on') + '</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'yes') {
          var code = $('input', m.el);
          if (!/^\d{6}$/.test(code.value.trim())) { App.fieldError(code, isUr ? '6 ہندسے لکھیں۔' : 'Enter 6 digits.'); return; }
          store.set('security', Object.assign({}, store.get('security', {}), { twofa: true }));
          toast('twofa');
        }
        m.close();
      });
    }
    function promptModal(title, label, placeholder, validate, done) {
      var m = App.modal('<h2>' + esc(title) + '</h2><label class="field"><span>' + esc(label) + '</span>' +
        '<input class="ctl" placeholder="' + esc(placeholder) + '" style="width:100%"></label>' +
        '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">' + (isUr ? 'منسوخ' : 'Cancel') + '</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">' + (isUr ? 'محفوظ کریں' : 'Save') + '</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'yes') {
          var input = $('input', m.el), err = validate(input.value.trim());
          if (err) { App.fieldError(input, err); return; }
          done(input.value.trim());
        }
        m.close();
      });
    }

    /* ================= Support / Dispute / Community ================= */
    function supportFlow() {
      var search = $('#hs') || $('input[type="search"]');
      if (search) App.filterList(search, 'a[href="#t"],main a[href*="Help"]');
      var reply = $('#rp') || $('textarea');
      supportFlow.reply = reply;
    }
    function disputeFlow() {
      var form = $('form'); if (!form) return;
      var area = $('textarea', form);
      if (area) {
        var counter = $$('span,small,div').filter(function (el) {
          return /^\d+\s*\/\s*2,?000$/.test(txt(el));
        })[0];
        area.addEventListener('input', function () {
          if (counter) counter.textContent = area.value.length + ' / 2,000';
        });
      }
      form.__asmSubmit = function () {
        var reason = $$('input[name="why"]', form).filter(function (r) { return r.checked; })[0];
        if (!reason) { App.toast(t('needDetail'), 'err'); return; }
        if (!area || area.value.trim().length < 20) {
          if (area) App.fieldError(area, t('needDetail')); return;
        }
        var outcome = $$('input[type="radio"]', form).filter(function (r) {
          return r.checked && r.name !== 'why';
        })[0];
        store.set('dispute', {
          reason: txt(reason.closest('label')).slice(0, 80),
          outcome: outcome ? txt(outcome.closest('label')).slice(0, 80) : '',
          detail: area.value.trim(), status: 'open', at: Date.now()
        });
        toast('disputeSent'); go('Bookings');
      };
      form.addEventListener('submit', function (e) { e.preventDefault(); form.__asmSubmit(); });
    }
    function communityFlow() {
      var joined = store.get('communities', []);
      $$('button').forEach(function (b) {
        if (/members/.test(txt(b)) && joined.indexOf(txt(b).slice(0, 30)) !== -1) {
          b.setAttribute('aria-pressed', 'true');
        }
      });
      (store.get('communityPosts', [])).slice().reverse().forEach(function (p) { prependPost(p, false); });
    }
    function prependPost(p, save) {
      var first = $('article.panel'); if (!first) return;
      var art = document.createElement('article');
      art.className = 'panel stack'; art.style.cssText = 'gap:12px';
      art.innerHTML = '<strong>' + esc(p.title) + '</strong><p style="margin:0">' + esc(p.body) + '</p>' +
        '<span class="small muted">' + esc((App.user() || {}).name || 'You') + ' · just now</span>';
      first.parentElement.insertBefore(art, first);
      if (save) {
        var posts = store.get('communityPosts', []); posts.push(p);
        store.set('communityPosts', posts.slice(-20));
      }
    }

    /* ================= Room / Lobby / AfterSession =================== */
    function roomFlow() {
      var prefs = store.get('roomPrefs', {});
      $$('select').forEach(function (sel, i) {
        if (prefs['device' + i]) sel.value = prefs['device' + i];
        sel.addEventListener('change', function () {
          prefs['device' + i] = sel.value; store.set('roomPrefs', prefs); toast('saved');
        });
      });
      $$('input[type="checkbox"]').forEach(function (c) {
        c.addEventListener('change', function () {
          prefs.audioOnly = c.checked; store.set('roomPrefs', prefs);
          toast(c.checked ? 'audioOnly' : 'videoMode');
        });
      });
    }
    function afterSessionFlow() {
      var stars = $$('.starbtn');
      stars.forEach(function (s, i) {
        s.addEventListener('click', function () {
          stars.forEach(function (x, j) {
            x.setAttribute('aria-checked', String(j <= i));
            x.toggleAttribute('data-on', j <= i);
          });
          store.set('reviewDraft', Object.assign({}, store.get('reviewDraft', {}), { rating: i + 1 }));
        });
      });
      $$('button').forEach(function (b) {
        if (/^(it went well|something went wrong|clear answers|useful resources|on time|friendly|honest about my chances)$/i.test(txt(b))) {
          b.addEventListener('click', function () {
            if (/clear/i.test(txt(b))) {
              var ta = $('textarea'); if (ta) ta.value = '';
              stars.forEach(function (x) { x.removeAttribute('data-on'); x.setAttribute('aria-checked', 'false'); });
              store.del('reviewDraft'); toast('saved'); return;
            }
            var on = b.getAttribute('aria-pressed') === 'true';
            b.setAttribute('aria-pressed', String(!on)); b.toggleAttribute('data-on', !on);
          });
        }
      });
    }
    function mentorDashFlow() {
      $$('button').forEach(function (b) {
        if (/^(wed|thu|sat|sun|mon|tue|fri)\s/i.test(txt(b)) && /berlin|pkt/i.test(txt(b))) {
          b.addEventListener('click', function () {
            if (/too soon/i.test(txt(b))) { App.toast('Sessions must start at least 36 hours after you accept.', 'err'); return; }
            $$('button').forEach(function (x) { x.removeAttribute('data-on'); });
            b.setAttribute('data-on', 'true');
            var accept = $$('button').filter(function (x) { return /^accept/i.test(txt(x)); })[0];
            if (accept) accept.textContent = 'Accept ' + txt(b).split('·')[0].trim();
          });
        }
      });
    }

    /* ----- run the pattern handlers for this screen ----- */
    if (/SignIn/.test(base)) signInFlow();
    if (/SignUp/.test(base)) signUpFlow();
    if (/Landing/.test(base)) waitlistFlow();
    if (/Onboarding/.test(base)) onboardingFlow();
    if (/Main/.test(base)) mainFlow();
    if (/Mentor/.test(base) && !/MentorDash/.test(base)) mentorFlow();
    if (/Checkout/.test(base)) checkoutFlow();
    if (/Bookings/.test(base)) bookingsFlow();
    if (/Notifications/.test(base)) notificationsFlow();
    if (/Messages/.test(base)) chatFlow('messages');
    if (/Assistant/.test(base)) chatFlow('assistant');
    if (/RoomChat/.test(base)) chatFlow('room');
    if (/Checklist/.test(base)) checklistFlow();
    if (/Billing|Payouts/.test(base)) moneyFlow();
    if (/Settings/.test(base)) settingsFlow();
    if (/Support/.test(base)) supportFlow();
    if (/Dispute/.test(base)) disputeFlow();
    if (/Community/.test(base)) communityFlow();
    if (/Lobby|Room/.test(base)) roomFlow();
    if (/AfterSession/.test(base)) afterSessionFlow();
    if (/MentorDash/.test(base)) mentorDashFlow();
    if (/PaymentResult/.test(base)) {
      var pay = store.get('payment', null);
      if (pay) App.toast((isUr ? 'ادائیگی مکمل: ' : 'Payment complete: ') + App.fmtPKR(pay.amount) +
        (isUr ? '، سیشن تک محفوظ۔' : ', held until your session.'));
    }

    /* =================================================================
       One delegated dispatcher for buttons/anchors. First rule wins;
       returning true means handled (default prevented).
       ================================================================= */
    function signOut() {
      App.confirm({ title: t('signOutQ'), body: t('signOutBody'),
                    confirmLabel: isUr ? 'سائن آؤٹ' : 'Sign out' }).then(function (yes) {
        if (!yes) return;
        store.del('user'); toast('signedOut'); go('Landing');
      });
    }
    var rules = [
      /* menu open/close + More sheet */
      [function (el, label) { return el.classList.contains('menu-btn') || /^(open menu|مینیو کھولیں)$/i.test(label); },
       function () { openMenu(); return true; }],
      [function (el, label) { return /^(close menu|مینیو بند کریں)$/i.test(label); },
       function () { setDrawer(false); return true; }],
      [function (el, label) { return /^(more|مزید)$/i.test(label); },
       function () { navSheet(); return true; }],
      /* overlay close buttons (requested / welcome / receipt / cancel) */
      [function (el, label) { return /^(close|بند کریں)$/i.test(label); },
       function (el) { hideOverlay(el); return true; }],
      /* primary submit anchors inside handled forms */
      [function (el) { var f = el.closest('form'); return el.tagName === 'A' && f && f.__asmSubmit; },
       function (el) { el.closest('form').__asmSubmit(); return true; }],
      /* Google demo sign-in */
      [function (el, label) { return /google/i.test(label) && el.tagName === 'BUTTON'; },
       function () {
         var u = App.user() || {};
         App.setUser({ name: u.name || 'Sara Khan', email: u.email || 'sara.k@example.com', role: u.role || 'student' });
         toast('google'); go('Bookings'); return true;
       }],
      /* waitlist notify */
      [function (el, label) { return /notify me|مجھے اطلاع دیں/i.test(label); },
       function (el) {
         var f = el.closest('form');
         if (f && f.__asmSubmit) { f.__asmSubmit(); return true; }
         promptModal(isUr ? 'اطلاع دیں' : 'Notify me', 'Email', 'you@example.com',
           function (v) { return App.emailOk(v) ? '' : t('emailBad'); },
           function (v) { store.set('waitlist', { email: v, at: Date.now() }); toast('waitlist'); });
         return true;
       }],
      /* onboarding continue */
      [function (el, label) { return /Onboarding/.test(base) && /^continue$/i.test(label); },
       function () { onboardingContinue(); return true; }],
      /* account state */
      [function (el, label) { return /sign-in link instead/i.test(label); },
       function () { toast('linkSent'); return true; }],
      /* filters */
      [function (el, label) { return /^(filters|فلٹر)\b/i.test(label) && el.tagName === 'BUTTON'; },
       function () {
         if (fam.screens.indexOf('MainFilters') !== -1 && !/Filters/.test(base)) go('MainFilters');
         else { var a = $('#filters'); if (a) a.setAttribute('data-open', 'true'); }
         return true;
       }],
      [function (el, label) { return /^(close filters|فلٹر بند کریں)$/i.test(label); },
       function () {
         if (/Filters/.test(base)) { store.set('filters', readFilters()); go('Main'); }
         else { var a = $('#filters'); if (a) a.setAttribute('data-open', 'false'); }
         return true;
       }],
      [function (el, label) { return /^(clear all|سب صاف کریں|تمام فلٹر صاف کریں)$/i.test(label); },
       function () { clearFilters(/MainEmpty/.test(base)); return true; }],
      [function (el, label) { return /show \d+ mentors|مینٹور دکھائیں|search mentors|مینٹور تلاش کریں/i.test(label) && el.tagName === 'BUTTON'; },
       function () {
         var f = readFilters(); store.set('filters', f);
         if (/Filters/.test(base)) { go('Main'); return true; }
         if (!applyFilters(f)) App.toast(t('noResults'), 'err'); else toast('filtersApplied');
         return true;
       }],
      /* mentor request + checkout pay */
      [function (el, label) { return /request booking|درخواست بھیجیں|بکنگ کی درخواست/i.test(label) && el.tagName === 'BUTTON'; },
       function () { requestBooking(); return true; }],
      [function (el, label) { return /pay .*safepay|safepay سے .*ادا|pay with safepay/i.test(label); },
       function () { payNow(); return true; }],
      /* bookings: cancel / keep / reschedule / calendar / welcome */
      [function (el, label) { return /cancel and refund/i.test(label); },
       function () {
         App.confirm({ title: 'Cancel this booking?', danger: true, confirmLabel: 'Cancel and refund',
           body: 'The held payment returns to your original payment method.' })
           .then(function (yes) { if (yes) cancelBooking(); });
         return true;
       }],
      [function (el, label) { return /^keep booking$/i.test(label); },
       function (el) { hideOverlay(el); toast('kept'); return true; }],
      [function (el, label) { return /^cancel booking$/i.test(label); },
       function () { go('BookingDetailCancel'); return true; }],
      [function (el, label) { return /ask to reschedule/i.test(label); },
       function () {
         var m = App.modal('<h2>Ask to reschedule</h2><p>Pick a new time to propose to your mentor.</p>' +
           '<div class="stack" style="gap:8px">' +
           ['Thu 22 Oct · 21:00 PKT', 'Sat 24 Oct · 15:00 PKT', 'Sun 25 Oct · 16:00 PKT'].map(function (s) {
             return '<button type="button" class="sa-btn" data-slot="' + esc(s) + '">' + esc(s) + '</button>';
           }).join('') + '</div>');
         m.el.addEventListener('click', function (e) {
           var b = e.target.closest('[data-slot]'); if (!b) return;
           var bk = currentBooking(); bk.status = 'reschedule-requested';
           bk.proposedTime = b.getAttribute('data-slot'); upsertBooking(bk);
           m.close(); toast('reschedule');
         });
         return true;
       }],
      [function (el, label) { return /add to calendar/i.test(label); },
       function () {
         var b = currentBooking();
         download('session.ics',
           'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nSUMMARY:Session with ' + b.mentor +
           '\r\nDESCRIPTION:' + (b.service || 'Video call') + ' - ' + b.date + ' ' + b.time +
           '\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n', 'text/calendar');
         toast('calendar'); return true;
       }],
      [function (el, label) { return /take a 1-min tour/i.test(label); },
       function (el) {
         hideOverlay(el);
         var m = App.modal('<h2>Your bookings, in one place</h2>' +
           '<p>1. Requests waiting for you sit at the top.<br>2. Pay only after a mentor accepts - we hold the money.<br>' +
           '3. Join the video call from your booking page.</p>' +
           '<div class="asm-actions"><button type="button" class="sa-btn sa-btn-primary" data-x="ok">Got it</button></div>');
         m.el.addEventListener('click', function (e) {
           if (e.target.closest('[data-x]')) { m.close(); toast('tourDone'); }
         });
         return true;
       }],
      [function (el, label) { return /^maybe later$/i.test(label); },
       function (el) { hideOverlay(el); return true; }],
      /* notifications */
      [function (el, label) { return /mark all( as)? read|سب پڑھ لیے/i.test(label); },
       function () { markAllRead(); return true; }],
      /* chat send buttons (messages / assistant / room chat) */
      [function (el, label) { return /^(send|بھیجیں)$/i.test(label) && /Messages|Assistant|RoomChat|Support/.test(base); },
       function () {
         if (/Support/.test(base)) {
           var reply = supportFlow.reply;
           if (!reply || !reply.value.trim()) { App.toast(t('needDetail'), 'err'); return true; }
           var tickets = store.get('supportTickets', []);
           tickets.push({ reply: reply.value.trim(), at: Date.now() });
           store.set('supportTickets', tickets);
           var bubbles = $$('.bubble');
           if (bubbles.length) bubble(bubbles[bubbles.length - 1].parentElement, scrub(reply.value.trim()), true);
           reply.value = ''; toast('supportSent'); return true;
         }
         var input = $('#msg') || $('#ask') || $('textarea') || $('input[placeholder*="Message"]');
         if (input && input.__asmSend) input.__asmSend();
         return true;
       }],
      /* assistant extras */
      [function (el, label) { return /^new chat$/i.test(label); },
       function () {
         var all = store.get('threads', {}); delete all.assistant; store.set('threads', all);
         toast('newChat'); return true;
       }],
      [function (el, label) { return /add to my checklist/i.test(label); },
       function () {
         var c = store.get('checklist', {}); c['Book your IELTS test'] = c['Book your IELTS test'] || false;
         store.set('checklist', c); toast('addedChecklist'); return true;
       }],
      [function (el, label) { return /^(report|report wrong info|report post)$/i.test(label) || /report or block/i.test(label); },
       function () {
         App.confirm({ title: isUr ? 'رپورٹ کریں؟' : 'Report this?', confirmLabel: isUr ? 'رپورٹ' : 'Report',
           body: isUr ? 'ہماری ٹیم جائزہ لے گی۔' : 'Our team will review it. The other person is not told.' })
           .then(function (yes) { if (yes) toast('reported'); });
         return true;
       }],
      /* assistant suggestion questions */
      [function (el, label) { return /Assistant/.test(base) && el.tagName === 'BUTTON' && /\?$/.test(label); },
       function (el, label) { var i = $('#ask'); if (i && i.__asmSend) i.__asmSend(label); return true; }],
      /* checklist actions */
      [function (el, label) { return /export pdf/i.test(label) && /Checklist/.test(base); },
       function () {
         var s = checklistFlow.state ? checklistFlow.state() : { state: store.get('checklist', {}) };
         download('checklist.txt', 'Study abroad checklist\n' + Object.keys(s.state).map(function (k) {
           return (s.state[k] ? '[x] ' : '[ ] ') + k;
         }).join('\n') + '\n');
         return true;
       }],
      [function (el, label) { return /share with my mentor/i.test(label); },
       function () { toast('sent'); return true; }],
      [function (el, label) { return /update for new plans/i.test(label); },
       function () { go('Onboarding'); return true; }],
      /* room controls */
      [function (el, label) { return /^(mute microphone|unmute microphone)$/i.test(label); },
       function (el) {
         var muted = /mute microphone/i.test(el.getAttribute('aria-label') || '');
         el.setAttribute('aria-label', muted ? 'Unmute microphone' : 'Mute microphone');
         el.setAttribute('aria-pressed', String(muted));
         toast(muted ? 'muted' : 'unmuted'); return true;
       }],
      [function (el, label) { return /^(turn camera off|turn camera on)$/i.test(label); },
       function (el) {
         var off = /off/i.test(el.getAttribute('aria-label') || '');
         el.setAttribute('aria-label', off ? 'Turn camera on' : 'Turn camera off');
         el.setAttribute('aria-pressed', String(off));
         toast(off ? 'camOff' : 'camOn'); return true;
       }],
      [function (el, label) { return /^audio only$/i.test(label); },
       function (el) {
         var on = el.getAttribute('aria-pressed') !== 'true';
         el.setAttribute('aria-pressed', String(on));
         toast(on ? 'audioOnly' : 'videoMode'); return true;
       }],
      [function (el, label) { return /^share screen$/i.test(label); },
       function () { toast('shareScreen'); return true; }],
      [function (el, label) { return /^chat$/i.test(label) && /Room/.test(base); },
       function () { go('RoomChat'); return true; }],
      [function (el, label) { return /^close chat$/i.test(label); },
       function () { go('Room'); return true; }],
      [function (el, label) { return /^leave session$/i.test(label); },
       function () { go('RoomLeave'); return true; }],
      [function (el, label) { return /stay in the call/i.test(label); },
       function () { go('Room'); return true; }],
      [function (el, label) { return /leave for now/i.test(label); },
       function () { toast('saved'); go('Bookings'); return true; }],
      [function (el, label) { return /end the session/i.test(label); },
       function () {
         var b = currentBooking(); b.status = 'completed'; upsertBooking(b);
         go('AfterSession'); return true;
       }],
      [function (el, label) { return /technical problem/i.test(label); },
       function () {
         var m = App.modal('<h2>Technical problem?</h2><p>Try audio-only mode first - it uses much less data. ' +
           'If the session cannot continue, report it and your payment stays held.</p>' +
           '<div class="asm-actions"><button type="button" class="sa-btn" data-x="support">Contact support</button>' +
           '<button type="button" class="sa-btn sa-btn-primary" data-x="ok">Back to call</button></div>');
         m.el.addEventListener('click', function (e) {
           var b = e.target.closest('[data-x]'); if (!b) return;
           m.close(); if (b.getAttribute('data-x') === 'support') go('Support');
         });
         return true;
       }],
      [function (el, label) { return /join session/i.test(label) && /Lobby/.test(base); },
       function () { go('Room'); return true; }],
      /* after-session confirm */
      [function (el, label) { return /confirm session and release payment/i.test(label); },
       function () {
         var draft = store.get('reviewDraft', {});
         var tags = $$('button[aria-pressed="true"]').map(txt);
         store.set('review', { rating: draft.rating || 5, tags: tags,
           comment: ($('textarea') || {}).value || '', at: Date.now() });
         var b = currentBooking(); b.status = 'confirmed'; upsertBooking(b);
         toast('reviewSaved'); go('Bookings'); return true;
       }],
      /* community */
      [function (el, label) { return /^new post$/i.test(label); },
       function () {
         var m = App.modal('<h2>New post</h2>' +
           '<label class="field"><span>Title</span><input class="ctl" data-f="title" style="width:100%"></label>' +
           '<label class="field"><span>Details</span><textarea class="ctl" data-f="body" rows="4" style="width:100%"></textarea></label>' +
           '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
           '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Post</button></div>');
         m.el.addEventListener('click', function (e) {
           var b = e.target.closest('[data-x]'); if (!b) return;
           if (b.getAttribute('data-x') === 'yes') {
             var title = $('[data-f="title"]', m.el), body = $('[data-f="body"]', m.el);
             if (title.value.trim().length < 4 || body.value.trim().length < 10) {
               App.toast(t('needDetail'), 'err'); return;
             }
             prependPost({ title: title.value.trim(), body: body.value.trim() }, true);
             toast('sent');
           }
           m.close();
         });
         return true;
       }],
      [function (el, label) { return /found this helpful/i.test(label); },
       function (el, label) {
         if (el.getAttribute('aria-pressed') === 'true') return true;
         el.setAttribute('aria-pressed', 'true');
         var n = parseInt(label, 10);
         if (!isNaN(n)) el.textContent = label.replace(String(n), String(n + 1));
         toast('helpful'); return true;
       }],
      [function (el, label) { return /^\d+ replies$/i.test(label); },
       function () { toast('demo'); return true; }],
      [function (el, label) { return /members$/i.test(label) && /Community/.test(base); },
       function (el, label) {
         var joined = store.get('communities', []), key = label.slice(0, 30);
         if (joined.indexOf(key) === -1) { joined.push(key); store.set('communities', joined); }
         el.setAttribute('aria-pressed', 'true'); toast('joined'); return true;
       }],
      [function (el, label) { return /find more communities/i.test(label); },
       function () { toast('demo'); return true; }],
      /* billing / payouts downloads */
      [function (el, label) { return /download all \(csv\)|export for taxes/i.test(label); },
       function () {
         var rows = $$('tbody tr').map(function (r) { return txt(r).replace(/\s+/g, ','); });
         download(/Payouts/.test(base) ? 'payouts.csv' : 'payments.csv',
           (rows.length ? rows.join('\n') : receiptText(null)) + '\n', 'text/csv');
         return true;
       }],
      [function (el, label) { return /^receipt$/i.test(label); },
       function (el) { download('receipt.txt', receiptText(el.closest('tr'))); return true; }],
      [function (el, label) { return /^statement$/i.test(label); },
       function (el) {
         download('payout-statement.txt', 'AI Study Mentor - payout statement (demo)\n' +
           txt(el.closest('tr')) + '\nGenerated: ' + new Date().toLocaleString() + '\n');
         return true;
       }],
      [function (el, label) { return /^download pdf$/i.test(label); },
       function () { download('receipt.txt', receiptText(null)); return true; }],
      [function (el, label) { return /^email to me$/i.test(label); },
       function () { toast('emailed'); return true; }],
      [function (el, label) { return /^(details|track)$/i.test(label) && /Billing/.test(base); },
       function (el, label) {
         var row = el.closest('tr');
         App.modal('<h2>' + esc(label) + '</h2><p>' + esc(row ? txt(row) : receiptText(null)) + '</p>' +
           '<p>Payments are held until you confirm the session, then released to the mentor.</p>');
         return true;
       }],
      [function (el, label) { return /change payout method/i.test(label); },
       function () {
         promptModal('Change payout method', 'Bank account / wallet number', 'PK00 XXXX 0000 0000',
           function (v) { return v.replace(/\s/g, '').length >= 10 ? '' : t('needDetail'); },
           function (v) {
             store.set('payoutMethod', { value: v.slice(-4), at: Date.now() });
             toast('payoutChanged');
           });
         return true;
       }],
      /* settings / security */
      [function (el, label) { return /^upload photo$/i.test(label); },
       function () { pickFile('image/*', function () { toast('photo'); }); return true; }],
      [function (el, label) { return /^(match device|light|dark)$/i.test(label) && /Settings/.test(base); },
       function (el, label) {
         var theme = /dark/i.test(label) ? 'dark' : 'light';
         if (/match/i.test(label)) {
           theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
         }
         document.documentElement.setAttribute('data-theme', theme);
         store.set('theme', theme); toast('saved'); return true;
       }],
      [function (el, label) { return /preview in urdu/i.test(label); },
       function () { App.go('11-urdu-rtl/UrLanding.html'); return true; }],
      [function (el, label) { return /invite a parent/i.test(label); },
       function () {
         promptModal('Invite a parent or sponsor', 'Their email', 'parent@example.com',
           function (v) { return App.emailOk(v) ? '' : t('emailBad'); },
           function (v) { store.set('parentInvite', { email: v, at: Date.now() }); toast('parentInvited'); });
         return true;
       }],
      [function (el, label) { return /request download/i.test(label); },
       function () {
         download('my-data.json', JSON.stringify({
           user: App.user(), onboarding: store.get('onboarding', {}),
           bookings: store.get('bookings', []), checklist: store.get('checklist', {})
         }, null, 2), 'application/json');
         toast('dataReady'); return true;
       }],
      [function (el, label) { return /^delete account$/i.test(label); },
       function () {
         App.confirm({ title: 'Delete your account?', danger: true, confirmLabel: 'Delete account',
           body: 'This permanently removes your profile, messages and plans.' }).then(function (yes) {
           if (!yes) return;
           ['user','onboarding','booking','bookings','payment','threads','checklist'].forEach(store.del);
           toast('deleted'); go('Landing');
         });
         return true;
       }],
      [function (el, label) { return /^(turn on|set up)$/i.test(label) && /Security/.test(base); },
       function () { twoFAModal(); return true; }],
      [function (el, label) { return /^change$/i.test(label) && /Security|Settings/.test(base); },
       function () {
         promptModal('Change email', 'New email', 'you@example.com',
           function (v) { return App.emailOk(v) ? '' : t('emailBad'); },
           function (v) {
             var u = App.user() || {}; u.email = v; App.setUser(u); toast('saved');
           });
         return true;
       }],
      [function (el, label) { return /^disconnect$/i.test(label); },
       function () {
         App.confirm({ title: 'Disconnect this sign-in method?', confirmLabel: 'Disconnect' })
           .then(function (yes) { if (yes) toast('saved'); });
         return true;
       }],
      [function (el, label) { return /sign out other devices/i.test(label); },
       function () { toast('devicesOut'); return true; }],
      [function (el, label) { return /^(edit|remove)$/i.test(label) && /Settings/.test(base); },
       function (el, label) {
         if (/remove/i.test(label)) {
           App.confirm({ title: 'Remove parent access?', danger: true, confirmLabel: 'Remove' })
             .then(function (yes) { if (yes) toast('saved'); });
         } else toast('saved');
         return true;
       }],
      /* support / dispute */
      [function (el, label) { return /^new request$/i.test(label); },
       function () {
         var m = App.modal('<h2>New support request</h2>' +
           '<label class="field"><span>Subject</span><input class="ctl" data-f="subject" style="width:100%"></label>' +
           '<label class="field"><span>What happened?</span><textarea class="ctl" data-f="body" rows="4" style="width:100%"></textarea></label>' +
           '<div class="asm-actions"><button type="button" class="sa-btn" data-x="no">Cancel</button>' +
           '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Send request</button></div>');
         m.el.addEventListener('click', function (e) {
           var b = e.target.closest('[data-x]'); if (!b) return;
           if (b.getAttribute('data-x') === 'yes') {
             var subject = $('[data-f="subject"]', m.el), body = $('[data-f="body"]', m.el);
             if (subject.value.trim().length < 4 || body.value.trim().length < 10) {
               App.toast(t('needDetail'), 'err'); return;
             }
             var tickets = store.get('supportTickets', []);
             tickets.push({ subject: subject.value.trim(), body: body.value.trim(), status: 'open', at: Date.now() });
             store.set('supportTickets', tickets); toast('supportSent');
           }
           m.close();
         });
         return true;
       }],
      [function (el, label) { return /^mark as solved$/i.test(label); },
       function () { store.set('supportSolved', Date.now()); toast('solved'); return true; }],
      [function (el, label) { return /^(attach|browse)$/i.test(label); },
       function () {
         pickFile('.png,.jpg,.jpeg,.pdf', function (f) {
           App.toast(t('attached') + ' ' + f.name);
         });
         return true;
       }],
      [function (el, label) { return /^send report$/i.test(label); },
       function () { var f = $('form'); if (f && f.__asmSubmit) f.__asmSubmit(); return true; }],
      /* mentor dashboard */
      [function (el, label) { return /^accept\b/i.test(label) && /MentorDash/.test(base); },
       function (el) {
         store.set('mentorRequest', { status: 'accepted', slot: txt(el), at: Date.now() });
         el.disabled = true; el.textContent = 'Accepted';
         toast('accepted'); return true;
       }],
      [function (el, label) { return /^decline$/i.test(label); },
       function (el) {
         App.confirm({ title: 'Decline this request?', danger: true, confirmLabel: 'Decline' })
           .then(function (yes) {
             if (!yes) return;
             store.set('mentorRequest', { status: 'declined', at: Date.now() });
             var panel = el.closest('section,.panel'); if (panel) panel.classList.add('asm-hidden');
             toast('declined');
           });
         return true;
       }],
      [function (el, label) { return /suggest other times/i.test(label); },
       function () { toast('sent'); return true; }],
      /* sign out (icon button + text buttons) */
      [function (el, label) { return /^(sign out|سائن آؤٹ)$/i.test(label); },
       function () { signOut(); return true; }],
      /* notifications bell */
      [function (el, label) { return /^notifications, \d+ unread$/i.test(label) || /^اطلاعات،/.test(label); },
       function () { go('Notifications'); return true; }],
      /* dead hash links: explain instead of jumping */
      [function (el) { return el.tagName === 'A' && /^#/.test(el.getAttribute('href') || ''); },
       function (el) {
         var href = el.getAttribute('href');
         if (/terms|privacy/i.test(href)) {
           App.modal('<h2>' + (href === '#terms' ? 'Terms' : 'Privacy') + '</h2>' +
             '<p>Mentors give guidance only. Admission and visas are never guaranteed. ' +
             'Payments are held until you confirm your session.</p>');
         } else if (!/Messages/.test(base)) toast('demo');
         return true;
       }]
    ];

    /* App.click (not document.addEventListener) so core removes this
       dispatcher when the route changes — it used to leak onto desktop
       screens after visiting a phone/Urdu screen. */
    App.click('button,a', function (el, ev) {
      if (!el || el.disabled) return;
      var label = (el.getAttribute('aria-label') || txt(el)).trim();
      for (var i = 0; i < rules.length; i++) {
        try {
          if (rules[i][0](el, label) && rules[i][1](el, label)) { ev.preventDefault(); return; }
        } catch (e) { if (window.console) console.error(page, e); return; }
      }
      /* Nothing dead: any other plain button acknowledges the tap.
         Pills/tabs/options/slots/stars/toggles are handled by core or
         the pattern handlers above. */
      if (el.tagName === 'BUTTON' && label &&
          !el.classList.contains('opt') && !el.classList.contains('ch') &&
          !el.classList.contains('pill') && !el.classList.contains('tab') &&
          !el.classList.contains('sa-slot') && !el.classList.contains('starbtn') &&
          !el.classList.contains('sa-toggle') && el.getAttribute('role') !== 'tab') {
        App.toast(t('demo'));
      }
    });

    /* Drawer backdrop closes the menu. */
    if (drawerBack) drawerBack.addEventListener('click', function () { setDrawer(false); });
  }

  App.page(PAGES, init);
})();

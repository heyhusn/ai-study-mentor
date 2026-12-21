/* AI Study Mentor - modules 04 (live session), 05 (AI agents), 06 (community).
   Added by Muse. Original design HTML/CSS untouched; this file only wires
   behaviour to the existing markup using the App core API (js/core.js).

   DEMO BEHAVIOURS (honest notes):
   - There is no backend yet. State lives in localStorage via App.store.
   - The "AI assistant" answers come from a small built-in keyword knowledge
     base below, not a real model. Mentor chat replies, the mentor joining
     RoomWaiting, and the RoomReconnecting recovery are simulated timers.
   - Camera/mic in the Lobby use real getUserMedia when the browser allows
     it, with a graceful fallback message when denied/unavailable. The live
     room itself is a simulated call (no WebRTC peer yet). */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var $, $$, store, toast;
  $ = A.$; $$ = A.$$; store = A.store; toast = A.toast;

  /* ---------- small helpers ---------- */
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function findBtn(label, root) {
    return $$('button,a', root).filter(function (b) { return txt(b) === label; })[0] || null;
  }
  function findBtnLike(re, root) {
    return $$('button,a', root).filter(function (b) { return re.test(txt(b)); })[0] || null;
  }
  function elWithText(re, sel, root) {
    return $$(sel || '*', root).filter(function (e) {
      return e.children.length === 0 && re.test(txt(e));
    })[0] || null;
  }
  /* Toggle a boolean in a stored {id:bool} map; returns the new value. */
  function toggleMap(key, id) {
    var m = store.get(key, {}) || {};
    m[id] = !m[id]; store.set(key, m); return m[id];
  }
  function mapVal(key, id) { var m = store.get(key, {}) || {}; return !!m[id]; }
  /* Single-select pill group (core only handles .opt/.ch, not .pill). */
  function pillSelect(btn) {
    var parent = btn.parentElement; if (!parent) return;
    $$('.pill', parent).forEach(function (p) {
      if (p.parentElement === parent) p.setAttribute('aria-pressed', String(p === btn));
    });
  }
  function hide(el) { if (el) el.classList.add('asm-hidden'); }
  function show(el) { if (el) el.classList.remove('asm-hidden'); }
  function redact(s) {
    return String(s)
      .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email hidden]')
      .replace(/(\+?\d[\d\s-]{7,}\d)/g, '[number hidden]');
  }
  function hasContact(s) {
    return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(s) || /(\+?\d[\d\s-]{7,}\d)/.test(s);
  }
  function initials(name) {
    return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0].toUpperCase(); }).join('') || 'You';
  }
  /* Replace the demo "SK" avatar initials with the saved user's initials. */
  function personaliseInitials() {
    var u = A.user(); if (!u || !u.name) return;
    $$('span,div').forEach(function (e) {
      if (e.children.length === 0 && txt(e) === 'SK') e.textContent = initials(u.name);
    });
  }
  /* Dead placeholder links (#src, #official, ...) get an honest demo toast. */
  function deadLinks() {
    A.click('a[href^="#"]', function (el, ev) {
      if (el.getAttribute('href') === '#sec') return; /* Guide anchors handled there */
      ev.preventDefault();
      toast('Demo link: this opens the official source page once the backend is connected.');
    });
  }
  function emptyNote(container, id, msg) {
    var n = document.getElementById(id);
    if (!n && container) {
      n = document.createElement('p');
      n.id = id; n.className = 'small muted'; n.textContent = msg;
      container.appendChild(n);
    }
    return n;
  }

  /* =====================================================================
     04 · LIVE SESSION
     ===================================================================== */
  var ROOM_PAGES = ['Room.html', 'RoomLeave.html', 'RoomReconnecting.html',
    'RoomRecording.html', 'RoomWaiting.html'];

  /* ---- Lobby: real device test via getUserMedia, graceful fallback ---- */
  A.page('Lobby.html', function () {
    personaliseInitials();
    var stream = null, muted = false, camOff = false;
    var micBtn = $('button[aria-label="Mute microphone"]');
    var camBtn = $('button[aria-label="Turn camera off"]');
    var previewLabel = elWithText(/Your camera preview/, 'span');
    var previewBox = previewLabel ? previewLabel.parentElement : null;
    var micChip = $('.mic-chip');
    var audioOnly = $('input[type="checkbox"]');
    var video = document.createElement('video');
    video.muted = true; video.autoplay = true; video.playsInline = true;
    video.setAttribute('aria-label', 'Your camera preview');
    video.style.cssText = 'width:100%;max-width:520px;aspect-ratio:16/10;object-fit:cover;' +
      'border-radius:12px;background:#000;display:none';
    if (previewBox) previewBox.insertBefore(video, previewBox.firstChild);

    function setChip(msg) {
      if (!micChip) return;
      var spans = $$('span', micChip).filter(function (s) { return s.children.length === 0 && txt(s); });
      var last = spans[spans.length - 1];
      if (last) last.textContent = msg; else micChip.appendChild(document.createTextNode(msg));
    }
    function applyTracks() {
      if (!stream) return;
      stream.getAudioTracks().forEach(function (t) { t.enabled = !muted; });
      stream.getVideoTracks().forEach(function (t) { t.enabled = !camOff; });
      video.style.display = camOff ? 'none' : 'block';
      if (previewLabel) previewLabel.textContent = camOff
        ? 'Camera is off' : 'Your camera preview (live)';
      setChip(muted ? 'Microphone muted' : 'Mic working');
    }
    function startDevices(announce) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (previewLabel) previewLabel.textContent =
          'Camera preview unavailable in this browser - you can still join.';
        setChip('Mic test unavailable');
        if (announce) toast('Camera/mic test is not available in this browser. You can still join the session.', 'err');
        return Promise.resolve(false);
      }
      return navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(function (s) {
          stream = s; video.srcObject = s; applyTracks();
          if (announce) toast('Camera and microphone are working.', 'ok');
          return true;
        })
        .catch(function () {
          if (previewLabel) previewLabel.textContent =
            'Camera blocked or not found - check browser permission, or join with audio only.';
          setChip('Mic not available');
          if (announce) toast('We could not access your camera/microphone. Check the browser permission, or join with audio only.', 'err');
          return false;
        });
    }
    /* Device-check page: try the real devices straight away. */
    startDevices(false);

    if (micBtn) micBtn.addEventListener('click', function () {
      muted = !muted; micBtn.setAttribute('aria-pressed', String(muted));
      if (!stream && !muted) startDevices(true); else applyTracks();
      toast(muted ? 'Microphone muted.' : 'Microphone on.');
    });
    if (camBtn) camBtn.addEventListener('click', function () {
      camOff = !camOff; camBtn.setAttribute('aria-pressed', String(camOff));
      if (!stream && !camOff) startDevices(true); else applyTracks();
      if (previewLabel && !stream) previewLabel.textContent = camOff
        ? 'Camera is off' : 'Your camera preview';
      toast(camOff ? 'Camera off.' : 'Camera on.');
    });
    if (audioOnly) audioOnly.addEventListener('change', function () {
      if (audioOnly.checked && !camOff && camBtn) camBtn.click();
      toast(audioOnly.checked ? 'You will join with audio only.' : 'Video will be on when you join.');
    });
    ['mic', 'cam', 'spk'].forEach(function (id) {
      var sel = document.getElementById(id); if (!sel) return;
      var prefs = store.get('devicePrefs', {}) || {};
      if (prefs[id]) sel.value = prefs[id];
      sel.addEventListener('change', function () {
        prefs[id] = sel.value; store.set('devicePrefs', prefs);
        toast('Device updated: ' + sel.value, 'ok');
        if (id !== 'spk' && stream) startDevices(false);
      });
    });

    var join = findBtn('Join session');
    if (join) join.addEventListener('click', function (ev) {
      ev.preventDefault();
      var booking = store.get('booking', {}) || {};
      booking.mentor = booking.mentor || 'Ayesha M.';
      booking.status = 'live'; booking.joinedAt = new Date().toISOString();
      store.set('booking', booking);
      store.set('sessionPrefs', { muted: muted, cameraOff: camOff,
        audioOnly: !!(audioOnly && audioOnly.checked) });
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      /* Markup says "Ayesha is in the room", so join goes straight to Room.
         RoomWaiting is used when the mentor has not joined yet. */
      A.go('04-live-session/Room.html');
    });
  });

  /* ---- Shared room behaviour (Room + its state variants) ---- */
  function roomCommon() {
    personaliseInitials();
    var prefs = store.get('sessionPrefs', {}) || {};
    var micBtn = $('button[aria-label="Mute microphone"]');
    var camBtn = $('button[aria-label="Turn camera off"]');
    var audioBtn = $('button[aria-label="Audio only"]');
    var shareBtn = $('button[aria-label="Share screen"]');
    var chatBtn = $('button[aria-label="Chat"]');
    var leaveBtn = $('button[aria-label="Leave session"]');
    var selfTile = $('.self-tile');
    var chatPanel = $('.room-chat');

    function setPressed(btn, on) { if (btn) btn.setAttribute('aria-pressed', String(!!on)); }
    function applyCam(off) {
      setPressed(camBtn, off);
      if (selfTile) {
        selfTile.style.opacity = off ? '0.45' : '';
        var tag = $('.asm-cam-off', selfTile);
        if (off && !tag) {
          tag = document.createElement('span'); tag.className = 'asm-cam-off';
          tag.textContent = 'Camera off';
          tag.style.cssText = 'position:absolute;top:8px;left:8px;font-size:12px;font-weight:600;' +
            'background:rgba(0,0,0,.55);padding:2px 8px;border-radius:999px';
          selfTile.appendChild(tag);
        } else if (!off && tag) tag.remove();
      }
    }
    if (prefs.muted) setPressed(micBtn, true);
    if (prefs.cameraOff || prefs.audioOnly) applyCam(true);
    if (prefs.audioOnly) setPressed(audioBtn, true);

    if (micBtn) micBtn.addEventListener('click', function () {
      var on = micBtn.getAttribute('aria-pressed') !== 'true';
      setPressed(micBtn, on); prefs.muted = on; store.set('sessionPrefs', prefs);
      toast(on ? 'You are muted.' : 'Microphone on.');
    });
    if (camBtn) camBtn.addEventListener('click', function () {
      var off = camBtn.getAttribute('aria-pressed') !== 'true';
      applyCam(off); prefs.cameraOff = off; store.set('sessionPrefs', prefs);
      toast(off ? 'Camera off.' : 'Camera on.');
    });
    if (audioBtn) audioBtn.addEventListener('click', function () {
      var on = audioBtn.getAttribute('aria-pressed') !== 'true';
      setPressed(audioBtn, on); prefs.audioOnly = on; store.set('sessionPrefs', prefs);
      if (on) applyCam(true);
      toast(on ? 'Audio-only mode on - video paused to save data.' : 'Audio-only mode off.');
    });
    if (shareBtn) shareBtn.addEventListener('click', function () {
      if (shareBtn.getAttribute('aria-pressed') === 'true') {
        setPressed(shareBtn, false); toast('Screen sharing stopped.'); return;
      }
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia({ video: true }).then(function (s) {
          setPressed(shareBtn, true); toast('You are sharing your screen.', 'ok');
          s.getVideoTracks().forEach(function (t) {
            t.addEventListener('ended', function () { setPressed(shareBtn, false); });
          });
          shareBtn.addEventListener('click', function stop() {
            s.getTracks().forEach(function (t) { t.stop(); });
            shareBtn.removeEventListener('click', stop);
          });
        }).catch(function () { toast('Screen sharing was cancelled or blocked.', 'err'); });
      } else {
        setPressed(shareBtn, true);
        toast('Demo: screen sharing starts here once the live-call backend is connected.');
      }
    });
    function setChat(open) {
      if (!chatPanel) return;
      chatPanel.setAttribute('data-open', String(open));
      chatPanel.style.display = open ? 'flex' : 'none';
      setPressed(chatBtn, open);
    }
    if (chatBtn) chatBtn.addEventListener('click', function () {
      setChat(chatBtn.getAttribute('aria-pressed') !== 'true');
    });
    var closeChat = $('button[aria-label="Close chat"]');
    if (closeChat) closeChat.addEventListener('click', function () { setChat(false); });

    if (leaveBtn) leaveBtn.addEventListener('click', function () {
      if (A.pageName === 'RoomLeave.html') return; /* confirm dialog already open */
      A.go('04-live-session/RoomLeave.html');
    });

    var tech = findBtn('Technical problem?');
    if (tech) tech.addEventListener('click', function () {
      var m = A.modal('<h2>Technical problem?</h2>' +
        '<p>Your session time is protected while we reconnect. ' +
        'If the call drops, you can rejoin from your booking page.</p>' +
        '<div class="asm-actions">' +
        '<button type="button" class="sa-btn" data-x="check">Check connection</button>' +
        '<button type="button" class="sa-btn" data-x="reconnect">Reconnect</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="close">Back to call</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        var x = b.getAttribute('data-x'); m.close();
        if (x === 'check') toast('Connection looks good enough for video.', 'ok');
        if (x === 'reconnect') A.go('04-live-session/RoomReconnecting.html');
      });
    });

    /* Session timer: counts up from the time shown in the header.
       Paused on RoomReconnecting, as that screen promises. */
    var timerEl = $$('.kbd .sc-interp, .kbd').filter(function (e) {
      return /\d+:\d{2}\s*\/\s*\d+:\d{2}/.test(txt(e));
    })[0];
    if (timerEl && A.pageName !== 'RoomReconnecting.html' && A.pageName !== 'RoomWaiting.html') {
      var m0 = txt(timerEl).match(/(\d+):(\d{2})\s*\/\s*(\d+):(\d{2})/);
      if (m0) {
        var secs = (+m0[1]) * 60 + (+m0[2]);
        var total = (+m0[3]) * 60 + (+m0[4]);
        setInterval(function () {
          if (secs < total) secs++;
          var mm = Math.floor(secs / 60), ss = secs % 60;
          timerEl.textContent = mm + ':' + (ss < 10 ? '0' : '') + ss + ' / ' +
            Math.floor(total / 60) + ':00';
          if (secs === total) toast('Your 60 minutes are up. You can wrap up and leave when ready.');
        }, 1000);
      }
    }

    /* In-session chat with simulated mentor replies (demo). */
    var input = document.getElementById('rc');
    var sendBtn = chatPanel ? $('button[aria-label="Send"]', chatPanel) : null;
    var firstBubble = chatPanel ? $('.bubble', chatPanel) : null;
    var msgBox = firstBubble ? firstBubble.parentElement : null;
    var replies = [
      'Good question - let me note that down for your summary.',
      'Yes, that is exactly the right order to do it in.',
      'I will add the official link for that in the chat.',
      'That depends on the university, so check the programme page too.'
    ];
    var replyIx = 0;
    function addBubble(text, mine) {
      if (!msgBox) return null;
      var d = document.createElement('div');
      d.className = 'bubble ' + (mine ? 'bubble-me' : 'bubble-them');
      d.style.cssText = 'font-size:14px;line-height:21px';
      d.textContent = text; msgBox.appendChild(d);
      d.scrollIntoView({ block: 'nearest' });
      return d;
    }
    function sendChat() {
      if (!input) return;
      var v = input.value.trim(); if (!v) return;
      var clean = redact(v);
      addBubble(clean, true); input.value = '';
      if (clean !== v) toast('Contact details were hidden automatically, as promised.');
      setTimeout(function () {
        addBubble(replies[replyIx++ % replies.length], false);
      }, 1100);
    }
    if (sendBtn) sendBtn.addEventListener('click', sendChat);
    if (input) input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
    });
    deadLinks();
  }
  A.page(ROOM_PAGES, roomCommon);

  /* RoomWaiting: simulated mentor join countdown -> Room. */
  A.page('RoomWaiting.html', function () {
    var head = elWithText(/Waiting for .* to join/, 'h1,h2,strong,div,span,p');
    var note = document.createElement('p');
    note.className = 'small'; note.style.cssText = 'margin:8px 0 0;font-weight:600';
    if (head && head.parentElement) head.parentElement.appendChild(note);
    var left = 8;
    note.textContent = 'Demo: Ayesha joins in ' + left + ' seconds…';
    var iv = setInterval(function () {
      left--;
      if (left > 0) { note.textContent = 'Demo: Ayesha joins in ' + left + ' seconds…'; return; }
      clearInterval(iv);
      note.textContent = 'Ayesha has joined.';
      toast('Ayesha has joined the session.', 'ok');
      setTimeout(function () { A.go('04-live-session/Room.html'); }, 700);
    }, 1000);
  });

  /* RoomReconnecting: simulated auto-reconnect countdown -> Room. */
  A.page('RoomReconnecting.html', function () {
    var head = elWithText(/^Reconnecting/, 'h1,h2,strong,div,span,p');
    var note = document.createElement('p');
    note.className = 'small'; note.style.cssText = 'margin:8px 0 0;font-weight:600';
    if (head && head.parentElement) head.parentElement.appendChild(note);
    var left = 6, done = false;
    function finish(audioOnly) {
      if (done) return; done = true; clearInterval(iv);
      if (audioOnly) {
        var p = store.get('sessionPrefs', {}) || {};
        p.audioOnly = true; p.cameraOff = true; store.set('sessionPrefs', p);
      }
      note.textContent = 'Reconnected.';
      toast('Reconnected - your session clock was paused, no time lost.', 'ok');
      setTimeout(function () { A.go('04-live-session/Room.html'); }, 700);
    }
    note.textContent = 'Demo: reconnecting in ' + left + ' seconds…';
    var iv = setInterval(function () {
      left--;
      if (left > 0) note.textContent = 'Demo: reconnecting in ' + left + ' seconds…';
      else finish(false);
    }, 1000);
    var audioBtn = findBtn('Try audio only');
    if (audioBtn) audioBtn.addEventListener('click', function () { finish(true); });
  });

  /* RoomRecording: AI-notes consent + recording indicator toggle. */
  function recordingIndicator() {
    if ($('.asm-rec-indicator')) return;
    var live = elWithText(/^Live$/, 'span');
    var host = live ? live.parentElement.parentElement : null;
    if (!host) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sa-btn sa-btn-sm asm-rec-indicator';
    btn.style.cssText = 'background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.16);color:#f5f7fa';
    var on = store.get('recordingOn', true);
    function paint() {
      btn.innerHTML = '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;' +
        'background:' + (on ? '#e5484d' : '#8b95a5') + ';margin-inline-end:7px"></span>' +
        (on ? 'AI notes recording - tap to pause' : 'AI notes paused - tap to resume');
      btn.setAttribute('aria-pressed', String(on));
    }
    paint();
    btn.addEventListener('click', function () {
      on = !on; store.set('recordingOn', on); paint();
      toast(on ? 'AI session notes resumed.' : 'AI session notes paused. Nothing is being recorded now.');
    });
    host.appendChild(btn);
  }
  A.page('RoomRecording.html', function () {
    var allow = findBtn('Allow recording');
    var notNow = findBtn('Not now');
    var back = $('.modal-back');
    function dismiss() { hide(back); }
    if (allow) allow.addEventListener('click', function () {
      store.set('recordingConsent', true); store.set('recordingOn', true);
      dismiss(); recordingIndicator();
      toast('Recording on for AI notes. The recording is deleted once your summary is ready.', 'ok');
    });
    if (notNow) notNow.addEventListener('click', function () {
      store.set('recordingConsent', false); dismiss();
      toast('No problem - the call carries on without AI notes.');
    });
  });
  A.page('Room.html', function () {
    if (store.get('recordingConsent', false)) recordingIndicator();
  });

  /* RoomLeave: confirm choices. */
  A.page('RoomLeave.html', function () {
    var stay = findBtn('Stay in the call');
    if (stay) stay.addEventListener('click', function () { A.go('04-live-session/Room.html'); });
    var end = findBtnLike(/End the session/, document);
    if (end) end.addEventListener('click', function () {
      var b = store.get('booking', {}) || {};
      b.status = 'completed'; b.endedAt = new Date().toISOString();
      store.set('booking', b);
    });
    var later = findBtnLike(/Leave for now/, document);
    if (later) later.addEventListener('click', function () {
      var b = store.get('booking', {}) || {};
      b.status = 'live'; store.set('booking', b);
      toast('You can rejoin from your booking page until 22:00 PKT.');
    });
  });

  /* AfterSession: rating, tags, feedback submit, book again, deliverables. */
  A.page('AfterSession.html', function () {
    personaliseInitials();
    var stars = $$('.starbtn');
    var ratingLabel = elWithText(/of 5/, 'span,div,p');
    var words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
    var saved = store.get('sessionFeedback', null);
    var rating = saved && saved.rating ? saved.rating : 5;
    function paintStars() {
      stars.forEach(function (s, i) {
        var on = i < rating;
        s.setAttribute('data-on', String(on));
        s.setAttribute('aria-checked', String(on));
        s.style.opacity = on ? '1' : '0.35';
      });
      if (ratingLabel) ratingLabel.textContent = rating + ' of 5 · ' + words[rating];
    }
    stars.forEach(function (s, i) {
      s.addEventListener('click', function () { rating = i + 1; paintStars(); });
    });
    paintStars();

    var tags = $$('.pill');
    tags.forEach(function (p) {
      if (saved && saved.tags && saved.tags.indexOf(txt(p)) !== -1)
        p.setAttribute('aria-pressed', 'true');
      p.addEventListener('click', function () {
        p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true'));
      });
    });
    var review = document.getElementById('rv');
    if (review && saved && saved.review) review.value = saved.review;

    var outcome = (saved && saved.outcome) || 'well';
    $$('[role="tab"]').forEach(function (t) {
      t.addEventListener('click', function () {
        outcome = /wrong/i.test(txt(t)) ? 'wrong' : 'well';
        if (review) review.placeholder = outcome === 'wrong'
          ? 'Tell us what went wrong - our team reads every report.'
          : 'What helped you most?';
        if (outcome === 'wrong')
          toast('Sorry it went wrong. Tell us below; you can also open a dispute from your booking.');
      });
    });

    var confirmLink = findBtnLike(/Confirm session and release payment/);
    /* Book-again + deliverables actions (not in the static markup). */
    if (confirmLink && confirmLink.parentElement) {
      var row = document.createElement('div');
      row.className = 'row'; row.style.cssText = 'gap:10px;flex-wrap:wrap;margin-top:10px';
      row.innerHTML =
        '<button type="button" class="sa-btn" data-asm="book-again">Book again</button>' +
        '<button type="button" class="sa-btn sa-btn-ghost" data-asm="deliverables">View deliverables</button>';
      confirmLink.parentElement.appendChild(row);
      row.addEventListener('click', function (e) {
        var b = e.target.closest('[data-asm]'); if (!b) return;
        if (b.getAttribute('data-asm') === 'book-again') A.go('02-find-book/Main.html');
        else A.go('13-mentor-business/Deliverable.html');
      });
    }
    if (confirmLink) confirmLink.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (!rating) { toast('Please pick a star rating first.', 'err'); return; }
      var feedback = {
        rating: rating, outcome: outcome,
        tags: tags.filter(function (p) {
          return p.getAttribute('aria-pressed') === 'true';
        }).map(txt),
        review: review ? review.value.trim() : '',
        at: new Date().toISOString()
      };
      store.set('sessionFeedback', feedback);
      var b = store.get('booking', {}) || {};
      b.status = 'completed'; store.set('booking', b);
      var pay = store.get('payment', {}) || {};
      pay.status = outcome === 'wrong' ? 'held-dispute' : 'released';
      store.set('payment', pay);
      toast(outcome === 'wrong'
        ? 'Feedback saved. Payment stays held while our team reviews.'
        : 'Thanks! Session confirmed and payment released to Ayesha.', 'ok');
      setTimeout(function () { A.go('03-bookings-messages/Bookings.html'); }, 900);
    });
  });

  /* =====================================================================
     05 · AI AGENTS
     ===================================================================== */

  /* ---- Assistant (incl. Guardrail + Limit variants) ---- */
  /* DEMO knowledge base: keyword-matched canned answers, not a real model. */
  var KB = [
    { k: ['fake', 'forged', 'forge', 'edited transcript', 'fake document', 'bribe'],
      a: "I can't help with fake or edited documents - that can get your application and visa refused and banned. What I can do is walk you through the real documents you need and how to get certified copies and translations done properly." },
    { k: ['will i get', 'chances', 'odds', 'predict', 'guarantee', 'sure visa', 'visa milega'],
      a: "I can't predict visa or admission decisions - only the embassy and the university decide, and nobody can honestly promise an outcome. I can check the official requirements against your profile, and a mentor who applied with a similar profile can tell you how it went for them." },
    { k: ['blocked account', 'how much money', 'show for the visa', 'proof of funds', 'sperrkonto'],
      a: 'For Germany you usually show living-cost money through a blocked account; the required yearly amount changes, so check the current figure on the German Missions in Pakistan / Federal Foreign Office page before transferring. Start early - some providers take a couple of weeks to confirm. For the UK it is a maintenance amount held for 28 days, and for Australia you show funds for tuition, travel and living costs.' },
    { k: ['germany', 'german', 'uni-assist', 'daad'],
      a: 'Germany: many public universities charge little or no tuition, but you still need living-cost proof (blocked account), health insurance and a visa appointment booked early. Applications often go through uni-assist or the university portal, and many winter-semester deadlines fall around 15 July. Check each programme page on daad.de and the university site for exact requirements.' },
    { k: ['uk', 'united kingdom', 'london', 'england', 'chevening'],
      a: 'UK: most Master\'s courses run one year. You normally need an offer, CAS, tuition deposit, maintenance funds held for 28 days, and a student visa application. Scholarships like Chevening and Commonwealth need work experience and open months ahead, so plan early.' },
    { k: ['australia', 'sydney', 'melbourne'],
      a: 'Australia: you apply to the university (or via an authorised agent), get a CoE after accepting and paying the first instalment, arrange OSHC health cover, then apply for the student visa with proof of funds and English scores. Check the official Home Affairs page for current visa rules.' },
    { k: ['ielts', 'toefl', 'english test', '6.5', 'band'],
      a: 'IELTS 6.5 overall is enough for many English-taught Master\'s programmes, but some ask for 7.0 or a minimum per band - always check the programme page. Book your test early enough to allow one retake before application deadlines.' },
    { k: ['visa', 'embassy', 'appointment'],
      a: 'Student visa basics: admission letter first, then proof of funds, health insurance, passport, photos and the embassy checklist for your country. Book the appointment as soon as you are admitted - waiting times in Pakistan can be long. Bring originals plus copies.' },
    { k: ['document', 'transcript', 'certificate', 'attestation', 'hec', 'translation'],
      a: "You'll usually need: degree certificate and full transcript, certified copies (plus translations if not in English/German), a language certificate, passport copy, CV and often a motivation letter. Requirements differ by university, so confirm on each programme page before uploading." },
    { k: ['deadline', 'when to apply', 'intake', 'october 2027', 'winter'],
      a: 'For an October/winter start, work backwards: shortlist and IELTS the year before, documents ready by spring, applications submitted before the summer deadlines (many German ones are around 15 July), then blocked account/visa in late summer. Your checklist page turns this into dated steps.' },
    { k: ['budget', 'cost', 'expensive', 'afford', 'fees', 'tuition'],
      a: 'Rough planning: Germany is usually cheapest on tuition but needs blocked-account living money; the UK is one year but higher tuition; Australia sits in between with higher living costs in big cities. Tell me your total budget and country, or book a mentor to sanity-check real numbers for your case.' },
    { k: ['scholarship', 'funding', 'fully funded'],
      a: 'Start with DAAD and Deutschlandstipendium for Germany, Chevening and Commonwealth for the UK, and university merit discounts everywhere. Deadlines are early and eligibility is strict - the Scholarships page here matches options to your profile, but always confirm on the official page.' },
    { k: ['housing', 'accommodation', 'dorm', 'flat', 'rent', 'hostel'],
      a: 'Apply for student dorms as soon as you are admitted - they fill fast. Shared flats (WG in Germany) are the common alternative. Never pay a deposit before a signed contract; rental scams target students abroad. The Housing page can search partner listings by city and budget.' },
    { k: ['cgpa', 'gpa', 'grades', '2.8', '3.0'],
      a: 'A CGPA around 3.0 can still work for many programmes - universities also look at your modules, grade conversion, IELTS and experience. The Admits & rejects board shows anonymous Pakistani profiles so you can compare realistically.' },
    { k: ['professor', 'phd', 'supervisor', 'research'],
      a: 'For research degrees, shortlist professors whose recent papers match your interest, then write a short, specific email mentioning one paper and your own project. The Professor finder here drafts that email - you review and send it yourself.' },
    { k: ['job', 'work part', 'part-time', 'earn'],
      a: 'Student work rules differ by country and visa type (hours per week, term vs holidays). Check the official rules for your country before relying on part-time income in your budget - it rarely covers full living costs in the first months.' },
    { k: ['sop', 'motivation letter', 'statement of purpose', 'cv'],
      a: 'A strong motivation letter is specific: why this programme, which modules/labs, what your background adds, and your plan after graduating. Tailor it per university - generic letters are easy to spot. A mentor can review a draft with you in a session.' }
  ];
  function assistantAnswer(q) {
    var s = ' ' + q.toLowerCase() + ' ';
    for (var i = 0; i < KB.length; i++) {
      for (var j = 0; j < KB[i].k.length; j++) {
        if (s.indexOf(KB[i].k[j]) !== -1) return KB[i].a;
      }
    }
    return 'Good question. In this demo I can help most with Germany/UK/Australia routes, visas, IELTS, documents, deadlines, budget, scholarships and housing - try asking about one of those. For your exact case, booking a mentor who has done it is the surest next step.';
  }

  A.page(['Assistant.html', 'AssistantGuardrail.html', 'AssistantLimit.html'], function () {
    var LIMIT = 20;
    var today = new Date().toDateString();
    var state = store.get('assistant', null);
    if (!state || state.date !== today) {
      /* First visit matches the design: 12 of 20 left (8 used);
         the Limit screen starts at the cap. */
      state = { date: today, used: A.pageName === 'AssistantLimit.html' ? LIMIT : 8 };
      store.set('assistant', state);
    }
    var input = document.getElementById('ask');
    var sendBtn = $('button[aria-label="Send"]');
    var firstBubble = $('.bubble-me') || $('.bubble');
    var msgBox = firstBubble ? firstBubble.parentElement : null;
    var counterEl = elWithText(/of 20 questions left/, 'span,div,p,strong');
    var bar = $('.bar > span') || $('.bar span');

    function paintCounter() {
      var left = Math.max(0, LIMIT - state.used);
      if (counterEl) counterEl.textContent = left + ' of ' + LIMIT + ' questions left';
      if (bar) bar.style.width = Math.round(left / LIMIT * 100) + '%';
      var capped = state.used >= LIMIT;
      if (input) {
        input.disabled = capped;
        input.placeholder = capped
          ? 'Daily limit reached · back at midnight'
          : 'Ask about programmes, documents, visas or money';
      }
      if (sendBtn) sendBtn.disabled = capped;
      $$('.pill').forEach(function (p) { p.disabled = capped; });
      return capped;
    }
    function addBubble(text, mine) {
      if (!msgBox) return null;
      var d = document.createElement('div');
      d.className = 'bubble ' + (mine ? 'bubble-me' : 'bubble-them');
      if (!mine) d.style.maxWidth = 'none';
      d.textContent = text; msgBox.appendChild(d);
      d.scrollIntoView({ block: 'nearest' });
      return d;
    }
    function ask(q) {
      q = String(q || '').trim(); if (!q) return;
      if (state.used >= LIMIT) {
        toast('You have used today\'s ' + LIMIT + ' questions. They reset at midnight PKT.', 'err');
        if (A.pageName !== 'AssistantLimit.html')
          setTimeout(function () { A.go('05-ai-agents/AssistantLimit.html'); }, 600);
        return;
      }
      state.used++; store.set('assistant', state);
      addBubble(q, true);
      if (input) input.value = '';
      var typing = addBubble('Checking verified sources… (demo answer)', false);
      setTimeout(function () {
        if (typing) typing.textContent = assistantAnswer(q);
        if (typing) typing.scrollIntoView({ block: 'nearest' });
        var capped = paintCounter();
        if (capped && A.pageName !== 'AssistantLimit.html') {
          toast('That was today\'s last question - limit reached.', 'err');
          setTimeout(function () { A.go('05-ai-agents/AssistantLimit.html'); }, 1600);
        }
      }, 750);
      paintCounter();
    }
    if (sendBtn) sendBtn.addEventListener('click', function () { ask(input && input.value); });
    if (input) input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); ask(input.value); }
    });
    $$('.pill').forEach(function (p) {
      p.addEventListener('click', function () { ask(txt(p)); });
    });

    var newChat = findBtn('New chat');
    if (newChat) newChat.addEventListener('click', function () {
      if (msgBox) {
        $$('.bubble', msgBox).forEach(function (b) { b.remove(); });
        addBubble('New chat started. Ask me about programmes, documents, visas or money. ' +
          '(Demo assistant - answers come from a built-in knowledge base.)', false);
      }
      toast('New chat started. Your daily question count stays the same.');
    });

    var addBtn = findBtn('Add to my checklist');
    if (addBtn) {
      if (mapVal('checklist', 'assistant-documents')) {
        addBtn.textContent = 'Added to checklist'; addBtn.disabled = true;
      }
      addBtn.addEventListener('click', function () {
        var c = store.get('checklist', {}) || {};
        c['assistant-documents'] = true; store.set('checklist', c);
        addBtn.textContent = 'Added to checklist'; addBtn.disabled = true;
        toast('Added to your checklist.', 'ok');
      });
    }
    var report = findBtn('Report');
    if (report) report.addEventListener('click', function () {
      var m = A.modal('<h2>Report wrong information</h2>' +
        '<p>Our team checks reports against the official source.</p>' +
        '<textarea class="ctl" id="asm-report" rows="3" placeholder="What looks wrong?"></textarea>' +
        '<div class="asm-actions" style="margin-top:14px">' +
        '<button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Send report</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'yes') {
          var v = ($('#asm-report', m.el) || {}).value || '';
          if (v.trim().length < 5) { toast('Please add a short detail first.', 'err'); return; }
          var reps = store.get('assistantReports', []) || [];
          reps.push({ text: v.trim(), at: new Date().toISOString() });
          store.set('assistantReports', reps);
          toast('Report sent. Thank you.', 'ok');
        }
        m.close();
      });
    });

    /* Reset option (demo): visible on the Limit screen. */
    if (A.pageName === 'AssistantLimit.html' && input && input.parentElement) {
      var reset = document.createElement('button');
      reset.type = 'button'; reset.className = 'sa-btn sa-btn-sm';
      reset.textContent = 'Reset demo counter';
      reset.style.marginTop = '8px';
      reset.addEventListener('click', function () {
        store.set('assistant', { date: today, used: 0 });
        toast('Demo counter reset.', 'ok');
        A.go('05-ai-agents/Assistant.html');
      });
      input.parentElement.parentElement.appendChild(reset);
    }
    paintCounter();
    deadLinks();
  });

  /* ---- Checklist + ChecklistReport ---- */
  A.page(['Checklist.html', 'ChecklistReport.html'], function () {
    var boxes = $$('input[type="checkbox"][aria-label]');
    var saved = store.get('checklist', null);
    if (!saved) {
      saved = {};
      boxes.forEach(function (b) { saved[b.getAttribute('aria-label')] = b.checked; });
      store.set('checklist', saved);
    }
    var progressEl = elWithText(/steps done/, 'span,strong,div,p');
    var bar = $('.bar > span') || $('.bar span');
    function paintItem(box) {
      var row = box.parentElement; if (!row) return;
      var title = $('.cl-body .stack > span', row) || $('.cl-body span', row);
      if (title) {
        title.style.textDecoration = box.checked ? 'line-through' : '';
        title.style.color = box.checked ? 'var(--ink-muted)' : '';
      }
    }
    function paintProgress() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (progressEl) progressEl.textContent = done + ' of ' + boxes.length + ' steps done';
      if (bar && boxes.length) bar.style.width = Math.round(done / boxes.length * 100) + '%';
      $$('section.panel').forEach(function (sec) {
        var bs = $$('input[type="checkbox"][aria-label]', sec);
        if (!bs.length) return;
        var countEl = $$('.kbd .sc-interp, .kbd', sec).filter(function (e) {
          return /^\d+\s*\/\s*\d+$/.test(txt(e));
        })[0];
        if (countEl) countEl.textContent =
          bs.filter(function (b) { return b.checked; }).length + ' / ' + bs.length;
      });
      return done;
    }
    boxes.forEach(function (b) {
      var id = b.getAttribute('aria-label');
      if (Object.prototype.hasOwnProperty.call(saved, id)) b.checked = !!saved[id];
      paintItem(b);
      b.addEventListener('change', function () {
        saved[id] = b.checked; store.set('checklist', saved);
        paintItem(b);
        var done = paintProgress();
        toast(b.checked
          ? 'Done: ' + id + ' (' + done + '/' + boxes.length + ')'
          : 'Reopened: ' + id);
      });
    });
    paintProgress();

    var upd = findBtn('Update for new plans');
    if (upd) upd.addEventListener('click', function () {
      A.go('01-sign-up-onboarding/Onboarding.html');
    });
    var share = findBtn('Share with my mentor');
    if (share) share.addEventListener('click', function () {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      store.set('checklistSharedAt', new Date().toISOString());
      var m = A.modal('<h2>Share with my mentor</h2><p>Your mentor will see your roadmap ' +
        'progress (' + done + ' of ' + boxes.length + ' steps done) before your session. ' +
        'Nothing else from your account is shared.</p>' +
        '<div class="asm-actions"><button type="button" class="sa-btn sa-btn-primary" data-x="ok">Shared</button></div>');
      m.el.addEventListener('click', function (e) {
        if (e.target.closest('[data-x]')) { m.close(); toast('Checklist shared with your mentor.', 'ok'); }
      });
    });
    var exp = findBtn('Export PDF');
    if (exp) exp.addEventListener('click', function () {
      toast('Opening print view - choose "Save as PDF".');
      setTimeout(function () { window.print(); }, 350);
    });

    if (A.pageName === 'Checklist.html') {
      var rep = findBtn('Report wrong info');
      if (rep) rep.addEventListener('click', function () {
        A.go('05-ai-agents/ChecklistReport.html');
      });
    } else {
      /* Report modal form */
      var form = $('form.modal');
      if (form) form.setAttribute('data-handled', '1');
      function back() { A.go('05-ai-agents/Checklist.html'); }
      var cancel = findBtn('Cancel', form || document);
      if (cancel) cancel.addEventListener('click', back);
      var closeX = $('.modal-x');
      if (closeX) closeX.addEventListener('click', back);
      var send = findBtn('Send report', form || document);
      function submitReport() {
        var step = document.getElementById('rs');
        var detail = document.getElementById('rd');
        var link = document.getElementById('rl');
        var radio = $('input[name="w"]:checked');
        if (!radio) { toast('Please choose what is wrong.', 'err'); return; }
        if (link && link.value.trim() && !/^https?:\/\//i.test(link.value.trim())) {
          A.fieldError(link, 'Please paste a full link starting with https://');
          return;
        }
        if (detail && detail.value.trim().length < 5) {
          A.fieldError(detail, 'Please add a short detail so we can check it.');
          return;
        }
        var reps = store.get('checklistReports', []) || [];
        reps.push({ step: step ? step.value : '', kind: txt(radio.parentElement),
          detail: detail ? detail.value.trim() : '',
          link: link ? link.value.trim() : '', at: new Date().toISOString() });
        store.set('checklistReports', reps);
        toast('Report sent. Our team checks it against the official source.', 'ok');
        setTimeout(back, 800);
      }
      if (send) send.addEventListener('click', submitReport);
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault(); submitReport();
      });
    }
    deadLinks();
  });

  /* ---- Housing + HousingRequest ---- */
  A.page(['Housing.html', 'HousingRequest.html'], function () {
    var cards = $$('article').filter(function (c) {
      return /Request a room/.test(txt(c));
    });
    var form = $('form.panel');
    if (form) form.setAttribute('data-handled', '1');
    var city = document.getElementById('ci');
    var near = document.getElementById('ca');
    var budget = document.getElementById('bu');
    var typeFilter = 'All';

    function cardTitle(c) {
      var s = $$('strong', c)[0]; return txt(s) || txt(c).slice(0, 40);
    }
    function cardPrice(c) {
      var m = txt(c).match(/€\s*([\d,]+)/);
      return m ? parseInt(m[1].replace(/,/g, ''), 10) : 0;
    }
    function cardType(c) {
      var t = txt(c);
      if (/Student dorm/i.test(t)) return 'Dorms';
      if (/Shared flat/i.test(t)) return 'Shared flats';
      if (/Studio/i.test(t)) return 'Studios';
      return 'Other';
    }
    function applyFilters(announce) {
      var max = budget ? parseInt((budget.value.match(/\d+/) || [99999])[0], 10) : 99999;
      var q = near ? near.value.trim().toLowerCase() : '';
      /* The demo listings are all in Berlin; other cities honestly show none. */
      var cityOk = !city || /berlin/i.test(city.value);
      var shown = 0;
      cards.forEach(function (c) {
        var ok = cityOk &&
          (typeFilter === 'All' || cardType(c) === typeFilter) &&
          cardPrice(c) <= max &&
          (!q || txt(c).toLowerCase().indexOf(q.split(',')[0].trim()) !== -1 ||
            /tu berlin|charlottenburg|campus/i.test(q));
        c.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      var note = emptyNote(cards[0] && cards[0].parentElement, 'asm-housing-empty',
        'No listings match those filters yet. Try a higher budget or another area.');
      if (note) note.classList.toggle('asm-hidden', shown > 0);
      if (announce) toast(shown
        ? shown + ' place' + (shown === 1 ? '' : 's') + ' match your search.'
        : 'No places match - try widening the budget or area.', shown ? 'ok' : 'err');
      return shown;
    }
    $$('.pill').forEach(function (p) {
      if (!/^(All|Dorms|Shared flats|Studios)$/.test(txt(p))) return;
      p.addEventListener('click', function () {
        pillSelect(p); typeFilter = txt(p); applyFilters(false);
      });
    });
    var searchBtn = findBtn('Search', form || document);
    if (searchBtn) searchBtn.addEventListener('click', function () { applyFilters(true); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); applyFilters(true);
    });
    [city, budget].forEach(function (s) {
      if (s) s.addEventListener('change', function () { applyFilters(false); });
    });
    if (near) near.addEventListener('input', function () { applyFilters(false); });

    cards.forEach(function (c) {
      var id = slug(cardTitle(c));
      var saveBtn = findBtn('Save', c) || findBtn('Saved', c);
      function paintSave() {
        if (!saveBtn) return;
        var on = mapVal('savedHousing', id);
        saveBtn.textContent = on ? 'Saved' : 'Save';
        saveBtn.setAttribute('aria-pressed', String(on));
      }
      paintSave();
      if (saveBtn) saveBtn.addEventListener('click', function () {
        var on = toggleMap('savedHousing', id); paintSave();
        toast(on ? 'Saved to your housing list.' : 'Removed from your housing list.');
      });
      var reqBtn = findBtn('Request a room', c);
      if (reqBtn) reqBtn.addEventListener('click', function () {
        store.set('selectedHousing', { title: cardTitle(c), price: cardPrice(c),
          type: cardType(c), summary: txt(c).slice(0, 140) });
        if (A.pageName === 'Housing.html') A.go('05-ai-agents/HousingRequest.html');
        else { paintRequestModal(); show($('.modal-back')); }
      });
    });

    /* Request modal (HousingRequest screen) */
    var modalForm = $('form.modal');
    function paintRequestModal() {
      if (!modalForm) return;
      var sel = store.get('selectedHousing', null);
      if (!sel || !sel.title) return;
      $$('strong,span,div,p', modalForm).forEach(function (e) {
        if (e.children.length === 0 && txt(e) === 'Single room, shared kitchen')
          e.textContent = sel.title;
      });
      var rent = elWithText(/^€\s*399$/, 'span,strong,div', modalForm);
      if (rent && sel.price) rent.textContent = '€' + Math.round(sel.price * 0.95);
    }
    if (modalForm) {
      modalForm.setAttribute('data-handled', '1');
      paintRequestModal();
      var msg = document.getElementById('hm');
      if (msg) {
        var counter = document.createElement('span');
        counter.className = 'small muted';
        function paintCount() { counter.textContent = msg.value.length + ' / 500 characters'; }
        msg.setAttribute('maxlength', '500');
        msg.parentElement.appendChild(counter); paintCount();
        msg.addEventListener('input', paintCount);
      }
      function closeModal() { A.go('05-ai-agents/Housing.html'); }
      var cancel = findBtn('Cancel', modalForm);
      if (cancel) cancel.addEventListener('click', closeModal);
      var closeX = $('.modal-x', modalForm);
      if (closeX) closeX.addEventListener('click', closeModal);
      var send = findBtn('Send request', modalForm);
      function submitRequest() {
        var moveIn = document.getElementById('mi2');
        var stay = document.getElementById('mo2');
        if (moveIn && !moveIn.value.trim()) {
          A.fieldError(moveIn, 'Please add your move-in date.'); return;
        }
        if (!msg || msg.value.trim().length < 20) {
          if (msg) A.fieldError(msg, 'Please write a short message to the host (20+ characters).');
          return;
        }
        if (hasContact(msg.value)) {
          A.fieldError(msg, 'Contact details are hidden until the host accepts - please remove them.');
          return;
        }
        var reqs = store.get('housingRequests', []) || [];
        reqs.push({ room: store.get('selectedHousing', null),
          moveIn: moveIn ? moveIn.value.trim() : '',
          stay: stay ? stay.value : '', message: msg.value.trim(),
          at: new Date().toISOString() });
        store.set('housingRequests', reqs);
        toast('Request sent. The host replies within 48 hours - sign the contract before paying any deposit.', 'ok');
        setTimeout(closeModal, 900);
      }
      if (send) send.addEventListener('click', submitRequest);
      modalForm.addEventListener('submit', function (e) {
        e.preventDefault(); submitRequest();
      });
    }
  });

  /* ---- Professors ---- */
  A.page('Professors.html', function () {
    var cards = $$('article.gig');
    var form = $('form.panel');
    if (form) form.setAttribute('data-handled', '1');
    var interest = document.getElementById('ri');
    var country = document.getElementById('rc');
    var looking = document.getElementById('rl');
    var countEl = $$('strong').filter(function (e) {
      return /^\d+ matches$/.test(txt(e));
    })[0] || null;
    function matchPct(c) {
      var m = txt(c).match(/(\d+)%/); return m ? +m[1] : 0;
    }
    function applyFilters(announce) {
      var words = (interest ? interest.value.toLowerCase() : '')
        .split(/[^a-z]+/).filter(function (w) { return w.length > 3; });
      var shown = 0;
      cards.slice().sort(function (a, b) { return matchPct(b) - matchPct(a); })
        .forEach(function (c) { c.parentElement.appendChild(c); });
      cards.forEach(function (c) {
        var t = txt(c).toLowerCase();
        var countryOk = !country ||
          (/germany/i.test(country.value) && /munich|saarbr|berlin|germany/i.test(t)) ||
          (/united kingdom/i.test(country.value) && /edinburgh|london|kingdom/i.test(t));
        var wordOk = !words.length || words.some(function (w) { return t.indexOf(w) !== -1; });
        var ok = countryOk && wordOk;
        c.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = shown + (shown === 1 ? ' match' : ' matches');
      var note = emptyNote(cards[0] && cards[0].parentElement, 'asm-prof-empty',
        'No professors match that yet. Try broader research keywords or the other country.');
      if (note) note.classList.toggle('asm-hidden', shown > 0);
      if (announce) toast(shown
        ? shown + ' professor match' + (shown === 1 ? '' : 'es') + ' found (sample data).'
        : 'No matches - try broader keywords.', shown ? 'ok' : 'err');
    }
    var find = findBtn('Find matches');
    if (find) find.addEventListener('click', function () { applyFilters(true); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); applyFilters(true);
    });
    [country, looking].forEach(function (s) {
      if (s) s.addEventListener('change', function () { applyFilters(false); });
    });

    var to = document.getElementById('to');
    var subj = document.getElementById('sj');
    var body = document.getElementById('bd');
    cards.forEach(function (c) {
      var name = txt($$('strong', c)[0]) || 'Professor';
      var id = slug(name);
      var draft = findBtn('Draft an email', c);
      if (draft) draft.addEventListener('click', function () {
        var u = A.user();
        if (to) to.value = slug(name.replace(/^(Prof\.|Dr\.)\s*/, '')) + '@university.example';
        if (subj) subj.value = 'Prospective ' +
          (looking && /thesis/i.test(looking.value) ? "Master's thesis" : 'PhD') +
          ' student: ' + (interest ? interest.value : 'research fit');
        if (body) body.value = 'Dear ' + name + ',\n\nI am ' +
          (u && u.name ? u.name : 'a final-year Computer Science student from Pakistan') +
          ', applying for positions starting in autumn 2027. Your group\'s work is very close ' +
          'to what I want to research: ' + (interest ? interest.value : '') +
          '.\n\n[One sentence on a specific paper of theirs and what you took from it]\n' +
          '[One sentence on your own project or thesis]\n\n' +
          'Would you be open to a short call about possible openings in your group? ' +
          'My CV is attached.\n\nKind regards';
        var aside = $('aside[aria-label="Email draft"]');
        if (aside) aside.scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast('Draft updated for ' + name + '. Make it yours before sending.', 'ok');
      });
      /* Bookmark toggle (injected - markup has no save button). */
      var row = draft ? draft.parentElement : null;
      if (row) {
        var save = document.createElement('button');
        save.type = 'button'; save.className = 'sa-btn sa-btn-sm sa-btn-ghost';
        function paint() {
          var on = mapVal('savedProfessors', id);
          save.textContent = on ? 'Saved' : 'Save';
          save.setAttribute('aria-pressed', String(on));
        }
        paint();
        save.addEventListener('click', function () {
          var on = toggleMap('savedProfessors', id); paint();
          toast(on ? name + ' saved.' : name + ' removed from saved.');
        });
        row.appendChild(save);
      }
    });

    var copy = findBtn('Copy email');
    if (copy) copy.addEventListener('click', function () {
      var text = 'To: ' + (to ? to.value : '') + '\nSubject: ' + (subj ? subj.value : '') +
        '\n\n' + (body ? body.value : '');
      function done() { toast('Email copied. Paste it into your own mail app - we never send for you.', 'ok'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          if (body) { body.select(); (document.execCommand && document.execCommand('copy')); }
          done();
        });
      } else if (body) { body.select(); (document.execCommand && document.execCommand('copy')); done(); }
    });
    var rewrite = findBtn('Rewrite shorter');
    var longBody = null;
    if (rewrite && body) rewrite.addEventListener('click', function () {
      if (longBody === null) {
        longBody = body.value;
        var name = (body.value.match(/Dear ([^,]+),/) || [])[1] || 'Professor';
        body.value = 'Dear ' + name + ',\n\nI am applying for autumn 2027 and your group\'s ' +
          'recent work matches my research interest closely. [Specific paper + your project, ' +
          'one sentence each.]\n\nOpen to a short call about openings? CV attached.\n\nKind regards';
        rewrite.textContent = 'Rewrite longer';
        toast('Shorter draft ready - add your specific detail before sending.');
      } else {
        body.value = longBody; longBody = null;
        rewrite.textContent = 'Rewrite shorter';
      }
    });
    deadLinks();
  });

  /* ---- Scholarships ---- */
  A.page('Scholarships.html', function () {
    var cards = $$('article').filter(function (c) { return /Add to checklist|Added/.test(txt(c)); });
    var filter = 'All';
    var query = '';
    /* Search + sort toolbar (injected; markup only has filter pills). */
    if (cards[0] && cards[0].parentElement) {
      var barEl = document.createElement('div');
      barEl.className = 'row';
      barEl.style.cssText = 'gap:10px;flex-wrap:wrap;margin-bottom:12px';
      barEl.innerHTML =
        '<input class="ctl" id="asm-sch-q" type="search" placeholder="Search scholarships" ' +
        'aria-label="Search scholarships" style="flex:1 1 220px">' +
        '<select class="ctl" id="asm-sch-sort" aria-label="Sort scholarships" style="flex:0 1 200px">' +
        '<option value="rec">Recommended</option><option value="funded">Fully funded first</option>' +
        '<option value="name">Name A-Z</option></select>';
      cards[0].parentElement.insertBefore(barEl, cards[0]);
      var q = $('#asm-sch-q', barEl), sort = $('#asm-sch-sort', barEl);
      q.addEventListener('input', function () { query = q.value.trim().toLowerCase(); apply(); });
      sort.addEventListener('change', function () {
        var parent = cards[0].parentElement;
        var ordered = cards.slice();
        if (sort.value === 'name') ordered.sort(function (a, b) {
          return txt($$('strong', a)[0]).localeCompare(txt($$('strong', b)[0]));
        });
        if (sort.value === 'funded') ordered.sort(function (a, b) {
          return (/Fully funded/.test(txt(b)) ? 1 : 0) - (/Fully funded/.test(txt(a)) ? 1 : 0);
        });
        ordered.forEach(function (c) { parent.appendChild(c); });
        toast('Sorted: ' + sort.options[sort.selectedIndex].text + '.');
      });
    }
    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var t = txt(c);
        var ok = (filter === 'All' ||
          (filter === 'Germany' && /Germany|German/i.test(t)) ||
          (filter === 'United Kingdom' && /UK|United Kingdom|Chevening|Commonwealth/i.test(t)) ||
          (filter === 'University awards' && /University|Deutschlandstipendium/i.test(t))) &&
          (!query || t.toLowerCase().indexOf(query) !== -1);
        c.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      var note = emptyNote(cards[0] && cards[0].parentElement, 'asm-sch-empty',
        'No scholarships match that filter yet.');
      if (note) note.classList.toggle('asm-hidden', shown > 0);
    }
    $$('.pill').forEach(function (p) {
      if (!/^(All|Germany|United Kingdom|University awards)$/.test(txt(p))) return;
      p.addEventListener('click', function () {
        pillSelect(p); filter = txt(p); apply();
      });
    });
    cards.forEach(function (c) {
      var title = txt($$('strong', c)[0]) || 'Scholarship';
      var id = 'scholarship-' + slug(title);
      var btn = findBtnLike(/Add to checklist|Added/, c);
      function paint() {
        if (!btn) return;
        var on = mapVal('checklist', id);
        btn.textContent = on ? 'Added to checklist' : 'Add to checklist';
        btn.setAttribute('aria-pressed', String(on));
      }
      paint();
      if (btn) btn.addEventListener('click', function () {
        var on = toggleMap('checklist', id); paint();
        toast(on ? title + ' added to your checklist.' : title + ' removed from your checklist.');
      });
    });
    deadLinks();
  });

  /* =====================================================================
     06 · COMMUNITY
     ===================================================================== */

  /* ---- Community feed + compose (compose is the same feed + modal) ---- */
  A.page(['Community.html', 'CommunityCompose.html'], function () {
    var gigs = $$('button.gig');
    var heading = $$('h2').filter(function (h) { return /Pakistan|Berlin|TU/.test(txt(h)); })[0];
    var metaLine = heading && heading.parentElement
      ? $$('span', heading.parentElement).filter(function (s) { return /members/.test(txt(s)); })[0]
      : null;
    var selected = 'Pakistan → Germany';
    var DESCS = {
      'Pakistan → Germany': 'Applications, blocked accounts and life in Germany',
      'Pakistan → UK': 'Applications, CAS, visas and life in the UK',
      'Berlin newcomers': 'Housing, Anmeldung and settling into Berlin',
      'TU Berlin applicants': 'Programme questions and uni-assist updates'
    };
    function gigName(g) {
      return txt(g).replace(/^(DE|UK|B|TU)\s+/, '').replace(/\s*[\d,]+ members$/, '').trim();
    }
    /* Join / leave toggle for the selected community (injected). */
    var joinBtn = null;
    var newPostBtn = findBtn('New post');
    function paintJoin() {
      if (!joinBtn) return;
      var on = mapVal('joinedCommunities', slug(selected));
      joinBtn.textContent = on ? 'Joined' : 'Join community';
      joinBtn.setAttribute('aria-pressed', String(on));
    }
    if (newPostBtn && newPostBtn.parentElement) {
      joinBtn = document.createElement('button');
      joinBtn.type = 'button'; joinBtn.className = 'sa-btn';
      joinBtn.addEventListener('click', function () {
        var on = toggleMap('joinedCommunities', slug(selected));
        paintJoin();
        toast(on ? 'You joined ' + selected + '.' : 'You left ' + selected + '.');
      });
      newPostBtn.parentElement.insertBefore(joinBtn, newPostBtn);
      paintJoin();
    }
    gigs.forEach(function (g) {
      g.addEventListener('click', function () {
        gigs.forEach(function (x) { x.setAttribute('data-on', String(x === g)); });
        selected = gigName(g);
        if (heading) heading.textContent = selected;
        if (metaLine) {
          var members = (txt(g).match(/[\d,]+ members/) || [''])[0];
          metaLine.textContent = members + ' · ' + (DESCS[selected] || '');
        }
        paintJoin();
        toast('Showing ' + selected + '.');
      });
    });
    var findMore = findBtn('Find more communities');
    if (findMore) findMore.addEventListener('click', function () {
      var extra = ['Pakistan → Australia', 'Munich newcomers', 'IELTS prep circle', 'Women in STEM abroad'];
      var m = A.modal('<h2>Find more communities</h2><p>Join one and it appears in your list.</p>' +
        extra.map(function (name) {
          var on = mapVal('joinedCommunities', slug(name));
          return '<div class="row" style="justify-content:space-between;gap:10px;padding:8px 0">' +
            '<span>' + A.esc(name) + '</span>' +
            '<button type="button" class="sa-btn sa-btn-sm" data-join="' + A.esc(name) + '">' +
            (on ? 'Joined' : 'Join') + '</button></div>';
        }).join('') +
        '<div class="asm-actions" style="margin-top:12px">' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="done">Done</button></div>');
      m.el.addEventListener('click', function (e) {
        var j = e.target.closest('[data-join]');
        if (j) {
          var on = toggleMap('joinedCommunities', slug(j.getAttribute('data-join')));
          j.textContent = on ? 'Joined' : 'Join';
          toast(on ? 'Joined ' + j.getAttribute('data-join') + '.' : 'Left ' + j.getAttribute('data-join') + '.');
          return;
        }
        if (e.target.closest('[data-x]')) m.close();
      });
    });
    if (newPostBtn && A.pageName === 'Community.html') {
      newPostBtn.addEventListener('click', function () {
        A.go('06-community/CommunityCompose.html');
      });
    }

    /* Feed: saved posts first, then the designed sample posts. */
    var samplePosts = $$('article').filter(function (a) { return /found this helpful/.test(txt(a)); });
    var feed = samplePosts[0] ? samplePosts[0].parentElement : null;
    function postType(article) {
      var t = txt(article);
      if (/^Tip:/.test(t) || /\bTip\b/.test(article.getAttribute('data-type') || '')) return 'Tips';
      var dt = article.getAttribute('data-type');
      if (dt === 'Tip') return 'Tips';
      if (dt === 'Event') return 'Events';
      return 'Questions';
    }
    function renderSavedPosts() {
      if (!feed) return;
      $$('article[data-asm-post]', feed).forEach(function (a) { a.remove(); });
      var posts = store.get('communityPosts', []) || [];
      posts.slice().reverse().forEach(function (p) {
        var art = document.createElement('article');
        art.className = 'panel stack enter';
        art.setAttribute('data-asm-post', p.id || slug(p.title));
        art.setAttribute('data-type', p.type || 'Question');
        art.style.cssText = 'gap:10px;padding:20px';
        art.innerHTML =
          '<div class="row" style="gap:10px"><strong>' + A.esc(p.author || 'You') + '</strong>' +
          '<span class="small muted">Just now · ' + A.esc(p.community || selected) + '</span></div>' +
          '<strong style="font-size:16px">' + A.esc(p.title) + '</strong>' +
          '<p class="muted" style="margin:0">' + A.esc(p.body) + '</p>' +
          '<div class="row small muted" style="gap:16px">' +
          '<button type="button" class="sa-btn sa-btn-ghost sa-btn-sm"><span>' +
          (p.likes || 0) + '</span> found this helpful</button>' +
          '<button type="button" class="sa-btn sa-btn-ghost sa-btn-sm">' +
          (p.replies || 0) + ' replies</button>' +
          '<button type="button" class="sa-btn sa-btn-ghost sa-btn-sm" aria-label="Report post">Report</button>' +
          '</div>';
        feed.insertBefore(art, feed.firstChild === samplePosts[0] ? samplePosts[0] : feed.children[0]);
        if (samplePosts[0] && art.nextSibling !== samplePosts[0] && samplePosts[0].parentElement === feed)
          feed.insertBefore(art, samplePosts[0]);
      });
    }
    renderSavedPosts();

    /* Search (injected) + tab filtering. */
    var tabFilter = 'Questions', query = '';
    function applyFeed() {
      var posts = $$('article', feed || document).filter(function (a) {
        return /found this helpful/.test(txt(a));
      });
      var shown = 0;
      posts.forEach(function (a) {
        var ok = postType(a) === tabFilter &&
          (!query || txt(a).toLowerCase().indexOf(query) !== -1);
        a.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      var note = emptyNote(feed, 'asm-feed-empty',
        'Nothing here yet for this tab/search. Start the first post!');
      if (note) note.classList.toggle('asm-hidden', shown > 0);
    }
    var tabs = $$('[role="tab"]');
    if (tabs[0] && tabs[0].parentElement && tabs[0].parentElement.parentElement) {
      var search = document.createElement('input');
      search.className = 'ctl'; search.type = 'search';
      search.placeholder = 'Search posts in this community';
      search.setAttribute('aria-label', 'Search posts');
      search.style.marginBottom = '4px';
      var tabBar = tabs[0].parentElement;
      tabBar.parentElement.insertBefore(search, tabBar);
      search.addEventListener('input', function () {
        query = search.value.trim().toLowerCase(); applyFeed();
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { tabFilter = txt(t); applyFeed(); });
    });

    /* Helpful / replies / report - delegated so saved posts work too. */
    function postTitleOf(btn) {
      var art = btn.closest('article'); if (!art) return 'post';
      var strongs = $$('strong', art).map(txt).filter(function (s) { return s.length > 8; });
      return strongs[0] || txt(art).slice(0, 60);
    }
    function paintLikes() {
      $$('article button').forEach(function (b) {
        if (!/found this helpful/.test(txt(b))) return;
        var on = mapVal('communityLikes', slug(postTitleOf(b)));
        b.setAttribute('aria-pressed', String(on));
        b.style.fontWeight = on ? '700' : '';
      });
    }
    paintLikes();
    A.click('article button', function (btn) {
      var label = txt(btn);
      if (/found this helpful/.test(label)) {
        var id = slug(postTitleOf(btn));
        var on = toggleMap('communityLikes', id);
        var countSpan = $$('span', btn).filter(function (s) { return /^\d+$/.test(txt(s)); })[0];
        if (countSpan) countSpan.textContent = String(Math.max(0, (+txt(countSpan) || 0) + (on ? 1 : -1)));
        else btn.textContent = label.replace(/^\d+/, function (n) {
          return String(Math.max(0, (+n) + (on ? 1 : -1)));
        });
        /* Persist the count for user-composed posts. */
        var posts = store.get('communityPosts', []) || [];
        posts.forEach(function (p) {
          if (slug(p.title) === id) p.likes = Math.max(0, (p.likes || 0) + (on ? 1 : -1));
        });
        store.set('communityPosts', posts);
        paintLikes();
        toast(on ? 'Marked as helpful.' : 'Removed your helpful mark.');
      } else if (/^\d+ replies$/.test(label)) {
        var title = postTitleOf(btn);
        var all = store.get('communityReplies', {}) || {};
        var mine = all[slug(title)] || [];
        var m = A.modal('<h2>Replies</h2><p>' + A.esc(title) + '</p>' +
          '<div id="asm-replies" class="stack" style="gap:8px;margin-bottom:12px">' +
          (mine.length ? mine.map(function (r) {
            return '<div class="bubble bubble-me" style="align-self:flex-start">' + A.esc(r) + '</div>';
          }).join('') : '<span class="small muted">Your replies will appear here. (Demo thread)</span>') +
          '</div>' +
          '<textarea class="ctl" id="asm-reply" rows="3" placeholder="Write a kind, helpful reply"></textarea>' +
          '<div class="asm-actions" style="margin-top:12px">' +
          '<button type="button" class="sa-btn" data-x="no">Close</button>' +
          '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Post reply</button></div>');
        m.el.addEventListener('click', function (e) {
          var b = e.target.closest('[data-x]'); if (!b) return;
          if (b.getAttribute('data-x') === 'yes') {
            var v = ($('#asm-reply', m.el) || {}).value || '';
            if (v.trim().length < 3) { toast('Write a little more first.', 'err'); return; }
            if (hasContact(v)) { toast('No contact details in posts, please.', 'err'); return; }
            all[slug(title)] = mine.concat([v.trim()]);
            store.set('communityReplies', all);
            btn.textContent = label.replace(/^\d+/, function (n) { return String((+n) + 1); });
            toast('Reply posted.', 'ok');
          }
          m.close();
        });
      } else if (btn.getAttribute('aria-label') === 'Report post' || label === 'Report') {
        var t2 = postTitleOf(btn);
        A.confirm({ title: 'Report this post?',
          body: 'Our moderators will check it against the community rules.',
          confirmLabel: 'Report', danger: true }).then(function (yes) {
          if (!yes) return;
          var reps = store.get('communityReports', []) || [];
          reps.push({ title: t2, at: new Date().toISOString() });
          store.set('communityReports', reps);
          btn.disabled = true;
          toast('Reported. Thank you for keeping the community safe.', 'ok');
        });
      }
    });

    /* Compose modal (CommunityCompose screen). */
    if (A.pageName === 'CommunityCompose.html') {
      var form = $('form.modal');
      if (form) form.setAttribute('data-handled', '1');
      var type = 'Question';
      $$('.pill', form || document).forEach(function (p) {
        p.addEventListener('click', function () { pillSelect(p); type = txt(p); });
      });
      var title = document.getElementById('pt');
      var body = document.getElementById('pb');
      if (title) title.setAttribute('maxlength', '120');
      if (body) {
        body.setAttribute('maxlength', '1000');
        var counter = document.createElement('span');
        counter.className = 'small muted';
        function paintCount() {
          counter.textContent = body.value.length + ' / 1000 characters';
        }
        body.parentElement.appendChild(counter); paintCount();
        body.addEventListener('input', paintCount);
      }
      function back() { A.go('06-community/Community.html'); }
      var cancel = findBtn('Cancel', form || document);
      if (cancel) cancel.addEventListener('click', back);
      var closeX = $('.modal-x');
      if (closeX) closeX.addEventListener('click', back);
      var post = findBtn('Post', form || document);
      function submitPost() {
        if (!title || title.value.trim().length < 10) {
          if (title) A.fieldError(title, 'Give your post a clear title (10+ characters).');
          return;
        }
        if (!body || body.value.trim().length < 20) {
          if (body) A.fieldError(body, 'Add a few details so people can help (20+ characters).');
          return;
        }
        if (hasContact(title.value + ' ' + body.value)) {
          A.fieldError(body, 'No contact details or paid services in posts, please.');
          return;
        }
        var u = A.user();
        var posts = store.get('communityPosts', []) || [];
        posts.unshift({ id: 'post-' + Date.now(), title: title.value.trim(),
          body: body.value.trim(), type: type, community: selected,
          author: (u && u.name) || 'You', likes: 0, replies: 0,
          at: new Date().toISOString() });
        store.set('communityPosts', posts);
        toast('Posted to ' + selected + '.', 'ok');
        setTimeout(back, 700);
      }
      if (post) post.addEventListener('click', submitPost);
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault(); submitPost();
      });
    }
    applyFeed();
  });

  /* ---- Admits & rejects ---- */
  A.page('Admits.html', function () {
    var form = $('form.panel');
    if (form) form.setAttribute('data-handled', '1');
    var prog = document.getElementById('ap');
    var country = document.getElementById('ac');
    var cgpa = document.getElementById('ag');
    var intake = document.getElementById('ay');
    var decision = 'All decisions';
    var tbody = $('table.tbl tbody');
    /* Render results the user shared earlier. */
    (store.get('admitsShares', []) || []).forEach(function (r) {
      if (!tbody) return;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td><strong style="font-size:14px">' + A.esc(r.programme) + '</strong><br>' +
        '<span class="small muted">' + A.esc(r.university) + '</span></td>' +
        '<td>' + A.esc(r.decision) + '<br><span class="small muted">Self-reported</span></td>' +
        '<td>' + A.esc(r.bachelor || '-') + '</td><td class="kbd">' + A.esc(r.cgpa) + '</td>' +
        '<td>' + A.esc(r.english || '-') + '</td><td>-</td><td>' + A.esc(r.intake || 'Winter 2026') + '</td>';
      tbody.insertBefore(tr, tbody.firstChild);
    });
    function apply() {
      if (!tbody) return;
      var q = prog ? prog.value.trim().toLowerCase() : '';
      var shown = 0;
      $$('tr', tbody).forEach(function (tr) {
        var t = txt(tr), cells = $$('td', tr);
        var gpa = parseFloat(txt(cells[3])) || 0;
        var gpaOk = true;
        if (cgpa && /2\.5/.test(cgpa.value)) gpaOk = gpa >= 2.5 && gpa < 3.0;
        if (cgpa && /3\.0 – 3\.5/.test(cgpa.value)) gpaOk = gpa >= 3.0 && gpa < 3.5;
        if (cgpa && /3\.5 \+/.test(cgpa.value)) gpaOk = gpa >= 3.5;
        var ok = (!q || t.toLowerCase().indexOf(q) !== -1) &&
          (!country || /germany/i.test(country.value) ||
            /edinburgh|london|uk|kingdom/i.test(t)) &&
          gpaOk &&
          (!intake || /all years/i.test(intake.value) || t.indexOf(intake.value) !== -1) &&
          (decision === 'All decisions' ||
            (decision === 'Admits' && /\bAdmit\b/.test(t)) ||
            (decision === 'Rejects' && /\bReject\b/.test(t)));
        tr.classList.toggle('asm-hidden', !ok);
        if (ok) shown++;
      });
      var note = emptyNote(tbody.parentElement.parentElement, 'asm-admits-empty',
        'No results match those filters. Past results never predict yours - each university decides on the whole application.');
      if (note) note.classList.toggle('asm-hidden', shown > 0);
      return shown;
    }
    [prog].forEach(function (i) { if (i) i.addEventListener('input', apply); });
    [country, cgpa, intake].forEach(function (s) {
      if (s) s.addEventListener('change', apply);
    });
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    $$('.pill').forEach(function (p) {
      if (!/^(All decisions|Admits|Rejects)$/.test(txt(p))) return;
      p.addEventListener('click', function () {
        pillSelect(p); decision = txt(p);
        var n = apply();
        toast(n + ' result' + (n === 1 ? '' : 's') + ' shown.');
      });
    });
    var share = findBtn('Share your result');
    if (share) share.addEventListener('click', function () {
      var m = A.modal('<h2>Share your result</h2>' +
        '<p>Anonymous profile. Never share your decision letter or contact details.</p>' +
        '<div class="stack" style="gap:10px">' +
        '<input class="ctl" id="asm-ad-prog" placeholder="Programme, e.g. MSc Computer Science">' +
        '<input class="ctl" id="asm-ad-uni" placeholder="University, e.g. TU Berlin">' +
        '<select class="ctl" id="asm-ad-dec"><option>Admit</option><option>Reject</option><option>Waitlist</option></select>' +
        '<input class="ctl" id="asm-ad-gpa" placeholder="CGPA, e.g. 3.2" inputmode="decimal">' +
        '<input class="ctl" id="asm-ad-eng" placeholder="English score, e.g. IELTS 7.0">' +
        '</div><div class="asm-actions" style="margin-top:14px">' +
        '<button type="button" class="sa-btn" data-x="no">Cancel</button>' +
        '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Share anonymously</button></div>');
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return;
        if (b.getAttribute('data-x') === 'yes') {
          var v = function (id) { var n = $(id, m.el); return n ? n.value.trim() : ''; };
          var rec = { programme: v('#asm-ad-prog'), university: v('#asm-ad-uni'),
            decision: v('#asm-ad-dec'), cgpa: v('#asm-ad-gpa'),
            english: v('#asm-ad-eng'), intake: 'Winter 2026' };
          if (rec.programme.length < 3 || rec.university.length < 3 ||
              !(parseFloat(rec.cgpa) > 0 && parseFloat(rec.cgpa) <= 4)) {
            toast('Please add programme, university and a CGPA between 0 and 4.', 'err');
            return;
          }
          var shares = store.get('admitsShares', []) || [];
          shares.unshift(rec); store.set('admitsShares', shares);
          toast('Thanks - your anonymous result is on the board.', 'ok');
          m.close();
          setTimeout(function () { location.reload(); }, 600);
          return;
        }
        m.close();
      });
    });
  });

  /* ---- Guide ---- */
  A.page('Guide.html', function () {
    var sections = $$('article section');
    var navLinks = $$('a[href="#sec"]');
    navLinks.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (sections[i]) sections[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    /* Search filter (injected into the "On this page" nav). */
    var nav = navLinks[0] ? navLinks[0].parentElement : null;
    if (nav) {
      var search = document.createElement('input');
      search.className = 'ctl'; search.type = 'search';
      search.placeholder = 'Search this guide';
      search.setAttribute('aria-label', 'Search this guide');
      search.style.margin = '8px 0';
      nav.insertBefore(search, navLinks[0]);
      search.addEventListener('input', function () {
        var q = search.value.trim().toLowerCase(), shown = 0;
        sections.forEach(function (s, i) {
          var ok = !q || txt(s).toLowerCase().indexOf(q) !== -1;
          s.classList.toggle('asm-hidden', !ok);
          if (navLinks[i]) navLinks[i].classList.toggle('asm-hidden', !ok);
          if (ok) shown++;
        });
        if (q && !shown) toast('No guide section matches "' + search.value.trim() + '".', 'err');
      });
    }
    $$('button.stepbtn').forEach(function (b) {
      if (!/Report wrong info/.test(txt(b))) return;
      b.addEventListener('click', function () {
        var sec = b.closest('section');
        var title = sec ? txt($('h2', sec)) : 'Guide section';
        var m = A.modal('<h2>Report wrong info</h2><p>' + A.esc(title) +
          ' - our team checks it against the official source.</p>' +
          '<textarea class="ctl" id="asm-guide-report" rows="3" ' +
          'placeholder="What does the official page say now?"></textarea>' +
          '<div class="asm-actions" style="margin-top:12px">' +
          '<button type="button" class="sa-btn" data-x="no">Cancel</button>' +
          '<button type="button" class="sa-btn sa-btn-primary" data-x="yes">Send report</button></div>');
        m.el.addEventListener('click', function (e) {
          var x = e.target.closest('[data-x]'); if (!x) return;
          if (x.getAttribute('data-x') === 'yes') {
            var v = ($('#asm-guide-report', m.el) || {}).value || '';
            if (v.trim().length < 5) { toast('Please add a short detail first.', 'err'); return; }
            var reps = store.get('guideReports', []) || [];
            reps.push({ section: title, text: v.trim(), at: new Date().toISOString() });
            store.set('guideReports', reps);
            toast('Report sent. Thank you.', 'ok');
          }
          m.close();
        });
      });
    });
    deadLinks();
  });
})();

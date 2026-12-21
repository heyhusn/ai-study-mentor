import { useEffect, useRef, useState } from 'react';
import { SCREENS, DEFAULT_SCREEN } from './registry.js';
import './functional/index.js';

/* Language persistence (20 Dec 2026, Umar's request): once Urdu is
   chosen, every page that has an Urdu version in the design opens in
   Urdu, on every navigation, until English is chosen again. The
   design ships 25 Urdu screens (module 11); pages without an Urdu
   version open in English but the Urdu choice is remembered, so the
   next page that does have an Urdu version opens in Urdu again.
   The choice is saved in localStorage as asm:language ("ur"/"en"),
   the same store the functional layer uses. */
const URDU_OF = {
  'Landing.html': 'UrLanding.html',
  'Main.html': 'UrMain.html',
  'MainEmpty.html': 'UrMainEmpty.html',
  'Mentor.html': 'UrMentor.html',
  'MentorRequested.html': 'UrMentorRequested.html',
  'Checkout.html': 'UrCheckout.html',
  'Bookings.html': 'UrBookings.html',
  'BookingsNotifications.html': 'UrBookingsNotifications.html',
  'Messages.html': 'UrMessages.html',
  'SignIn.html': 'UrSignIn.html',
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
  'PhoneSignInError.html': 'PhoneUrSignInError.html',
};
const ENGLISH_OF = Object.fromEntries(
  Object.entries(URDU_OF).map(([en, ur]) => [ur, en]));
const isUrduScreen = (name) => Boolean(ENGLISH_OF[name]);

function getLanguage() {
  try {
    const v = JSON.parse(localStorage.getItem('asm:language'));
    if (v === 'ur' || v === 'en') return v;
    const s = JSON.parse(localStorage.getItem('asm:settings') || '{}');
    if (s && /urdu|اردو/i.test(s.language || '')) return 'ur';
    if (s && /english/i.test(s.language || '')) return 'en';
  } catch (e) { /* storage unavailable */ }
  return null;
}
function setLanguage(lang) {
  try {
    localStorage.setItem('asm:language', JSON.stringify(lang));
    const s = JSON.parse(localStorage.getItem('asm:settings') || '{}');
    s.language = lang === 'ur' ? 'اردو (Urdu)' : 'English';
    localStorage.setItem('asm:settings', JSON.stringify(s));
  } catch (e) { /* storage unavailable */ }
}
/* The screen to actually show for a requested screen name, honouring
   the saved language. */
function resolveScreen(name) {
  if (!SCREENS[name]) return DEFAULT_SCREEN;
  const lang = getLanguage();
  if (lang === 'ur' && URDU_OF[name]) return URDU_OF[name];
  if (lang === 'en' && ENGLISH_OF[name]) return ENGLISH_OF[name];
  return name;
}
function screenFromHash() {
  const name = decodeURIComponent(location.hash.replace(/^#\//, ''));
  return resolveScreen(name);
}

export default function App() {
  const [screen, setScreen] = useState(screenFromHash);
  const lastRun = useRef(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;

  useEffect(() => {
    const onHash = () => {
      const requested = decodeURIComponent(location.hash.replace(/^#\//, ''));
      const resolved = resolveScreen(requested);
      /* Keep the address honest: #/Main.html with Urdu chosen becomes
         #/UrMain.html, so reload/share keeps the same language. */
      if (SCREENS[requested] && resolved !== requested) {
        history.replaceState(null, '', '#/' + resolved);
      }
      setScreen(resolved);
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* Original design links point at ../../screens/<module>/<Name>.html —
     turn them into hash routes instead of page loads. Language links
     (اردو / English / Preview in Urdu) save the choice and stay on
     the same page in the other language where the design has one. */
  useEffect(() => {
    const onClick = (ev) => {
      const a = ev.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const label = (a.textContent || '').replace(/\s+/g, ' ').trim();
      const current = screenRef.current;
      if (label === 'اردو' || label === 'Preview in Urdu') {
        ev.preventDefault();
        setLanguage('ur');
        const target = label === 'Preview in Urdu'
          ? (current.startsWith('Phone') ? 'PhoneUrBookings.html' : 'UrBookings.html')
          : (URDU_OF[current] ||
             (current.startsWith('Phone') ? 'PhoneUrLanding.html' : 'UrLanding.html'));
        if (target === current) setScreen(resolveScreen(current));
        else location.hash = '#/' + target;
        return;
      }
      if (/^english$/i.test(label) && isUrduScreen(current)) {
        ev.preventDefault();
        setLanguage('en');
        location.hash = '#/' + (ENGLISH_OF[current] || 'Landing.html');
        return;
      }
      const m = href.match(/([A-Za-z0-9]+\.html)(?:[?#].*)?$/);
      if (m && SCREENS[m[1]]) {
        ev.preventDefault();
        const target = resolveScreen(m[1]);
        if (target === current) {
          history.replaceState(null, '', '#/' + target);
          setScreen(target);
        } else {
          location.hash = '#/' + target;
        }
      } else if (href.startsWith('#') && !href.startsWith('#/')) {
        ev.preventDefault(); // design placeholder links (#src, #official, ...)
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    /* Opening an Urdu screen directly counts as choosing Urdu, and
       an English screen with no saved choice counts as English, so
       the choice sticks from then on. */
    if (!getLanguage()) setLanguage(isUrduScreen(screen) ? 'ur' : 'en');
    const urdu = isUrduScreen(screen);
    document.documentElement.lang = urdu ? 'ur' : 'en';
    document.documentElement.dir = urdu ? 'rtl' : 'ltr';
    document.title = SCREENS[screen].title + ' · AI Study Mentor';
    window.scrollTo(0, 0);
    if (lastRun.current !== screen && window.App && window.App.__runPage) {
      lastRun.current = screen;
      window.App.__runPage(screen);
    }
  }, [screen]);

  const Screen = SCREENS[screen].component;
  return <Screen key={screen} />;
}

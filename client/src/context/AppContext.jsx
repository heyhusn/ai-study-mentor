import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, registerServiceUnavailableHandler } from '../api/client';
import { translatePage } from './translations';

const AppContext = createContext(null);

export const COPY = {
  en: {
    brand: 'Abroad Ease',
    tagline: 'Grounded Hybrid-RAG Counseling & Escrow Mentorship',
    navMentors: 'Find Mentors',
    navRecommender: 'Recommender',
    navAssistant: 'AI Assistant',
    navGuides: 'Country Guides',
    navBecomeMentor: 'Become a Mentor',
    signIn: 'Sign in',
    bookCta: 'Explore Portal',
    heroPill: 'Verified Routes · Pakistan to UK, Canada, Australia & Germany',
    heroTitle1: 'Study Abroad With',
    heroTitle2: 'Verified Confidence.',
    heroSub:
      'Source-cited Hybrid-RAG counseling, explainable Safe / Target / Reach shortlisting, and escrow-protected 1-on-1 mentorship with verified Pakistani alumni abroad.',
    heroPrimary: 'Ask AI Counselor',
    heroSecondary: 'Find a Verified Mentor',
  },
  ur: {
    brand: 'ابراڈ ایز',
    tagline: 'مستند اے آئی رہنمائی اور ایسکرو مینٹرشپ پلیٹ فارم',
    navMentors: 'مینٹور تلاش کریں',
    navRecommender: 'یونیورسٹی ریکمنڈر',
    navAssistant: 'اے آئی اسسٹنٹ',
    navGuides: 'ممالک گائیڈز',
    navBecomeMentor: 'مینٹور بنیں',
    signIn: 'سائن اِن',
    bookCta: 'پورٹل کھولیں',
    heroPill: 'مصدقہ روٹس · پاکستان سے برطانیہ، کینیڈا، آسٹریلیا اور جرمنی',
    heroTitle1: 'مستند معلومات کے ساتھ',
    heroTitle2: 'بیرونِ ملک تعلیم۔',
    heroSub:
      'حوالہ جات کے ساتھ اے آئی رہنمائی، واضح یونیورسٹی شارٹ لسٹنگ، اور ایسکرو ادائیگی کے تحفظ کے ساتھ تصدیق شدہ پاکستانی مینٹورز سے ویڈیو مشاورت۔',
    heroPrimary: 'اے آئی سے پوچھیں',
    heroSecondary: 'مینٹور تلاش کریں',
  },
};

export function AppProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendDown, setBackendDown] = useState(false);
  const [backendError, setBackendError] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('ae-theme') || 'light');
  const [lang, setLang] = useState(() => localStorage.getItem('ae-lang') || 'en');
  const [role, setRole] = useState('student');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3400 ? null : prev));
    }, 3600);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const db = await api.bootstrap();
      setData(db);
      setBackendDown(false);
      setBackendError('');
    } catch (err) {
      setBackendDown(true);
      setBackendError(err.message || 'Could not reach Node.js API server (503)');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    registerServiceUnavailableHandler((msg) => {
      setBackendDown(true);
      setBackendError(msg);
    });
    refresh();
  }, [refresh]);

  // Periodic background health check so 503 screen appears/recovers automatically
  useEffect(() => {
    const id = setInterval(() => {
      api
        .health()
        .then(() => {
          if (backendDown) {
            refresh();
          }
        })
        .catch(() => {});
    }, 12000);
    return () => clearInterval(id);
  }, [backendDown, refresh]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ae-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', lang === 'ur' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('ae-lang', lang);

    const root = document.getElementById('root');
    if (!root) return undefined;
    translatePage(root, lang);

    // The app has many legacy screens with inline English copy. Translate their
    // visible labels and form hints as React renders route/data changes.
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'characterData') {
          translatePage(record.target.parentElement, lang);
          return;
        }
        record.addedNodes?.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) translatePage(node, lang);
          else if (node.nodeType === Node.TEXT_NODE) translatePage(node.parentElement, lang);
        });
        if (record.type === 'attributes') translatePage(record.target, lang);
      });
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
    return () => observer.disconnect();
  }, [lang]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  const toggleLang = () => setLang((l) => (l === 'en' ? 'ur' : 'en'));

  return (
    <AppContext.Provider
      value={{
        data,
        setData,
        loading,
        backendDown,
        backendError,
        refresh,
        theme,
        toggleTheme,
        lang,
        toggleLang,
        t: COPY[lang],
        role,
        setRole,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ae-enter"
          style={{
            background: 'var(--surface-raised)',
            borderColor: toast.tone === 'danger' ? 'var(--danger)' : 'var(--ocean)',
            color: 'var(--ink)',
          }}
        >
          <span>{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

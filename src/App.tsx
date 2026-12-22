import React, { Suspense, lazy, useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import FloatingSocials from './components/FloatingSocials';
import IntroAnimation from './components/IntroAnimation';
import CookieConsent from './components/CookieConsent';
import NetworkStatus from './components/NetworkStatus';
import SearchModal from './components/SearchModal';
import { NavigationContext } from './contexts/NavigationContext';
import { usePerformance } from './hooks/usePerformance';
import { useLanguage } from './contexts/LanguageContext';
import { t } from './i18n';
import { Menu, Search, X, ArrowUp } from 'lucide-react';
import { cn } from './lib/utils';
import DarkModeToggle from './components/DarkModeToggle';
import Background3D from './components/Background3D';
import AmirniAI from './components/AmirniAI';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const Apps = lazy(() => import('./pages/Apps'));
const About = lazy(() => import('./pages/About'));
const Videos = lazy(() => import('./pages/Videos'));
const Programming = lazy(() => import('./pages/Programming'));
const Services = lazy(() => import('./pages/Services'));
const Projects = lazy(() => import('./pages/Projects'));
const Bots = lazy(() => import('./pages/Bots'));
const Tools = lazy(() => import('./pages/Tools'));
const Articles = lazy(() => import('./pages/Articles'));
const Chat = lazy(() => import('./pages/Chat'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Contact = lazy(() => import('./pages/Contact'));
const Disclaimer = lazy(() => import('./pages/Disclaimer'));
const sectionComponents: { [key: string]: React.LazyExoticComponent<React.FC<{}>> } = {
  home: Home,
  about: About,
  projects: Projects,
  videos: Videos,
  programming: Programming,
  apps: Apps,
  services: Services,
  bots: Bots,
  tools: Tools,
  gaza: Articles, // 'gaza' id maps to Articles page
  chat: Contact,
  privacy: Privacy,
  terms: Terms,
  contact: Contact,
  disclaimer: Disclaimer,
};

const BASE_URL = 'https://hamzaamirni.netlify.app';

const sectionToPath = (section: string): string => {
  if (!section || section === 'home') return '/';
  if (section === 'gaza') return '/articles';
  if (section === 'chat') return '/contact';
  return `/${section}`;
};

const pathToSection = (pathname: string): string | null => {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return 'home';
  if (clean === 'articles') return 'gaza';
  if (sectionComponents[clean]) return clean;
  return null;
};

const sectionMeta: Record<string, { title: Record<string, string>; description: Record<string, string> }> = {
  home: {
    title: {
      en: 'Hamza Amirni | Full-Stack Developer, Apps & Tech Blog',
      ar: 'حمزة اعمرني | مطور ويب وتطبيقات وصانع محتوى تقني',
      fr: 'Hamza Amirni | Développeur Full-Stack, Apps & Blog Tech',
    },
    description: {
      en: 'Hamza Amirni (حمزة اعمرني) - Full-Stack Developer & React Expert in Morocco. Web Development, Mobile Android Apps (Quran Karim APK), AI & WhatsApp Bots, and Technical Blog.',
      ar: 'موقع حمزة اعمرني - مطور برمجيات Full-Stack من المغرب. مشاريع ويب حية، تطبيقات أندرويد مجانية (تطبيق القرآن الكريم)، بوتات ذكاء اصطناعي وواتساب، ومقالات تقنية.',
      fr: 'Hamza Amirni - Développeur Full-Stack au Maroc. Projets web, applications Android gratuites (Saint Coran APK), bots IA & WhatsApp, et tutoriels de programmation.',
    },
  },
  services: {
    title: {
      en: 'Services | Hamza Amirni - Web, Mobile & AI Bot Development',
      ar: 'خدماتنا | حمزة اعمرني - تطوير المواقع والتطبيقات والبوتات',
      fr: 'Services | Hamza Amirni - Développement Web, Mobile & Bots IA',
    },
    description: {
      en: 'Professional web development, e-commerce stores, Android apps, UI/UX design, and custom WhatsApp/Telegram bots by Hamza Amirni.',
      ar: 'خدمات احترافية في تطوير المواقع والمتاجر الإلكترونية، تطبيقات الهواتف، تصميم UI/UX وبرمجة البوتات الذكية.',
      fr: 'Services professionnels de développement web, boutiques e-commerce, applications mobiles et bots WhatsApp/Telegram sur mesure.',
    },
  },
  projects: {
    title: {
      en: 'Projects | Hamza Amirni - Fatifloral, Brasti, Workout.cool & More',
      ar: 'مشاريعي | حمزة اعمرني - Fatifloral، Brasti، Workout.cool والمزيد',
      fr: 'Projets | Hamza Amirni - Fatifloral, Brasti, Workout.cool & Plus',
    },
    description: {
      en: 'Explore live web projects built by Hamza Amirni including Fatifloral, Workout.cool, Brasti, Hsabi, Hamza Converter, CV Editor, and ZenStep.',
      ar: 'تصفح المشاريع الحية من تطوير حمزة اعمرني مثل متجر Fatifloral، تطبيق Workout.cool، منصة Brasti، حسابي، محول الملفات ومحرر السيرة الذاتية.',
      fr: 'Découvrez les projets en ligne créés par Hamza Amirni : Fatifloral, Workout.cool, Brasti, Hsabi, Convertisseur Hamza et ZenStep.',
    },
  },
  apps: {
    title: {
      en: 'Free Android Apps | Hamza Amirni - Quran Karim APK & Smart Education BAC',
      ar: 'تطبيقاتي | حمزة اعمرني - تطبيق القرآن الكريم APK و Smart Education BAC',
      fr: 'Applications Android | Hamza Amirni - Coran Karim APK & Smart Education BAC',
    },
    description: {
      en: 'Download free Android APKs created by Hamza Amirni including Quran Karim App (offline MP3, prayer times, Qibla, AI assistant) and Smart Education BAC.',
      ar: 'حمّل تطبيقات أندرويد مجانية من تطوير حمزة اعمرني بما في ذلك تطبيق القرآن الكريم APK (تلاوات أوفلاين، مواقيت الصلاة، قبلة، مساعد ذكي) وتطبيق البكالوريا.',
      fr: 'Téléchargez les applications Android gratuites de Hamza Amirni : Saint Coran APK (audio hors-ligne, prières, Qibla) et Smart Education BAC.',
    },
  },
  about: {
    title: {
      en: 'About Hamza Amirni | Full-Stack Developer from Morocco',
      ar: 'من أنا | حمزة اعمرني - مطور برمجيات من المغرب',
      fr: 'À Propos | Hamza Amirni - Développeur Full-Stack au Maroc',
    },
    description: {
      en: 'Learn more about Hamza Amirni, a Moroccan Full-Stack Developer, automation expert, and tech content creator.',
      ar: 'تعرف على حمزة اعمرني، مطور برمجيات ويب وتطبيقات وصانع محتوى تقني وتعليمي من المغرب.',
      fr: 'Découvrez le parcours de Hamza Amirni, développeur Full-Stack, expert en automatisation et créateur de contenu tech au Maroc.',
    },
  },
  gaza: {
    title: {
      en: 'Tech Articles & Guides | Hamza Amirni',
      ar: 'المقالات التقنية | حمزة اعمرني',
      fr: 'Articles & Guides Tech | Hamza Amirni',
    },
    description: {
      en: 'Read technical articles and guides on AI, web development, programming languages, mobile apps, and cybersecurity.',
      ar: 'مقالات تقنية وتعليمية حول الذكاء الاصطناعي، تطوير الويب، لغات البرمجة، وأمن المعلومات.',
      fr: 'Lisez des articles et guides techniques sur l’IA, le développement web, la programmation et la cybersécurité.',
    },
  },
  videos: {
    title: {
      en: 'Videos & Tutorials | Hamza Amirni',
      ar: 'الفيديوهات والشروحات | حمزة اعمرني',
      fr: 'Vidéos & Tutoriels | Hamza Amirni',
    },
    description: {
      en: 'Watch programming tutorials, tech tips, and project walkthroughs by Hamza Amirni.',
      ar: 'شاهد شروحات البرمجة ونصائح تقنية واستعراض المشاريع من تقديم حمزة اعمرني.',
      fr: 'Regardez les tutoriels de programmation, astuces tech et démonstrations de projets de Hamza Amirni.',
    },
  },
  programming: {
    title: {
      en: 'Learn Programming | Hamza Amirni',
      ar: 'تعلم البرمجة | حمزة اعمرني',
      fr: 'Apprendre la Programmation | Hamza Amirni',
    },
    description: {
      en: 'Resources and guides for learning HTML, CSS, JavaScript, React, TypeScript, and Python.',
      ar: 'مصادر ودروس لتعلم HTML وCSS وJavaScript وReact وPython من الصفر.',
      fr: 'Ressources et cours pour apprendre HTML, CSS, JavaScript, React, TypeScript et Python.',
    },
  },
  bots: {
    title: {
      en: 'Smart AI & WhatsApp Bots | Hamza Amirni',
      ar: 'البوتات الذكية | حمزة اعمرني',
      fr: 'Bots Intelligents IA & WhatsApp | Hamza Amirni',
    },
    description: {
      en: 'Discover intelligent WhatsApp, Telegram, and automation bots built by Hamza Amirni.',
      ar: 'اكتشف بوتات واتساب وتيليجرام والذكاء الاصطناعي وأتمتة المهام من تطوير حمزة اعمرني.',
      fr: 'Découvrez les bots intelligents WhatsApp, Telegram et d’automatisation développés par Hamza Amirni.',
    },
  },
  tools: {
    title: {
      en: 'Useful Developer Tools | Hamza Amirni',
      ar: 'أدوات مفيدة | حمزة اعمرني',
      fr: 'Outils Utiles | Hamza Amirni',
    },
    description: {
      en: 'Curated online tools for developers, students, designers, and productivity.',
      ar: 'مجموعة مختارة من الأدوات المفيدة للمبرمجين والطلبة والإنتاجية اليومية.',
      fr: 'Sélection d’outils en ligne utiles pour les développeurs, étudiants et créateurs.',
    },
  },
  contact: {
    title: {
      en: 'Contact | Hamza Amirni',
      ar: 'تواصل معي | حمزة اعمرني',
      fr: 'Contact | Hamza Amirni',
    },
    description: {
      en: 'Get in touch with Hamza Amirni via WhatsApp, email, or social media for web, mobile, and bot development projects.',
      ar: 'تواصل مباشرة مع حمزة اعمرني عبر واتساب أو البريد الإلكتروني أو مواقع التواصل الاجتماعي.',
      fr: 'Contactez Hamza Amirni via WhatsApp, e-mail ou les réseaux sociaux pour vos projets web, mobiles et bots.',
    },
  },
  chat: {
    title: {
      en: 'Contact | Hamza Amirni',
      ar: 'تواصل معي | حمزة اعمرني',
      fr: 'Contact | Hamza Amirni',
    },
    description: {
      en: 'Get in touch with Hamza Amirni via WhatsApp, email, or social media.',
      ar: 'تواصل مباشرة مع حمزة اعمرني عبر واتساب أو البريد الإلكتروني.',
      fr: 'Contactez Hamza Amirni via WhatsApp ou e-mail.',
    },
  },
  privacy: {
    title: {
      en: 'Privacy Policy | Hamza Amirni',
      ar: 'سياسة الخصوصية | حمزة اعمرني',
      fr: 'Politique de Confidentialité | Hamza Amirni',
    },
    description: {
      en: 'Privacy policy for hamzaamirni.netlify.app.',
      ar: 'سياسة الخصوصية لموقع حمزة اعمرني.',
      fr: 'Politique de confidentialité de hamzaamirni.netlify.app.',
    },
  },
  terms: {
    title: {
      en: 'Terms of Use | Hamza Amirni',
      ar: 'شروط الاستخدام | حمزة اعمرني',
      fr: "Conditions d'Utilisation | Hamza Amirni",
    },
    description: {
      en: 'Terms of use for hamzaamirni.netlify.app.',
      ar: 'شروط الاستخدام لموقع حمزة اعمرني.',
      fr: "Conditions d'utilisation de hamzaamirni.netlify.app.",
    },
  },
  disclaimer: {
    title: {
      en: 'Disclaimer | Hamza Amirni',
      ar: 'إخلاء المسؤولية | حمزة اعمرني',
      fr: 'Clause de Non-Responsabilité | Hamza Amirni',
    },
    description: {
      en: 'Legal disclaimer for hamzaamirni.netlify.app.',
      ar: 'إخلاء المسؤولية القانونية لموقع حمزة اعمرني.',
      fr: 'Clause de non-responsabilité de hamzaamirni.netlify.app.',
    },
  },
};

const getInitialSection = (): string => {
  const fromPath = pathToSection(window.location.pathname);
  if (fromPath && fromPath !== 'home') return fromPath;
  const hash = window.location.hash.replace('#', '');
  if (sectionComponents[hash]) return hash;
  return 'home';
};

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState(getInitialSection);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [showToTop, setShowToTop] = useState(false);
  const [isIntroFinished, setIntroFinished] = useState(sessionStorage.getItem('introShown') === 'true');
  const [showIntro, setShowIntro] = useState(() => {
    if (isIntroFinished) return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  const mainContentRef = React.useRef<HTMLDivElement>(null);
  const { language } = useLanguage();

  // Initialize performance optimizations
  usePerformance();

  const [isDark, setIsDark] = useState(() => {
    // Only use user's explicit preference — NOT system preference
    return localStorage.getItem('darkMode') === 'true';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', isDark.toString());
  }, [isDark]);

  const toggleDark = () => {
    setIsDark(prev => !prev);
  };

  useEffect(() => {
    const syncFromLocation = () => {
      const next = getInitialSection();
      setActiveSection(next);
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Update document title, meta description, canonical, and OG URL for SEO
  useEffect(() => {
    const langKey = language === 'ar' || language === 'fr' ? language : 'en';
    const meta = sectionMeta[activeSection] || sectionMeta.home;
    const title = meta.title[langKey] || meta.title.en;
    const description = meta.description[langKey] || meta.description.en;
    const canonicalUrl = `${BASE_URL}${sectionToPath(activeSection)}`;

    document.title = title;

    const setMetaTag = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [activeSection, language]);

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setSidebarOpen(true);
    }

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const mainContent = mainContentRef.current;
    if (!mainContent) return;

    const handleScroll = () => {
      if (mainContent.scrollTop > 300) {
        setShowToTop(true);
      } else {
        setShowToTop(false);
      }
    };

    mainContent.addEventListener('scroll', handleScroll);
    return () => mainContent.removeEventListener('scroll', handleScroll);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
    sessionStorage.setItem('introShown', 'true');
    setIntroFinished(true);
  };

  const handleSetSection = (section: string) => {
    const targetSection = sectionComponents[section] ? section : 'home';
    setActiveSection(targetSection);
    const nextPath = sectionToPath(targetSection);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({ section: targetSection }, '', nextPath);
    }
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ActiveComponent = sectionComponents[activeSection] || Home;

  const navigationContextValue = {
    setActiveSection: handleSetSection
  };

  return (
    <NavigationContext.Provider value={navigationContextValue}>
      <Background3D />
      <AnimatePresence>
        {showIntro && <IntroAnimation onAnimationComplete={handleIntroComplete} />}
      </AnimatePresence>

      <div
        className={cn("flex min-h-screen bg-transparent", "dark:bg-transparent")}
      >
        <Sidebar
          activeSection={activeSection}
          setActiveSection={handleSetSection}
          isOpen={isSidebarOpen}
          onSearchClick={() => setSearchOpen(true)}
        />

        <main
          ref={mainContentRef}
          className={cn(
            "flex-1 h-screen overflow-y-auto transition-all duration-300 ease-in-out",
            "lg:ml-72" // Use ml for left margin to accommodate the left-fixed sidebar
          )}
        >
          <div className="p-4 sm:p-8 max-w-7xl mx-auto pb-28 lg:pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Suspense fallback={<div className="flex justify-center items-center h-96 text-primary font-bold">{t('commonTexts.loading', language)}</div>}>
                  <ActiveComponent />
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Top Actions for Mobile & Desktop */}
        <div className="fixed top-4 right-4 z-50 flex gap-2 top-actions-container">
          <DarkModeToggle isDark={isDark} onToggle={toggleDark} />
          {/* Search Button – 3D glass style */}
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className={cn(
              "relative flex items-center justify-center w-10 h-10 rounded-full cursor-pointer select-none",
              "transition-all duration-300 active:scale-90 active:translate-y-[2px]",
              isDark
                ? "bg-slate-800 border border-white/10 shadow-[0_0_12px_rgba(59,130,246,0.2),0_4px_10px_rgba(0,0,0,0.5)] text-blue-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.35)]"
                : "bg-white border border-blue-100 shadow-[0_0_12px_rgba(29,78,216,0.15),0_4px_10px_rgba(0,0,0,0.1)] text-primary hover:shadow-[0_0_20px_rgba(29,78,216,0.25)]"
            )}
          >
            {/* depth layer */}
            <span className={cn(
              "absolute inset-0 rounded-full -z-10 translate-y-[3px]",
              isDark ? "bg-blue-900/50" : "bg-blue-100/80"
            )} style={{ filter: 'blur(1px)' }} />
            <Search className="w-5 h-5" />
          </button>

          {/* Hamburger – 3D glass style (mobile only) */}
          <button
            className={cn(
              "lg:hidden relative flex items-center justify-center w-10 h-10 rounded-full cursor-pointer select-none",
              "transition-all duration-300 active:scale-90 active:translate-y-[2px]",
              isDark
                ? "bg-slate-800 border border-white/10 shadow-[0_0_12px_rgba(59,130,246,0.2),0_4px_10px_rgba(0,0,0,0.5)] text-blue-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.35)]"
                : "bg-white border border-blue-100 shadow-[0_0_12px_rgba(29,78,216,0.15),0_4px_10px_rgba(0,0,0,0.1)] text-primary hover:shadow-[0_0_20px_rgba(29,78,216,0.25)]"
            )}
            onClick={() => setSidebarOpen(!isSidebarOpen)}
          >
            <span className={cn(
              "absolute inset-0 rounded-full -z-10 translate-y-[3px]",
              isDark ? "bg-blue-900/50" : "bg-blue-100/80"
            )} style={{ filter: 'blur(1px)' }} />
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Floating Dark Mode Toggle – removed (handled by top bar) */}

        {/* Search Modal */}
        <SearchModal
          isOpen={isSearchOpen}
          onClose={() => setSearchOpen(false)}
          setActiveSection={handleSetSection}
        />

        {/* Bottom Navigation for Mobile */}
        <BottomNav
          activeSection={activeSection}
          setActiveSection={handleSetSection}
          onSearchClick={() => setSearchOpen(true)}
        />

        {/* Floating Social Icons */}
        <FloatingSocials />

        {/* Amirni AI Assistant */}
        <AmirniAI />

        {/* Scroll to Top Button */}
        <AnimatePresence>
          {showToTop && (
            <motion.button
              onClick={scrollToTop}
              className="fixed bottom-24 lg:bottom-6 left-6 z-50 bg-gradient-to-br from-primary to-secondary text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center scroll-to-top-button"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
            >
              <ArrowUp />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Cookie Consent */}
        <CookieConsent />

        {/* Network Status */}
        <NetworkStatus />
      </div>
    </NavigationContext.Provider>
  );
};

export default App;

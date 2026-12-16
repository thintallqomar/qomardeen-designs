import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import BrandMark from './BrandMark';
import { Link, useParams } from 'react-router-dom';
import { Menu, X, ChevronDown, Compass, Brain, User, FileText, Download, LayoutGrid, Briefcase, Telescope, type LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeMenu from '@/components/ThemeMenu';
import { useTranslation } from 'react-i18next';
import { useLocalizedPath } from '@/hooks/useLocalizedNavigate';
import { supportedLanguages, languageNames, getFlagUrl, type SupportedLanguage } from '@/i18n';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon3D from './Icon3D';
import IconTooltip from './IconTooltip';

const LANG_PREFIX_RE = new RegExp(`^\\/(${supportedLanguages.join('|')})(?=\\/|$)`);

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);
  const [langOpen, setLangOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const localizedPath = useLocalizedPath();
  const currentLang = (lang || i18n.language?.slice(0, 2) || 'en') as SupportedLanguage;

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) setExploreOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close dropdowns on Escape for keyboard users
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExploreOpen(false);
        setLangOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Close a dropdown when focus leaves it entirely (keyboard tab-out)
  const handleBlur = (
    e: React.FocusEvent<HTMLDivElement>,
    close: () => void
  ) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) close();
  };

  // Primary navigation: the work, who I am, how to hire me. The logo is the way home; secondary reading lives in Explore.
  const mainNavItems: { name: string; href: string; Icon: LucideIcon }[] = [
    { name: t('nav.projects'), href: '/projects', Icon: LayoutGrid },
    { name: t('nav.about'), href: '/about', Icon: User },
    { name: t('nav.hire'), href: '/hire', Icon: Briefcase },
  ];

  const exploreItems = [
    { name: t('nav.blog', { defaultValue: 'Articles' }), href: '/explore/articles', Icon: FileText as LucideIcon, icon: <Icon3D variant="primary" size="sm"><FileText /></Icon3D>, desc: t('nav.articlesDesc', { defaultValue: 'Long-form essays' }) },
    { name: t('nav.thinking'), href: '/explore/thinking', Icon: Brain as LucideIcon, icon: <Icon3D variant="violet" size="sm"><Brain /></Icon3D>, desc: t('nav.thinkingDesc', { defaultValue: 'Short opinion pieces' }) },
    { name: t('nav.architecture'), href: '/explore/architecture', Icon: Compass as LucideIcon, icon: <Icon3D variant="teal" size="sm"><Compass /></Icon3D>, desc: t('nav.architectureDesc', { defaultValue: 'System design & patterns' }) },
    { name: t('nav.resources', { defaultValue: 'Resources' }), href: '/explore/resources', Icon: Download as LucideIcon, icon: <Icon3D variant="blue" size="sm"><Download /></Icon3D>, desc: t('nav.resourcesDesc', { defaultValue: 'Templates & downloads' }) },
  ];

  const isActive = (href: string) => {
    const currentPath = location.pathname.replace(LANG_PREFIX_RE, '') || '/';
    if (href === '/') return currentPath === '/';
    return currentPath.startsWith(href);
  };

  const isExploreActive = exploreItems.some(item => isActive(item.href));

  const switchLanguage = (newLang: SupportedLanguage) => {
    const currentPath = location.pathname.replace(LANG_PREFIX_RE, '') || '';
    i18n.changeLanguage(newLang);
    navigate(`/${newLang}${currentPath}`);
    setLangOpen(false);
  };

  const internationalLangs: SupportedLanguage[] = ['en', 'fr', 'es', 'de', 'pt', 'ru', 'ar'];
  const nigerianLangs: SupportedLanguage[] = ['yo', 'ha', 'ig', 'pcm'];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 border-b border-border shadow-sm">
      {/* Tapping anywhere outside the open menu closes it (and the tap does not hit the page underneath).
          Rendered into <body>: the header's blur effect would otherwise shrink a "full screen" layer to the header's size. */}
      {(isOpen || langOpen) &&
        createPortal(
          <div
            className="md:hidden fixed inset-0 z-40"
            aria-hidden="true"
            onClick={() => { setIsOpen(false); setLangOpen(false); }}
          />,
          document.body,
        )}
      <div className="container-custom">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link
            to={localizedPath('/')}
            aria-label="Qomardeen Tijani, home"
            title="Qomardeen Tijani"
            className="brand-link flex items-center shrink-0 rounded-md text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {mainNavItems.map(item => (
              <Link
                key={item.name}
                to={localizedPath(item.href)}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive(item.href) ? 'text-primary font-medium' : 'text-foreground hover:text-primary hover:bg-secondary/50'}`}
              >
                <item.Icon className="w-4 h-4 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                {item.name}
                {isActive(item.href) && (
                  <motion.div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" layoutId="nav-indicator" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
              </Link>
            ))}

            {/* Explore Mega Dropdown */}
            <div
              className="relative"
              ref={exploreRef}
              onMouseEnter={() => setExploreOpen(true)}
              onMouseLeave={() => setExploreOpen(false)}
              onBlur={(e) => handleBlur(e, () => setExploreOpen(false))}
            >
              <button
                onClick={() => setExploreOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={exploreOpen}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isExploreActive ? 'text-primary font-medium' : 'text-foreground hover:text-primary hover:bg-secondary/50'}`}
              >
                <Telescope className="w-4 h-4 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                {t('nav.explore', { defaultValue: 'Explore' })}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${exploreOpen ? 'rotate-180' : ''}`} />
                {isExploreActive && !exploreOpen && (
                  <motion.div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full" layoutId="nav-indicator" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
              </button>
              <AnimatePresence>
                {exploreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
                    className="absolute right-0 top-full mt-3 w-[340px] bg-background border border-border rounded-2xl shadow-xl overflow-hidden z-50"
                  >
                    <div className="p-2">
                      {exploreItems.map((item) => (
                        <Link
                          key={item.href}
                          to={localizedPath(item.href)}
                          onClick={() => setExploreOpen(false)}
                          className={`flex items-start gap-3 p-3 rounded-xl transition-colors group ${isActive(item.href) ? 'text-primary hover:bg-foreground/[0.05]' : 'hover:bg-foreground/[0.05]'}`}
                        >
                          {item.icon}
                          <div>
                            <div className={`text-sm font-medium ${isActive(item.href) ? 'text-primary' : 'text-foreground'}`}>{item.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Spacer */}
            <div className="w-px h-5 bg-border mx-1" />

            {/* Language Switcher */}
            <div
              className="relative"
              ref={langRef}
              onMouseEnter={() => setLangOpen(true)}
              onMouseLeave={() => setLangOpen(false)}
              onBlur={(e) => handleBlur(e, () => setLangOpen(false))}
            >
              <button
                onClick={() => setLangOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={langOpen}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary text-foreground transition-colors text-sm"
                aria-label="Change language"
              >
                <img src={getFlagUrl(currentLang)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
                <span className="text-xs font-medium">{languageNames[currentLang]}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
                    className="absolute right-0 top-full mt-3 w-[220px] bg-background border border-border rounded-2xl shadow-xl overflow-hidden z-50 max-h-[70vh] overflow-y-auto"
                  >
                    <div className="p-2">
                      {internationalLangs.map((lng) => (
                        <button
                          key={lng}
                          onClick={() => switchLanguage(lng)}
                          className={`flex items-center gap-3 w-full p-2.5 rounded-xl text-sm transition-colors ${currentLang === lng ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:bg-foreground/[0.05]'}`}
                        >
                          <img src={getFlagUrl(lng)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
                          <span>{languageNames[lng]}</span>
                        </button>
                      ))}

                      <div className="my-1.5 mx-2 flex items-center gap-2">
                        <div className="h-px flex-1 bg-border" />
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Nigeria</span>
                        <div className="h-px flex-1 bg-border" />
                      </div>

                      {nigerianLangs.map((lng) => (
                        <button
                          key={lng}
                          onClick={() => switchLanguage(lng)}
                          className={`flex items-center gap-3 w-full p-2.5 rounded-xl text-sm transition-colors ${currentLang === lng ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:bg-foreground/[0.05]'}`}
                        >
                          <img src={getFlagUrl(lng)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
                          <span>{languageNames[lng]}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme: automatic by time of day, or the visitor's own choice */}
            <ThemeMenu size="sm" />
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-1.5">
            <IconTooltip label="Change language" side="bottom">
              <button
                onClick={() => { setLangOpen(!langOpen); setIsOpen(false); }}
                className="h-10 min-w-10 px-2 rounded-lg bg-secondary/50 hover:bg-secondary text-foreground transition-colors inline-flex items-center justify-center gap-1"
                aria-label="Change language"
              >
                <img src={getFlagUrl(currentLang)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
              </button>
            </IconTooltip>
            <ThemeMenu />
            <IconTooltip label={isOpen ? 'Close menu' : 'Open menu'} side="bottom">
              <button onClick={() => { setIsOpen(!isOpen); setLangOpen(false); }} className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-foreground hover:text-primary hover:bg-secondary transition-colors" aria-label={isOpen ? 'Close menu' : 'Open menu'}>
                {isOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </IconTooltip>
          </div>
        </div>

        {/* Mobile Language Dropdown */}
        <AnimatePresence>
          {langOpen && (
            <motion.div
              className="md:hidden absolute right-4 top-14 bg-background border border-border rounded-2xl shadow-xl overflow-hidden w-[200px] z-50 max-h-[70vh] overflow-y-auto"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <div className="p-2">
                {internationalLangs.map((lng) => (
                  <button
                    key={lng}
                    onClick={() => switchLanguage(lng)}
                    className={`flex items-center gap-2.5 w-full p-2.5 rounded-xl text-sm transition-colors ${currentLang === lng ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:bg-foreground/[0.05]'}`}
                  >
                    <img src={getFlagUrl(lng)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
                    <span>{languageNames[lng]}</span>
                  </button>
                ))}
                <div className="my-1.5 mx-2 flex items-center gap-2">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Nigeria</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                {nigerianLangs.map((lng) => (
                  <button
                    key={lng}
                    onClick={() => switchLanguage(lng)}
                    className={`flex items-center gap-2.5 w-full p-2.5 rounded-xl text-sm transition-colors ${currentLang === lng ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:bg-foreground/[0.05]'}`}
                  >
                    <img src={getFlagUrl(lng)} alt="" className="w-5 h-3.5 rounded-[2px] object-cover" />
                    <span>{languageNames[lng]}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div className="md:hidden" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}>
              <div className="px-2 pt-2 pb-3 space-y-0.5 bg-background border-t border-border">
                {mainNavItems.map((item, index) => (
                  <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04, duration: 0.2 }}>
                    <Link
                      to={localizedPath(item.href)}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors text-sm ${isActive(item.href) ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:text-primary hover:bg-foreground/[0.05]'}`}
                    >
                      <item.Icon className="w-4 h-4 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                      {item.name}
                    </Link>
                  </motion.div>
                ))}
                {/* Explore: its own labelled group, so the primary pages stay on top */}
                <p className="flex items-center gap-2.5 px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <Telescope className="w-4 h-4 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                  {t('nav.explore', { defaultValue: 'Explore' })}
                </p>
                {/* The Explore pages hang off a guide line drawn from the centre of the telescope, and their icons
                    line up under the word Explore, so they read as one group below the main pages. */}
                <div className="ml-[19.5px] pl-[4px] border-l border-border space-y-0.5">
                {exploreItems.map((item, index) => (
                  <motion.div key={item.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (mainNavItems.length + index) * 0.04, duration: 0.2 }}>
                    <Link
                      to={localizedPath(item.href)}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors text-sm ${isActive(item.href) ? 'text-primary font-medium hover:bg-foreground/[0.05]' : 'text-foreground hover:text-primary hover:bg-foreground/[0.05]'}`}
                    >
                      <item.Icon className="w-4 h-4 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                      {item.name}
                    </Link>
                  </motion.div>
                ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navigation;

import React, { useRef } from 'react';
import { navLinks, socialLinks } from '../constants';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { t } from '../i18n';
import { Search, Bot, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  isOpen: boolean;
  onSearchClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection, isOpen, onSearchClick }) => {
  const navContainerRef = useRef<HTMLDivElement>(null);
  const { language, setLanguage } = useLanguage();

  const socialDesiredOrder = ['إنستجرام', 'فيسبوك', 'تيليجرام', 'واتساب'];
  const sidebarSocials = socialDesiredOrder
    .map(name => socialLinks.find(link => link.name === name))
    .filter(Boolean) as typeof socialLinks;

  return (
    <aside className={cn(
      "fixed top-0 left-0 h-screen bg-primary text-white shadow-xl transition-transform duration-300 ease-in-out z-40",
      "w-72 flex flex-col",
      "lg:translate-x-0 dark:bg-gray-900 dark:border-r dark:border-white/10",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="text-center p-8 pb-6 flex-shrink-0">
        <div className="w-20 h-20 rounded-full mx-auto mb-4 border-2 border-white/30 shadow-lg bg-white dark:bg-gray-800 flex items-center justify-center">
          <span className="text-3xl font-bold text-primary dark:text-blue-400">HA</span>
        </div>
        <h1 className="text-xl font-bold">{t('sidebar.name', language)}</h1>
        <p className="text-sm text-white/80 mt-1">{t('sidebar.title', language)}</p>
        <div className="mt-4 flex justify-center gap-3 text-sm">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setLanguage('ar');
            }}
            className={cn(
              'px-4 py-2 rounded-xl border border-white/40 font-bold transition-all duration-300',
              language === 'ar' ? 'bg-white text-primary shadow-lg scale-110' : 'bg-white/10 text-white/80 hover:bg-white/20'
            )}
          >
            AR
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setLanguage('fr');
            }}
            className={cn(
              'px-4 py-2 rounded-xl border border-white/40 font-bold transition-all duration-300',
              language === 'fr' ? 'bg-white text-primary shadow-lg scale-110' : 'bg-white/10 text-white/80 hover:bg-white/20'
            )}
          >
            FR
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setLanguage('en');
            }}
            className={cn(
              'px-4 py-2 rounded-xl border border-white/40 font-bold transition-all duration-300',
              language === 'en' ? 'bg-white text-primary shadow-lg scale-110' : 'bg-white/10 text-white/80 hover:bg-white/20'
            )}
          >
            EN
          </motion.button>
        </div>
        <div className="w-1/2 h-px bg-white/20 mx-auto mt-6"></div>
      </div>

      <div ref={navContainerRef} className="flex-1 overflow-y-auto custom-scrollbar">
        <nav className="p-6 pt-0 flex flex-col gap-2">
          <motion.button
            onClick={onSearchClick}
            className="flex items-center gap-4 p-3 rounded-lg font-semibold text-base transition-all duration-200 text-white/90 hover:bg-white/20 hover:translate-x-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Search className="w-5 h-5" />
            {t('commonTexts.search', language)}
          </motion.button>

          <motion.button
            onClick={() => window.dispatchEvent(new CustomEvent('open-amirni-ai'))}
            className="flex items-center justify-between p-3 rounded-xl font-bold text-base transition-all duration-300 text-white bg-gradient-to-r from-purple-500/40 via-pink-500/30 to-indigo-500/40 border border-white/30 hover:border-white/60 shadow-lg hover:scale-105"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.03 }}
          >
            <div className="flex items-center gap-3">
              <Bot className="w-5 h-5 text-yellow-300 animate-pulse" />
              <span>Amirni AI</span>
            </div>
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-yellow-300">
              AI
            </span>
          </motion.button>

          {navLinks.map((link, index) => {
            const href = link.id === 'home' ? '/' : `/${link.id === 'gaza' ? 'articles' : link.id === 'chat' ? 'contact' : link.id}`;
            return (
            <motion.a
              key={link.id}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection(link.id);
              }}
              className={cn(
                "flex items-center gap-4 p-3 rounded-lg font-semibold text-base transition-all duration-200 flex-shrink-0",
                activeSection === link.id
                  ? "bg-white/90 text-primary shadow-lg scale-105"
                  : "text-white/90 hover:bg-white/20 hover:translate-x-1"
              )}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <link.icon className="w-5 h-5" />
              {t(`navLabels.${link.id}`, language) || link.title}
            </motion.a>
            );
          })}
        </nav>

        {/* Footer Links & Socials */}
        <div className="p-6 pt-0 border-t border-white/20">
          {/* Social Links in Sidebar */}
          <div className="flex justify-center gap-4 mb-6 pt-6">
            {sidebarSocials.map((link) => (
              <motion.a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 hover:text-white transition-colors"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                title={link.name}
              >
                <link.IconComponent size={20} />
              </motion.a>
            ))}
          </div>

          <div className="text-xs text-white/60 space-y-2">
            <div className="flex flex-wrap gap-3 justify-center">
              <a
                href="/privacy"
                onClick={(e) => { e.preventDefault(); setActiveSection('privacy'); }}
                className="hover:text-white transition-colors"
              >
                {t('navLabels.privacy', language) || 'سياسة الخصوصية'}
              </a>
              <a
                href="/terms"
                onClick={(e) => { e.preventDefault(); setActiveSection('terms'); }}
                className="hover:text-white transition-colors"
              >
                {t('navLabels.terms', language) || 'شروط الاستخدام'}
              </a>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              <a
                href="/contact"
                onClick={(e) => { e.preventDefault(); setActiveSection('contact'); }}
                className="hover:text-white transition-colors"
              >
                {t('navLabels.contact', language)}
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => { e.preventDefault(); setActiveSection('disclaimer'); }}
                className="hover:text-white transition-colors"
              >
                {t('navLabels.disclaimer', language)}
              </a>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

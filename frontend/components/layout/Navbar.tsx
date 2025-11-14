'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiMenu, FiX, FiGlobe } from 'react-icons/fi'
import { useLanguage } from '@/context/LanguageContext'

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { dictionary, toggleLanguage, language } = useLanguage()

  const navItems = [
    { label: dictionary.nav.hero as string, href: '#hero' },
    { label: dictionary.nav.about as string, href: '#about' },
    { label: dictionary.nav.skills as string, href: '#skills' },
    { label: dictionary.nav.projects as string, href: '#projects' },
    { label: dictionary.nav.services as string, href: '#services' },
    { label: dictionary.nav.testimonials as string, href: '#testimonials' },
    { label: dictionary.nav.blog as string, href: '#blog' },
    { label: dictionary.nav.contact as string, href: '#contact' }
  ]

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled ? 'glass-panel backdrop-blur-md py-3 shadow-lg/10' : 'py-6'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          <Link href="#hero" className="text-xl font-bold gradient-text">
            {language === 'ar' ? 'محمد معتصم | مطور Full-Stack' : 'Mohammed Moatasem | Full-Stack Developer'}
          </Link>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-slate-300 hover:text-white transition-colors duration-200"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              className="px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors"
            >
              {dictionary.nav.admin as string}
            </Link>
            <button
              onClick={() => toggleLanguage()}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:text-white hover:border-sky-500 transition-colors"
            >
              <FiGlobe />
              {dictionary.nav.language as string}
            </button>
          </nav>

          <button
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-sky-500/10 text-sky-400"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="فتح القائمة"
          >
            {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mt-4 pb-4 border-t border-slate-800"
          >
            <nav className="flex flex-col gap-3 pt-4 text-sm font-medium">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-slate-300 hover:text-white transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                className="px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-semibold transition-colors text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                {dictionary.nav.admin as string}
              </Link>
              <button
                onClick={() => {
                  toggleLanguage()
                  setIsMenuOpen(false)
                }}
                className="px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:text-white"
              >
                {dictionary.nav.language as string}
              </button>
            </nav>
          </motion.div>
        )}
      </div>
    </motion.header>
  )
}

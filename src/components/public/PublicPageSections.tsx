import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getSiteAppearance, isSectionVisible } from '../../lib/siteAppearance';
import { PublicHeader } from './PublicHeader';
import { PublicHero } from './PublicHero';
import { PublicExpertise } from './PublicExpertise';
import { PublicProjects } from './PublicProjects';
import { PublicArticles } from './PublicArticles';
import { PublicQuote } from './PublicQuote';
import { PublicContact } from './PublicContact';
import { PublicFooter } from './PublicFooter';
import { FloatingWidgets } from './FloatingWidgets';

export function PublicPageSections() {
  const { profile, theme, isAuthenticated, setShowLoginModal } = useApp();
  const appearance = getSiteAppearance(profile);
  const visible = (section: Parameters<typeof isSectionVisible>[1]) => isSectionVisible(profile, section);
  const heroRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);
  const hasContent = (['expertise', 'projects', 'articles', 'quote', 'contact', 'footer'] as const).some(visible);
  const sticky = appearance.stickyHero && hasContent && visible('hero');

  useEffect(() => {
    const hero = heroRef.current;
    const content = contentRef.current;
    if (!hero || !content || !sticky) { setCovered(false); return; }
    const desktop = window.matchMedia('(min-width: 768px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.getElementById('public-header');
    const bar = document.getElementById('top-global-bar');
    const sync = () => {
      const enabled = !reduced.matches && (desktop.matches || appearance.stickyHeroMobile);
      const headerHeight = (header?.offsetHeight || 0) + (bar?.offsetHeight || 0);
      // A tall hero first scrolls normally until its bottom is visible, then sticks.
      hero.style.setProperty('--hero-sticky-top', `${Math.min(headerHeight, window.innerHeight - hero.offsetHeight)}px`);
      const rect = hero.getBoundingClientRect();
      const next = content.getBoundingClientRect();
      setCovered(enabled && next.top <= Math.max(rect.top, headerHeight) && next.bottom >= rect.bottom);
    };
    sync();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : undefined;
    [hero, content, header, bar].forEach(el => { if (el) observer?.observe(el); });
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    desktop.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      desktop.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [sticky, appearance.stickyHeroMobile, appearance.sections.header, isAuthenticated]);

  return <>
    {visible('header') && <PublicHeader />}
    {visible('hero') && <div ref={heroRef} className={`relative z-0 ${sticky ? (appearance.stickyHeroMobile ? 'portfolio-sticky-hero portfolio-sticky-mobile' : 'portfolio-sticky-hero') : ''}`} style={{ visibility: sticky && covered ? 'hidden' : undefined }} inert={sticky && covered ? true : undefined}>
      <PublicHero backgroundPaused={sticky && covered} />
    </div>}
    {hasContent && <div ref={contentRef} className={`relative z-10 ${theme === 'dark' ? 'bg-[#121212]' : 'bg-[#F9F7F2]'}`}>
      {visible('expertise') && <PublicExpertise />}
      {visible('projects') && <PublicProjects />}
      {visible('articles') && <PublicArticles />}
      {visible('quote') && <PublicQuote />}
      {visible('contact') && <PublicContact />}
      {visible('footer') && <PublicFooter />}
    </div>}
    {visible('widgets') && <FloatingWidgets />}
    {!visible('header') && !isAuthenticated && <button type="button" onClick={() => setShowLoginModal(true)} className="fixed bottom-3 left-3 z-40 rounded-lg border border-[#C5A059]/40 bg-[#121212] px-3 py-2 text-xs text-[#E8D4A8]">دخول الإدارة</button>}
  </>;
}

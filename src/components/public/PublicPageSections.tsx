import { foregroundSections, readGlass, revealProgress } from '../../lib/heroGlass';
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
  const hasContent = foregroundSections.some(visible);
  const glass = readGlass(appearance.glass);
  const sticky = appearance.stickyHero && hasContent && visible('hero');

  useEffect(() => {
    const hero = heroRef.current;
    const content = contentRef.current;
    if (!hero || !content || !sticky) { setCovered(false); return; }
    const desktop = window.matchMedia('(min-width: 768px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.getElementById('public-header');
    const bar = document.getElementById('top-global-bar');
    let frame = 0;
    const paint = () => {
      frame = 0;
      const enabled = !reduced.matches && (desktop.matches || appearance.stickyHeroMobile);
      const inset = (header?.offsetHeight || 0) + (bar?.offsetHeight || 0);
      const height = window.innerHeight;
      const top = content.getBoundingClientRect().top;
      const progress = enabled && glass.enabled ? revealProgress(top, height, inset) : 0;
      hero.style.setProperty('--hero-sticky-top', `${Math.min(inset, height - hero.offsetHeight)}px`);
      hero.style.setProperty('--hero-inset', `${inset}px`);
      hero.style.setProperty('--hero-fade', String(1 - progress));
      hero.style.setProperty('--hero-dim', String(progress * glass.dim / 100));
      hero.style.setProperty('--hero-blur', `${progress * glass.blur}px`);
      content.classList.toggle('glass-content', enabled && glass.enabled);
      setCovered(enabled && (glass.enabled ? progress >= 1 : top <= inset));
    };
    const sync = () => { if (!frame) frame = requestAnimationFrame(paint); };
    sync();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : undefined;
    [hero, content, header, bar].forEach(el => { if (el) observer?.observe(el); });
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    desktop.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      content.classList.remove('glass-content');
      for (const name of ['sticky-top', 'inset', 'fade', 'dim', 'blur']) hero.style.removeProperty('--hero-' + name);
      observer?.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      desktop.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [sticky, theme, glass.cinematic, glass.enabled, glass.dim, glass.blur, appearance.stickyHeroMobile, appearance.sections.header, isAuthenticated]);

  const cinema = glass.enabled && glass.cinematic;
  const cinemaStyle = {
    '--cinema-opacity': glass.cinemaOpacity / 100,
    '--cinema-blur': glass.cinemaBlur + 'px',
  } as React.CSSProperties;
  return <>
    {visible('header') && <PublicHeader />}
    {visible('hero') && <div ref={heroRef} className={`relative z-0 ${cinema ? "cinema-cards" : ""} ${sticky ? (appearance.stickyHeroMobile ? 'portfolio-sticky-hero portfolio-sticky-mobile' : 'portfolio-sticky-hero') : ''}`} style={{ ...cinemaStyle, visibility: sticky && covered && !glass.enabled ? 'hidden' : undefined }} inert={sticky && covered ? true : undefined}>
      <PublicHero backgroundPaused={sticky && covered && (!glass.enabled || !glass.animate)} />
    </div>}
    {hasContent && <div ref={contentRef} style={{
      ...cinemaStyle,
      '--glass-card': glass.cardOpacity / 100,
      '--glass-blur': glass.cardBlur + 'px',
      ...Object.fromEntries(foregroundSections.map(key => ['--glass-' + key, glass.sectionOpacity[key] / 100])),
    } as React.CSSProperties} className={`relative z-10 ${cinema ? "cinema-cards" : ""} ${theme === 'dark' ? 'bg-[#121212]' : 'bg-[#F9F7F2]'}`}>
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

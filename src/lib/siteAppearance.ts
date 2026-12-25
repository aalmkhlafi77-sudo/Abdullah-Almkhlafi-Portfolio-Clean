import { readGlass } from './heroGlass';
import type { ProfileData, ProjectItem, ProjectImageDisplay, SiteAppearance, SiteSection } from '../types';

export const siteSections = [
  ['header', 'رأس الصفحة والتنقل'],
  ['hero', 'الهيرو والنبذة الشخصية'],
  ['metrics', 'بطاقات الإحصائيات'],
  ['expertise', 'الخدمات والحلول (القسم الرئيسي)'],
  ['servicesHero', 'مقدمة الخدمات'],
  ['brandVideo', 'شاشة الفيديو'],
  ['servicesDirectory', 'دليل الخدمات والاستشارات'],
  ['integratedSolutions', 'الحلول المتكاملة'],
  ['methodology', 'منهجية العمل'],
  ['relatedProjects', 'دراسات الحالة والمشاريع المرتبطة'],
  ['servicesCta', 'دعوة طلب الخدمات والاستشارات'],
  ['projects', 'معرض الأعمال'],
  ['articles', 'المقالات'],
  ['quote', 'الاقتباس'],
  ['contact', 'التواصل'],
  ['footer', 'تذييل الصفحة'],
  ['widgets', 'الأزرار العائمة'],
] as const satisfies readonly (readonly [SiteSection, string])[];

export const expertiseChildren: SiteSection[] = ['servicesHero', 'brandVideo', 'servicesDirectory', 'integratedSolutions', 'methodology', 'relatedProjects', 'servicesCta'];

export const defaultProjectImage: ProjectImageDisplay = {
  fit: 'contain', ratio: '16:9', x: 50, y: 50, zoom: 100, background: 'blur', showBadge: true,
};

function bounded(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

export function normalizeProjectImage(value?: Partial<ProjectImageDisplay> | null): ProjectImageDisplay {
  return {
    fit: value?.fit === 'cover' ? 'cover' : value?.fit === 'scale-down' ? 'scale-down' : 'contain',
    ratio: value?.ratio === '4:3' || value?.ratio === '1:1' || value?.ratio === '3:2' ? value.ratio : '16:9',
    x: bounded(value?.x, 50, 0, 100),
    y: bounded(value?.y, 50, 0, 100),
    zoom: bounded(value?.zoom, 100, 100, 180),
    background: value?.background === 'solid' ? 'solid' : 'blur',
    showBadge: value?.showBadge !== false,
  };
}

export function getSiteAppearance(profile: Pick<ProfileData, 'siteAppearance'>): SiteAppearance {
  const value = profile.siteAppearance;
  return {
    sections: Object.fromEntries(siteSections.map(([key]) => [key, value?.sections?.[key] !== false])) as Record<SiteSection, boolean>,
    glass: readGlass(value?.glass),
    stickyHero: value?.stickyHero !== false,
    stickyHeroMobile: value?.stickyHeroMobile === true,
    projectImage: normalizeProjectImage(value?.projectImage),
  };
}

export function isSectionVisible(profile: Pick<ProfileData, 'siteAppearance'>, section: SiteSection): boolean {
  const sections = getSiteAppearance(profile).sections;
  if (section === 'metrics') return sections.hero && sections.metrics;
  if (expertiseChildren.includes(section)) return sections.expertise && sections[section];
  if (section === 'expertise') return sections.expertise && expertiseChildren.some(key => sections[key]);
  return sections[section];
}

export function resolveProjectImage(profile: Pick<ProfileData, 'siteAppearance'>, project: Pick<ProjectItem, 'imageFit' | 'imageDisplay'>): ProjectImageDisplay {
  return normalizeProjectImage({
    ...getSiteAppearance(profile).projectImage,
    ...(project.imageFit ? { fit: project.imageFit } : {}),
    ...project.imageDisplay,
  });
}

export const publicNavLinks = [
  { id: 'hero', section: 'hero', label: 'الرئيسية', href: '#hero' },
  { id: 'about', section: 'hero', label: 'نبذة عني', href: '#about' },
  { id: 'expertise', section: 'expertise', label: 'الخدمات والحلول', href: '#expertise' },
  { id: 'projects', section: 'projects', label: 'أعمالي', href: '#projects' },
  { id: 'articles', section: 'articles', label: 'المقالات', href: '#articles' },
  { id: 'contact', section: 'contact', label: 'تواصل معي', href: '#contact' },
] as const satisfies readonly { id: string; section: SiteSection; label: string; href: string }[];

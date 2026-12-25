import { foregroundSections, readGlass, type HeroGlass } from '../../lib/heroGlass';
import React from 'react';
import { useApp } from '../../context/AppContext';
import { expertiseChildren, getSiteAppearance, siteSections, defaultProjectImage, resolveProjectImage } from '../../lib/siteAppearance';
import type { SiteAppearance } from '../../types';
import { ProjectCardImage } from '../public/ProjectCardImage';
import { ProjectImageControls } from './ProjectImageControls';

function Toggle({ label, checked, onChange, disabled = false }: { label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  return <label className={`flex items-center justify-between gap-3 rounded-xl border border-current/10 px-3 py-2.5 text-sm ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
    <span>{label}</span>
    <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e => onChange(e.target.checked)} className="w-5 h-5 accent-[#C5A059]" />
  </label>;
}

export function AppearanceSettings() {
  const { profile, updateProfile, showcaseBarConfig, updateShowcaseBarConfig, projects, updateProject } = useApp();
  const appearance = getSiteAppearance(profile);
  const change = (updates: Partial<SiteAppearance>) => updateProfile({ siteAppearance: { ...appearance, ...updates } });
  const glass = readGlass(appearance.glass);
  const patch = (updates: Partial<HeroGlass>) => change({ glass: { ...glass, ...updates } });
  return <div className="space-y-6">
    <div>
      <h3 className="text-lg font-bold">التحكم في ظهور أقسام الصفحة</h3>
      <p className="text-xs opacity-75 leading-relaxed mt-1">إخفاء القسم لا يحذف محتواه. التعديلات تظهر في المسودة؛ احفظها وانشرها لتطبيقها على الزوار.</p>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {siteSections.map(([key, label]) => <div key={key} className={key === 'expertise' ? 'sm:col-span-2' : ''}>
        <Toggle label={label} checked={appearance.sections[key]} disabled={(key === 'metrics' && !appearance.sections.hero) || (expertiseChildren.includes(key) && !appearance.sections.expertise)} onChange={checked => change({ sections: { ...appearance.sections, [key]: checked } })} />
        {key === 'integratedSolutions' && <div className="mt-2">
          <Toggle label="عرض المنصات والتطبيقات (داخل الحلول)" checked={showcaseBarConfig.enabled} disabled={!appearance.sections.expertise || !appearance.sections.integratedSolutions} onChange={enabled => updateShowcaseBarConfig({ enabled })} />
        </div>}
      </div>)}
    </div>
    <button type="button" className="text-xs font-bold text-[#C5A059] underline" onClick={() => { change({ sections: Object.fromEntries(siteSections.map(([key]) => [key, true])) as SiteAppearance['sections'] }); updateShowcaseBarConfig({ enabled: true }); }}>إظهار جميع الأقسام</button>
    <div className="space-y-3 border-t border-current/10 pt-5">
      <h3 className="font-bold">حركة الهيرو عند التمرير</h3>
      <Toggle label="تثبيت الهيرو وتمرير الأقسام فوقه" checked={appearance.stickyHero} onChange={stickyHero => change({ stickyHero })} />
      <Toggle label="تطبيق التثبيت على الجوال أيضًا" checked={appearance.stickyHeroMobile} disabled={!appearance.stickyHero} onChange={stickyHeroMobile => change({ stickyHeroMobile })} />
      <Toggle label="إظهار خلفية الهيرو بين البطاقات مع تلاشي المقدمة" checked={glass.enabled} onChange={enabled => patch({ enabled })} />
      {glass.enabled && <Toggle label="بطاقات زجاجية بتنسيق معرض العقارات" checked={glass.cinematic} onChange={cinematic => patch({ cinematic })} />}
      {glass.enabled && <>
        <Toggle label="استمرار حركة الخلفية بعد تلاشي المقدمة" checked={glass.animate} onChange={animate => patch({ animate })} />
        <div className="grid gap-4 sm:grid-cols-2">
          {([['dim', 'تعتيم الخلفية', 0, 80, '%'], ['blur', 'ضبابية الخلفية', 0, 10, 'px'], [glass.cinematic ? 'cinemaOpacity' : 'cardOpacity', 'عتامة البطاقات', glass.cinematic ? 0 : 60, 100, '%'], [glass.cinematic ? 'cinemaBlur' : 'cardBlur', 'ضبابية زجاج البطاقات', 0, 24, 'px']] as const).map(([key, label, min, max, unit]) =>
            <label key={key} className="text-sm">{label} <b dir="ltr">{glass[key]}{unit}</b>
              <input type="range" className="block w-full accent-[#C5A059]" dir="ltr" min={min} max={max} value={glass[key]} onChange={e => patch({ [key]: Number(e.target.value) })} />
            </label>)}
        </div>
        <details className="rounded-xl border border-current/10 p-3">
          <summary className="cursor-pointer font-bold text-sm">شفافية خلفية كل قسم</summary>
          <div className="grid gap-4 sm:grid-cols-2 mt-4">
            {foregroundSections.map(key => <label key={key} className="text-sm">
              {siteSections.find(([id]) => id === key)?.[1]} <b dir="ltr">{100 - glass.sectionOpacity[key]}%</b>
              <input type="range" dir="ltr" className="block w-full accent-[#C5A059]" value={100 - glass.sectionOpacity[key]} onChange={e => patch({ sectionOpacity: { ...glass.sectionOpacity, [key]: 100 - Number(e.target.value) } })} />
            </label>)}
          </div>
        </details>
        <button type="button" className="text-xs underline" onClick={() => change({ glass: readGlass() })}>استعادة إعدادات الزجاج الافتراضية</button>
      </>}
    </div>
    <div className="space-y-3 border-t border-current/10 pt-5">
      <h3 className="font-bold">إعدادات صور معرض الأعمال (الافتراضية)</h3>
      <ProjectImageControls value={appearance.projectImage} onChange={updates => change({ projectImage: { ...appearance.projectImage, ...updates } })} />
      <button type="button" className="text-xs font-bold text-[#C5A059] underline" onClick={() => change({ projectImage: defaultProjectImage })}>استعادة إعدادات الصور الافتراضية</button>
      <h4 className="text-sm font-bold pt-3">تخصيص صورة كل مشروع</h4>
      {projects.map(project => <details key={project.id} className="rounded-xl border border-current/10 p-3">
        <summary className="cursor-pointer font-semibold text-sm">{project.title}</summary>
        <div className="mt-3 space-y-2">
          <div className="max-w-sm rounded-xl overflow-hidden"><ProjectCardImage project={project} display={resolveProjectImage(profile, project)} /></div>
          <ProjectImageControls value={resolveProjectImage(profile, project)} onChange={updates => updateProject(project.id, { imageDisplay: { ...project.imageDisplay, ...updates } })} />
          <button type="button" className="text-xs font-bold text-[#C5A059] underline" onClick={() => updateProject(project.id, { imageDisplay: undefined, imageFit: undefined })}>استخدام الإعدادات العامة</button>
        </div>
      </details>)}
    </div>
  </div>;
}

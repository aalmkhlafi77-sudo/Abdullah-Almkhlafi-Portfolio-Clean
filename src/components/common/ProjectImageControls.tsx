import React from 'react';
import type { ProjectImageDisplay } from '../../types';

export function ProjectImageControls({ value, onChange }: { value: ProjectImageDisplay; onChange: (updates: Partial<ProjectImageDisplay>) => void }) {
  const field = 'w-full rounded-lg border border-current/20 bg-transparent px-2 py-2 text-xs focus:outline-none focus:border-[#C5A059]';
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      <label className="space-y-1">
        <span className="block font-semibold">استيعاب الصورة</span>
        <select className={field} value={value.fit} onChange={e => onChange({ fit: e.target.value as ProjectImageDisplay['fit'] })}>
          <option value="contain">احتواء كامل دون قص</option>
          <option value="cover">ملء الإطار مع قص الأطراف</option>
          <option value="scale-down">الحجم الطبيعي أو تصغيره</option>
        </select>
      </label>
      <label className="space-y-1">
        <span className="block font-semibold">نسبة الإطار</span>
        <select className={field} value={value.ratio} onChange={e => onChange({ ratio: e.target.value as ProjectImageDisplay['ratio'] })}>
          {(['16:9', '4:3', '3:2', '1:1'] as const).map(ratio => <option key={ratio} value={ratio}>{ratio}</option>)}
        </select>
      </label>
      {([['x', 'الموضع الأفقي', 0, 100], ['y', 'الموضع الرأسي', 0, 100], ['zoom', 'تكبير الصورة', 100, 180]] as const).map(([key, label, min, max]) => (
        <label key={key} className="space-y-1">
          <span className="flex justify-between font-semibold">{label}<span dir="ltr">{value[key]}%</span></span>
          <input className="w-full accent-[#C5A059]" dir="ltr" type="range" min={min} max={max} value={value[key]} onChange={e => onChange({ [key]: Number(e.target.value) })} />
        </label>
      ))}
      <label className="space-y-1">
        <span className="block font-semibold">خلفية الحاوية</span>
        <select className={field} value={value.background} onChange={e => onChange({ background: e.target.value as ProjectImageDisplay['background'] })}>
          <option value="blur">ضبابية من الصورة</option>
          <option value="solid">خلفية داكنة موحدة</option>
        </select>
      </label>
      <label className="flex items-center gap-2 sm:col-span-2">
        <input type="checkbox" checked={value.showBadge} className="accent-[#C5A059]" onChange={e => onChange({ showBadge: e.target.checked })} />
        إظهار ملصق التصنيف فوق الصورة
      </label>
    </div>
  );
}

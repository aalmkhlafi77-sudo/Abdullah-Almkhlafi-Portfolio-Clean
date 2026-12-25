import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { ProjectImageDisplay, ProjectItem } from '../../types';

export function ProjectCardImage({ project, display, children }: { project: Pick<ProjectItem, 'imageUrl' | 'title' | 'category'>; display: ProjectImageDisplay; children?: React.ReactNode }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const available = Boolean(project.imageUrl && failedUrl !== project.imageUrl);
  return <div className="project-media relative isolate overflow-hidden bg-[#0F0E0C]" style={{ aspectRatio: display.ratio.replace(':', '/') }}>
    {available && display.background === 'blur' && <img src={project.imageUrl} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 z-0 h-full w-full object-cover blur-xl opacity-30 scale-110 pointer-events-none" />}
    {available ? <img src={project.imageUrl} alt={project.title} loading="lazy" onError={() => setFailedUrl(project.imageUrl)}
      className="absolute inset-0 z-10 h-full w-full transition-transform duration-300 pointer-events-none"
      style={{ objectFit: display.fit, objectPosition: `${display.x}% ${display.y}%`, transformOrigin: `${display.x}% ${display.y}%`, transform: `scale(${display.zoom / 100})` }} />
      : <div role="img" aria-label={project.title} className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#E8D4A8]/70"><ImageOff className="w-7 h-7" /><span className="text-xs">الصورة غير متوفرة</span></div>}
    {children}
    {display.showBadge && project.category && <div className="pointer-events-none absolute top-3 right-3 z-30 max-w-[70%] truncate rounded-full border border-[#C5A059]/60 bg-[#121212]/90 px-2.5 py-1 text-[11px] font-semibold text-[#E8D4A8] shadow-md backdrop-blur-md">{project.category}</div>}
  </div>;
}

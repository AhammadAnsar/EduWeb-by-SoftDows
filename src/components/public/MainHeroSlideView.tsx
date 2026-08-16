import React from 'react';
import { HeroSlide } from '@/src/types';
import { RouterLink } from '@/src/lib/router/Router';

interface MainHeroSlideViewProps {
  slide: HeroSlide;
  isActive: boolean;
}

export const MainHeroSlideView: React.FC<MainHeroSlideViewProps> = ({ slide, isActive }) => {
  if (!isActive) return null;

  const getAlignmentClass = () => {
    switch (slide.textAlignment) {
      case 'center': return 'text-center items-center';
      case 'right': return 'text-right items-end';
      default: return 'text-left items-start';
    }
  };

  const getPositionClass = () => {
    switch (slide.textPosition) {
      case 'center': return 'justify-center';
      case 'right': return 'justify-end';
      default: return 'justify-start';
    }
  };

  // Determine Image URLs
  const desktopImg = slide.desktopImageUrl || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80';
  // Use mobile specific if available, fallback to desktop
  const mobileImg = slide.mobileImageUrl || desktopImg;

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col md:flex-row bg-slate-900 overflow-hidden" role="group" aria-roledescription="slide">
      {/* Background/Image layer */}
      <div className="absolute inset-0 z-0">
        <picture>
          <source media="(max-width: 768px)" srcSet={mobileImg} />
          <img 
            src={desktopImg} 
            alt={slide.desktopImageAlt || ''} 
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </picture>
        {slide.overlayEnabled && (
          <div 
            className="absolute inset-0 bg-slate-900" 
            style={{ opacity: (slide.overlayStrength || 50) / 100 }}
          />
        )}
      </div>

      {/* Content layer */}
      <div className={`relative z-10 w-full h-full max-w-7xl mx-auto px-6 md:px-12 flex ${getPositionClass()} items-center`}>
        <div className={`flex flex-col max-w-2xl text-white ${getAlignmentClass()} animate-in fade-in slide-in-from-bottom-8 duration-700`}>
          {slide.eyebrow && (
            <span className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-emerald-400 bg-emerald-950/50 uppercase rounded-full border border-emerald-500/30">
              {slide.eyebrow}
            </span>
          )}
          
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-4 drop-shadow-sm">
            {slide.headline}
          </h2>
          
          {slide.description && (
            <p className="text-base md:text-lg lg:text-xl text-slate-200 mb-8 max-w-xl drop-shadow-sm leading-relaxed">
              {slide.description}
            </p>
          )}

          <div className="flex flex-wrap gap-4">
            {slide.primaryCta?.enabled && slide.primaryCta.label && (
              <RouterLink
                to={slide.primaryCta.url || '#'}
                target={slide.primaryCta.target === '_blank' ? '_blank' : undefined}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors shadow-lg"
              >
                {slide.primaryCta.label}
              </RouterLink>
            )}
            
            {slide.secondaryCta?.enabled && slide.secondaryCta.label && (
              <RouterLink
                to={slide.secondaryCta.url || '#'}
                target={slide.secondaryCta.target === '_blank' ? '_blank' : undefined}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold rounded-lg transition-colors border border-white/20 shadow-lg"
              >
                {slide.secondaryCta.label}
              </RouterLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

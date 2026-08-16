import React from 'react';
import { HeroSlide } from '@/src/types';
import { MainHeroSlideView } from '@/src/components/public/MainHeroSlideView';

export const PublicSliderPreview: React.FC<{ slide: HeroSlide }> = ({ slide }) => {
  return (
    <div className="w-full h-full relative bg-slate-100 flex items-center justify-center">
      <MainHeroSlideView slide={slide} isActive={true} />
    </div>
  );
};

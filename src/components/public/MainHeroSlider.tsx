import React, { useState, useEffect, useCallback } from 'react';
import { HeroSlide } from '@/src/types';
import { MainHeroSlideView } from './MainHeroSlideView';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface MainHeroSliderProps {
  slides: HeroSlide[];
}

export const MainHeroSlider: React.FC<MainHeroSliderProps> = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Auto-play logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isHovered && slides.length > 1) {
      interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
      }, 6000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isHovered, slides.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  if (!slides || slides.length === 0) {
    return null;
  }

  const showControls = slides.length > 1;

  return (
    <section 
      className="relative w-full h-[550px] md:h-[650px] group focus-within:ring-4 focus-within:ring-emerald-500 overflow-hidden bg-slate-900"
      onMouseEnter={() => setIsHovered(true)}
      onTouchStart={(e) => setTouchStart(e.targetTouches[0].clientX)}
      onTouchMove={(e) => setTouchEnd(e.targetTouches[0].clientX)}
      onTouchEnd={() => {
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        if (distance > 50) handleNext();
        if (distance < -50) handlePrev();
        setTouchStart(null);
        setTouchEnd(null);
      }}
      onMouseLeave={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label="Homepage Highlights"
    >
      {/* Slides */}
      {slides.map((slide, index) => (
        <div 
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
          aria-hidden={index !== currentIndex}
        >
          <MainHeroSlideView slide={slide} isActive={index === currentIndex} />
        </div>
      ))}

      {/* Controls */}
      {showControls && (
        <>
          <div className="absolute z-20 inset-y-0 left-0 flex items-center px-2 md:px-4">
            <button
              onClick={handlePrev}
              className="p-2 md:p-3 bg-black/30 hover:bg-black/60 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100 border border-white/10"
              aria-label="Previous slide"
            >
              <ChevronLeft size={24} />
            </button>
          </div>
          <div className="absolute z-20 inset-y-0 right-0 flex items-center px-2 md:px-4">
            <button
              onClick={handleNext}
              className="p-2 md:p-3 bg-black/30 hover:bg-black/60 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100 border border-white/10"
              aria-label="Next slide"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Pagination and Play/Pause */}
          <div className="absolute z-20 bottom-6 inset-x-0 flex items-center justify-center gap-3">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 rounded-full backdrop-blur-sm transition-colors"
              aria-label={isPlaying ? "Pause autoplay" : "Start autoplay"}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <div className="flex gap-2 bg-black/20 px-3 py-2 rounded-full backdrop-blur-sm">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === currentIndex}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${idx === currentIndex ? 'bg-emerald-500 scale-125' : 'bg-white/50 hover:bg-white/80'}`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

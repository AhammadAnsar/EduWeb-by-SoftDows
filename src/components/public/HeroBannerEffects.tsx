import React, { useState, useEffect, useRef } from 'react';
import {
  HeroBannerSlideItem,
  HeroBannerFitMode,
  HeroBannerTransitionStyle,
  HeroBannerTextPosition
} from '../../types/school';

export type CoreHeroTransition =
  | 'wipe'
  | 'split'
  | 'reveal'
  | 'random_bars'
  | 'page_curl'
  | 'dissolve'
  | 'peel_off'
  | 'curtains'
  | 'fracture'
  | 'crush'
  | 'ripple'
  | 'honeycomb'
  | 'switch'
  | 'flip';

export const HERO_BANNER_14_TRANSITIONS: CoreHeroTransition[] = [
  'wipe',
  'split',
  'reveal',
  'random_bars',
  'page_curl',
  'dissolve',
  'peel_off',
  'curtains',
  'fracture',
  'crush',
  'ripple',
  'honeycomb',
  'switch',
  'flip'
];

export const HERO_TRANSITION_LABELS_BN: Record<HeroBannerTransitionStyle, string> = {
  random: 'র‍্যান্ডম ট্রান্সজিশন (প্রতি স্লাইডে ভিন্ন - ডিফল্ট)',
  wipe: '১. Wipe (ওয়াইপ)',
  split: '২. Split (স্প্লিট - দ্বিখণ্ডিত)',
  reveal: '৩. Reveal (রিভিল - উন্মোচন)',
  random_bars: '৪. Random Bars (র‍্যান্ডম বারস)',
  page_curl: '৫. Page Curl (পেইজ কার্ল - পাতা উল্টানো)',
  dissolve: '৬. Dissolve (ডিজলভ - মসৃণ মিশ্রণ)',
  peel_off: '৭. Peel Off (পিল অফ - বাম/ডান)',
  curtains: '৮. Curtains (কার্টেনস - মঞ্চের পর্দা)',
  fracture: '৯. Fracture (ফ্র্যাকচার - জ্যামিতিক বিভাজন)',
  crush: '১০. Crush (ক্রাশ - ত্রিমাত্রিক সংকোচন)',
  ripple: '১১. Ripple (রিপল - পানির ঢেউ)',
  honeycomb: '১২. HoneyComb (হানিকম্ব - মৌচাক গ্রিড)',
  switch: '১৩. Switch (সুইচ - স্থান পরিবর্তন)',
  flip: '১৪. Flip (ফ্লিপ - থ্রিডি রোটেশন)',
  cinematic_fade: 'সিনেমাটিক স্মুথ ফেইড (ক্লাসিক)',
  silk_glide: 'মডার্ন সিল্ক গ্লাইড (ক্লাসিক)',
  soft_reveal: 'সফট স্কেল রিভিল (ক্লাসিক)'
};

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBnNum = (val: number | string): string =>
  String(val).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);

interface HeroBannerSlideStageProps {
  slides: HeroBannerSlideItem[];
  currentIndex: number;
  fitMode: HeroBannerFitMode;
  transitionStyle: HeroBannerTransitionStyle;
  globalTextPosition: HeroBannerTextPosition;
  isBn: boolean;
  schoolNameBn: string;
  schoolNameEn: string;
  showEffectBadge?: boolean;
}

// 12 vertical bars with randomized delays for Random Bars transition
const RANDOM_BAR_SLICES = [
  { left: 0, right: 91.2, centerL: 4.2, centerR: 95.4, delay: 0 },
  { left: 8.2, right: 82.9, centerL: 12.5, centerR: 87.1, delay: 190 },
  { left: 16.5, right: 74.6, centerL: 20.8, centerR: 78.8, delay: 70 },
  { left: 24.8, right: 66.2, centerL: 29.2, centerR: 70.4, delay: 280 },
  { left: 33.1, right: 57.9, centerL: 37.5, centerR: 62.1, delay: 130 },
  { left: 41.5, right: 49.6, centerL: 45.8, centerR: 53.8, delay: 340 },
  { left: 49.8, right: 41.2, centerL: 54.2, centerR: 45.4, delay: 40 },
  { left: 58.1, right: 32.9, centerL: 62.5, centerR: 37.1, delay: 230 },
  { left: 66.5, right: 24.6, centerL: 70.8, centerR: 28.8, delay: 160 },
  { left: 74.8, right: 16.2, centerL: 79.2, centerR: 20.4, delay: 310 },
  { left: 83.1, right: 7.9, centerL: 87.5, centerR: 12.1, delay: 95 },
  { left: 91.5, right: 0, centerL: 95.8, centerR: 4.2, delay: 210 }
];

// 24 mosaic dissolve tiles (6 cols x 4 rows) with pseudo-random stagger delays
const DISSOLVE_TILES = (() => {
  const cols = 6;
  const rows = 4;
  const staggerOrder = [
    3, 18, 7, 22, 11, 0,
    15, 5, 20, 9, 23, 13,
    1, 16, 10, 4, 19, 8,
    21, 12, 2, 17, 6, 14
  ];
  const tiles: { clip: string; delay: number; origin: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const top = Math.max(0, r * (100 / rows) - 0.35);
      const bottom = Math.max(0, 100 - (r + 1) * (100 / rows) - 0.35);
      const left = Math.max(0, c * (100 / cols) - 0.35);
      const right = Math.max(0, 100 - (c + 1) * (100 / cols) - 0.35);
      const cx = (c + 0.5) * (100 / cols);
      const cy = (r + 0.5) * (100 / rows);
      tiles.push({
        clip: `inset(${top.toFixed(2)}% ${right.toFixed(2)}% ${bottom.toFixed(2)}% ${left.toFixed(2)}%)`,
        delay: staggerOrder[idx] * 20,
        origin: `${cx.toFixed(1)}% ${cy.toFixed(1)}%`
      });
    }
  }
  return tiles;
})();

// 6 interlocking crystalline shards for Fracture transition
const FRACTURE_SHARDS = [
  {
    clip: 'polygon(0% 0%, 38% 0%, 44% 54%, 0% 58%)',
    origin: '20% 28%',
    tx: '-24%',
    ty: '-22%',
    rot: '-9deg',
    delay: 0
  },
  {
    clip: 'polygon(37.5% 0%, 72% 0%, 64% 52%, 43.5% 54%)',
    origin: '54% 26%',
    tx: '4%',
    ty: '-28%',
    rot: '6deg',
    delay: 35
  },
  {
    clip: 'polygon(71.5% 0%, 100% 0%, 100% 56%, 63.5% 52%)',
    origin: '84% 27%',
    tx: '26%',
    ty: '-20%',
    rot: '10deg',
    delay: 15
  },
  {
    clip: 'polygon(0% 57%, 44% 53%, 36% 100%, 0% 100%)',
    origin: '20% 78%',
    tx: '-25%',
    ty: '24%',
    rot: '8deg',
    delay: 45
  },
  {
    clip: 'polygon(43.5% 53%, 64.5% 51%, 70% 100%, 35.5% 100%)',
    origin: '53% 76%',
    tx: '-3%',
    ty: '28%',
    rot: '-7deg',
    delay: 20
  },
  {
    clip: 'polygon(64% 51%, 100% 55%, 100% 100%, 69.5% 100%)',
    origin: '84% 76%',
    tx: '25%',
    ty: '24%',
    rot: '-9deg',
    delay: 60
  }
];

// 10 interlocking hexagonal/honeycomb-arranged cells with exact centroid transform-origins
const HONEYCOMB_CELLS = [
  {
    clip: 'polygon(0% 0%, 24% 0%, 29% 28%, 22% 56%, 0% 56%)',
    origin: '13% 28%',
    delay: 0
  },
  {
    clip: 'polygon(23.5% 0%, 50% 0%, 55% 28%, 48% 56%, 21.5% 56%, 28.5% 28%)',
    origin: '38% 28%',
    delay: 75
  },
  {
    clip: 'polygon(49.5% 0%, 76% 0%, 81% 28%, 74% 56%, 47.5% 56%, 54.5% 28%)',
    origin: '64% 28%',
    delay: 150
  },
  {
    clip: 'polygon(75.5% 0%, 100% 0%, 100% 56%, 73.5% 56%, 80.5% 28%)',
    origin: '88% 28%',
    delay: 45
  },
  {
    clip: 'polygon(0% 54%, 22.5% 54%, 28% 78%, 21% 100%, 0% 100%)',
    origin: '12% 77%',
    delay: 110
  },
  {
    clip: 'polygon(22% 54%, 48.5% 54%, 54% 78%, 47% 100%, 20.5% 100%, 27.5% 78%)',
    origin: '37% 77%',
    delay: 210
  },
  {
    clip: 'polygon(48% 54%, 74.5% 54%, 80% 78%, 73% 100%, 46.5% 100%, 53.5% 78%)',
    origin: '63% 77%',
    delay: 30
  },
  {
    clip: 'polygon(74% 54%, 100% 54%, 100% 100%, 72.5% 100%, 79.5% 78%)',
    origin: '88% 77%',
    delay: 175
  }
];

interface ActiveTransitionState {
  displayIndex: number;
  prevIndex: number;
  isAnimating: boolean;
  effect: CoreHeroTransition;
  peelDir: 'left' | 'right';
  animKey: number;
  appliedStyle: HeroBannerTransitionStyle;
}

function resolveNextEffect(
  style: HeroBannerTransitionStyle,
  lastEffect: CoreHeroTransition
): CoreHeroTransition {
  if (
    style === 'random' ||
    style === 'cinematic_fade' ||
    style === 'silk_glide' ||
    style === 'soft_reveal'
  ) {
    const candidates = HERO_BANNER_14_TRANSITIONS.filter((t) => t !== lastEffect);
    const randomIdx = Math.floor(Math.random() * candidates.length);
    return candidates[randomIdx] || 'wipe';
  }
  if ((HERO_BANNER_14_TRANSITIONS as readonly string[]).includes(style)) {
    return style as CoreHeroTransition;
  }
  return 'wipe';
}

export const HeroBannerSlideStage: React.FC<HeroBannerSlideStageProps> = ({
  slides,
  currentIndex,
  fitMode,
  transitionStyle,
  globalTextPosition,
  isBn,
  schoolNameBn,
  schoolNameEn,
  showEffectBadge = false
}) => {
  const safeCurrentIndex =
    slides.length > 0 ? ((currentIndex % slides.length) + slides.length) % slides.length : 0;

  const lastRandomRef = useRef<CoreHeroTransition>('flip');

  const [trans, setTrans] = useState<ActiveTransitionState>(() => ({
    displayIndex: safeCurrentIndex,
    prevIndex: safeCurrentIndex,
    isAnimating: false,
    effect: resolveNextEffect(transitionStyle, 'flip'),
    peelDir: 'right',
    animKey: 0,
    appliedStyle: transitionStyle
  }));

  // Synchronous state update during render when slide index changes:
  // Eliminates any 1-frame flash of the new slide before the animation begins!
  if (safeCurrentIndex !== trans.displayIndex) {
    const chosenEffect = resolveNextEffect(transitionStyle, lastRandomRef.current);
    lastRandomRef.current = chosenEffect;
    const nextPeelDir: 'left' | 'right' =
      chosenEffect === 'peel_off'
        ? trans.peelDir === 'right'
          ? 'left'
          : 'right'
        : trans.peelDir;

    setTrans({
      displayIndex: safeCurrentIndex,
      prevIndex: trans.displayIndex,
      isAnimating: true,
      effect: chosenEffect,
      peelDir: nextPeelDir,
      animKey: trans.animKey + 1,
      appliedStyle: transitionStyle
    });
  } else if (transitionStyle !== trans.appliedStyle) {
    // When user changes the transition dropdown in CMS, immediately preview the newly chosen effect!
    const chosenEffect = resolveNextEffect(transitionStyle, lastRandomRef.current);
    lastRandomRef.current = chosenEffect;
    const fallbackPrev =
      slides.length > 1
        ? (safeCurrentIndex - 1 + slides.length) % slides.length
        : safeCurrentIndex;

    setTrans({
      displayIndex: safeCurrentIndex,
      prevIndex: fallbackPrev,
      isAnimating: true,
      effect: chosenEffect,
      peelDir: trans.peelDir === 'right' ? 'left' : 'right',
      animKey: trans.animKey + 1,
      appliedStyle: transitionStyle
    });
  }

  useEffect(() => {
    if (!trans.isAnimating) return;
    const timer = setTimeout(() => {
      setTrans((prev) => ({
        ...prev,
        prevIndex: prev.displayIndex,
        isAnimating: false
      }));
    }, 1040);
    return () => clearTimeout(timer);
  }, [trans.animKey, trans.isAnimating]);

  const activeSlide = slides[trans.displayIndex] || slides[0];
  const outgoingSlide = slides[trans.prevIndex] || activeSlide;
  const activeEffect = trans.effect;
  const peelDirection = trans.peelDir;

  if (!activeSlide) return null;

  const renderSlideImageContent = (slide: HeroBannerSlideItem, isLightweightSlice = false) => {
    const conciseTitle = isBn ? slide.titleBn : slide.titleEn || slide.titleBn;
    return (
      <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none">
        {fitMode === 'smart_contain' && (
          <img
            src={slide.imageUrl || undefined}
            alt=""
            aria-hidden="true"
            className={`hidden sm:block absolute inset-0 w-full h-full object-cover object-center scale-110 opacity-55 select-none pointer-events-none ${
              isLightweightSlice ? 'blur-md' : 'blur-2xl'
            }`}
          />
        )}
        <img
          src={slide.imageUrl || undefined}
          alt={conciseTitle || (isBn ? schoolNameBn : schoolNameEn)}
          className={
            fitMode === 'smart_contain'
              ? 'relative z-10 w-full h-full object-cover sm:object-contain object-center block select-none'
              : fitMode === 'natural_auto'
              ? 'relative z-10 w-full h-full object-contain object-center mx-auto block select-none'
              : 'relative z-10 w-full h-full object-cover object-center block select-none'
          }
        />
      </div>
    );
  };

  const renderSlideCaptionOverlay = (slide: HeroBannerSlideItem, idx: number, show: boolean) => {
    const conciseTitle = isBn ? slide.titleBn : slide.titleEn || slide.titleBn;
    const conciseSubtitle = isBn ? slide.subtitleBn : slide.subtitleEn || slide.subtitleBn;
    const effectivePos =
      slide.textPosition && slide.textPosition !== 'inherit'
        ? slide.textPosition
        : globalTextPosition;

    return (
      <>
        {/* পজিশন ১: উপরে ডানদিকে (সংক্ষিপ্ত শিরোনাম — মোবাইল ভিউতে হাইড) */}
        {effectivePos === 'top' && conciseTitle && conciseTitle.trim() !== '' && (
          <div
            className={`hidden sm:flex absolute sm:top-4 sm:right-4 z-40 sm:max-w-md md:max-w-lg bg-slate-950/75 backdrop-blur-md border border-white/20 text-white px-3.5 py-2 rounded-xl shadow-lg items-center gap-2 transition-all duration-500 ease-out pointer-events-none ${
              show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_#34d399]" />
            <span className="text-xs md:text-[13px] font-bold tracking-tight text-white/95 break-words leading-snug">
              {conciseTitle}
            </span>
            {slides.length > 1 && (
              <span className="text-[10px] font-mono tabular-nums text-amber-300/90 bg-white/10 px-1.5 py-0.5 rounded shrink-0">
                {toBnNum(idx + 1)}/{toBnNum(slides.length)}
              </span>
            )}
          </div>
        )}

        {/* পজিশন ২: নিচে বামদিকে (শিরোনাম ও ট্যাগলাইন — মোবাইল ভিউতে হাইড) */}
        {effectivePos === 'bottom' &&
          ((conciseTitle && conciseTitle.trim() !== '') ||
            (conciseSubtitle && conciseSubtitle.trim() !== '')) && (
            <div
              className={`hidden sm:block absolute sm:bottom-4 sm:left-4 z-40 sm:max-w-xl bg-slate-950/80 backdrop-blur-md border border-white/20 text-white px-4 py-2.5 rounded-xl shadow-lg transition-all duration-500 ease-out pointer-events-none ${
                show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'
              }`}
            >
              {conciseTitle && conciseTitle.trim() !== '' && (
                <div className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1.5 shadow-[0_0_8px_#34d399]" />
                  <h3 className="text-sm md:text-base font-extrabold tracking-tight text-white break-words leading-snug">
                    {conciseTitle}
                  </h3>
                </div>
              )}
              {conciseSubtitle && conciseSubtitle.trim() !== '' && (
                <p className="text-xs text-emerald-200/95 break-words leading-snug mt-0.5 pl-4">
                  {conciseSubtitle}
                </p>
              )}
            </div>
          )}
      </>
    );
  };

  return (
    <div
      className={`relative w-full overflow-hidden select-none bg-slate-950 ${
        fitMode === 'natural_auto' ? 'h-auto sm:min-h-[210px] md:min-h-[260px]' : 'h-auto sm:h-full'
      }`}
      style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
    >
      {/* Natural Aspect Ratio Sizer for Mobile (< 640px) and Natural-Auto Fit Mode */}
      <img
        src={activeSlide.imageUrl}
        alt=""
        aria-hidden="true"
        className={
          fitMode === 'natural_auto'
            ? 'w-full h-auto max-h-[380px] block opacity-0 pointer-events-none select-none'
            : 'w-full h-auto block sm:hidden opacity-0 pointer-events-none select-none'
        }
      />
      <style>{`
        /* 1. WIPE */
        @keyframes hbWipeIn {
          0% { clip-path: inset(0 100% 0 0); transform: scale(1.03); }
          100% { clip-path: inset(0 0% 0 0); transform: scale(1); }
        }
        @keyframes hbWipeBeam {
          0% { left: -6%; opacity: 0.95; }
          85% { opacity: 0.9; }
          100% { left: 102%; opacity: 0; }
        }
        @keyframes hbSubtleOut {
          0% { transform: scale(1); filter: brightness(1); }
          100% { transform: scale(0.975); filter: brightness(0.7); }
        }

        /* 2. SPLIT (Opening smoothly from horizontal center to top & bottom edges over full 1s) */
        @keyframes hbSplitTopOut {
          0% { transform: translateY(0%); filter: brightness(1); }
          100% { transform: translateY(-51%); filter: brightness(0.65); }
        }
        @keyframes hbSplitBottomOut {
          0% { transform: translateY(0%); filter: brightness(1); }
          100% { transform: translateY(51%); filter: brightness(0.65); }
        }
        @keyframes hbZoomRevealIn {
          0% { transform: scale(1.09); filter: brightness(0.68); }
          100% { transform: scale(1); filter: brightness(1); }
        }

        /* 3. REVEAL (Smooth parallax reveal) */
        @keyframes hbRevealOut {
          0% { transform: translateX(0%) scale(1); opacity: 1; filter: brightness(1); }
          100% { transform: translateX(-42%) scale(0.92); opacity: 0; filter: brightness(0.55); }
        }
        @keyframes hbRevealParallaxIn {
          0% { transform: translateX(16%) scale(1.06); filter: brightness(0.72); }
          100% { transform: translateX(0%) scale(1); filter: brightness(1); }
        }

        /* 4. RANDOM BARS (In-place vertical slat expansion so image never misaligns) */
        @keyframes hbRandomBarFade {
          0% { opacity: 0; filter: brightness(1.35); }
          100% { opacity: 1; filter: brightness(1); }
        }

        /* 5. PAGE CURL (True diagonal page peel with synchronized 3D curling cylinder flap) */
        @keyframes hbPageCurlOutClip {
          0% {
            clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 100% 100%, 0% 100%);
            filter: brightness(1);
          }
          50% {
            clip-path: polygon(0% 0%, 58% 0%, 38% 100%, 0% 100%, 0% 100%);
            filter: brightness(0.92);
          }
          100% {
            clip-path: polygon(0% 0%, 0% 0%, -18% 100%, 0% 100%, 0% 100%);
            filter: brightness(0.75);
          }
        }
        @keyframes hbPageCurlRoller {
          0% { left: 102%; opacity: 0.95; transform: rotate(14deg) scaleX(0.75); }
          50% { left: 44%; opacity: 1; transform: rotate(14deg) scaleX(1.1); }
          100% { left: -24%; opacity: 0; transform: rotate(14deg) scaleX(0.9); }
        }

        /* 6. DISSOLVE (24-tile mosaic stipple dissolve) */
        @keyframes hbDissolveTileIn {
          0% { opacity: 0; filter: brightness(1.32) contrast(1.08); }
          100% { opacity: 1; filter: brightness(1) contrast(1); }
        }

        /* 7. PEEL OFF (LEFT / RIGHT) */
        @keyframes hbPeelLeftOut {
          0% {
            transform-origin: left bottom;
            transform: perspective(1400px) rotateY(0deg) rotateZ(0deg) translate3d(0%, 0%, 0px);
            opacity: 1;
            filter: brightness(1);
          }
          100% {
            transform-origin: left bottom;
            transform: perspective(1400px) rotateY(-58deg) rotateZ(-8deg) translate3d(-88%, -10%, 60px);
            opacity: 0;
            filter: brightness(0.6);
          }
        }
        @keyframes hbPeelRightOut {
          0% {
            transform-origin: right bottom;
            transform: perspective(1400px) rotateY(0deg) rotateZ(0deg) translate3d(0%, 0%, 0px);
            opacity: 1;
            filter: brightness(1);
          }
          100% {
            transform-origin: right bottom;
            transform: perspective(1400px) rotateY(58deg) rotateZ(8deg) translate3d(88%, -10%, 60px);
            opacity: 0;
            filter: brightness(0.6);
          }
        }

        /* 8. CURTAINS (Anchored at outer walls, parting from center 50% to 0% & 100%) */
        @keyframes hbCurtainLeftPart {
          0% {
            transform-origin: left center;
            transform: translateX(0%) scaleX(1);
            filter: brightness(1);
          }
          100% {
            transform-origin: left center;
            transform: translateX(-51%) scaleX(0.78);
            filter: brightness(0.65);
          }
        }
        @keyframes hbCurtainRightPart {
          0% {
            transform-origin: right center;
            transform: translateX(0%) scaleX(1);
            filter: brightness(1);
          }
          100% {
            transform-origin: right center;
            transform: translateX(51%) scaleX(0.78);
            filter: brightness(0.65);
          }
        }

        /* 10. CRUSH (3D inward fold & crush) */
        @keyframes hbCrushOut {
          0% {
            transform: perspective(1300px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);
            opacity: 1;
            filter: brightness(1);
          }
          100% {
            transform: perspective(1300px) rotateX(60deg) rotateY(-10deg) scale3d(0.18, 0.42, 0.6) translateY(16%);
            opacity: 0;
            filter: brightness(0.28);
          }
        }
        @keyframes hbCrushIn {
          0% {
            transform: perspective(1300px) rotateX(-20deg) scale(0.86);
            opacity: 0.15;
            filter: brightness(0.65);
          }
          100% {
            transform: perspective(1300px) rotateX(0deg) scale(1);
            opacity: 1;
            filter: brightness(1);
          }
        }

        /* 11. RIPPLE (Concentric water wave reveal) */
        @keyframes hbRippleCircleIn {
          0% { clip-path: circle(0% at 50% 50%); transform: scale(1.08); }
          100% { clip-path: circle(115% at 50% 50%); transform: scale(1); }
        }
        @keyframes hbRippleWaveRing {
          0% {
            transform: translate(-50%, -50%) scale(0.05);
            opacity: 0.85;
          }
          100% {
            transform: translate(-50%, -50%) scale(2.8);
            opacity: 0;
          }
        }

        /* 12. HONEYCOMB (Hexagonal cell flip-in around each cell's centroid) */
        @keyframes hbHoneycombCellIn {
          0% {
            opacity: 0;
            transform: perspective(900px) rotateY(50deg) scale(0.68);
            filter: brightness(1.35);
          }
          100% {
            opacity: 1;
            transform: perspective(900px) rotateY(0deg) scale(1);
            filter: brightness(1);
          }
        }

        /* 13. SWITCH (3D Keynote Deck Card Swap) */
        @keyframes hbSwitchCardOut {
          0% {
            transform: perspective(1400px) translate3d(0%, 0, 0px) rotateY(0deg) scale(1);
            z-index: 25;
            opacity: 1;
          }
          48% {
            transform: perspective(1400px) translate3d(40%, 0, -140px) rotateY(-22deg) scale(0.82);
            z-index: 15;
            opacity: 0.85;
          }
          100% {
            transform: perspective(1400px) translate3d(6%, 0, -240px) rotateY(-6deg) scale(0.85);
            z-index: 10;
            opacity: 0;
          }
        }
        @keyframes hbSwitchCardIn {
          0% {
            transform: perspective(1400px) translate3d(-40%, 0, -180px) rotateY(22deg) scale(0.82);
            z-index: 12;
            opacity: 0.35;
          }
          48% {
            transform: perspective(1400px) translate3d(-16%, 0, -40px) rotateY(10deg) scale(0.93);
            z-index: 30;
            opacity: 0.95;
          }
          100% {
            transform: perspective(1400px) translate3d(0%, 0, 0px) rotateY(0deg) scale(1);
            z-index: 30;
            opacity: 1;
          }
        }

        /* 14. FLIP (3D 180-deg Y-rotation with mid-flip scale so edges never clip) */
        @keyframes hbFlipCardOut {
          0% {
            transform: perspective(1400px) rotateY(0deg) scale(1);
            opacity: 1;
            filter: brightness(1);
          }
          50% {
            transform: perspective(1400px) rotateY(90deg) scale(0.86);
            opacity: 0.65;
            filter: brightness(0.55);
          }
          50.01%, 100% {
            transform: perspective(1400px) rotateY(90deg) scale(0.86);
            opacity: 0;
          }
        }
        @keyframes hbFlipCardIn {
          0%, 49.99% {
            transform: perspective(1400px) rotateY(-90deg) scale(0.86);
            opacity: 0;
          }
          50% {
            transform: perspective(1400px) rotateY(-90deg) scale(0.86);
            opacity: 0.75;
            filter: brightness(0.65);
          }
          100% {
            transform: perspective(1400px) rotateY(0deg) scale(1);
            opacity: 1;
            filter: brightness(1);
          }
        }
      `}</style>

      {/* Non-animating steady state */}
      {!trans.isAnimating && (
        <div className="absolute inset-0">
          {renderSlideImageContent(activeSlide)}
          {renderSlideCaptionOverlay(activeSlide, trans.displayIndex, true)}
        </div>
      )}

      {/* Active 1.0s transition state keyed by animKey so rapid clicks or repeated effects always restart cleanly */}
      {trans.isAnimating && (
        <div
          key={trans.animKey}
          className="absolute inset-0"
        >
          {/* 1. WIPE */}
          {activeEffect === 'wipe' && (
            <>
              <div
                className="absolute inset-0 z-10"
                style={{ animation: 'hbSubtleOut 1000ms ease-out forwards' }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              <div
                className="relative z-20 w-full h-full"
                style={{
                  willChange: 'clip-path, transform',
                  animation: 'hbWipeIn 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute top-0 bottom-0 w-12 z-30 bg-gradient-to-r from-transparent via-white/45 to-transparent blur-xs pointer-events-none"
                style={{ animation: 'hbWipeBeam 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
              />
            </>
          )}

          {/* 2. SPLIT */}
          {activeEffect === 'split' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{
                  willChange: 'transform, filter',
                  animation: 'hbZoomRevealIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  clipPath: 'inset(0 0 50% 0)',
                  willChange: 'transform',
                  animation: 'hbSplitTopOut 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  clipPath: 'inset(50% 0 0 0)',
                  willChange: 'transform',
                  animation: 'hbSplitBottomOut 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
            </>
          )}

          {/* 3. REVEAL */}
          {activeEffect === 'reveal' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{
                  willChange: 'transform, filter',
                  animation: 'hbRevealParallaxIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 shadow-2xl pointer-events-none"
                style={{
                  willChange: 'transform, opacity',
                  animation: 'hbRevealOut 960ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
            </>
          )}

          {/* 4. RANDOM BARS */}
          {activeEffect === 'random_bars' && (
            <>
              <div className="absolute inset-0 z-10">{renderSlideImageContent(outgoingSlide)}</div>
              {RANDOM_BAR_SLICES.map((bar, barIdx) => {
                const animName = `hbBarSlice_${barIdx}`;
                return (
                  <React.Fragment key={barIdx}>
                    <style>{`
                      @keyframes ${animName} {
                        0% {
                          clip-path: inset(0 ${bar.centerR}% 0 ${bar.centerL}%);
                          opacity: 0;
                        }
                        100% {
                          clip-path: inset(0 ${bar.right}% 0 ${bar.left}%);
                          opacity: 1;
                        }
                      }
                    `}</style>
                    <div
                      className={
                        barIdx === 0 && fitMode === 'natural_auto'
                          ? 'relative z-20 w-full h-full'
                          : 'absolute inset-0 z-20 pointer-events-none'
                      }
                      style={{
                        clipPath: `inset(0 ${bar.centerR}% 0 ${bar.centerL}%)`,
                        opacity: 0,
                        willChange: 'clip-path, opacity',
                        animation: `${animName} 640ms cubic-bezier(0.22, 1, 0.36, 1) ${bar.delay}ms forwards, hbRandomBarFade 640ms ease-out ${bar.delay}ms forwards`
                      }}
                    >
                      {renderSlideImageContent(activeSlide, true)}
                    </div>
                  </React.Fragment>
                );
              })}
            </>
          )}

          {/* 5. PAGE CURL */}
          {activeEffect === 'page_curl' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{ animation: 'hbZoomRevealIn 1000ms ease-out forwards' }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  willChange: 'clip-path',
                  animation: 'hbPageCurlOutClip 1000ms cubic-bezier(0.25, 0.8, 0.25, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              {/* 3D Curling Page Cylinder Flap & Shadow */}
              <div
                className="absolute -top-[28%] h-[156%] w-20 sm:w-28 z-30 pointer-events-none shadow-[-18px_0_32px_rgba(0,0,0,0.65)]"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(15,23,42,0.55) 0%, rgba(255,255,255,0.85) 26%, rgba(241,245,249,0.95) 54%, rgba(148,163,184,0.8) 84%, rgba(15,23,42,0.4) 100%)',
                  animation: 'hbPageCurlRoller 1000ms cubic-bezier(0.25, 0.8, 0.25, 1) forwards'
                }}
              />
            </>
          )}

          {/* 6. DISSOLVE */}
          {activeEffect === 'dissolve' && (
            <>
              <div className="absolute inset-0 z-10">{renderSlideImageContent(outgoingSlide)}</div>
              {DISSOLVE_TILES.map((tile, tIdx) => (
                <div
                  key={tIdx}
                  className={
                    tIdx === 0 && fitMode === 'natural_auto'
                      ? 'relative z-20 w-full h-full'
                      : 'absolute inset-0 z-20 pointer-events-none'
                  }
                  style={{
                    clipPath: tile.clip,
                    opacity: 0,
                    willChange: 'opacity',
                    animation: `hbDissolveTileIn 520ms cubic-bezier(0.22, 1, 0.36, 1) ${tile.delay}ms forwards`
                  }}
                >
                  {renderSlideImageContent(activeSlide, true)}
                </div>
              ))}
            </>
          )}

          {/* 7. PEEL OFF (LEFT / RIGHT) */}
          {activeEffect === 'peel_off' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{ animation: 'hbZoomRevealIn 1000ms ease-out forwards' }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 pointer-events-none shadow-2xl"
                style={{
                  willChange: 'transform, opacity',
                  animation: `${
                    peelDirection === 'left' ? 'hbPeelLeftOut' : 'hbPeelRightOut'
                  } 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards`
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
                <div
                  className={`absolute inset-0 z-30 pointer-events-none ${
                    peelDirection === 'left'
                      ? 'bg-gradient-to-r from-white/35 via-black/35 to-transparent'
                      : 'bg-gradient-to-l from-white/35 via-black/35 to-transparent'
                  }`}
                />
              </div>
            </>
          )}

          {/* 8. CURTAINS */}
          {activeEffect === 'curtains' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{ animation: 'hbZoomRevealIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              {/* Left Stage Curtain */}
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  clipPath: 'inset(0 50% 0 0)',
                  willChange: 'transform',
                  animation: 'hbCurtainLeftPart 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
                <div className="absolute top-0 bottom-0 left-[40%] w-[10%] z-30 bg-gradient-to-r from-transparent via-black/35 to-white/25 pointer-events-none" />
              </div>
              {/* Right Stage Curtain */}
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  clipPath: 'inset(0 0 0 50%)',
                  willChange: 'transform',
                  animation: 'hbCurtainRightPart 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
                <div className="absolute top-0 bottom-0 left-[50%] w-[10%] z-30 bg-gradient-to-l from-transparent via-black/35 to-white/25 pointer-events-none" />
              </div>
            </>
          )}

          {/* 9. FRACTURE */}
          {activeEffect === 'fracture' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{ animation: 'hbZoomRevealIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              {FRACTURE_SHARDS.map((shard, sIdx) => {
                const shardAnim = `hbFractureShard_${sIdx}`;
                return (
                  <React.Fragment key={sIdx}>
                    <style>{`
                      @keyframes ${shardAnim} {
                        0% {
                          transform-origin: ${shard.origin};
                          transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
                          opacity: 1;
                          filter: brightness(1.1);
                        }
                        100% {
                          transform-origin: ${shard.origin};
                          transform: translate3d(${shard.tx}, ${shard.ty}, 0) rotate(${shard.rot}) scale(0.76);
                          opacity: 0;
                          filter: brightness(0.5);
                        }
                      }
                    `}</style>
                    <div
                      className="absolute inset-0 z-20 pointer-events-none"
                      style={{
                        clipPath: shard.clip,
                        willChange: 'transform, opacity',
                        animation: `${shardAnim} 920ms cubic-bezier(0.22, 1, 0.36, 1) ${shard.delay}ms forwards`
                      }}
                    >
                      {renderSlideImageContent(outgoingSlide, true)}
                    </div>
                  </React.Fragment>
                );
              })}
            </>
          )}

          {/* 10. CRUSH */}
          {activeEffect === 'crush' && (
            <>
              <div
                className="relative z-10 w-full h-full"
                style={{
                  willChange: 'transform, opacity',
                  animation: 'hbCrushIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  willChange: 'transform, opacity',
                  animation: 'hbCrushOut 960ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
            </>
          )}

          {/* 11. RIPPLE */}
          {activeEffect === 'ripple' && (
            <>
              <div className="absolute inset-0 z-10">{renderSlideImageContent(outgoingSlide)}</div>
              <div
                className="relative z-20 w-full h-full"
                style={{
                  willChange: 'clip-path, transform',
                  animation: 'hbRippleCircleIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
              {[0, 150, 300].map((delayMs, rIdx) => (
                <div
                  key={rIdx}
                  className="absolute left-1/2 top-1/2 w-56 h-56 rounded-full border-2 border-white/50 shadow-[0_0_24px_rgba(255,255,255,0.45),inset_0_0_24px_rgba(52,211,153,0.35)] z-30 pointer-events-none"
                  style={{
                    animation: `hbRippleWaveRing 900ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms forwards`
                  }}
                />
              ))}
            </>
          )}

          {/* 12. HONEYCOMB */}
          {activeEffect === 'honeycomb' && (
            <>
              <div
                className="absolute inset-0 z-10"
                style={{ animation: 'hbSubtleOut 1000ms ease-out forwards' }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              {HONEYCOMB_CELLS.map((cell, cIdx) => (
                <div
                  key={cIdx}
                  className={
                    cIdx === 0 && fitMode === 'natural_auto'
                      ? 'relative z-20 w-full h-full'
                      : 'absolute inset-0 z-20 pointer-events-none'
                  }
                  style={{
                    clipPath: cell.clip,
                    transformOrigin: cell.origin,
                    opacity: 0,
                    willChange: 'transform, opacity',
                    animation: `hbHoneycombCellIn 740ms cubic-bezier(0.22, 1, 0.36, 1) ${cell.delay}ms forwards`
                  }}
                >
                  {renderSlideImageContent(activeSlide, true)}
                </div>
              ))}
            </>
          )}

          {/* 13. SWITCH */}
          {activeEffect === 'switch' && (
            <>
              <div
                className="absolute inset-0 pointer-events-none rounded-xl overflow-hidden shadow-2xl"
                style={{
                  willChange: 'transform, opacity',
                  animation: 'hbSwitchCardOut 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              <div
                className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl"
                style={{
                  willChange: 'transform, opacity',
                  animation: 'hbSwitchCardIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
            </>
          )}

          {/* 14. FLIP */}
          {activeEffect === 'flip' && (
            <>
              <div
                className="absolute inset-0 z-10 pointer-events-none rounded-xl overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                  animation: 'hbFlipCardOut 1000ms ease-in-out forwards'
                }}
              >
                {renderSlideImageContent(outgoingSlide)}
              </div>
              <div
                className="relative z-20 w-full h-full rounded-xl overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                  animation: 'hbFlipCardIn 1000ms ease-in-out forwards'
                }}
              >
                {renderSlideImageContent(activeSlide)}
              </div>
            </>
          )}

          {/* Caption overlay for the incoming active slide */}
          {renderSlideCaptionOverlay(activeSlide, trans.displayIndex, true)}
        </div>
      )}

      {/* Optional effect badge when testing inside CMS preview */}
      {showEffectBadge && (
        <div className="absolute top-2.5 left-2.5 z-40 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold pointer-events-none shadow-md">
          {HERO_TRANSITION_LABELS_BN[activeEffect] || activeEffect}
        </div>
      )}
    </div>
  );
};

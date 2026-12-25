import React from 'react';

/**
 * Minimal Antigravity-inspired 3D typography.
 * Splits headline lines into subtle Z-layered planes with clean letterform depth
 * and featherlight per-letter hover levitation while keeping screen-reader text intact.
 */
function LetterLine({ text, variant = 'dark', zDepth = 18 }) {
  const variantClass = variant === 'emerald' ? 'ag-letter-emerald' : 'ag-letter-dark';

  return (
    <span
      className="block"
      style={{
        transformStyle: 'preserve-3d',
        transform: `translateZ(${zDepth}px)`,
      }}
    >
      {text.split(' ').map((word, wordIdx, words) => (
        <React.Fragment key={`${word}-${wordIdx}`}>
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, charIdx) => (
              <span
                key={`${wordIdx}-${charIdx}-${char}`}
                className={`ag-letter ${variantClass}`}
              >
                {char}
              </span>
            ))}
          </span>
          {wordIdx < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </span>
  );
}

export function SpatialTitle({ offsetX = 0, offsetY = 0 }) {
  const rx = Number((-offsetY * 0.35).toFixed(2));
  const ry = Number((offsetX * 0.35).toFixed(2));

  return (
    <div
      className="relative mx-auto select-none"
      style={{ perspective: '1100px' }}
    >
      <h1
        aria-label="Healthcare, at your doorstep."
        className="relative text-4xl sm:text-6xl lg:text-[64px] font-bold text-[#12211B] tracking-[-0.035em] leading-[1.08] transition-transform duration-300 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
        }}
      >
        {/* Soft recessed Z-depth ambient plane */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-[#087C50]/[0.07] blur-[3px]"
          style={{
            transform: `translate3d(${-offsetX * 0.65}px, ${6 - offsetY * 0.55}px, -18px)`,
          }}
        >
          <span className="block">Healthcare,</span>
          <span className="block">at your doorstep.</span>
        </span>

        {/* Foreground layered 3D letter planes */}
        <span aria-hidden="true" className="relative block" style={{ transformStyle: 'preserve-3d' }}>
          <LetterLine text="Healthcare," variant="dark" zDepth={16} />
          <span className="block text-[#087C50]" style={{ transformStyle: 'preserve-3d' }}>
            <LetterLine text="at your doorstep." variant="emerald" zDepth={34} />
          </span>
        </span>
      </h1>
    </div>
  );
}

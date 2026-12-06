import React, { useState } from 'react';

export function MedITLogo({ className = 'w-9 h-9', darkText = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <rect width="44" height="44" rx="13" fill="#087C50" />
        <rect x="3" y="3" width="38" height="38" rx="10" stroke="#A7E3C7" strokeOpacity="0.35" strokeWidth="1.5" />
        <path
          d="M19.5 11.5C19.5 10.6716 20.1716 10 21 10H23C23.8284 10 24.5 10.6716 24.5 11.5V19.5H32.5C33.3284 19.5 34 20.1716 34 21V23C34 23.8284 33.3284 24.5 32.5 24.5H24.5V32.5C24.5 33.3284 23.8284 34 23 34H21C20.1716 34 19.5 33.3284 19.5 32.5V24.5H11.5C10.6716 24.5 10 23.8284 10 23V21C10 20.1716 10.6716 19.5 11.5 19.5H19.5V11.5Z"
          fill="white"
        />
        <circle cx="33" cy="11" r="4.5" fill="#4ADE80" stroke="#087C50" strokeWidth="2" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`text-xl font-bold tracking-tight ${darkText ? 'text-white' : 'text-[#183D30]'}`}>
          Med<span className={darkText ? 'text-[#7CE8B5]' : 'text-[#087C50]'}>IT</span>
        </span>
        <span className={`text-[10px] font-medium tracking-wide ${darkText ? 'text-emerald-200/80' : 'text-[#4B6B5F]'}`}>
          PHARMACY DELIVERY
        </span>
      </div>
    </div>
  );
}

export function HeroIllustration() {
  return (
    <svg viewBox="0 0 460 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-sm">
      <rect x="20" y="24" width="420" height="312" rx="28" fill="#FFFFFF" stroke="#D4EFE2" strokeWidth="2" />
      <circle cx="355" cy="95" r="70" fill="#E6F4EE" />
      <circle cx="105" cy="260" r="55" fill="#F0F8F3" />

      {/* Pharmacy Verification Card */}
      <rect x="48" y="54" width="215" height="122" rx="18" fill="#F7FCF9" stroke="#C5E8D7" strokeWidth="1.5" />
      <rect x="66" y="72" width="42" height="42" rx="12" fill="#087C50" />
      <path d="M84 84H90V90H96V96H90V102H84V96H78V90H84V84Z" fill="white" />
      <rect x="120" y="76" width="110" height="11" rx="5.5" fill="#183D30" fillOpacity="0.85" />
      <rect x="120" y="95" width="82" height="8" rx="4" fill="#087C50" fillOpacity="0.35" />
      <rect x="66" y="130" width="178" height="28" rx="9" fill="#E6F4EE" />
      <circle cx="82" cy="144" r="6" fill="#087C50" />
      <path d="M79.5 144L81.3 145.8L84.8 142.2" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="96" y="140" width="128" height="8" rx="4" fill="#087C50" fillOpacity="0.55" />

      {/* Delivery Package & Medicine Box */}
      <rect x="235" y="132" width="175" height="168" rx="22" fill="#087C50" />
      <rect x="252" y="148" width="141" height="88" rx="14" fill="#0D9260" />
      {/* Medicine Bottle */}
      <rect x="275" y="172" width="38" height="52" rx="8" fill="#FFFFFF" />
      <rect x="281" y="162" width="26" height="12" rx="4" fill="#A7E3C7" />
      <rect x="282" y="188" width="24" height="20" rx="4" fill="#E6F4EE" />
      <path d="M292.5 193H295.5V196.5H299V199.5H295.5V203H292.5V199.5H289V196.5H292.5V193Z" fill="#087C50" />
      {/* Tablet Blister Pack */}
      <rect x="326" y="166" width="48" height="58" rx="10" fill="#F0F8F3" />
      <circle cx="341" cy="182" r="5.5" fill="#087C50" fillOpacity="0.85" />
      <circle cx="359" cy="182" r="5.5" fill="#087C50" fillOpacity="0.85" />
      <circle cx="341" cy="197" r="5.5" fill="#19A974" fillOpacity="0.6" />
      <circle cx="359" cy="197" r="5.5" fill="#19A974" fillOpacity="0.6" />
      <circle cx="341" cy="212" r="5.5" fill="#087C50" fillOpacity="0.85" />
      <circle cx="359" cy="212" r="5.5" fill="#087C50" fillOpacity="0.85" />

      <rect x="254" y="250" width="95" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="254" y="268" width="128" height="8" rx="4" fill="#A7E3C7" fillOpacity="0.7" />

      {/* Bottom Left Tracking Pill */}
      <rect x="48" y="198" width="166" height="102" rx="18" fill="#FFFFFF" stroke="#D4EFE2" strokeWidth="1.5" />
      <rect x="66" y="216" width="76" height="9" rx="4.5" fill="#183D30" fillOpacity="0.8" />
      <rect x="66" y="232" width="110" height="7" rx="3.5" fill="#4B6B5F" fillOpacity="0.4" />
      <line x1="72" y1="264" x2="190" y2="264" stroke="#D4EFE2" strokeWidth="4" strokeLinecap="round" />
      <line x1="72" y1="264" x2="146" y2="264" stroke="#087C50" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="264" r="6" fill="#087C50" />
      <circle cx="110" cy="264" r="6" fill="#087C50" />
      <circle cx="148" cy="264" r="7" fill="#087C50" stroke="#D4EFE2" strokeWidth="3" />
      <circle cx="190" cy="264" r="5.5" fill="#FFFFFF" stroke="#B9DCCB" strokeWidth="2.5" />
    </svg>
  );
}

export function ProductArtwork({ type = 'tablets', className = 'w-full h-full' }) {
  const palette = {
    tablets: { bg: '#EBF7F1', accent: '#087C50', soft: '#BFE5D2' },
    syrup: { bg: '#EEF6FB', accent: '#0C6E8C', soft: '#C7E4F0' },
    inhaler: { bg: '#ECF7F4', accent: '#0D8563', soft: '#BEE8DA' },
    firstaid: { bg: '#FFF3F1', accent: '#C84B31', soft: '#FAD1C8' },
    thermometer: { bg: '#EFF6FF', accent: '#1D5FD6', soft: '#CBE0FF' },
    oximeter: { bg: '#F0F5FF', accent: '#2855B8', soft: '#D0DFFA' },
    bpmonitor: { bg: '#EEF8F4', accent: '#087C50', soft: '#C5E8D7' },
    personalcare: { bg: '#F1F9F5', accent: '#148259', soft: '#C9EBDA' },
    wellness: { bg: '#FFF8EB', accent: '#B97414', soft: '#F9E1B4' },
    supplies: { bg: '#F2F6F9', accent: '#2C5E7A', soft: '#CBE0EC' },
  }[type] || { bg: '#EBF7F1', accent: '#087C50', soft: '#BFE5D2' };

  return (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect width="200" height="160" rx="16" fill={palette.bg} />
      <circle cx="100" cy="80" r="52" fill="#FFFFFF" fillOpacity="0.65" />

      {type === 'tablets' && (
        <g>
          <rect x="55" y="34" width="90" height="92" rx="14" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2" />
          <rect x="64" y="42" width="72" height="14" rx="5" fill={palette.bg} />
          <circle cx="79" cy="72" r="9" fill={palette.accent} />
          <circle cx="100" cy="72" r="9" fill={palette.soft} />
          <circle cx="121" cy="72" r="9" fill={palette.accent} />
          <circle cx="79" cy="95" r="9" fill={palette.soft} />
          <circle cx="100" cy="95" r="9" fill={palette.accent} />
          <circle cx="121" cy="95" r="9" fill={palette.soft} />
          <rect x="68" y="111" width="64" height="6" rx="3" fill={palette.soft} />
        </g>
      )}

      {type === 'syrup' && (
        <g>
          <rect x="84" y="28" width="32" height="16" rx="4" fill={palette.accent} />
          <rect x="78" y="42" width="44" height="10" rx="4" fill={palette.soft} />
          <rect x="68" y="50" width="64" height="80" rx="14" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2" />
          <rect x="74" y="68" width="52" height="40" rx="8" fill={palette.bg} />
          <path d="M97 78H103V85H110V91H103V98H97V91H90V85H97V78Z" fill={palette.accent} />
          <rect x="82" y="116" width="36" height="5" rx="2.5" fill={palette.soft} />
        </g>
      )}

      {type === 'inhaler' && (
        <g>
          <path d="M84 36C84 31.5817 87.5817 28 92 28H108C112.418 28 116 31.5817 116 36V88L134 96C137.5 97.6 139 101.5 138 105L135 117C134 120.5 130.5 123 126.5 122L92 114C87.5 113 84 109 84 104V36Z" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="92" y="24" width="16" height="16" rx="4" fill={palette.accent} />
          <rect x="92" y="54" width="16" height="30" rx="5" fill={palette.bg} />
          <circle cx="100" cy="69" r="5" fill={palette.accent} />
        </g>
      )}

      {type === 'firstaid' && (
        <g>
          <rect x="46" y="48" width="108" height="78" rx="16" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <path d="M82 48V40C82 36.6863 84.6863 34 88 34H112C115.314 34 118 36.6863 118 40V48" stroke={palette.accent} strokeWidth="4" />
          <rect x="93" y="67" width="14" height="40" rx="4" fill={palette.accent} />
          <rect x="80" y="80" width="40" height="14" rx="4" fill={palette.accent} />
        </g>
      )}

      {type === 'thermometer' && (
        <g>
          <rect x="86" y="28" width="28" height="92" rx="14" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="92" y="42" width="16" height="32" rx="5" fill={palette.bg} />
          <rect x="95" y="52" width="10" height="6" rx="2" fill={palette.accent} />
          <circle cx="100" cy="96" r="7" fill={palette.accent} />
          <rect x="96" y="118" width="8" height="14" rx="4" fill={palette.soft} />
        </g>
      )}

      {type === 'oximeter' && (
        <g>
          <rect x="58" y="48" width="84" height="64" rx="18" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="70" y="58" width="60" height="34" rx="8" fill="#183D30" />
          <rect x="78" y="67" width="22" height="12" rx="3" fill="#4ADE80" />
          <rect x="106" y="67" width="16" height="12" rx="3" fill="#60A5FA" />
          <circle cx="100" cy="101" r="4" fill={palette.accent} />
        </g>
      )}

      {type === 'bpmonitor' && (
        <g>
          <rect x="52" y="42" width="96" height="78" rx="16" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="64" y="52" width="72" height="42" rx="8" fill={palette.bg} />
          <path d="M72 75H84L89 65L96 84L103 70L108 75H126" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="82" cy="107" r="5" fill={palette.accent} />
          <circle cx="118" cy="107" r="5" fill={palette.soft} />
        </g>
      )}

      {type === 'personalcare' && (
        <g>
          <rect x="74" y="46" width="52" height="82" rx="16" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="92" y="34" width="16" height="14" rx="4" fill={palette.accent} />
          <path d="M88 30H116C118.209 30 120 31.7909 120 34H88V30Z" fill={palette.accent} />
          <rect x="82" y="66" width="36" height="44" rx="8" fill={palette.bg} />
          <path d="M100 76C100 76 91 86 91 92C91 96.9706 95.0294 101 100 101C104.971 101 109 96.9706 109 92C109 86 100 76 100 76Z" fill={palette.accent} />
        </g>
      )}

      {type === 'wellness' && (
        <g>
          <rect x="68" y="48" width="64" height="78" rx="14" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="74" y="36" width="52" height="14" rx="5" fill={palette.accent} />
          <rect x="76" y="66" width="48" height="42" rx="8" fill={palette.bg} />
          <circle cx="100" cy="87" r="12" fill={palette.accent} />
          <path d="M95 87L98.5 90.5L106 83" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'supplies' && (
        <g>
          <rect x="52" y="44" width="96" height="74" rx="14" fill="#FFFFFF" stroke={palette.soft} strokeWidth="2.5" />
          <rect x="66" y="58" width="68" height="46" rx="8" fill={palette.bg} />
          <path d="M78 81H122M100 66V96" stroke={palette.accent} strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function BotanicalLeavesBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft luminous radial glows */}
      <div className="absolute -top-20 -right-16 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl" />
      <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-teal-100/40 blur-3xl" />

      {/* Bottom-left translucent botanical leaf cluster */}
      <svg
        viewBox="0 0 260 200"
        fill="none"
        className="absolute bottom-0 left-0 w-56 sm:w-72 opacity-25 text-[#087C50]"
      >
        <path
          d="M10 195C30 140 85 95 155 85C120 125 90 165 10 195Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path
          d="M-5 170C5 105 45 55 110 35C95 88 60 138 -5 170Z"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M70 198C105 155 160 130 225 135C185 168 135 190 70 198Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
      </svg>

      {/* Bottom-right translucent botanical leaf cluster */}
      <svg
        viewBox="0 0 260 200"
        fill="none"
        className="absolute bottom-0 right-0 w-56 sm:w-72 opacity-25 text-[#087C50] scale-x-[-1]"
      >
        <path
          d="M10 195C30 140 85 95 155 85C120 125 90 165 10 195Z"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <path
          d="M-5 170C5 105 45 55 110 35C95 88 60 138 -5 170Z"
          fill="currentColor"
          fillOpacity="0.18"
        />
      </svg>
    </div>
  );
}

export function ProductMedia({ image, visualType = 'tablets', alt = 'Medicine product', className = 'w-full h-full object-cover' }) {
  const [failed, setFailed] = useState(false);

  if (image && !failed) {
    return (
      <img
        src={image}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return <ProductArtwork type={visualType} className={className} />;
}

export function HeroPhoneShowcase({ featuredItem, onQuickAdd, onNavigateCatalog }) {
  return (
    <div className="relative mx-auto max-w-[520px] min-h-[340px] sm:min-h-[380px] flex items-center justify-center select-none">
      {/* Soft misty halo behind showcase */}
      <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-emerald-100/70 via-white/80 to-teal-100/60 blur-2xl" />

      {/* Botanical green leaves behind right & left of phone */}
      <svg
        viewBox="0 0 480 340"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Left botanical leaves */}
        <path
          d="M155 180C105 150 75 105 78 58C122 82 152 125 155 180Z"
          fill="#4DA87A"
          fillOpacity="0.38"
        />
        <path
          d="M148 205C92 195 50 168 32 132C78 135 122 158 148 205Z"
          fill="#67BC91"
          fillOpacity="0.35"
        />
        {/* Right botanical leaves */}
        <path
          d="M325 165C350 105 395 62 448 52C435 105 390 145 325 165Z"
          fill="#2D8A5E"
          fillOpacity="0.55"
        />
        <path
          d="M335 190C382 158 430 145 468 152C440 185 392 202 335 190Z"
          fill="#55B083"
          fillOpacity="0.48"
        />
        <path
          d="M318 142C325 90 350 45 388 18C395 68 370 112 318 142Z"
          fill="#78C89E"
          fillOpacity="0.45"
        />

        {/* Left Medicine Bottles Cluster */}
        {/* White spray bottle */}
        <g filter="drop-shadow(0 8px 14px rgba(24,61,48,0.12))">
          <rect x="82" y="138" width="52" height="122" rx="14" fill="#FFFFFF" stroke="#D8EDE2" strokeWidth="1.5" />
          <rect x="97" y="114" width="22" height="24" rx="5" fill="#E6F4EE" />
          <rect x="102" y="102" width="12" height="14" rx="4" fill="#087C50" />
          <rect x="89" y="168" width="38" height="64" rx="7" fill="#F0F8F3" />
          <rect x="95" y="178" width="26" height="8" rx="4" fill="#087C50" fillOpacity="0.7" />
          <rect x="95" y="192" width="22" height="5" rx="2.5" fill="#4B6B5F" fillOpacity="0.35" />
          <rect x="95" y="202" width="18" height="5" rx="2.5" fill="#4B6B5F" fillOpacity="0.35" />
        </g>

        {/* Amber/Orange vitamin bottle */}
        <g filter="drop-shadow(0 6px 12px rgba(24,61,48,0.12))">
          <rect x="52" y="182" width="42" height="84" rx="11" fill="#FFFFFF" stroke="#E5EFE9" strokeWidth="1.5" />
          <rect x="61" y="170" width="24" height="14" rx="4" fill="#087C50" />
          <rect x="56" y="198" width="34" height="44" rx="6" fill="#FEF3C7" />
          <circle cx="73" cy="220" r="8" fill="#F59E0B" />
        </g>

        {/* Small white pill box */}
        <g filter="drop-shadow(0 6px 10px rgba(24,61,48,0.10))">
          <rect x="26" y="226" width="52" height="46" rx="8" fill="#FFFFFF" stroke="#DCECE3" strokeWidth="1.5" />
          <rect x="33" y="236" width="16" height="16" rx="4" fill="#E6F4EE" />
          <path d="M39 240H43V243H46V247H43V250H39V247H36V243H39V240Z" fill="#087C50" />
          <rect x="54" y="238" width="18" height="5" rx="2.5" fill="#183D30" fillOpacity="0.55" />
          <rect x="54" y="247" width="14" height="4" rx="2" fill="#4B6B5F" fillOpacity="0.35" />
        </g>

        {/* Right Medicine Bottle behind basket */}
        <g filter="drop-shadow(0 8px 14px rgba(24,61,48,0.14))">
          <rect x="342" y="128" width="46" height="110" rx="12" fill="#FFFFFF" stroke="#D5EAE0" strokeWidth="1.5" />
          <rect x="353" y="110" width="24" height="18" rx="4" fill="#CBD5E1" />
          <rect x="347" y="156" width="36" height="52" rx="6" fill="#E0F2FE" />
          <rect x="352" y="166" width="26" height="7" rx="3.5" fill="#0284C7" />
        </g>

        {/* Mint Green Pharmacy Basket (bottom right) */}
        <g filter="drop-shadow(0 10px 18px rgba(8,124,80,0.22))">
          {/* Items peeking out of basket */}
          <rect x="348" y="196" width="28" height="44" rx="7" fill="#FFFFFF" stroke="#CBE5D7" strokeWidth="1.2" />
          <rect x="353" y="187" width="18" height="10" rx="3" fill="#087C50" />
          <rect x="380" y="190" width="30" height="48" rx="7" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1.2" />
          <rect x="386" y="182" width="18" height="9" rx="3" fill="#EA580C" />
          {/* Basket body */}
          <path
            d="M326 218H434L422 274C420.5 280 415 284 409 284H351C345 284 339.5 280 338 274L326 218Z"
            fill="#149664"
          />
          <rect x="321" y="212" width="118" height="12" rx="6" fill="#087C50" />
          {/* Basket mesh cutouts */}
          <rect x="344" y="232" width="10" height="36" rx="4" fill="#066340" fillOpacity="0.5" />
          <rect x="362" y="232" width="10" height="36" rx="4" fill="#066340" fillOpacity="0.5" />
          <rect x="380" y="232" width="10" height="36" rx="4" fill="#066340" fillOpacity="0.5" />
          <rect x="398" y="232" width="10" height="36" rx="4" fill="#066340" fillOpacity="0.5" />
        </g>

        {/* Tablet Blister Pack (bottom right foreground) */}
        <g transform="rotate(-12 365 292)" filter="drop-shadow(0 6px 10px rgba(24,61,48,0.12))">
          <rect x="345" y="278" width="92" height="40" rx="9" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="364" cy="291" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="384" cy="291" r="6" fill="#10B981" fillOpacity="0.7" />
          <circle cx="404" cy="291" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="422" cy="291" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="364" cy="306" r="6" fill="#10B981" fillOpacity="0.7" />
          <circle cx="384" cy="306" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="404" cy="306" r="6" fill="#10B981" fillOpacity="0.7" />
          <circle cx="422" cy="306" r="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
        </g>
      </svg>

      {/* Central Sleek Smartphone Mockup */}
      <div className="relative z-10 w-[212px] sm:w-[228px] rounded-[34px] bg-[#182B24] p-2.5 shadow-[0_22px_50px_-12px_rgba(24,61,48,0.35)] border border-[#2C4A3E]">
        {/* Speaker notch */}
        <div className="mx-auto w-16 h-3.5 bg-[#182B24] rounded-b-xl absolute top-2 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
          <div className="w-8 h-1 rounded-full bg-slate-600/70" />
        </div>

        {/* Phone Screen */}
        <div className="bg-[#F6FBF8] rounded-[26px] overflow-hidden border border-emerald-950/10">
          {/* App Emerald Header */}
          <div className="bg-[#087C50] text-white px-3.5 pt-5 pb-3">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span>MedIT App</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[9px]">Verified</span>
            </div>
            <div className="mt-2 bg-white rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-[10px] text-[#4B6B5F]">
              <span className="w-2.5 h-2.5 rounded-full border border-[#087C50] inline-block" />
              <span>Search medicines...</span>
            </div>
          </div>

          {/* Mini Banner inside phone */}
          <div className="p-2.5 space-y-2.5">
            <button
              type="button"
              onClick={onNavigateCatalog}
              className="w-full rounded-xl bg-gradient-to-r from-[#E6F4EE] to-[#D4EFE2] p-2.5 flex items-center justify-between text-left hover:brightness-98 transition cursor-pointer"
            >
              <div>
                <div className="text-[10px] font-extrabold text-[#183D30]">Popular Categories</div>
                <div className="text-[9px] text-[#087C50] font-semibold">OTC • Rx • Wellness</div>
              </div>
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-2xs text-[#087C50] font-extrabold text-xs">
                +
              </div>
            </button>

            {/* Featured Product inside Phone */}
            {featuredItem && (
              <div className="rounded-xl bg-white border border-emerald-100 p-2.5 shadow-2xs space-y-2">
                <div className="text-[9px] font-bold uppercase tracking-wider text-[#4B6B5F]">
                  Recommended for You
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-[#E6F4EE] shrink-0 overflow-hidden">
                    <ProductMedia
                      image={featuredItem.image}
                      visualType={featuredItem.visualType}
                      alt={featuredItem.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold text-[#183D30] truncate">
                      {featuredItem.name}
                    </div>
                    <div className="text-[9px] text-[#4B6B5F] truncate">
                      {featuredItem.packSize}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-emerald-50">
                  <span className="text-xs font-extrabold text-[#183D30]">
                    ₹{featuredItem.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickAdd && onQuickAdd(featuredItem)}
                    className="px-2.5 py-1 rounded-lg bg-[#087C50] hover:bg-[#066340] text-white text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
